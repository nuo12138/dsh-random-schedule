import type { AgentTaskTarget, CommandTaskTarget, DshContext, RandomScheduleGlobalConfig, RandomScheduleTask, RunStatus } from '../shared/types.js';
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
export declare function executeTaskTarget(execCtx: ExecutionContext): Promise<ExecutionOutcome>;
/**
 * Execute a local shell command with timeout, AbortSignal, and bounded stdout/stderr capture.
 */
export declare function executeCommandTarget(execCtx: ExecutionContext, target: CommandTaskTarget): Promise<ExecutionOutcome>;
/**
 * Execute a DeepSeek Harness Agent prompt task.
 * Supports creating a fresh session each run or reusing an explicit/bound session.
 */
export declare function executeAgentTarget(execCtx: ExecutionContext, target: AgentTaskTarget): Promise<ExecutionOutcome>;
