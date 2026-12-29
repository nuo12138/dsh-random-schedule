import type { DshContext } from '../shared/types.js';
import type { RandomSchedulerEngine } from './engine.js';
export type RandomScheduleRpcResult = {
    ok: true;
    value: unknown;
} | {
    ok: false;
    error: {
        code: 'internal' | 'bad-request';
        message: string;
        details: Record<string, unknown>;
    };
};
/**
 * Transport-agnostic RPC dispatcher shared by:
 * - `ctx.connection.rpc.handle('/random-schedule', ...)` (DSH Web & Desktop Electron)
 * - `ctx.connection.fetch.register('/api/random-schedule.rpc', ...)` (DSH 0.2.2+ fetch router)
 */
export declare function dispatchRandomScheduleRpc(params: {
    ctx: DshContext;
    engine: RandomSchedulerEngine;
    ensureReady: () => Promise<void>;
    endpoint: string;
    payload: unknown;
}): Promise<RandomScheduleRpcResult>;
