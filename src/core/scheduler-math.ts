import { randomInt } from 'node:crypto';
import { clampInt, normalizeWeekdays } from '../shared/defaults.js';
import type {
  IntervalScheduleRule,
  JitterScheduleRule,
  RandomScheduleTask,
  ScheduleRule,
  Weekday,
  WindowScheduleRule,
} from '../shared/types.js';

export type RandomFloatFn = () => number;

/** Cryptographically uniform float in [0, 1). */
export function cryptoRandomFloat(): number {
  return randomInt(0, 0x1_0000_0000) / 0x1_0000_0000;
}

export interface TimeOfDay {
  hour: number;
  minute: number;
}

export interface ZonedDateParts {
  year: number;
  month: number; // 1..12
  day: number; // 1..31
  hour: number; // 0..23
  minute: number; // 0..59
  second: number; // 0..59
  weekday: Weekday; // 0..6
}

export interface NextRunResult {
  /** Epoch milliseconds for the next randomized run */
  nextRunAt: number;
  /** Occurrence / window key ("YYYY-MM-DD") for deduplication */
  occurrenceKey?: string;
}

const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;
const formatterCache = new Map<string, Intl.DateTimeFormat>();

function getFormatter(timeZone: string): Intl.DateTimeFormat {
  let fmt = formatterCache.get(timeZone);
  if (!fmt) {
    fmt = new Intl.DateTimeFormat('en-US', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      weekday: 'short',
      hourCycle: 'h23',
    });
    formatterCache.set(timeZone, fmt);
  }
  return fmt;
}

const SHORT_WEEKDAY_MAP: Record<string, Weekday> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

export function isValidTimezone(tz: string): boolean {
  if (!tz || typeof tz !== 'string') return false;
  try {
    getFormatter(tz);
    return true;
  } catch {
    return false;
  }
}

export function resolveTimezone(tz?: string): string {
  if (tz && isValidTimezone(tz.trim())) return tz.trim();
  try {
    const local = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (local && isValidTimezone(local)) return local;
  } catch {
    // fallback
  }
  return 'UTC';
}

export function parseTimeOfDay(value: string): TimeOfDay {
  const trimmed = String(value ?? '').trim();
  const match = trimmed.match(TIME_RE);
  if (!match) {
    throw new Error(`Invalid time format "${value}", expected HH:mm (00:00 - 23:59)`);
  }
  return { hour: Number(match[1]), minute: Number(match[2]) };
}

export function getZonedDateParts(epochMs: number, timeZone: string): ZonedDateParts {
  const parts = getFormatter(timeZone).formatToParts(new Date(epochMs));
  let year = 1970;
  let month = 1;
  let day = 1;
  let hour = 0;
  let minute = 0;
  let second = 0;
  let weekday: Weekday = 0;

  for (const p of parts) {
    switch (p.type) {
      case 'year':
        year = Number(p.value);
        break;
      case 'month':
        month = Number(p.value);
        break;
      case 'day':
        day = Number(p.value);
        break;
      case 'hour':
        hour = Number(p.value) % 24;
        break;
      case 'minute':
        minute = Number(p.value);
        break;
      case 'second':
        second = Number(p.value);
        break;
      case 'weekday':
        weekday = SHORT_WEEKDAY_MAP[p.value] ?? 0;
        break;
    }
  }
  return { year, month, day, hour, minute, second, weekday };
}

export function formatDateKey(year: number, month: number, day: number): string {
  return `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function addCalendarDays(
  year: number,
  month: number,
  day: number,
  deltaDays: number,
): { year: number; month: number; day: number; weekday: Weekday } {
  const dt = new Date(Date.UTC(year, month - 1, day + deltaDays, 12, 0, 0));
  return {
    year: dt.getUTCFullYear(),
    month: dt.getUTCMonth() + 1,
    day: dt.getUTCDate(),
    weekday: dt.getUTCDay() as Weekday,
  };
}

/**
 * Convert local wall-clock time in an IANA timezone to UTC epoch ms.
 * Uses 2-pass offset refinement to stay accurate across DST transitions.
 */
export function zonedToUtcMs(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  second: number,
  timeZone: string,
): number {
  const desiredUtcWall = Date.UTC(year, month - 1, day, hour, minute, second);
  let guess = desiredUtcWall;
  for (let i = 0; i < 3; i++) {
    const actual = getZonedDateParts(guess, timeZone);
    const actualUtcWall = Date.UTC(
      actual.year,
      actual.month - 1,
      actual.day,
      actual.hour,
      actual.minute,
      actual.second,
    );
    const diff = actualUtcWall - desiredUtcWall;
    if (diff === 0) break;
    guess -= diff;
  }
  return guess;
}

function randomIntInclusive(min: number, max: number, rng: RandomFloatFn): number {
  if (max <= min) return min;
  const r = Math.min(0.999999999999, Math.max(0, rng()));
  return min + Math.floor(r * (max - min + 1));
}

function weekdayAllowed(weekday: Weekday, allowed: Weekday[]): boolean {
  return allowed.length === 0 || allowed.includes(weekday);
}

/**
 * Validate and normalize a ScheduleRule before saving or computing.
 */
export function normalizeAndValidateRule(rule: ScheduleRule): ScheduleRule {
  if (!rule || typeof rule !== 'object') {
    throw new Error('Schedule rule is required');
  }

  if (rule.mode === 'window') {
    parseTimeOfDay(rule.startTime);
    parseTimeOfDay(rule.endTime);
    return {
      mode: 'window',
      startTime: rule.startTime.trim(),
      endTime: rule.endTime.trim(),
      daysOfWeek: normalizeWeekdays(rule.daysOfWeek),
      runsPerWindow: clampInt(rule.runsPerWindow, 1, 20, 1),
    };
  }

  if (rule.mode === 'interval') {
    const minIntervalSec = clampInt(rule.minIntervalSec, 5, 30 * 86400, 1800);
    const maxIntervalSec = clampInt(rule.maxIntervalSec, minIntervalSec, 30 * 86400, Math.max(minIntervalSec, 7200));
    const activeStartTime = rule.activeStartTime?.trim() || undefined;
    const activeEndTime = rule.activeEndTime?.trim() || undefined;
    if ((activeStartTime && !activeEndTime) || (!activeStartTime && activeEndTime)) {
      throw new Error('Active hours require both activeStartTime and activeEndTime');
    }
    if (activeStartTime && activeEndTime) {
      parseTimeOfDay(activeStartTime);
      parseTimeOfDay(activeEndTime);
    }
    return {
      mode: 'interval',
      minIntervalSec,
      maxIntervalSec,
      activeDaysOfWeek: normalizeWeekdays(rule.activeDaysOfWeek),
      activeStartTime,
      activeEndTime,
    };
  }

  if (rule.mode === 'jitter') {
    parseTimeOfDay(rule.baseTime);
    const minOffsetSec = clampInt(rule.minOffsetSec, -12 * 3600, 12 * 3600, 0);
    const maxOffsetSec = clampInt(rule.maxOffsetSec, minOffsetSec, 12 * 3600, Math.max(minOffsetSec, 1800));
    return {
      mode: 'jitter',
      baseTime: rule.baseTime.trim(),
      daysOfWeek: normalizeWeekdays(rule.daysOfWeek),
      minOffsetSec,
      maxOffsetSec,
    };
  }

  throw new Error(`Unsupported schedule mode: ${String((rule as { mode?: unknown }).mode)}`);
}

function getWindowBounds(
  year: number,
  month: number,
  day: number,
  start: TimeOfDay,
  end: TimeOfDay,
  timeZone: string,
): { startMs: number; endMs: number } {
  const startMs = zonedToUtcMs(year, month, day, start.hour, start.minute, 0, timeZone);
  const startMin = start.hour * 60 + start.minute;
  const endMin = end.hour * 60 + end.minute;
  if (endMin < startMin) {
    const nextDay = addCalendarDays(year, month, day, 1);
    const endMs = zonedToUtcMs(nextDay.year, nextDay.month, nextDay.day, end.hour, end.minute, 0, timeZone);
    return { startMs, endMs };
  }
  const endMs = zonedToUtcMs(year, month, day, end.hour, end.minute, 0, timeZone);
  return { startMs, endMs };
}

function computeNextWindowRun(
  rule: WindowScheduleRule,
  timeZone: string,
  afterMs: number,
  state: { lastWindowKey?: string; lastWindowRunCount?: number },
  rng: RandomFloatFn,
): NextRunResult {
  const start = parseTimeOfDay(rule.startTime);
  const end = parseTimeOfDay(rule.endTime);
  const runsPerWindow = clampInt(rule.runsPerWindow, 1, 20, 1);
  const nowParts = getZonedDateParts(afterMs, timeZone);
  const minFireMs = afterMs + 1000;

  // Start at -1 day to handle an active cross-midnight window that began yesterday
  for (let offsetDay = -1; offsetDay <= 370; offsetDay++) {
    const d = addCalendarDays(nowParts.year, nowParts.month, nowParts.day, offsetDay);
    if (!weekdayAllowed(d.weekday, rule.daysOfWeek)) continue;

    const windowKey = formatDateKey(d.year, d.month, d.day);
    const usedRuns = state.lastWindowKey === windowKey ? Math.max(0, state.lastWindowRunCount ?? 0) : 0;
    if (usedRuns >= runsPerWindow) continue;

    const { startMs, endMs } = getWindowBounds(d.year, d.month, d.day, start, end, timeZone);
    if (endMs < minFireMs) continue;

    const effectiveStart = Math.max(startMs, minFireMs);
    if (effectiveStart > endMs) continue;

    const remainingRuns = runsPerWindow - usedRuns;
    let pickEnd = endMs;
    if (remainingRuns > 1) {
      const span = endMs - effectiveStart;
      // Partition remaining span into equal buckets so multiple runs spread cleanly across the window
      pickEnd = effectiveStart + Math.floor(span / remainingRuns);
    }

    const nextRunAt = randomIntInclusive(effectiveStart, pickEnd, rng);
    return { nextRunAt, occurrenceKey: windowKey };
  }

  throw new Error('Could not find a matching time window within the next 370 days');
}

function isTimestampInActiveRestriction(
  tsMs: number,
  rule: IntervalScheduleRule,
  timeZone: string,
): boolean {
  const hasDays = rule.activeDaysOfWeek.length > 0 && rule.activeDaysOfWeek.length < 7;
  const hasHours = Boolean(rule.activeStartTime && rule.activeEndTime);
  if (!hasDays && !hasHours) return true;

  const parts = getZonedDateParts(tsMs, timeZone);
  if (!hasHours) {
    return weekdayAllowed(parts.weekday, rule.activeDaysOfWeek);
  }

  const start = parseTimeOfDay(rule.activeStartTime!);
  const end = parseTimeOfDay(rule.activeEndTime!);
  // Check both today's window and yesterday's cross-midnight window
  for (const offsetDay of [-1, 0]) {
    const d = addCalendarDays(parts.year, parts.month, parts.day, offsetDay);
    if (!weekdayAllowed(d.weekday, rule.activeDaysOfWeek)) continue;
    const { startMs, endMs } = getWindowBounds(d.year, d.month, d.day, start, end, timeZone);
    if (tsMs >= startMs && tsMs <= endMs) return true;
  }
  return false;
}

function findNextActiveWindowStart(
  fromMs: number,
  rule: IntervalScheduleRule,
  timeZone: string,
): { startMs: number; endMs: number } {
  const parts = getZonedDateParts(fromMs, timeZone);
  const hasHours = Boolean(rule.activeStartTime && rule.activeEndTime);
  const start = hasHours ? parseTimeOfDay(rule.activeStartTime!) : { hour: 0, minute: 0 };
  const end = hasHours ? parseTimeOfDay(rule.activeEndTime!) : { hour: 23, minute: 59 };

  for (let offsetDay = 0; offsetDay <= 370; offsetDay++) {
    const d = addCalendarDays(parts.year, parts.month, parts.day, offsetDay);
    if (!weekdayAllowed(d.weekday, rule.activeDaysOfWeek)) continue;
    const bounds = getWindowBounds(d.year, d.month, d.day, start, end, timeZone);
    if (bounds.startMs >= fromMs) {
      return bounds;
    }
    if (bounds.endMs >= fromMs) {
      return { startMs: fromMs, endMs: bounds.endMs };
    }
  }
  throw new Error('Could not find an active interval window within 370 days');
}

function computeNextIntervalRun(
  rule: IntervalScheduleRule,
  timeZone: string,
  afterMs: number,
  rng: RandomFloatFn,
): NextRunResult {
  const minMs = Math.max(5000, rule.minIntervalSec * 1000);
  const maxMs = Math.max(minMs, rule.maxIntervalSec * 1000);
  const delayMs = randomIntInclusive(minMs, maxMs, rng);
  const candidate = afterMs + delayMs;

  if (isTimestampInActiveRestriction(candidate, rule, timeZone)) {
    return { nextRunAt: candidate };
  }

  // Candidate landed in quiet hours / excluded weekday -> snap to next active window + random offset
  const nextActive = findNextActiveWindowStart(candidate, rule, timeZone);
  const activeSpan = Math.max(0, nextActive.endMs - nextActive.startMs);
  const maxEntryJitter = Math.min(maxMs - minMs, Math.floor(activeSpan * 0.25), 30 * 60 * 1000);
  const entryJitter = maxEntryJitter > 0 ? randomIntInclusive(0, maxEntryJitter, rng) : 0;
  return { nextRunAt: nextActive.startMs + entryJitter };
}

function computeNextJitterRun(
  rule: JitterScheduleRule,
  timeZone: string,
  afterMs: number,
  state: { lastWindowKey?: string },
  rng: RandomFloatFn,
): NextRunResult {
  const base = parseTimeOfDay(rule.baseTime);
  const minOffMs = rule.minOffsetSec * 1000;
  const maxOffMs = Math.max(minOffMs, rule.maxOffsetSec * 1000);
  const nowParts = getZonedDateParts(afterMs, timeZone);
  const minFireMs = afterMs + 1000;

  // Start at -1 day in case yesterday's base + positive jitter extends into today
  for (let offsetDay = -1; offsetDay <= 370; offsetDay++) {
    const d = addCalendarDays(nowParts.year, nowParts.month, nowParts.day, offsetDay);
    if (!weekdayAllowed(d.weekday, rule.daysOfWeek)) continue;

    const occurrenceKey = formatDateKey(d.year, d.month, d.day);
    if (state.lastWindowKey === occurrenceKey) continue;

    const baseMs = zonedToUtcMs(d.year, d.month, d.day, base.hour, base.minute, 0, timeZone);
    const earliest = baseMs + minOffMs;
    const latest = baseMs + maxOffMs;
    if (latest < minFireMs) continue;

    const effectiveEarliest = Math.max(earliest, minFireMs);
    const nextRunAt = randomIntInclusive(effectiveEarliest, latest, rng);
    return { nextRunAt, occurrenceKey };
  }

  throw new Error('Could not find a matching jitter schedule within 370 days');
}

/**
 * Compute the next randomized trigger timestamp for a task strictly after `nowMs`.
 */
export function computeNextRun(
  input: Pick<RandomScheduleTask, 'schedule' | 'timezone' | 'lastWindowKey' | 'lastWindowRunCount'>,
  nowMs: number = Date.now(),
  rng: RandomFloatFn = cryptoRandomFloat,
): NextRunResult {
  const rule = normalizeAndValidateRule(input.schedule);
  const tz = resolveTimezone(input.timezone);

  if (rule.mode === 'window') {
    return computeNextWindowRun(rule, tz, nowMs, input, rng);
  }
  if (rule.mode === 'interval') {
    return computeNextIntervalRun(rule, tz, nowMs, rng);
  }
  return computeNextJitterRun(rule, tz, nowMs, input, rng);
}

/**
 * Simulate the next N randomized run timestamps for UI preview or tool diagnostics.
 */
export function previewUpcomingRuns(
  schedule: ScheduleRule,
  timezone: string,
  count = 5,
  nowMs: number = Date.now(),
  rng: RandomFloatFn = cryptoRandomFloat,
): Array<{ timestamp: number; iso: string; localLabel: string; occurrenceKey?: string }> {
  const safeCount = clampInt(count, 1, 20, 5);
  const tz = resolveTimezone(timezone);
  const rule = normalizeAndValidateRule(schedule);
  const results: Array<{ timestamp: number; iso: string; localLabel: string; occurrenceKey?: string }> = [];

  let cursor = nowMs;
  let lastWindowKey: string | undefined;
  let lastWindowRunCount = 0;

  const labelFmt = new Intl.DateTimeFormat('zh-CN', {
    timeZone: tz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });

  for (let i = 0; i < safeCount; i++) {
    const next = computeNextRun(
      { schedule: rule, timezone: tz, lastWindowKey, lastWindowRunCount },
      cursor,
      rng,
    );
    results.push({
      timestamp: next.nextRunAt,
      iso: new Date(next.nextRunAt).toISOString(),
      localLabel: labelFmt.format(new Date(next.nextRunAt)),
      occurrenceKey: next.occurrenceKey,
    });
    cursor = next.nextRunAt;
    if (next.occurrenceKey) {
      if (lastWindowKey === next.occurrenceKey) {
        lastWindowRunCount += 1;
      } else {
        lastWindowKey = next.occurrenceKey;
        lastWindowRunCount = 1;
      }
    }
  }
  return results;
}
