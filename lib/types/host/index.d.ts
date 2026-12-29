import type { DshContext } from '../shared/types.js';
import { RandomSchedulerEngine } from '../core/engine.js';
import { type RandomScheduleRpcResult } from '../core/rpc.js';
import { SchedulerStore } from '../core/store.js';
export declare const name = "dsh-random-schedule";
export interface PluginConfig {
    /** HTTP REST API fallback prefix (default: /api/random-schedule) */
    apiPrefix?: string;
    /** Custom storage directory override (default: $DSH_HOME/storages/random-schedule) */
    dataDir?: string;
    /** Automatically start scheduler loop on plugin mount (default: true) */
    autoStart?: boolean;
    /** Register AI-callable schedule management tools on DSH agents (default: true) */
    registerAgentTools?: boolean;
}
export declare const inject: string[];
/**
 * Runtime controller exposed for programmatic inspection and testing.
 */
export declare class RandomScheduleRuntime {
    private readonly ctx;
    private readonly config;
    readonly store: SchedulerStore;
    readonly engine: RandomSchedulerEngine;
    private started;
    private startPromise;
    private toolsDisposer;
    constructor(ctx: DshContext, config?: PluginConfig);
    ensureLoaded(): Promise<void>;
    start(): Promise<void>;
    handleRpc(endpoint: string, payload: unknown): Promise<RandomScheduleRpcResult>;
    mountConnectionRpc(connCtx: DshContext): () => void;
    mountHttpRoutes(httpCtx: DshContext): () => void;
    dispose(): Promise<void>;
}
/**
 * DeepSeek Harness Cordis plugin entry point.
 */
export declare function apply(ctx: DshContext, config?: PluginConfig): void;
export * from '../shared/types.js';
export * from '../shared/defaults.js';
export * from '../core/scheduler-math.js';
export { SchedulerStore } from '../core/store.js';
export { RandomSchedulerEngine } from '../core/engine.js';
export { executeTaskTarget, executeAgentTarget, executeCommandTarget } from '../core/executor.js';
export { createSchedulerToolSpecs, installAgentToolsBridge } from '../core/tools.js';
declare const _default: {
    name: string;
    inject: string[];
    apply: typeof apply;
};
export default _default;
