import type { DshWorkspaceRegistry, RandomScheduleTask } from '../shared/types.js';
/**
 * Cordis v4 safe optional-service reader:
 * When `ctx.get` exists, never fall back to `ctx[name]` directly because Cordis v4 throws without inject.
 */
export declare function getOptionalService<T>(ctx: {
    get?: <U = unknown>(name: string) => U | undefined;
} | undefined, name: string): T | undefined;
/** Resolve DSH workspace registry across versions (`workspaceRegistry` vs legacy `workspace`). */
export declare function getWorkspaceService(ctx: {
    get?: <U = unknown>(name: string) => U | undefined;
} | undefined): DshWorkspaceRegistry | undefined;
/** Constant-time string comparison. */
export declare function safeStringEqual(a: string, b: string): boolean;
/** Read full HTTP request body up to maxBytes. */
export declare function readHttpBody(req: import('node:http').IncomingMessage, maxBytes?: number): Promise<Buffer>;
/** Truncate long output previews cleanly while keeping head & tail context. */
export declare function truncatePreview(text: string, maxChars?: number): string;
/**
 * Expand lightweight template variables inside Agent prompts or command strings:
 *   {{task.id}}, {{task.name}}, {{now}}, {{date}}, {{time}}, {{scheduledAt}}, {{runCount}}, {{timezone}}
 */
export declare function renderTaskTemplate(template: string, task: RandomScheduleTask, nowMs: number, scheduledAt?: number): string;
