import { describeScheduleRule, normalizeWeekdays } from '../shared/defaults.js';
import type {
  DshAgent,
  DshContext,
  DshToolRegistry,
  RandomScheduleTask,
  ScheduleRule,
  TaskTarget,
} from '../shared/types.js';
import type { RandomSchedulerEngine } from './engine.js';
import { getOptionalService } from './utils.js';

type DefineToolFn = (spec: Record<string, unknown>) => unknown;

let cachedDefineTool: DefineToolFn | null | undefined;

async function resolveDefineTool(): Promise<DefineToolFn | null> {
  if (cachedDefineTool !== undefined) return cachedDefineTool;
  try {
    const pkgName = '@deepseek-ai/dsh-tools';
    const mod = (await import(pkgName)) as { defineTool?: DefineToolFn };
    cachedDefineTool = typeof mod?.defineTool === 'function' ? mod.defineTool : null;
  } catch {
    cachedDefineTool = null;
  }
  return cachedDefineTool;
}

function buildScheduleFromArgs(args: Record<string, any>): ScheduleRule {
  const mode = String(args.mode ?? 'window').trim();
  const days = normalizeWeekdays(args.daysOfWeek);

  if (mode === 'interval') {
    const minIntervalSec = Number(args.minIntervalSec ?? (args.minIntervalMinutes ? Number(args.minIntervalMinutes) * 60 : 1800));
    const maxIntervalSec = Number(args.maxIntervalSec ?? (args.maxIntervalMinutes ? Number(args.maxIntervalMinutes) * 60 : 7200));
    return {
      mode: 'interval',
      minIntervalSec,
      maxIntervalSec,
      activeDaysOfWeek: days,
      activeStartTime: args.activeStartTime ? String(args.activeStartTime) : undefined,
      activeEndTime: args.activeEndTime ? String(args.activeEndTime) : undefined,
    };
  }

  if (mode === 'jitter') {
    const minOffsetSec = Number(args.minOffsetSec ?? (args.minOffsetMinutes !== undefined ? Number(args.minOffsetMinutes) * 60 : 0));
    const maxOffsetSec = Number(args.maxOffsetSec ?? (args.maxOffsetMinutes !== undefined ? Number(args.maxOffsetMinutes) * 60 : 1800));
    return {
      mode: 'jitter',
      baseTime: String(args.baseTime ?? '09:00'),
      daysOfWeek: days,
      minOffsetSec,
      maxOffsetSec,
    };
  }

  return {
    mode: 'window',
    startTime: String(args.startTime ?? '09:00'),
    endTime: String(args.endTime ?? '11:30'),
    daysOfWeek: days,
    runsPerWindow: Number(args.runsPerWindow ?? 1),
  };
}

function buildTargetFromArgs(args: Record<string, any>): TaskTarget {
  const kind = String(args.targetKind ?? (args.command && !args.prompt ? 'command' : 'agent')).trim();
  if (kind === 'command') {
    return {
      kind: 'command',
      command: String(args.command ?? ''),
      cwd: args.cwd ? String(args.cwd) : undefined,
      timeoutSec: Number(args.timeoutSec ?? 120),
    };
  }
  return {
    kind: 'agent',
    prompt: String(args.prompt ?? ''),
    sessionMode: args.sessionMode === 'reuse' ? 'reuse' : 'new',
    targetSessionId: args.targetSessionId ? String(args.targetSessionId) : undefined,
    workspacePath: args.workspacePath ? String(args.workspacePath) : undefined,
    presetId: args.presetId ? String(args.presetId) : undefined,
    provider: args.provider ? String(args.provider) : undefined,
    model: args.model ? String(args.model) : undefined,
    timeoutSec: Number(args.timeoutSec ?? 300),
  };
}

function formatTaskSummary(task: RandomScheduleTask): Record<string, unknown> {
  return {
    id: task.id,
    name: task.name,
    enabled: task.enabled,
    timezone: task.timezone,
    ruleSummary: describeScheduleRule(task.schedule, 'zh'),
    schedule: task.schedule,
    targetKind: task.target.kind,
    nextRunAt: task.nextRunAt ? new Date(task.nextRunAt).toISOString() : null,
    nextRunLocal: task.nextRunAt ? new Date(task.nextRunAt).toLocaleString() : null,
    lastRunAt: task.lastRunAt ? new Date(task.lastRunAt).toISOString() : null,
    lastStatus: task.lastStatus ?? null,
    runCount: task.runCount,
    maxRuns: task.maxRuns ?? null,
  };
}

/**
 * Create the 6 model-callable tools for managing randomized scheduled tasks from DSH chat.
 */
export function createSchedulerToolSpecs(
  engine: RandomSchedulerEngine,
  ensureReady: () => Promise<void>,
): Array<Record<string, unknown>> {
  const jsonRender = (_args: unknown, value: unknown) => [
    { type: 'text', text: typeof value === 'string' ? value : JSON.stringify(value, null, 2) },
  ];

  return [
    {
      name: 'random_schedule_list',
      description:
        'List all randomized scheduled tasks in dsh-random-schedule, including schedule rules, next random trigger time, and execution stats.',
      parameters: {
        includeDisabled: {
          type: 'boolean',
          required: false,
          description: 'Include disabled tasks (default: true).',
        },
      },
      output: { schema: { type: 'string' }, render: jsonRender },
      async execute(args: { includeDisabled?: boolean } = {}) {
        await ensureReady();
        const includeDisabled = args.includeDisabled !== false;
        const tasks = engine.store
          .listTasks()
          .filter((t) => includeDisabled || t.enabled)
          .map(formatTaskSummary);
        return JSON.stringify(
          {
            paused: engine.store.getConfig().paused,
            count: tasks.length,
            tasks,
          },
          null,
          2,
        );
      },
    },
    {
      name: 'random_schedule_create',
      description:
        'Create a new randomized scheduled task. Supports three random modes: "window" (random time inside HH:mm-HH:mm), "interval" (random interval between minIntervalSec and maxIntervalSec), and "jitter" (baseTime HH:mm + random offset in seconds). Target can be "agent" (send prompt to DSH agent) or "command" (run local shell command).',
      parameters: {
        name: { type: 'string', required: true, description: 'Task display name.' },
        description: { type: 'string', required: false, description: 'Optional task notes.' },
        mode: {
          type: 'string',
          required: true,
          description: 'Schedule mode: "window", "interval", or "jitter".',
        },
        startTime: { type: 'string', required: false, description: '[window] Window start "HH:mm".' },
        endTime: { type: 'string', required: false, description: '[window] Window end "HH:mm" (supports cross-midnight).' },
        runsPerWindow: { type: 'number', required: false, description: '[window] Random executions per window (1-20, default 1).' },
        minIntervalSec: { type: 'number', required: false, description: '[interval] Minimum random interval in seconds (>=5).' },
        maxIntervalSec: { type: 'number', required: false, description: '[interval] Maximum random interval in seconds.' },
        activeStartTime: { type: 'string', required: false, description: '[interval] Optional active hours start "HH:mm".' },
        activeEndTime: { type: 'string', required: false, description: '[interval] Optional active hours end "HH:mm".' },
        baseTime: { type: 'string', required: false, description: '[jitter] Base time "HH:mm".' },
        minOffsetSec: { type: 'number', required: false, description: '[jitter] Min random offset in seconds (negative = earlier).' },
        maxOffsetSec: { type: 'number', required: false, description: '[jitter] Max random offset in seconds.' },
        daysOfWeek: {
          type: 'array',
          required: false,
          description: 'Allowed weekdays 0=Sun..6=Sat. Omit or empty array for every day.',
        },
        targetKind: {
          type: 'string',
          required: false,
          description: 'Execution target: "agent" (default) or "command".',
        },
        prompt: { type: 'string', required: false, description: '[agent] Prompt sent to DSH agent.' },
        sessionMode: { type: 'string', required: false, description: '[agent] "new" (default) or "reuse".' },
        targetSessionId: { type: 'string', required: false, description: '[agent] Optional existing session ID when sessionMode is "reuse".' },
        workspacePath: { type: 'string', required: false, description: '[agent] Workspace directory path.' },
        presetId: { type: 'string', required: false, description: '[agent] Optional DSH agent preset ID.' },
        command: { type: 'string', required: false, description: '[command] Shell command to execute.' },
        cwd: { type: 'string', required: false, description: '[command] Working directory for command.' },
        timeoutSec: { type: 'number', required: false, description: 'Execution timeout in seconds.' },
        timezone: { type: 'string', required: false, description: 'IANA timezone, e.g. "Asia/Shanghai".' },
        misfirePolicy: { type: 'string', required: false, description: '"skip" (default) or "run_once".' },
        maxRuns: { type: 'number', required: false, description: 'Optional max execution count before auto-disabling.' },
        enabled: { type: 'boolean', required: false, description: 'Whether enabled immediately (default true).' },
      },
      output: { schema: { type: 'string' }, render: jsonRender },
      async execute(args: Record<string, any>) {
        await ensureReady();
        const created = await engine.createTask({
          name: String(args.name ?? ''),
          description: args.description ? String(args.description) : undefined,
          enabled: args.enabled !== false,
          timezone: args.timezone ? String(args.timezone) : undefined,
          schedule: buildScheduleFromArgs(args),
          target: buildTargetFromArgs(args),
          misfirePolicy: args.misfirePolicy === 'run_once' ? 'run_once' : 'skip',
          maxRuns: args.maxRuns ? Number(args.maxRuns) : undefined,
        });
        return JSON.stringify({ created: formatTaskSummary(created) }, null, 2);
      },
    },
    {
      name: 'random_schedule_update',
      description:
        'Update an existing randomized scheduled task: toggle enabled, reroll next random trigger time, or modify prompt/command/schedule.',
      parameters: {
        id: { type: 'string', required: true, description: 'Task ID to update.' },
        name: { type: 'string', required: false, description: 'New task name.' },
        enabled: { type: 'boolean', required: false, description: 'Enable or disable the task.' },
        reroll: { type: 'boolean', required: false, description: 'If true, immediately draw a brand new random nextRunAt.' },
        mode: { type: 'string', required: false, description: 'If changing schedule, set mode: "window", "interval", or "jitter".' },
        startTime: { type: 'string', required: false, description: '[window] Start HH:mm.' },
        endTime: { type: 'string', required: false, description: '[window] End HH:mm.' },
        runsPerWindow: { type: 'number', required: false, description: '[window] Runs per window.' },
        minIntervalSec: { type: 'number', required: false, description: '[interval] Min interval seconds.' },
        maxIntervalSec: { type: 'number', required: false, description: '[interval] Max interval seconds.' },
        baseTime: { type: 'string', required: false, description: '[jitter] Base time HH:mm.' },
        minOffsetSec: { type: 'number', required: false, description: '[jitter] Min offset seconds.' },
        maxOffsetSec: { type: 'number', required: false, description: '[jitter] Max offset seconds.' },
        daysOfWeek: { type: 'array', required: false, description: 'Allowed weekdays 0..6.' },
        prompt: { type: 'string', required: false, description: 'Updated agent prompt.' },
        command: { type: 'string', required: false, description: 'Updated shell command.' },
        timezone: { type: 'string', required: false, description: 'Updated IANA timezone.' },
      },
      output: { schema: { type: 'string' }, render: jsonRender },
      async execute(args: Record<string, any>) {
        await ensureReady();
        const id = String(args.id ?? '').trim();
        const existing = engine.store.getTask(id);
        if (!existing) {
          return JSON.stringify({ error: `Task not found: ${id}` });
        }

        if (args.reroll && args.mode === undefined && args.enabled === undefined && args.prompt === undefined && args.command === undefined && args.name === undefined) {
          const rerolled = await engine.rerollTask(id);
          return JSON.stringify({ updated: formatTaskSummary(rerolled) }, null, 2);
        }

        const patch: Record<string, unknown> = {};
        if (args.name !== undefined) patch.name = String(args.name);
        if (args.enabled !== undefined) patch.enabled = Boolean(args.enabled);
        if (args.timezone !== undefined) patch.timezone = String(args.timezone);
        if (args.reroll) patch.reroll = true;
        if (args.mode !== undefined) {
          patch.schedule = buildScheduleFromArgs(args);
        }
        if (args.prompt !== undefined && existing.target.kind === 'agent') {
          patch.target = { ...existing.target, prompt: String(args.prompt) };
        } else if (args.command !== undefined && existing.target.kind === 'command') {
          patch.target = { ...existing.target, command: String(args.command) };
        }

        const updated = await engine.updateTask(id, patch as never);
        return JSON.stringify({ updated: formatTaskSummary(updated) }, null, 2);
      },
    },
    {
      name: 'random_schedule_delete',
      description: 'Delete a randomized scheduled task by ID.',
      parameters: {
        id: { type: 'string', required: true, description: 'Task ID to delete.' },
      },
      output: { schema: { type: 'string' }, render: jsonRender },
      async execute(args: { id: string }) {
        await ensureReady();
        const deleted = await engine.deleteTask(String(args.id ?? '').trim());
        return JSON.stringify({ deleted, id: args.id });
      },
    },
    {
      name: 'random_schedule_run_now',
      description: 'Trigger a randomized scheduled task immediately for testing or on-demand execution.',
      parameters: {
        id: { type: 'string', required: true, description: 'Task ID to execute now.' },
      },
      output: { schema: { type: 'string' }, render: jsonRender },
      async execute(args: { id: string }) {
        await ensureReady();
        const run = await engine.runTaskNow(String(args.id ?? '').trim());
        return JSON.stringify({ started: run }, null, 2);
      },
    },
    {
      name: 'random_schedule_history',
      description: 'View recent execution history of randomized scheduled tasks.',
      parameters: {
        taskId: { type: 'string', required: false, description: 'Optional task ID filter.' },
        limit: { type: 'number', required: false, description: 'Max number of records (default 10, max 50).' },
      },
      output: { schema: { type: 'string' }, render: jsonRender },
      async execute(args: { taskId?: string; limit?: number } = {}) {
        await ensureReady();
        const limit = Math.min(50, Math.max(1, Number(args.limit) || 10));
        const records = engine.store.listHistory(args.taskId?.trim() || undefined, limit);
        return JSON.stringify({ count: records.length, records }, null, 2);
      },
    },
  ];
}

/**
 * Registers scheduler management tools onto `ctx.tools` (if mounted inside an agent/preset scope)
 * AND automatically attaches them to every active & newly created DSH agent whose context exposes `tools`.
 */
export function installAgentToolsBridge(params: {
  ctx: DshContext;
  engine: RandomSchedulerEngine;
  ensureReady: () => Promise<void>;
}): () => void {
  const { ctx, engine, ensureReady } = params;
  const specs = createSchedulerToolSpecs(engine, ensureReady);
  const disposers: Array<() => void> = [];
  const attachedScopes = new WeakSet<object>();

  const registerOntoToolsService = async (tools: DshToolRegistry, scopeLabel: string) => {
    if (attachedScopes.has(tools as object)) return;
    attachedScopes.add(tools as object);

    const defineTool = await resolveDefineTool();
    const localDisposers: Array<() => void> = [];
    for (const spec of specs) {
      try {
        const toolObj = defineTool ? defineTool(spec) : spec;
        const dispose = tools.register(toolObj);
        if (typeof dispose === 'function') {
          localDisposers.push(dispose);
        }
      } catch (err) {
        ctx.logger.warn(
          `[dsh-random-schedule] Failed to register tool ${String(spec.name)} (${scopeLabel}):`,
          err,
        );
      }
    }
    if (localDisposers.length > 0) {
      disposers.push(...localDisposers);
    }
    engine.recordLog('info', 'tools', `已注册 ${specs.length} 个随机定时管理 Agent 工具 (${scopeLabel})`);
  };

  const attachToContext = (targetCtx: DshContext | undefined, label: string) => {
    if (!targetCtx) return;
    const directTools = getOptionalService<DshToolRegistry>(targetCtx, 'tools');
    if (directTools && typeof directTools.register === 'function') {
      void registerOntoToolsService(directTools, label);
      return;
    }
    if (typeof targetCtx.inject === 'function') {
      try {
        const d = targetCtx.inject(['tools'], (toolCtx) => {
          const t = getOptionalService<DshToolRegistry>(toolCtx, 'tools');
          if (t && typeof t.register === 'function') {
            void registerOntoToolsService(t, label);
          }
        });
        if (typeof d === 'function') disposers.push(d);
      } catch {
        // ignore if context rejects late inject
      }
    }
  };

  // 1. Direct host/preset context (if `tools` is provided directly here)
  attachToContext(ctx, 'host');

  // 2. Attach to existing & future DSH agents
  const attachAgent = (agent: DshAgent | undefined) => {
    if (!agent?.ctx || agent.ctx === ctx) return;
    attachToContext(agent.ctx, `agent:${agent.id}`);
  };

  const attachExistingAgents = () => {
    const agents = getOptionalService<NonNullable<DshContext['agents']>>(ctx, 'agents');
    if (!agents || typeof agents.list !== 'function') return;
    for (const agent of agents.list()) {
      attachAgent(agent);
    }
  };

  attachExistingAgents();
  if (typeof ctx.inject === 'function') {
    const d = ctx.inject(['agents'], () => attachExistingAgents());
    if (typeof d === 'function') disposers.push(d);
  }
  if (typeof ctx.on === 'function') {
    disposers.push(
      ctx.on('agent/created', (payload: { agent?: DshAgent }) => {
        attachAgent(payload?.agent);
      }),
    );
  }

  return () => {
    for (const d of disposers.splice(0)) {
      try {
        d();
      } catch {
        // ignore
      }
    }
  };
}
