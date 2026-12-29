import type { RandomScheduleTask, ScheduleRule, Weekday } from '../shared/types.js';
export type RandomFloatFn = () => number;
/** Cryptographically uniform float in [0, 1). */
export declare function cryptoRandomFloat(): number;
export interface TimeOfDay {
    hour: number;
    minute: number;
}
export interface ZonedDateParts {
    year: number;
    month: number;
    day: number;
    hour: number;
    minute: number;
    second: number;
    weekday: Weekday;
}
export interface NextRunResult {
    /** Epoch milliseconds for the next randomized run */
    nextRunAt: number;
    /** Occurrence / window key ("YYYY-MM-DD") for deduplication */
    occurrenceKey?: string;
}
export declare function isValidTimezone(tz: string): boolean;
export declare function resolveTimezone(tz?: string): string;
export declare function parseTimeOfDay(value: string): TimeOfDay;
export declare function getZonedDateParts(epochMs: number, timeZone: string): ZonedDateParts;
export declare function formatDateKey(year: number, month: number, day: number): string;
export declare function addCalendarDays(year: number, month: number, day: number, deltaDays: number): {
    year: number;
    month: number;
    day: number;
    weekday: Weekday;
};
/**
 * Convert local wall-clock time in an IANA timezone to UTC epoch ms.
 * Uses 2-pass offset refinement to stay accurate across DST transitions.
 */
export declare function zonedToUtcMs(year: number, month: number, day: number, hour: number, minute: number, second: number, timeZone: string): number;
/**
 * Validate and normalize a ScheduleRule before saving or computing.
 */
export declare function normalizeAndValidateRule(rule: ScheduleRule): ScheduleRule;
/**
 * Compute the next randomized trigger timestamp for a task strictly after `nowMs`.
 */
export declare function computeNextRun(input: Pick<RandomScheduleTask, 'schedule' | 'timezone' | 'lastWindowKey' | 'lastWindowRunCount'>, nowMs?: number, rng?: RandomFloatFn): NextRunResult;
/**
 * Simulate the next N randomized run timestamps for UI preview or tool diagnostics.
 */
export declare function previewUpcomingRuns(schedule: ScheduleRule, timezone: string, count?: number, nowMs?: number, rng?: RandomFloatFn): Array<{
    timestamp: number;
    iso: string;
    localLabel: string;
    occurrenceKey?: string;
}>;
