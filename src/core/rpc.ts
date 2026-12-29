import type {
  DshContext,
  RandomScheduleGlobalConfig,
  ScheduleRule,
  TaskInput,
} from '../shared/types.js';
import type { RandomSchedulerEngine } from './engine.js';

export type RandomScheduleRpcResult =
  | { ok: true; value: unknown }
  | {
      ok: false;
      error: { code: 'internal' | 'bad-request'; message: string; details: Record<string, unknown> };
    };

function ok(value: unknown): RandomScheduleRpcResult {
  return { ok: true, value };
}

function fail(
  message: string,
  code: 'internal' | 'bad-request' = 'internal',
): RandomScheduleRpcResult {
  return { ok: false, error: { code, message, details: {} } };
}

/**
 * Transport-agnostic RPC dispatcher shared by:
 * - `ctx.connection.rpc.handle('/random-schedule', ...)` (DSH Web & Desktop Electron)
 * - `ctx.connection.fetch.register('/api/random-schedule.rpc', ...)` (DSH 0.2.2+ fetch router)
 */
export async function dispatchRandomScheduleRpc(params: {
  ctx: DshContext;
  engine: RandomSchedulerEngine;
  ensureReady: () => Promise<void>;
  endpoint: string;
  payload: unknown;
}): Promise<RandomScheduleRpcResult> {
  const { ctx, engine, ensureReady, endpoint } = params;
  const body = (
    params.payload && typeof params.payload === 'object' ? params.payload : {}
  ) as Record<string, any>;

  try {
    await ensureReady();

    switch (endpoint) {
      case 'state': {
        return ok(await engine.getStateSnapshot());
      }

      case 'config.update': {
        const updated = await engine.updateGlobalConfig(body as Partial<RandomScheduleGlobalConfig>);
        return ok(updated);
      }

      case 'task.create': {
        const created = await engine.createTask(body as TaskInput);
        return ok(created);
      }

      case 'task.update': {
        const id = String(body.id ?? '').trim();
        if (!id) return fail('id is required', 'bad-request');
        const patch = (body.patch && typeof body.patch === 'object' ? body.patch : body) as Partial<TaskInput> & {
          reroll?: boolean;
        };
        const updated = await engine.updateTask(id, patch);
        return ok(updated);
      }

      case 'task.delete': {
        const id = String(body.id ?? '').trim();
        if (!id) return fail('id is required', 'bad-request');
        const deleted = await engine.deleteTask(id);
        return ok({ deleted });
      }

      case 'task.toggle': {
        const id = String(body.id ?? '').trim();
        if (!id) return fail('id is required', 'bad-request');
        const updated = await engine.toggleTask(id, Boolean(body.enabled));
        return ok(updated);
      }

      case 'task.reroll': {
        const id = String(body.id ?? '').trim();
        if (!id) return fail('id is required', 'bad-request');
        const updated = await engine.rerollTask(id);
        return ok(updated);
      }

      case 'task.run': {
        const id = String(body.id ?? '').trim();
        if (!id) return fail('id is required', 'bad-request');
        const run = await engine.runTaskNow(id);
        return ok(run);
      }

      case 'run.cancel': {
        const runId = String(body.runId ?? '').trim();
        if (!runId) return fail('runId is required', 'bad-request');
        const cancelled = engine.cancelRun(runId);
        return ok({ cancelled });
      }

      case 'history.clear': {
        const taskId = body.taskId ? String(body.taskId).trim() : undefined;
        const removed = await engine.store.clearHistory(taskId);
        return ok({ removed });
      }

      case 'schedule.preview': {
        const schedule = body.schedule as ScheduleRule;
        const timezone = body.timezone ? String(body.timezone) : undefined;
        const count = Number(body.count) || 5;
        const runs = engine.previewRule(schedule, timezone, count);
        return ok({ runs });
      }

      default:
        return fail(`Unknown RPC endpoint: ${endpoint}`, 'bad-request');
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    ctx.logger.error(`[dsh-random-schedule] RPC error (${endpoint}):`, err);
    return fail(msg, 'bad-request');
  }
}
