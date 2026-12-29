/**
 * Shared types for dsh-random-schedule (Host + Client UI + Agent Tools).
 */
export type ScheduleMode = 'window' | 'interval' | 'jitter';
export type TargetKind = 'agent' | 'command';
export type SessionMode = 'new' | 'reuse';
export type MisfirePolicy = 'skip' | 'run_once';
export type RunTrigger = 'scheduled' | 'manual' | 'misfire';
export type RunStatus = 'running' | 'success' | 'error' | 'timeout' | 'cancelled';
/** 0 = Sunday, 1 = Monday, ..., 6 = Saturday */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;
/**
 * Mode 1: Random time inside a daily/weekly time window.
 * Supports same-day (e.g. 09:00-11:30) and cross-midnight (e.g. 22:00-02:00).
 */
export interface WindowScheduleRule {
    mode: 'window';
    /** Start time in 24h "HH:mm" format */
    startTime: string;
    /** End time in 24h "HH:mm" format */
    endTime: string;
    /** Allowed weekdays (0=Sun..6=Sat); empty array means every day */
    daysOfWeek: Weekday[];
    /** Number of random executions per matching window (default 1, max 20) */
    runsPerWindow: number;
}
/**
 * Mode 2: Random interval loop between [minIntervalSec, maxIntervalSec],
 * with optional active days & active time window (to avoid quiet hours).
 */
export interface IntervalScheduleRule {
    mode: 'interval';
    /** Minimum wait in seconds (>= 5) */
    minIntervalSec: number;
    /** Maximum wait in seconds (>= minIntervalSec) */
    maxIntervalSec: number;
    /** Optional allowed weekdays; empty means every day */
    activeDaysOfWeek: Weekday[];
    /** Optional active hours start ("HH:mm"); leave empty for 24/7 */
    activeStartTime?: string;
    /** Optional active hours end ("HH:mm"); leave empty for 24/7 */
    activeEndTime?: string;
}
/**
 * Mode 3: Fixed base time + random jitter offset (can be negative for earlier or positive for later).
 */
export interface JitterScheduleRule {
    mode: 'jitter';
    /** Base time in 24h "HH:mm" format */
    baseTime: string;
    /** Allowed weekdays (0=Sun..6=Sat); empty means every day */
    daysOfWeek: Weekday[];
    /** Minimum random offset in seconds (can be negative, e.g. -600 = 10 min early) */
    minOffsetSec: number;
    /** Maximum random offset in seconds (e.g. 1800 = 30 min late) */
    maxOffsetSec: number;
}
export type ScheduleRule = WindowScheduleRule | IntervalScheduleRule | JitterScheduleRule;
export interface AgentTaskTarget {
    kind: 'agent';
    /** Prompt sent to the DeepSeek Harness agent; supports {{task.name}}, {{now}}, {{date}}, {{time}}, {{runCount}} */
    prompt: string;
    /** 'new' creates a fresh session every run; 'reuse' reuses targetSessionId or a persistent task-bound session */
    sessionMode: SessionMode;
    /** Optional explicit existing DSH session ID (e.g. an IM-bound session from dsh-imbot) */
    targetSessionId?: string;
    /** Optional workspace path override */
    workspacePath?: string;
    /** Optional agent preset ID override */
    presetId?: string;
    /** Optional LLM provider override */
    provider?: string;
    /** Optional LLM model override */
    model?: string;
    /** Execution timeout in seconds (default 300) */
    timeoutSec: number;
}
export interface CommandTaskTarget {
    kind: 'command';
    /** Shell command executed via child_process.spawn(..., { shell: true }) */
    command: string;
    /** Optional working directory */
    cwd?: string;
    /** Execution timeout in seconds (default 120) */
    timeoutSec: number;
    /** Optional extra environment variables */
    env?: Record<string, string>;
}
export type TaskTarget = AgentTaskTarget | CommandTaskTarget;
export interface RandomScheduleTask {
    id: string;
    name: string;
    description?: string;
    enabled: boolean;
    /** IANA timezone string, e.g. "Asia/Shanghai" */
    timezone: string;
    schedule: ScheduleRule;
    target: TaskTarget;
    /** Behavior when host was asleep/offline past nextRunAt */
    misfirePolicy: MisfirePolicy;
    /** Optional maximum total executions (0 or undefined = unlimited) */
    maxRuns?: number;
    /** Persisted session ID when target.kind === 'agent' && sessionMode === 'reuse' */
    boundSessionId?: string;
    /** Next scheduled random trigger epoch ms */
    nextRunAt?: number;
    /** Occurrence key (YYYY-MM-DD) associated with nextRunAt for window/jitter dedupe */
    nextOccurrenceKey?: string;
    /** Last executed window/day key (YYYY-MM-DD) */
    lastWindowKey?: string;
    /** Number of runs completed inside lastWindowKey */
    lastWindowRunCount?: number;
    /** Last execution timestamp (epoch ms) */
    lastRunAt?: number;
    lastStatus?: RunStatus;
    lastError?: string;
    runCount: number;
    createdAt: number;
    updatedAt: number;
}
export interface TaskInput {
    name: string;
    description?: string;
    enabled?: boolean;
    timezone?: string;
    schedule: ScheduleRule;
    target: TaskTarget;
    misfirePolicy?: MisfirePolicy;
    maxRuns?: number;
}
export interface TaskRunRecord {
    id: string;
    taskId: string;
    taskName: string;
    trigger: RunTrigger;
    scheduledAt?: number;
    startedAt: number;
    finishedAt?: number;
    durationMs?: number;
    status: RunStatus;
    targetKind: TargetKind;
    sessionId?: string;
    exitCode?: number | null;
    outputPreview?: string;
    error?: string;
}
export interface SchedulerLogEntry {
    time: number;
    level: 'info' | 'warn' | 'error';
    scope: string;
    message: string;
}
export interface RandomScheduleGlobalConfig {
    /** Global pause switch (keeps individual task enabled states intact) */
    paused: boolean;
    /** Default IANA timezone for newly created tasks */
    defaultTimezone: string;
    /** Default workspace path for Agent tasks */
    defaultWorkspace: string;
    /** Default agent preset ID for Agent tasks */
    defaultPreset: string;
    /** Maximum simultaneous task executions */
    maxConcurrentRuns: number;
    /** Maximum run history records retained on disk */
    maxHistoryEntries: number;
    /** Optional bearer token for /api/random-schedule REST API */
    adminToken: string;
}
export interface SchedulerStateSnapshot {
    config: RandomScheduleGlobalConfig;
    tasks: RandomScheduleTask[];
    activeRuns: TaskRunRecord[];
    history: TaskRunRecord[];
    logs: SchedulerLogEntry[];
    workspaces: Array<{
        id: string;
        path: string;
        title?: string;
    }>;
    presets: Array<{
        id: string;
        name?: string;
    }>;
    defaultModel?: {
        provider: string;
        model: string;
        reasoningEffort?: string;
    };
    serverNow: number;
}
/**
 * Structural DSH runtime interfaces (matching @deepseek-ai/dsh@0.2.2+ / 0.3.0+)
 * so dsh-random-schedule builds cleanly without hard compile-time coupling.
 */
export interface DshLogger {
    info(...args: unknown[]): void;
    warn(...args: unknown[]): void;
    error(...args: unknown[]): void;
    debug?(...args: unknown[]): void;
}
export interface DshContentBlock {
    type: string;
    text?: string;
    name?: string;
    arguments?: string;
    id?: string;
    [key: string]: unknown;
}
export interface DshUserMessage {
    id: string;
    role: 'user';
    content: DshContentBlock[];
    source: {
        kind: string;
        [key: string]: unknown;
    };
}
export interface DshSessionEventPayload {
    chunk?: {
        type: string;
        text?: string;
    };
    message?: {
        role?: string;
        content?: DshContentBlock[];
    };
    reason?: {
        kind: string;
        error?: {
            message: string;
            code?: string;
        };
    };
    [key: string]: unknown;
}
export interface DshSessionEvent extends DshSessionEventPayload {
    type: string;
    seq?: number;
    time?: number;
    data?: DshSessionEventPayload;
}
export interface DshSession {
    readonly id: string;
    readonly header?: {
        cwd?: string;
        agentPreset?: string;
    };
}
export interface DshAgent {
    readonly id: string;
    readonly status: 'idle' | 'running';
    readonly session: DshSession;
    readonly ctx: DshContext;
    readonly options?: {
        provider?: string;
        model?: string;
        maxTokens?: number;
    };
    cancel(cause: {
        kind: 'user' | 'disposed';
    } | {
        kind: 'hook';
        reason: string;
    }): void;
    whenIdle(): Promise<void>;
    followup(message: DshUserMessage): void;
    steer?(message: DshUserMessage): void;
}
export interface DshAgentHandle {
    agent: DshAgent;
    dispose(): Promise<void>;
}
export interface DshAgentRegistry {
    get(id: string): DshAgent | undefined;
    list(): DshAgent[];
    create(options: {
        sessionId: string;
        meta?: {
            cwd?: string;
            agentPreset?: string;
        };
        agentOptions?: {
            provider?: string;
            model?: string;
            maxTokens?: number;
        };
        setup?: (agentCtx: DshContext) => Promise<void> | void;
    }): Promise<DshAgentHandle>;
    resume(options: {
        resumeSessionId: string;
        agentOptions?: {
            provider?: string;
            model?: string;
            maxTokens?: number;
        };
        setup?: (agentCtx: DshContext) => Promise<void> | void;
    }): Promise<DshAgentHandle>;
}
export interface DshWorkspace {
    id: string;
    path: string;
    title?: string;
    attachSession?(sessionId: string): Promise<void>;
}
export interface DshWorkspaceRegistry {
    list(): DshWorkspace[];
    get(id: string): DshWorkspace | undefined;
    create(path: string, title?: string): Promise<DshWorkspace>;
}
export interface DshAgentPresets {
    defaultId?: string;
    list(): Promise<Array<{
        id: string;
        name?: string;
    }>>;
    resolve(id?: string): Promise<{
        id: string;
    }>;
    mount(agentCtx: DshContext, id?: string): Promise<unknown>;
}
export interface DshDefaultModelService {
    currentSelection(): {
        provider: string;
        model: string;
        reasoningEffort?: string;
    };
}
export interface DshToolRegistry {
    register(tool: unknown): (() => void) | void;
}
export type DshWebAuthPolicy = 'anonymous' | 'required' | 'deny';
export type DshWebAuthRule = DshWebAuthPolicy | ((request: {
    url: URL;
    method?: string;
}) => DshWebAuthPolicy);
export interface DshHttpServer {
    readonly host?: string;
    readonly port?: number;
    register(route: {
        kind: 'exact' | 'prefix';
        path: string;
        handler: (req: import('node:http').IncomingMessage, res: import('node:http').ServerResponse) => void | Promise<void>;
        auth?: DshWebAuthRule;
    }): () => void;
}
export interface DshContext {
    logger: DshLogger;
    agents?: DshAgentRegistry;
    sessions?: {
        get?(id: string): DshSession | undefined;
    };
    workspace?: DshWorkspaceRegistry;
    workspaceRegistry?: DshWorkspaceRegistry;
    agentPresets?: DshAgentPresets;
    agentDefaultModel?: DshDefaultModelService;
    tools?: DshToolRegistry;
    httpServer?: DshHttpServer;
    webServer?: DshHttpServer;
    get?<T = unknown>(name: string): T | undefined;
    effect(callback: () => (() => void) | void, label?: string): () => void;
    on(event: string, listener: (...args: any[]) => any): () => void;
    inject?(deps: string[], callback: (ctx: DshContext) => void): () => void;
}
