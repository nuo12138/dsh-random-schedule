import type { DshContext } from '../shared/types.js';
import type { RandomSchedulerEngine } from './engine.js';
/**
 * Create the 6 model-callable tools for managing randomized scheduled tasks from DSH chat.
 */
export declare function createSchedulerToolSpecs(engine: RandomSchedulerEngine, ensureReady: () => Promise<void>): Array<Record<string, unknown>>;
/**
 * Registers scheduler management tools onto `ctx.tools` (if mounted inside an agent/preset scope)
 * AND automatically attaches them to every active & newly created DSH agent whose context exposes `tools`.
 */
export declare function installAgentToolsBridge(params: {
    ctx: DshContext;
    engine: RandomSchedulerEngine;
    ensureReady: () => Promise<void>;
}): () => void;
