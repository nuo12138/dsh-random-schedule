import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import type {
  AgentTaskTarget,
  CommandTaskTarget,
  DshAgent,
  DshAgentHandle,
  DshContext,
  DshSession,
  DshSessionEvent,
  DshUserMessage,
  RandomScheduleGlobalConfig,
  RandomScheduleTask,
  RunStatus,
} from '../shared/types.js';
import { getOptionalService, getWorkspaceService, renderTaskTemplate, truncatePreview } from './utils.js';

export interface ExecutionOutcome {
  status: Exclude<RunStatus, 'running'>;
  sessionId?: string;
  boundSessionId?: string;
  exitCode?: number | null;
  outputPreview?: string;
  error?: string;
}

export interface ExecutionContext {
  ctx: DshContext;
  globalConfig: RandomScheduleGlobalConfig;
  task: RandomScheduleTask;
  scheduledAt?: number;
  signal: AbortSignal;
  onLog?: (level: 'info' | 'warn' | 'error', message: string) => void;
}

/**
 * Execute a task according to its target kind (`agent` or `command`).
 */
export async function executeTaskTarget(execCtx: ExecutionContext): Promise<ExecutionOutcome> {
  if (execCtx.task.target.kind === 'command') {
    return executeCommandTarget(execCtx, execCtx.task.target);
  }
  return executeAgentTarget(execCtx, execCtx.task.target);
}

/**
 * Execute a local shell command with timeout, AbortSignal, and bounded stdout/stderr capture.
 */
export async function executeCommandTarget(
  execCtx: ExecutionContext,
  target: CommandTaskTarget,
): Promise<ExecutionOutcome> {
  const nowMs = Date.now();
  const command = renderTaskTemplate(target.command, execCtx.task, nowMs, execCtx.scheduledAt).trim();
  if (!command) {
    return { status: 'error', error: '本地命令为空，无法执行' };
  }

  const cwdCandidate =
    target.cwd?.trim() ||
    execCtx.globalConfig.defaultWorkspace?.trim() ||
    getWorkspaceService(execCtx.ctx)?.list()?.[0]?.path ||
    process.cwd();
  const cwd = resolve(cwdCandidate);
  if (!existsSync(cwd)) {
    await mkdir(cwd, { recursive: true });
  }

  const timeoutMs = Math.max(5, target.timeoutSec || 120) * 1000;
  const maxCaptureBytes = 64 * 1024;

  return new Promise<ExecutionOutcome>((resolveOutcome) => {
    let stdout = '';
    let stderr = '';
    let settled = false;
    let timedOut = false;
    let aborted = false;

    const child = spawn(command, {
      shell: true,
      cwd,
      env: target.env ? { ...process.env, ...target.env } : process.env,
      windowsHide: true,
    });

    const killChild = () => {
      try {
        child.kill('SIGTERM');
      } catch {
        // ignore
      }
      setTimeout(() => {
        try {
          if (child.exitCode === null) child.kill('SIGKILL');
        } catch {
          // ignore
        }
      }, 2000).unref();
    };

    const timer = setTimeout(() => {
      timedOut = true;
      killChild();
    }, timeoutMs);

    const onAbort = () => {
      aborted = true;
      killChild();
    };
    if (execCtx.signal.aborted) {
      onAbort();
    } else {
      execCtx.signal.addEventListener('abort', onAbort, { once: true });
    }

    const cleanup = () => {
      clearTimeout(timer);
      execCtx.signal.removeEventListener('abort', onAbort);
    };

    const finish = (outcome: ExecutionOutcome) => {
      if (settled) return;
      settled = true;
      cleanup();
      resolveOutcome(outcome);
    };

    const appendBounded = (buf: string, chunk: Buffer | string): string => {
      if (buf.length >= maxCaptureBytes) return buf;
      const str = typeof chunk === 'string' ? chunk : chunk.toString('utf8');
      return (buf + str).slice(0, maxCaptureBytes);
    };

    child.stdout?.on('data', (chunk) => {
      stdout = appendBounded(stdout, chunk);
    });
    child.stderr?.on('data', (chunk) => {
      stderr = appendBounded(stderr, chunk);
    });

    child.on('error', (err) => {
      finish({
        status: 'error',
        exitCode: null,
        outputPreview: formatCommandOutput(stdout, stderr),
        error: err instanceof Error ? err.message : String(err),
      });
    });

    child.on('close', (code) => {
      const preview = formatCommandOutput(stdout, stderr);
      if (aborted) {
        finish({
          status: 'cancelled',
          exitCode: code,
          outputPreview: preview,
          error: '任务已被手动取消或插件停止',
        });
        return;
      }
      if (timedOut) {
        finish({
          status: 'timeout',
          exitCode: code,
          outputPreview: preview,
          error: `命令执行超时（>${Math.round(timeoutMs / 1000)}s）`,
        });
        return;
      }
      if (code === 0) {
        finish({
          status: 'success',
          exitCode: 0,
          outputPreview: preview || '(命令已退出，无输出)',
        });
      } else {
        finish({
          status: 'error',
          exitCode: code,
          outputPreview: preview,
          error: `命令退出码非零：${String(code)}`,
        });
      }
    });
  });
}

function formatCommandOutput(stdout: string, stderr: string): string {
  const parts: string[] = [];
  if (stdout.trim()) parts.push(stdout.trim());
  if (stderr.trim()) parts.push(`[stderr]\n${stderr.trim()}`);
  return truncatePreview(parts.join('\n\n'), 4000);
}

/**
 * Execute a DeepSeek Harness Agent prompt task.
 * Supports creating a fresh session each run or reusing an explicit/bound session.
 */
export async function executeAgentTarget(
  execCtx: ExecutionContext,
  target: AgentTaskTarget,
): Promise<ExecutionOutcome> {
  const { ctx, task, globalConfig, signal } = execCtx;
  const agents = getOptionalService<NonNullable<DshContext['agents']>>(ctx, 'agents');
  if (!agents) {
    return { status: 'error', error: 'DSH agents 服务不可用（ctx.agents 未挂载）' };
  }

  const nowMs = Date.now();
  const promptText = renderTaskTemplate(target.prompt, task, nowMs, execCtx.scheduledAt).trim();
  if (!promptText) {
    return { status: 'error', error: 'Agent Prompt 为空，无法执行' };
  }

  const workspaceSvc = getWorkspaceService(ctx);
  const presetsSvc = getOptionalService<NonNullable<DshContext['agentPresets']>>(ctx, 'agentPresets');
  const defaultModelSvc = getOptionalService<NonNullable<DshContext['agentDefaultModel']>>(
    ctx,
    'agentDefaultModel',
  );

  const cwdCandidate =
    target.workspacePath?.trim() ||
    globalConfig.defaultWorkspace?.trim() ||
    workspaceSvc?.list()?.[0]?.path ||
    process.cwd();
  const cwd = resolve(cwdCandidate);
  if (!existsSync(cwd)) {
    await mkdir(cwd, { recursive: true });
  }

  const presetId = target.presetId?.trim() || globalConfig.defaultPreset?.trim() || undefined;
  const defaultSel = defaultModelSvc?.currentSelection();
  const provider = target.provider?.trim() || defaultSel?.provider;
  const model = target.model?.trim() || defaultSel?.model;
  const agentOptions = {
    ...(provider ? { provider } : {}),
    ...(model ? { model } : {}),
  };

  let composedPresetId: string | undefined;
  let presetSetup: ((agentCtx: DshContext) => Promise<void>) | undefined;
  if (presetsSvc) {
    try {
      const resolved = await presetsSvc.resolve(presetId);
      composedPresetId = resolved.id;
      presetSetup = async (agentCtx) => {
        await presetsSvc.mount(agentCtx, resolved.id);
      };
    } catch (err) {
      execCtx.onLog?.('warn', `解析 Preset 失败，回退默认组合: ${String(err)}`);
    }
  }

  let agent: DshAgent;
  let ownedHandle: DshAgentHandle | undefined;
  let sessionId = '';
  let newBoundSessionId: string | undefined;

  try {
    if (target.sessionMode === 'reuse') {
      const candidateSessionId = target.targetSessionId?.trim() || task.boundSessionId?.trim();
      if (candidateSessionId) {
        const live = agents.get(candidateSessionId);
        if (live) {
          agent = live;
          sessionId = live.id;
        } else {
          try {
            ownedHandle = await agents.resume({
              resumeSessionId: candidateSessionId,
              agentOptions,
              setup: presetSetup,
            });
            agent = ownedHandle.agent;
            sessionId = agent.id;
          } catch (err) {
            execCtx.onLog?.(
              'warn',
              `无法恢复复用会话 ${candidateSessionId}，将创建新会话: ${String(err)}`,
            );
            const created = await createFreshAgent(agents, workspaceSvc, cwd, task.id, composedPresetId, agentOptions, presetSetup);
            ownedHandle = created.handle;
            agent = created.handle.agent;
            sessionId = created.sessionId;
            if (!target.targetSessionId?.trim()) {
              newBoundSessionId = sessionId;
            }
          }
        }
      } else {
        const created = await createFreshAgent(agents, workspaceSvc, cwd, task.id, composedPresetId, agentOptions, presetSetup);
        ownedHandle = created.handle;
        agent = created.handle.agent;
        sessionId = created.sessionId;
        newBoundSessionId = sessionId;
      }
    } else {
      const created = await createFreshAgent(agents, workspaceSvc, cwd, task.id, composedPresetId, agentOptions, presetSetup);
      ownedHandle = created.handle;
      agent = created.handle.agent;
      sessionId = created.sessionId;
    }
  } catch (err) {
    return {
      status: 'error',
      error: `创建/恢复 DSH Agent 失败: ${err instanceof Error ? err.message : String(err)}`,
    };
  }

  // Capture output while the turn executes
  const textChunks: string[] = [];
  let stepReceivedDelta = false;
  let turnError: string | undefined;
  let timedOut = false;
  let aborted = false;
  const seenSeqs = new Set<number>();
  const disposers: Array<() => void> = [];

  const handleSessionEvent = (session: DshSession, event: DshSessionEvent) => {
    if (!session || session.id !== sessionId) return;
    if (typeof event.seq === 'number') {
      if (seenSeqs.has(event.seq)) return;
      seenSeqs.add(event.seq);
    }
    const data = event.data ?? event;
    if (event.type === 'step/start') {
      stepReceivedDelta = false;
      if (textChunks.length > 0) textChunks.push('\n\n');
    } else if (event.type === 'assistant/chunk' && data.chunk?.type === 'text-delta' && data.chunk.text) {
      stepReceivedDelta = true;
      textChunks.push(data.chunk.text);
    } else if (event.type === 'assistant/message') {
      if (!stepReceivedDelta) {
        const blocks = data.message?.content ?? [];
        const texts = blocks
          .filter((b) => b.type === 'text' && typeof b.text === 'string')
          .map((b) => b.text as string)
          .filter(Boolean);
        if (texts.length > 0) {
          textChunks.push(texts.join('\n'));
        }
      }
    } else if (event.type === 'turn/end') {
      const reason = data.reason;
      if (reason?.kind === 'error') {
        const code = reason.error?.code ? `[${reason.error.code}] ` : '';
        turnError = `${code}${reason.error?.message || '模型调用失败'}`;
      } else if (reason?.kind === 'aborted') {
        turnError = turnError || '任务已中止';
      } else if (reason?.kind === 'blocked') {
        turnError = '请求被拦截或拒绝';
      }
    }
  };

  const handleStreamFrame = (payload: { frame?: any }) => {
    const frame = payload?.frame;
    if (!frame || frame.type !== 'chunk' || frame.chunk?.type !== 'text-delta') return;
    if (typeof frame.attemptId === 'string') {
      const colon = frame.attemptId.lastIndexOf(':');
      const sid = colon > 0 ? frame.attemptId.slice(0, colon) : frame.attemptId;
      if (sid !== sessionId) return;
    }
    if (typeof frame.chunk.text === 'string') {
      stepReceivedDelta = true;
      textChunks.push(frame.chunk.text);
    }
  };

  const handleAgentError = (payload: { agent?: DshAgent; error?: unknown }) => {
    const sid = payload?.agent?.id ?? payload?.agent?.session?.id;
    if (sid && sid !== sessionId) return;
    turnError = payload?.error instanceof Error ? payload.error.message : String(payload?.error ?? 'Agent 异常');
  };

  const listenOn = (targetCtx?: DshContext) => {
    if (!targetCtx || typeof targetCtx.on !== 'function') return;
    try {
      disposers.push(targetCtx.on('session/event', handleSessionEvent));
      disposers.push(targetCtx.on('agent/assistant-stream', handleStreamFrame));
      disposers.push(targetCtx.on('agent/error', handleAgentError));
    } catch {
      // ignore if listener registration not supported
    }
  };

  listenOn(ctx);
  if (agent.ctx && agent.ctx !== ctx) {
    listenOn(agent.ctx);
  }

  const timeoutMs = Math.max(15, target.timeoutSec || 300) * 1000;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const onAbort = () => {
    aborted = true;
    try {
      agent.cancel({ kind: 'user' });
    } catch {
      // ignore
    }
  };
  if (signal.aborted) {
    onAbort();
  } else {
    signal.addEventListener('abort', onAbort, { once: true });
  }

  try {
    // If reused agent is currently busy, wait briefly for it to settle before sending followup
    if (agent.status === 'running') {
      await Promise.race([
        agent.whenIdle(),
        new Promise<void>((r) => setTimeout(r, 15_000)),
      ]);
    }

    const message: DshUserMessage = Object.freeze({
      id: `randsched-${randomUUID()}`,
      role: 'user' as const,
      content: [{ type: 'text', text: promptText }],
      source: {
        kind: 'user',
        plugin: 'dsh-random-schedule',
        taskId: task.id,
        taskName: task.name,
      },
    });

    const timeoutPromise = new Promise<'timeout'>((resolveTimeout) => {
      timer = setTimeout(() => {
        timedOut = true;
        try {
          agent.cancel({ kind: 'hook', reason: 'dsh-random-schedule timeout' });
        } catch {
          // ignore
        }
        resolveTimeout('timeout');
      }, timeoutMs);
    });

    agent.followup(message);
    await Promise.race([agent.whenIdle().then(() => 'done' as const), timeoutPromise]);
  } catch (err) {
    turnError = err instanceof Error ? err.message : String(err);
  } finally {
    if (timer) clearTimeout(timer);
    signal.removeEventListener('abort', onAbort);
    for (const d of disposers) {
      try {
        d();
      } catch {
        // ignore
      }
    }
    if (ownedHandle) {
      await ownedHandle.dispose().catch(() => {});
    }
  }

  const preview = truncatePreview(textChunks.join(''), 4000);

  if (aborted) {
    return {
      status: 'cancelled',
      sessionId,
      boundSessionId: newBoundSessionId,
      outputPreview: preview,
      error: '任务已被取消',
    };
  }
  if (timedOut) {
    return {
      status: 'timeout',
      sessionId,
      boundSessionId: newBoundSessionId,
      outputPreview: preview,
      error: `Agent 执行超时（>${Math.round(timeoutMs / 1000)}s）`,
    };
  }
  if (turnError) {
    return {
      status: 'error',
      sessionId,
      boundSessionId: newBoundSessionId,
      outputPreview: preview,
      error: turnError,
    };
  }

  return {
    status: 'success',
    sessionId,
    boundSessionId: newBoundSessionId,
    outputPreview: preview || '(Agent 已完成回合)',
  };
}

async function createFreshAgent(
  agents: NonNullable<DshContext['agents']>,
  workspaceSvc: ReturnType<typeof getWorkspaceService>,
  cwd: string,
  taskId: string,
  agentPreset: string | undefined,
  agentOptions: { provider?: string; model?: string },
  setup: ((agentCtx: DshContext) => Promise<void>) | undefined,
): Promise<{ handle: DshAgentHandle; sessionId: string }> {
  let workspaceEntity: import('../shared/types.js').DshWorkspace | undefined;
  if (workspaceSvc) {
    try {
      workspaceEntity = await workspaceSvc.create(cwd);
    } catch {
      // non-fatal
    }
  }
  const effectiveCwd = workspaceEntity?.path || cwd;
  const safePrefix = taskId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 10) || 'task';
  const sessionId = `rsched-${safePrefix}-${randomUUID().slice(0, 10)}`;

  const handle = await agents.create({
    sessionId,
    meta: {
      cwd: effectiveCwd,
      ...(agentPreset ? { agentPreset } : {}),
    },
    agentOptions,
    setup,
  });

  if (workspaceEntity && typeof workspaceEntity.attachSession === 'function') {
    await workspaceEntity.attachSession(sessionId).catch(() => {});
  }

  return { handle, sessionId };
}
