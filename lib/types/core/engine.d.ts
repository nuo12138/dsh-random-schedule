import type { DshContext, RandomScheduleGlobalConfig, RandomScheduleTask, SchedulerLogEntry, SchedulerStateSnapshot, TaskInput, TaskRunRecord } from '../shared/types.js';
import { executeTaskTarget } from './executor.js';
import { type RandomFloatFn } from './scheduler-math.js';
import type { SchedulerStore } from './store.js';
export type TaskExecutorFn = typeof executeTaskTarget;
export declare class RandomSchedulerEngine {
    private readonly ctx;
    readonly store: SchedulerStore;
    private readonly activeRuns;
    private readonly activeByTask;
    private readonly logs;
    private timer;
    private started;
    private tickInFlight;
    private readonly now;
    private readonly rng;
    private readonly executor;
    constructor(ctx: DshContext, store: SchedulerStore, options?: {
        now?: () => number;
        rng?: RandomFloatFn;
        executor?: TaskExecutorFn;
    });
    recordLog(level: 'info' | 'warn' | 'error', scope: string, message: string): void;
    getLogs(): SchedulerLogEntry[];
    getActiveRuns(): TaskRunRecord[];
    start(): Promise<void>;
    stop(): Promise<void>;
    private reconcileSchedulesOnStartup;
    private armTimer;
    /** Inspect due tasks and dispatch them (respecting concurrency & misfire policies). */
    tick(): Promise<void>;
    private launchRun;
    private executeAndFinalize;
    createTask(input: TaskInput): Promise<RandomScheduleTask>;
    updateTask(id: string, patch: Partial<TaskInput> & {
        reroll?: boolean;
    }): Promise<RandomScheduleTask>;
    deleteTask(id: string): Promise<boolean>;
    toggleTask(id: string, enabled: boolean): Promise<RandomScheduleTask>;
    rerollTask(id: string): Promise<RandomScheduleTask>;
    runTaskNow(id: string): Promise<TaskRunRecord>;
    cancelRun(runId: string): boolean;
    updateGlobalConfig(patch: Partial<RandomScheduleGlobalConfig>): Promise<RandomScheduleGlobalConfig>;
    previewRule(schedule: RandomScheduleTask['schedule'], timezone?: string, count?: number): {
        timestamp: number;
        iso: string;
        localLabel: string;
        occurrenceKey?: string;
    }[];
    getStateSnapshot(): Promise<SchedulerStateSnapshot>;
}
