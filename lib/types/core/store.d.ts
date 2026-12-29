import type { RandomScheduleGlobalConfig, RandomScheduleTask, TaskRunRecord } from '../shared/types.js';
export interface PersistedSchedulerState {
    version: 1;
    config: RandomScheduleGlobalConfig;
    tasks: RandomScheduleTask[];
    history: TaskRunRecord[];
}
/** Resolve default $DSH_HOME/storages/random-schedule directory. */
export declare function resolveSchedulerDataDir(customDir?: string): string;
export declare class SchedulerStore {
    readonly dataDir: string;
    readonly stateFile: string;
    private state;
    private writeQueue;
    constructor(dataDir?: string);
    load(): Promise<PersistedSchedulerState>;
    getConfig(): RandomScheduleGlobalConfig;
    updateConfig(patch: Partial<RandomScheduleGlobalConfig>): Promise<RandomScheduleGlobalConfig>;
    listTasks(): RandomScheduleTask[];
    getTask(id: string): RandomScheduleTask | undefined;
    upsertTask(task: RandomScheduleTask): Promise<RandomScheduleTask>;
    deleteTask(id: string): Promise<boolean>;
    listHistory(taskId?: string, limit?: number): TaskRunRecord[];
    recordRun(record: TaskRunRecord): Promise<void>;
    clearHistory(taskId?: string): Promise<number>;
    private trimHistory;
    private save;
}
