import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeNextRun,
  getZonedDateParts,
  previewUpcomingRuns,
  resolveTimezone,
  zonedToUtcMs,
} from '../src/core/scheduler-math.js';
import { createDefaultGlobalConfig, DEFAULT_TIMEZONE } from '../src/shared/defaults.js';
import type {
  IntervalScheduleRule,
  JitterScheduleRule,
  WindowScheduleRule,
} from '../src/shared/types.js';

function makeSeqRng(values: number[]) {
  let idx = 0;
  return () => {
    const v = values[idx % values.length];
    idx += 1;
    return v;
  };
}

test('default timezone is Asia/Shanghai across config and resolver', () => {
  assert.equal(DEFAULT_TIMEZONE, 'Asia/Shanghai');
  assert.equal(createDefaultGlobalConfig().defaultTimezone, 'Asia/Shanghai');
  assert.equal(resolveTimezone(undefined), 'Asia/Shanghai');
  assert.equal(resolveTimezone('Invalid/Zone'), 'Asia/Shanghai');
  assert.equal(resolveTimezone('UTC'), 'UTC');
});

test('zonedToUtcMs and getZonedDateParts round-trip cleanly in Asia/Shanghai and UTC', () => {
  const shMs = zonedToUtcMs(2026, 12, 29, 9, 30, 0, 'Asia/Shanghai');
  assert.equal(new Date(shMs).toISOString(), '2026-12-29T01:30:00.000Z');
  const parts = getZonedDateParts(shMs, 'Asia/Shanghai');
  assert.equal(parts.year, 2026);
  assert.equal(parts.month, 12);
  assert.equal(parts.day, 29);
  assert.equal(parts.hour, 9);
  assert.equal(parts.minute, 30);
  assert.equal(parts.weekday, 2); // 2026-12-29 is Tuesday
});

test('window mode picks uniformly within window and never double-fires same window', () => {
  const rule: WindowScheduleRule = {
    mode: 'window',
    startTime: '09:00',
    endTime: '11:00',
    daysOfWeek: [1, 2, 3, 4, 5],
    runsPerWindow: 1,
  };
  // 2026-12-29 08:00 Asia/Shanghai (Tuesday)
  const nowMs = zonedToUtcMs(2026, 12, 29, 8, 0, 0, 'Asia/Shanghai');
  const first = computeNextRun({ schedule: rule, timezone: 'Asia/Shanghai' }, nowMs, () => 0.5);
  assert.equal(first.occurrenceKey, '2026-12-29');
  const p = getZonedDateParts(first.nextRunAt, 'Asia/Shanghai');
  assert.equal(p.hour, 10);
  assert.equal(p.minute, 0);

  // After firing on 2026-12-29 at 10:00, the next draw MUST jump to 2026-12-30 (even though 10:00 < 11:00)
  const second = computeNextRun(
    {
      schedule: rule,
      timezone: 'Asia/Shanghai',
      lastWindowKey: '2026-12-29',
      lastWindowRunCount: 1,
    },
    first.nextRunAt,
    () => 0.25,
  );
  assert.equal(second.occurrenceKey, '2026-12-30');
  const p2 = getZonedDateParts(second.nextRunAt, 'Asia/Shanghai');
  assert.equal(p2.day, 30);
  assert.equal(p2.hour, 9);
  assert.equal(p2.minute, 30);
});

test('window mode supports cross-midnight windows (22:00 - 02:00)', () => {
  const rule: WindowScheduleRule = {
    mode: 'window',
    startTime: '22:00',
    endTime: '02:00',
    daysOfWeek: [],
    runsPerWindow: 1,
  };
  // 2026-12-30 00:30 Asia/Shanghai -> still inside 2026-12-29's cross-midnight window!
  const nowMs = zonedToUtcMs(2026, 12, 30, 0, 30, 0, 'Asia/Shanghai');
  const res = computeNextRun({ schedule: rule, timezone: 'Asia/Shanghai' }, nowMs, () => 0.5);
  assert.equal(res.occurrenceKey, '2026-12-29');
  assert.ok(res.nextRunAt > nowMs);
  assert.ok(res.nextRunAt <= zonedToUtcMs(2026, 12, 30, 2, 0, 0, 'Asia/Shanghai'));
});

test('window mode runsPerWindow > 1 spreads multiple runs inside the same window', () => {
  const rule: WindowScheduleRule = {
    mode: 'window',
    startTime: '09:00',
    endTime: '12:00',
    daysOfWeek: [],
    runsPerWindow: 3,
  };
  const nowMs = zonedToUtcMs(2026, 12, 29, 8, 0, 0, 'Asia/Shanghai');
  const preview = previewUpcomingRuns(rule, 'Asia/Shanghai', 4, nowMs, makeSeqRng([0.5, 0.5, 0.5, 0.5]));
  assert.equal(preview.length, 4);
  assert.equal(preview[0].occurrenceKey, '2026-12-29');
  assert.equal(preview[1].occurrenceKey, '2026-12-29');
  assert.equal(preview[2].occurrenceKey, '2026-12-29');
  assert.equal(preview[3].occurrenceKey, '2026-12-30');
  for (let i = 1; i < preview.length; i++) {
    assert.ok(preview[i].timestamp > preview[i - 1].timestamp);
  }
});

test('interval mode stays within [min, max] and respects quiet-hours active window', () => {
  const rule: IntervalScheduleRule = {
    mode: 'interval',
    minIntervalSec: 1800,
    maxIntervalSec: 3600,
    activeDaysOfWeek: [],
    activeStartTime: '09:00',
    activeEndTime: '18:00',
  };

  // During active hours (10:00), should fire 30~60 min later
  const daytime = zonedToUtcMs(2026, 12, 29, 10, 0, 0, 'Asia/Shanghai');
  const dayRes = computeNextRun({ schedule: rule, timezone: 'Asia/Shanghai' }, daytime, () => 0.5);
  const deltaSec = (dayRes.nextRunAt - daytime) / 1000;
  assert.ok(deltaSec >= 1800 && deltaSec <= 3600);

  // Near quiet hours (17:50 + 45min = 18:35 -> outside 09:00-18:00) -> snaps to next morning >= 09:00
  const evening = zonedToUtcMs(2026, 12, 29, 17, 50, 0, 'Asia/Shanghai');
  const nextDayRes = computeNextRun({ schedule: rule, timezone: 'Asia/Shanghai' }, evening, () => 0.5);
  const parts = getZonedDateParts(nextDayRes.nextRunAt, 'Asia/Shanghai');
  assert.equal(parts.day, 30);
  assert.ok(parts.hour >= 9 && parts.hour < 10);
});

test('jitter mode supports negative (early) and positive (late) jitter without double-firing', () => {
  const rule: JitterScheduleRule = {
    mode: 'jitter',
    baseTime: '09:00',
    daysOfWeek: [1, 2, 3, 4, 5],
    minOffsetSec: -600, // -10 min
    maxOffsetSec: 1800, // +30 min
  };

  // 08:00 on Tuesday -> rng=0 picks 08:50 (-10 min)
  const earlyMorning = zonedToUtcMs(2026, 12, 29, 8, 0, 0, 'Asia/Shanghai');
  const res1 = computeNextRun({ schedule: rule, timezone: 'Asia/Shanghai' }, earlyMorning, () => 0);
  assert.equal(res1.occurrenceKey, '2026-12-29');
  const p1 = getZonedDateParts(res1.nextRunAt, 'Asia/Shanghai');
  assert.equal(p1.hour, 8);
  assert.equal(p1.minute, 50);

  // After firing early at 08:50, next draw MUST skip 2026-12-29 and move to 2026-12-30
  const res2 = computeNextRun(
    { schedule: rule, timezone: 'Asia/Shanghai', lastWindowKey: '2026-12-29' },
    res1.nextRunAt,
    () => 1,
  );
  assert.equal(res2.occurrenceKey, '2026-12-30');
  const p2 = getZonedDateParts(res2.nextRunAt, 'Asia/Shanghai');
  assert.equal(p2.day, 30);
  assert.equal(p2.hour, 9);
  assert.equal(p2.minute, 30);
});
