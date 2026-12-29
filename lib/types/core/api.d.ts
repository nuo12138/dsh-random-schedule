import type { DshContext } from '../shared/types.js';
import type { RandomSchedulerEngine } from './engine.js';
/**
 * Mounts `/api/random-schedule/*` REST fallback routes onto DSH's `ctx.webServer` / `ctx.httpServer`.
 */
export declare function registerSchedulerHttpRoutes(params: {
    ctx: DshContext;
    prefix: string;
    engine: RandomSchedulerEngine;
    ensureReady: () => Promise<void>;
}): () => void;
