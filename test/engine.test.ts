import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { RandomSchedulerEngine } from '../src/core/engine.js';
import { dispatchRandomScheduleRpc } from '../src/core/rpc.js';
import { SchedulerStore } from '../src/core/store.js';
import { createSchedulerToolSpecs, installAgentToolsBridge } from '../src/core/tools.js';
import type { DshAgent, DshContext, DshSessionEvent } from '../src/shared/types.js';

function createMockCtx() {
  const listeners = new Map<string, Set<(...args: any[]) => any>>();
  const createdSessions: string[] = [];
  const attachedSessions: string[] = [];
  const registeredTools: any[] = [];
  const liveAgents = new Map<string, DshAgent>();

  const emit = (event: string, ...args: any[]) => {
    for (const fn of listeners.get(event) ?? []) {
      fn(...args);
    }
  };

  const ctx: DshContext = {
    logger: {
      info: () => {},
      warn: () => {},
      error: () => {},
    },
    effect: (cb) => {
      const cleanup = cb();
      return () => {
        if (typeof cleanup === 'function') cleanup();
      };
    },
    on: (event, fn) => {
      if (!listeners.has(event)) listeners.set(event, new Set());
      listeners.get(event)!.add(fn);
      return () => listeners.get(event)?.delete(fn);
    },
    workspaceRegistry: {
      list: () => [{ id: 'ws-1', path: process.cwd(), title: 'Mock WS' }],
      get: () => undefined,
      create: async (path: string) => ({
        id: 'ws-1',
        path,
        attachSession: async (sid: string) => {
          attachedSessions.push(sid);
        },
      }),
    },
    agentDefaultModel: {
      currentSelection: () => ({ provider: 'deepseek', model: 'deepseek-chat' }),
    },
    tools: {
      register: (tool: unknown) => {
        registeredTools.push(tool);
        return () => {};
      },
    },
    agents: {
      get: (id) => liveAgents.get(id),
      list: () => [...liveAgents.values()],
      create: async ({ sessionId }) => {
        createdSessions.push(sessionId);
        let idleResolve: () => void = () => {};
        let idlePromise = Promise.resolve();
        const agent: DshAgent = {
          id: sessionId,
          status: 'idle',
          session: { id: sessionId },
          ctx,
          cancel: () => {},
          whenIdle: () => idlePromise,
          followup: (msg) => {
            idlePromise = new Promise<void>((r) => {
              idleResolve = r;
            });
            queueMicrotask(() => {
              const prompt = msg.content[0]?.text ?? '';
              const ev1: DshSessionEvent = {
                type: 'assistant/message',
                seq: 1,
                data: {
                  message: {
                    role: 'assistant',
                    content: [{ type: 'text', text: `Echo from Agent: ${prompt}` }],
                  },
                },
              };
              const ev2: DshSessionEvent = {
                type: 'turn/end',
                seq: 2,
                data: { reason: { kind: 'completed' } },
              };
              emit('session/event', { id: sessionId }, ev1);
              emit('session/event', { id: sessionId }, ev2);
              idleResolve();
            });
          },
        };
        liveAgents.set(sessionId, agent);
        return {
          agent,
          dispose: async () => {
            liveAgents.delete(sessionId);
          },
        };
      },
      resume: async ({ resumeSessionId }) => {
        const res = await ctx.agents!.create({ sessionId: resumeSessionId });
        return res;
      },
    },
  };

  return { ctx, createdSessions, attachedSessions, registeredTools };
}

async function waitFor(predicate: () => boolean, timeoutMs = 4000): Promise<void> {
  const start = Date.now();
  while (!predicate()) {
    if (Date.now() - start > timeoutMs) {
      throw new Error('Timed out waiting for condition');
    }
    await new Promise((r) => setTimeout(r, 25));
  }
}

test('Engine persists tasks, executes local shell command & DSH Agent, and respects maxRuns', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'dsh-rsched-test-'));
  try {
    const { ctx, createdSessions, attachedSessions } = createMockCtx();
    const store = new SchedulerStore(dir);
    await store.load();

    let fakeNow = Date.UTC(2026, 11, 29, 1, 0, 0); // 09:00 Asia/Shanghai
    const engine = new RandomSchedulerEngine(ctx, store, {
      now: () => fakeNow,
      rng: () => 0.5,
    });
    await engine.start();

    // 1. Create a local command task and run it manually
    const cmdTask = await engine.createTask({
      name: 'Echo Test',
      timezone: 'Asia/Shanghai',
      schedule: {
        mode: 'interval',
        minIntervalSec: 600,
        maxIntervalSec: 1200,
        activeDaysOfWeek: [],
      },
      target: {
        kind: 'command',
        command: 'node -e "console.log(\'HI_RAND_\' + process.argv[1])" "{{task.name}}"',
        timeoutSec: 30,
      },
    });
    assert.ok(cmdTask.nextRunAt && cmdTask.nextRunAt > fakeNow);

    const runRec = await engine.runTaskNow(cmdTask.id);
    await waitFor(() => {
      const h = store.listHistory(cmdTask.id);
      return h.length > 0 && h[0].status !== 'running';
    });
    const cmdHist = store.listHistory(cmdTask.id)[0];
    assert.equal(cmdHist.id, runRec.id);
    assert.equal(cmdHist.status, 'success');
    assert.equal(cmdHist.exitCode, 0);
    assert.match(cmdHist.outputPreview || '', /HI_RAND_Echo Test/);

    // 2. Create an Agent task with maxRuns=1 and trigger it via scheduled tick
    const agentTask = await engine.createTask({
      name: 'Morning Check',
      timezone: 'Asia/Shanghai',
      maxRuns: 1,
      schedule: {
        mode: 'interval',
        minIntervalSec: 60,
        maxIntervalSec: 120,
        activeDaysOfWeek: [],
      },
      target: {
        kind: 'agent',
        prompt: 'Check {{task.name}} #{{runCount}}',
        sessionMode: 'reuse',
        timeoutSec: 30,
      },
    });
    assert.ok(agentTask.nextRunAt);

    // Advance fake clock past nextRunAt and invoke tick
    fakeNow = agentTask.nextRunAt! + 1000;
    await engine.tick();

    await waitFor(() => {
      const h = store.listHistory(agentTask.id);
      return h.length > 0 && h[0].status !== 'running';
    });

    const agentHist = store.listHistory(agentTask.id)[0];
    assert.equal(agentHist.status, 'success');
    assert.match(agentHist.outputPreview || '', /Echo from Agent: Check Morning Check #1/);
    assert.equal(createdSessions.length, 1);
    assert.equal(attachedSessions.length, 1);

    // Auto-disabled because maxRuns=1 reached, and boundSessionId persisted
    const reloadedTask = store.getTask(agentTask.id)!;
    assert.equal(reloadedTask.enabled, false);
    assert.equal(reloadedTask.runCount, 1);
    assert.equal(reloadedTask.boundSessionId, createdSessions[0]);

    // 3. Persistence check across fresh store load
    const store2 = new SchedulerStore(dir);
    await store2.load();
    assert.equal(store2.listTasks().length, 2);
    assert.equal(store2.listHistory().length, 2);

    await engine.stop();
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('RPC dispatcher & Agent Tools CRUD work end-to-end', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'dsh-rsched-rpc-'));
  try {
    const { ctx, registeredTools } = createMockCtx();
    const store = new SchedulerStore(dir);
    await store.load();
    const engine = new RandomSchedulerEngine(ctx, store);
    await engine.start();

    // Register tools via bridge
    const disposeTools = installAgentToolsBridge({
      ctx,
      engine,
      ensureReady: async () => {},
    });
    await waitFor(() => registeredTools.length === 6);

    const specs = createSchedulerToolSpecs(engine, async () => {});
    const createTool = specs.find((s) => s.name === 'random_schedule_create') as any;
    const listTool = specs.find((s) => s.name === 'random_schedule_list') as any;
    const updateTool = specs.find((s) => s.name === 'random_schedule_update') as any;
    const deleteTool = specs.find((s) => s.name === 'random_schedule_delete') as any;

    const createOut = JSON.parse(
      await createTool.execute({
        name: 'AI Created Task',
        mode: 'window',
        startTime: '10:00',
        endTime: '11:30',
        daysOfWeek: [1, 3, 5],
        targetKind: 'agent',
        prompt: 'Summarize news',
      }),
    );
    const taskId = createOut.created.id;
    assert.ok(taskId);

    const listOut = JSON.parse(await listTool.execute({}));
    assert.equal(listOut.count, 1);

    const updateOut = JSON.parse(await updateTool.execute({ id: taskId, reroll: true }));
    assert.equal(updateOut.updated.id, taskId);

    // RPC state & preview
    const stateRes = await dispatchRandomScheduleRpc({
      ctx,
      engine,
      ensureReady: async () => {},
      endpoint: 'state',
      payload: {},
    });
    assert.equal(stateRes.ok, true);
    assert.equal((stateRes.value as any).tasks.length, 1);

    const delOut = JSON.parse(await deleteTool.execute({ id: taskId }));
    assert.equal(delOut.deleted, true);

    disposeTools();
    await engine.stop();
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
