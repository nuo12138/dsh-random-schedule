import { timingSafeEqual } from 'node:crypto';
import type { DshWorkspaceRegistry, RandomScheduleTask } from '../shared/types.js';
import { getZonedDateParts, resolveTimezone } from './scheduler-math.js';

/**
 * Cordis v4 safe optional-service reader:
 * When `ctx.get` exists, never fall back to `ctx[name]` directly because Cordis v4 throws without inject.
 */
export function getOptionalService<T>(
  ctx: { get?: <U = unknown>(name: string) => U | undefined } | undefined,
  name: string,
): T | undefined {
  if (!ctx) return undefined;
  if (typeof ctx.get === 'function') {
    return ctx.get<T>(name);
  }
  try {
    return (ctx as Record<string, unknown>)[name] as T | undefined;
  } catch {
    return undefined;
  }
}

/** Resolve DSH workspace registry across versions (`workspaceRegistry` vs legacy `workspace`). */
export function getWorkspaceService(
  ctx: { get?: <U = unknown>(name: string) => U | undefined } | undefined,
): DshWorkspaceRegistry | undefined {
  return (
    getOptionalService<DshWorkspaceRegistry>(ctx, 'workspaceRegistry') ??
    getOptionalService<DshWorkspaceRegistry>(ctx, 'workspace')
  );
}

/** Constant-time string comparison. */
export function safeStringEqual(a: string, b: string): boolean {
  const ba = Buffer.from(a, 'utf8');
  const bb = Buffer.from(b, 'utf8');
  if (ba.length !== bb.length) return false;
  return timingSafeEqual(ba, bb);
}

/** Read full HTTP request body up to maxBytes. */
export async function readHttpBody(
  req: import('node:http').IncomingMessage,
  maxBytes = 2 * 1024 * 1024,
): Promise<Buffer> {
  const chunks: Buffer[] = [];
  let total = 0;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    total += buf.length;
    if (total > maxBytes) {
      throw new Error('Request payload too large');
    }
    chunks.push(buf);
  }
  return Buffer.concat(chunks);
}

/** Truncate long output previews cleanly while keeping head & tail context. */
export function truncatePreview(text: string, maxChars = 4000): string {
  const trimmed = text.trim();
  if (trimmed.length <= maxChars) return trimmed;
  const headLen = Math.floor(maxChars * 0.7);
  const tailLen = maxChars - headLen - 40;
  return `${trimmed.slice(0, headLen)}\n\n... [已截断 ${trimmed.length - headLen - tailLen} 字符] ...\n\n${trimmed.slice(trimmed.length - tailLen)}`;
}

/**
 * Expand lightweight template variables inside Agent prompts or command strings:
 *   {{task.id}}, {{task.name}}, {{now}}, {{date}}, {{time}}, {{scheduledAt}}, {{runCount}}, {{timezone}}
 */
export function renderTaskTemplate(
  template: string,
  task: RandomScheduleTask,
  nowMs: number,
  scheduledAt?: number,
): string {
  const tz = resolveTimezone(task.timezone);
  const p = getZonedDateParts(nowMs, tz);
  const dateStr = `${String(p.year).padStart(4, '0')}-${String(p.month).padStart(2, '0')}-${String(p.day).padStart(2, '0')}`;
  const timeStr = `${String(p.hour).padStart(2, '0')}:${String(p.minute).padStart(2, '0')}:${String(p.second).padStart(2, '0')}`;
  const nowIso = new Date(nowMs).toISOString();
  const scheduledIso = scheduledAt ? new Date(scheduledAt).toISOString() : nowIso;

  const vars: Record<string, string> = {
    'task.id': task.id,
    'task.name': task.name,
    now: `${dateStr} ${timeStr}`,
    iso: nowIso,
    date: dateStr,
    time: timeStr,
    timezone: tz,
    scheduledAt: scheduledIso,
    runCount: String(task.runCount + 1),
  };

  return template.replace(/\{\{\s*([a-zA-Z0-9_.]+)\s*\}\}/g, (full, key: string) => {
    return key in vars ? vars[key] : full;
  });
}
