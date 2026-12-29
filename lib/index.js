// dsh-random-schedule host plugin bundle (DeepSeek Harness)


// src/core/rpc.ts
function ok(value) {
  return { ok: true, value };
}
function fail(message, code = "internal") {
  return { ok: false, error: { code, message, details: {} } };
}
async function dispatchRandomScheduleRpc(params) {
  const { ctx, engine, ensureReady, endpoint } = params;
  const body = params.payload && typeof params.payload === "object" ? params.payload : {};
  try {
    await ensureReady();
    switch (endpoint) {
      case "state": {
        return ok(await engine.getStateSnapshot());
      }
      case "config.update": {
        const updated = await engine.updateGlobalConfig(body);
        return ok(updated);
      }
      case "task.create": {
        const created = await engine.createTask(body);
        return ok(created);
      }
      case "task.update": {
        const id = String(body.id ?? "").trim();
        if (!id) return fail("id is required", "bad-request");
        const patch = body.patch && typeof body.patch === "object" ? body.patch : body;
        const updated = await engine.updateTask(id, patch);
        return ok(updated);
      }
      case "task.delete": {
        const id = String(body.id ?? "").trim();
        if (!id) return fail("id is required", "bad-request");
        const deleted = await engine.deleteTask(id);
        return ok({ deleted });
      }
      case "task.toggle": {
        const id = String(body.id ?? "").trim();
        if (!id) return fail("id is required", "bad-request");
        const updated = await engine.toggleTask(id, Boolean(body.enabled));
        return ok(updated);
      }
      case "task.reroll": {
        const id = String(body.id ?? "").trim();
        if (!id) return fail("id is required", "bad-request");
        const updated = await engine.rerollTask(id);
        return ok(updated);
      }
      case "task.run": {
        const id = String(body.id ?? "").trim();
        if (!id) return fail("id is required", "bad-request");
        const run = await engine.runTaskNow(id);
        return ok(run);
      }
      case "run.cancel": {
        const runId = String(body.runId ?? "").trim();
        if (!runId) return fail("runId is required", "bad-request");
        const cancelled = engine.cancelRun(runId);
        return ok({ cancelled });
      }
      case "history.clear": {
        const taskId = body.taskId ? String(body.taskId).trim() : void 0;
        const removed = await engine.store.clearHistory(taskId);
        return ok({ removed });
      }
      case "schedule.preview": {
        const schedule = body.schedule;
        const timezone = body.timezone ? String(body.timezone) : void 0;
        const count = Number(body.count) || 5;
        const runs = engine.previewRule(schedule, timezone, count);
        return ok({ runs });
      }
      default:
        return fail(`Unknown RPC endpoint: ${endpoint}`, "bad-request");
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    ctx.logger.error(`[dsh-random-schedule] RPC error (${endpoint}):`, err);
    return fail(msg, "bad-request");
  }
}

// src/core/utils.ts
import { timingSafeEqual } from "node:crypto";

// src/core/scheduler-math.ts
import { randomInt } from "node:crypto";

// src/shared/defaults.ts
function detectLocalTimezone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}
function createDefaultGlobalConfig() {
  return {
    paused: false,
    defaultTimezone: detectLocalTimezone(),
    defaultWorkspace: "",
    defaultPreset: "",
    maxConcurrentRuns: 3,
    maxHistoryEntries: 200,
    adminToken: ""
  };
}
function mergeGlobalConfig(raw) {
  const base = createDefaultGlobalConfig();
  if (!raw || typeof raw !== "object") return base;
  return {
    paused: typeof raw.paused === "boolean" ? raw.paused : base.paused,
    defaultTimezone: typeof raw.defaultTimezone === "string" && raw.defaultTimezone.trim() ? raw.defaultTimezone.trim() : base.defaultTimezone,
    defaultWorkspace: typeof raw.defaultWorkspace === "string" ? raw.defaultWorkspace.trim() : base.defaultWorkspace,
    defaultPreset: typeof raw.defaultPreset === "string" ? raw.defaultPreset.trim() : base.defaultPreset,
    maxConcurrentRuns: clampInt(raw.maxConcurrentRuns, 1, 20, base.maxConcurrentRuns),
    maxHistoryEntries: clampInt(raw.maxHistoryEntries, 20, 2e3, base.maxHistoryEntries),
    adminToken: typeof raw.adminToken === "string" ? raw.adminToken : base.adminToken
  };
}
function createDefaultWindowRule() {
  return {
    mode: "window",
    startTime: "09:00",
    endTime: "11:30",
    daysOfWeek: [1, 2, 3, 4, 5],
    runsPerWindow: 1
  };
}
function createDefaultIntervalRule() {
  return {
    mode: "interval",
    minIntervalSec: 1800,
    // 30 min
    maxIntervalSec: 7200,
    // 120 min
    activeDaysOfWeek: [],
    activeStartTime: "08:00",
    activeEndTime: "23:00"
  };
}
function createDefaultJitterRule() {
  return {
    mode: "jitter",
    baseTime: "09:00",
    daysOfWeek: [1, 2, 3, 4, 5],
    minOffsetSec: 0,
    maxOffsetSec: 1800
    // +0 ~ +30 min
  };
}
function createDefaultAgentTarget(defaultWorkspace = "", defaultPreset = "") {
  return {
    kind: "agent",
    prompt: "\u8BF7\u68C0\u67E5\u4ECA\u65E5\u5F85\u529E\u548C\u5DE5\u4F5C\u533A\u6700\u65B0\u53D8\u66F4\uFF0C\u7ED9\u6211\u4E00\u4EFD\u7B80\u660E\u6458\u8981\u3002",
    sessionMode: "new",
    targetSessionId: "",
    workspacePath: defaultWorkspace,
    presetId: defaultPreset,
    provider: "",
    model: "",
    timeoutSec: 300
  };
}
function createDefaultCommandTarget(defaultWorkspace = "") {
  return {
    kind: "command",
    command: "",
    cwd: defaultWorkspace,
    timeoutSec: 120
  };
}
function clampInt(value, min, max, fallback) {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, Math.round(num)));
}
function normalizeWeekdays(days) {
  if (!Array.isArray(days)) return [];
  const set = /* @__PURE__ */ new Set();
  for (const d of days) {
    const n = Number(d);
    if (Number.isInteger(n) && n >= 0 && n <= 6) {
      set.add(n);
    }
  }
  return [...set].sort((a, b) => a - b);
}
var WEEKDAY_ZH = ["\u5468\u65E5", "\u5468\u4E00", "\u5468\u4E8C", "\u5468\u4E09", "\u5468\u56DB", "\u5468\u4E94", "\u5468\u516D"];
var WEEKDAY_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
function formatWeekdays(days, lang = "zh") {
  const sorted = normalizeWeekdays(days);
  if (sorted.length === 0 || sorted.length === 7) {
    return lang === "zh" ? "\u6BCF\u5929" : "Every day";
  }
  if (sorted.length === 5 && sorted.join(",") === "1,2,3,4,5") {
    return lang === "zh" ? "\u5DE5\u4F5C\u65E5" : "Weekdays";
  }
  if (sorted.length === 2 && sorted.join(",") === "0,6") {
    return lang === "zh" ? "\u5468\u672B" : "Weekends";
  }
  const labels = lang === "zh" ? WEEKDAY_ZH : WEEKDAY_EN;
  return sorted.map((d) => labels[d]).join("\u3001");
}
function formatDurationCompact(seconds, lang = "zh") {
  const abs = Math.abs(Math.round(seconds));
  const sign = seconds < 0 ? "-" : "";
  if (abs === 0) return lang === "zh" ? "0\u79D2" : "0s";
  if (abs % 3600 === 0) {
    const h = abs / 3600;
    return lang === "zh" ? `${sign}${h}\u5C0F\u65F6` : `${sign}${h}h`;
  }
  if (abs % 60 === 0) {
    const m = abs / 60;
    return lang === "zh" ? `${sign}${m}\u5206\u949F` : `${sign}${m}m`;
  }
  if (abs >= 3600) {
    const h = Math.floor(abs / 3600);
    const m = Math.floor(abs % 3600 / 60);
    return lang === "zh" ? `${sign}${h}\u5C0F\u65F6${m}\u5206` : `${sign}${h}h${m}m`;
  }
  if (abs >= 60) {
    const m = Math.floor(abs / 60);
    const s = abs % 60;
    return lang === "zh" ? `${sign}${m}\u5206${s}\u79D2` : `${sign}${m}m${s}s`;
  }
  return lang === "zh" ? `${sign}${abs}\u79D2` : `${sign}${abs}s`;
}
function describeScheduleRule(rule, lang = "zh") {
  if (rule.mode === "window") {
    const days2 = formatWeekdays(rule.daysOfWeek, lang);
    const cross = rule.endTime < rule.startTime ? lang === "zh" ? "\uFF08\u8DE8\u65E5\uFF09" : " (next day)" : "";
    const count = rule.runsPerWindow > 1 ? lang === "zh" ? `\uFF0C\u6BCF\u7A97\u968F\u673A ${rule.runsPerWindow} \u6B21` : `, ${rule.runsPerWindow}x/window` : "";
    return lang === "zh" ? `${days2} ${rule.startTime} ~ ${rule.endTime}${cross} \u968F\u673A\u89E6\u53D1${count}` : `${days2} random in ${rule.startTime}-${rule.endTime}${cross}${count}`;
  }
  if (rule.mode === "interval") {
    const minStr = formatDurationCompact(rule.minIntervalSec, lang);
    const maxStr = formatDurationCompact(rule.maxIntervalSec, lang);
    const base = lang === "zh" ? `\u6BCF\u9694 ${minStr} ~ ${maxStr} \u968F\u673A\u5FAA\u73AF` : `Every ${minStr}\u2013${maxStr} randomly`;
    const parts = [base];
    if (rule.activeDaysOfWeek.length > 0 && rule.activeDaysOfWeek.length < 7) {
      parts.push(formatWeekdays(rule.activeDaysOfWeek, lang));
    }
    if (rule.activeStartTime && rule.activeEndTime) {
      parts.push(
        lang === "zh" ? `\u4EC5 ${rule.activeStartTime}~${rule.activeEndTime}` : `active ${rule.activeStartTime}-${rule.activeEndTime}`
      );
    }
    return parts.join(" \xB7 ");
  }
  const days = formatWeekdays(rule.daysOfWeek, lang);
  const minOff = formatSignedOffset(rule.minOffsetSec, lang);
  const maxOff = formatSignedOffset(rule.maxOffsetSec, lang);
  return lang === "zh" ? `${days} ${rule.baseTime} \u57FA\u51C6\uFF08\u6296\u52A8 ${minOff} ~ ${maxOff}\uFF09` : `${days} at ${rule.baseTime} (jitter ${minOff} to ${maxOff})`;
}
function formatSignedOffset(sec, lang) {
  if (sec === 0) return "0";
  const prefix = sec > 0 ? "+" : "";
  return `${prefix}${formatDurationCompact(sec, lang)}`;
}
function sanitizeTarget(raw) {
  if (raw.kind === "command") {
    return {
      kind: "command",
      command: String(raw.command ?? "").trim(),
      cwd: raw.cwd?.trim() || void 0,
      timeoutSec: clampInt(raw.timeoutSec, 5, 3600, 120),
      env: raw.env && typeof raw.env === "object" ? { ...raw.env } : void 0
    };
  }
  return {
    kind: "agent",
    prompt: String(raw.prompt ?? "").trim(),
    sessionMode: raw.sessionMode === "reuse" ? "reuse" : "new",
    targetSessionId: raw.targetSessionId?.trim() || void 0,
    workspacePath: raw.workspacePath?.trim() || void 0,
    presetId: raw.presetId?.trim() || void 0,
    provider: raw.provider?.trim() || void 0,
    model: raw.model?.trim() || void 0,
    timeoutSec: clampInt(raw.timeoutSec, 15, 7200, 300)
  };
}

// src/core/scheduler-math.ts
function cryptoRandomFloat() {
  return randomInt(0, 4294967296) / 4294967296;
}
var TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;
var formatterCache = /* @__PURE__ */ new Map();
function getFormatter(timeZone) {
  let fmt = formatterCache.get(timeZone);
  if (!fmt) {
    fmt = new Intl.DateTimeFormat("en-US", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      weekday: "short",
      hourCycle: "h23"
    });
    formatterCache.set(timeZone, fmt);
  }
  return fmt;
}
var SHORT_WEEKDAY_MAP = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6
};
function isValidTimezone(tz) {
  if (!tz || typeof tz !== "string") return false;
  try {
    getFormatter(tz);
    return true;
  } catch {
    return false;
  }
}
function resolveTimezone(tz) {
  if (tz && isValidTimezone(tz.trim())) return tz.trim();
  try {
    const local = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (local && isValidTimezone(local)) return local;
  } catch {
  }
  return "UTC";
}
function parseTimeOfDay(value) {
  const trimmed = String(value ?? "").trim();
  const match = trimmed.match(TIME_RE);
  if (!match) {
    throw new Error(`Invalid time format "${value}", expected HH:mm (00:00 - 23:59)`);
  }
  return { hour: Number(match[1]), minute: Number(match[2]) };
}
function getZonedDateParts(epochMs, timeZone) {
  const parts = getFormatter(timeZone).formatToParts(new Date(epochMs));
  let year = 1970;
  let month = 1;
  let day = 1;
  let hour = 0;
  let minute = 0;
  let second = 0;
  let weekday = 0;
  for (const p of parts) {
    switch (p.type) {
      case "year":
        year = Number(p.value);
        break;
      case "month":
        month = Number(p.value);
        break;
      case "day":
        day = Number(p.value);
        break;
      case "hour":
        hour = Number(p.value) % 24;
        break;
      case "minute":
        minute = Number(p.value);
        break;
      case "second":
        second = Number(p.value);
        break;
      case "weekday":
        weekday = SHORT_WEEKDAY_MAP[p.value] ?? 0;
        break;
    }
  }
  return { year, month, day, hour, minute, second, weekday };
}
function formatDateKey(year, month, day) {
  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}
function addCalendarDays(year, month, day, deltaDays) {
  const dt = new Date(Date.UTC(year, month - 1, day + deltaDays, 12, 0, 0));
  return {
    year: dt.getUTCFullYear(),
    month: dt.getUTCMonth() + 1,
    day: dt.getUTCDate(),
    weekday: dt.getUTCDay()
  };
}
function zonedToUtcMs(year, month, day, hour, minute, second, timeZone) {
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
      actual.second
    );
    const diff = actualUtcWall - desiredUtcWall;
    if (diff === 0) break;
    guess -= diff;
  }
  return guess;
}
function randomIntInclusive(min, max, rng) {
  if (max <= min) return min;
  const r = Math.min(0.999999999999, Math.max(0, rng()));
  return min + Math.floor(r * (max - min + 1));
}
function weekdayAllowed(weekday, allowed) {
  return allowed.length === 0 || allowed.includes(weekday);
}
function normalizeAndValidateRule(rule) {
  if (!rule || typeof rule !== "object") {
    throw new Error("Schedule rule is required");
  }
  if (rule.mode === "window") {
    parseTimeOfDay(rule.startTime);
    parseTimeOfDay(rule.endTime);
    return {
      mode: "window",
      startTime: rule.startTime.trim(),
      endTime: rule.endTime.trim(),
      daysOfWeek: normalizeWeekdays(rule.daysOfWeek),
      runsPerWindow: clampInt(rule.runsPerWindow, 1, 20, 1)
    };
  }
  if (rule.mode === "interval") {
    const minIntervalSec = clampInt(rule.minIntervalSec, 5, 30 * 86400, 1800);
    const maxIntervalSec = clampInt(rule.maxIntervalSec, minIntervalSec, 30 * 86400, Math.max(minIntervalSec, 7200));
    const activeStartTime = rule.activeStartTime?.trim() || void 0;
    const activeEndTime = rule.activeEndTime?.trim() || void 0;
    if (activeStartTime && !activeEndTime || !activeStartTime && activeEndTime) {
      throw new Error("Active hours require both activeStartTime and activeEndTime");
    }
    if (activeStartTime && activeEndTime) {
      parseTimeOfDay(activeStartTime);
      parseTimeOfDay(activeEndTime);
    }
    return {
      mode: "interval",
      minIntervalSec,
      maxIntervalSec,
      activeDaysOfWeek: normalizeWeekdays(rule.activeDaysOfWeek),
      activeStartTime,
      activeEndTime
    };
  }
  if (rule.mode === "jitter") {
    parseTimeOfDay(rule.baseTime);
    const minOffsetSec = clampInt(rule.minOffsetSec, -12 * 3600, 12 * 3600, 0);
    const maxOffsetSec = clampInt(rule.maxOffsetSec, minOffsetSec, 12 * 3600, Math.max(minOffsetSec, 1800));
    return {
      mode: "jitter",
      baseTime: rule.baseTime.trim(),
      daysOfWeek: normalizeWeekdays(rule.daysOfWeek),
      minOffsetSec,
      maxOffsetSec
    };
  }
  throw new Error(`Unsupported schedule mode: ${String(rule.mode)}`);
}
function getWindowBounds(year, month, day, start, end, timeZone) {
  const startMs = zonedToUtcMs(year, month, day, start.hour, start.minute, 0, timeZone);
  const startMin = start.hour * 60 + start.minute;
  const endMin = end.hour * 60 + end.minute;
  if (endMin < startMin) {
    const nextDay = addCalendarDays(year, month, day, 1);
    const endMs2 = zonedToUtcMs(nextDay.year, nextDay.month, nextDay.day, end.hour, end.minute, 0, timeZone);
    return { startMs, endMs: endMs2 };
  }
  const endMs = zonedToUtcMs(year, month, day, end.hour, end.minute, 0, timeZone);
  return { startMs, endMs };
}
function computeNextWindowRun(rule, timeZone, afterMs, state, rng) {
  const start = parseTimeOfDay(rule.startTime);
  const end = parseTimeOfDay(rule.endTime);
  const runsPerWindow = clampInt(rule.runsPerWindow, 1, 20, 1);
  const nowParts = getZonedDateParts(afterMs, timeZone);
  const minFireMs = afterMs + 1e3;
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
      pickEnd = effectiveStart + Math.floor(span / remainingRuns);
    }
    const nextRunAt = randomIntInclusive(effectiveStart, pickEnd, rng);
    return { nextRunAt, occurrenceKey: windowKey };
  }
  throw new Error("Could not find a matching time window within the next 370 days");
}
function isTimestampInActiveRestriction(tsMs, rule, timeZone) {
  const hasDays = rule.activeDaysOfWeek.length > 0 && rule.activeDaysOfWeek.length < 7;
  const hasHours = Boolean(rule.activeStartTime && rule.activeEndTime);
  if (!hasDays && !hasHours) return true;
  const parts = getZonedDateParts(tsMs, timeZone);
  if (!hasHours) {
    return weekdayAllowed(parts.weekday, rule.activeDaysOfWeek);
  }
  const start = parseTimeOfDay(rule.activeStartTime);
  const end = parseTimeOfDay(rule.activeEndTime);
  for (const offsetDay of [-1, 0]) {
    const d = addCalendarDays(parts.year, parts.month, parts.day, offsetDay);
    if (!weekdayAllowed(d.weekday, rule.activeDaysOfWeek)) continue;
    const { startMs, endMs } = getWindowBounds(d.year, d.month, d.day, start, end, timeZone);
    if (tsMs >= startMs && tsMs <= endMs) return true;
  }
  return false;
}
function findNextActiveWindowStart(fromMs, rule, timeZone) {
  const parts = getZonedDateParts(fromMs, timeZone);
  const hasHours = Boolean(rule.activeStartTime && rule.activeEndTime);
  const start = hasHours ? parseTimeOfDay(rule.activeStartTime) : { hour: 0, minute: 0 };
  const end = hasHours ? parseTimeOfDay(rule.activeEndTime) : { hour: 23, minute: 59 };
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
  throw new Error("Could not find an active interval window within 370 days");
}
function computeNextIntervalRun(rule, timeZone, afterMs, rng) {
  const minMs = Math.max(5e3, rule.minIntervalSec * 1e3);
  const maxMs = Math.max(minMs, rule.maxIntervalSec * 1e3);
  const delayMs = randomIntInclusive(minMs, maxMs, rng);
  const candidate = afterMs + delayMs;
  if (isTimestampInActiveRestriction(candidate, rule, timeZone)) {
    return { nextRunAt: candidate };
  }
  const nextActive = findNextActiveWindowStart(candidate, rule, timeZone);
  const activeSpan = Math.max(0, nextActive.endMs - nextActive.startMs);
  const maxEntryJitter = Math.min(maxMs - minMs, Math.floor(activeSpan * 0.25), 30 * 60 * 1e3);
  const entryJitter = maxEntryJitter > 0 ? randomIntInclusive(0, maxEntryJitter, rng) : 0;
  return { nextRunAt: nextActive.startMs + entryJitter };
}
function computeNextJitterRun(rule, timeZone, afterMs, state, rng) {
  const base = parseTimeOfDay(rule.baseTime);
  const minOffMs = rule.minOffsetSec * 1e3;
  const maxOffMs = Math.max(minOffMs, rule.maxOffsetSec * 1e3);
  const nowParts = getZonedDateParts(afterMs, timeZone);
  const minFireMs = afterMs + 1e3;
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
  throw new Error("Could not find a matching jitter schedule within 370 days");
}
function computeNextRun(input, nowMs = Date.now(), rng = cryptoRandomFloat) {
  const rule = normalizeAndValidateRule(input.schedule);
  const tz = resolveTimezone(input.timezone);
  if (rule.mode === "window") {
    return computeNextWindowRun(rule, tz, nowMs, input, rng);
  }
  if (rule.mode === "interval") {
    return computeNextIntervalRun(rule, tz, nowMs, rng);
  }
  return computeNextJitterRun(rule, tz, nowMs, input, rng);
}
function previewUpcomingRuns(schedule, timezone, count = 5, nowMs = Date.now(), rng = cryptoRandomFloat) {
  const safeCount = clampInt(count, 1, 20, 5);
  const tz = resolveTimezone(timezone);
  const rule = normalizeAndValidateRule(schedule);
  const results = [];
  let cursor = nowMs;
  let lastWindowKey;
  let lastWindowRunCount = 0;
  const labelFmt = new Intl.DateTimeFormat("zh-CN", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23"
  });
  for (let i = 0; i < safeCount; i++) {
    const next = computeNextRun(
      { schedule: rule, timezone: tz, lastWindowKey, lastWindowRunCount },
      cursor,
      rng
    );
    results.push({
      timestamp: next.nextRunAt,
      iso: new Date(next.nextRunAt).toISOString(),
      localLabel: labelFmt.format(new Date(next.nextRunAt)),
      occurrenceKey: next.occurrenceKey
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

// src/core/utils.ts
function getOptionalService(ctx, name2) {
  if (!ctx) return void 0;
  if (typeof ctx.get === "function") {
    return ctx.get(name2);
  }
  try {
    return ctx[name2];
  } catch {
    return void 0;
  }
}
function getWorkspaceService(ctx) {
  return getOptionalService(ctx, "workspaceRegistry") ?? getOptionalService(ctx, "workspace");
}
function safeStringEqual(a, b) {
  const ba = Buffer.from(a, "utf8");
  const bb = Buffer.from(b, "utf8");
  if (ba.length !== bb.length) return false;
  return timingSafeEqual(ba, bb);
}
async function readHttpBody(req, maxBytes = 2 * 1024 * 1024) {
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    total += buf.length;
    if (total > maxBytes) {
      throw new Error("Request payload too large");
    }
    chunks.push(buf);
  }
  return Buffer.concat(chunks);
}
function truncatePreview(text, maxChars = 4e3) {
  const trimmed = text.trim();
  if (trimmed.length <= maxChars) return trimmed;
  const headLen = Math.floor(maxChars * 0.7);
  const tailLen = maxChars - headLen - 40;
  return `${trimmed.slice(0, headLen)}

... [\u5DF2\u622A\u65AD ${trimmed.length - headLen - tailLen} \u5B57\u7B26] ...

${trimmed.slice(trimmed.length - tailLen)}`;
}
function renderTaskTemplate(template, task, nowMs, scheduledAt) {
  const tz = resolveTimezone(task.timezone);
  const p = getZonedDateParts(nowMs, tz);
  const dateStr = `${String(p.year).padStart(4, "0")}-${String(p.month).padStart(2, "0")}-${String(p.day).padStart(2, "0")}`;
  const timeStr = `${String(p.hour).padStart(2, "0")}:${String(p.minute).padStart(2, "0")}:${String(p.second).padStart(2, "0")}`;
  const nowIso = new Date(nowMs).toISOString();
  const scheduledIso = scheduledAt ? new Date(scheduledAt).toISOString() : nowIso;
  const vars = {
    "task.id": task.id,
    "task.name": task.name,
    now: `${dateStr} ${timeStr}`,
    iso: nowIso,
    date: dateStr,
    time: timeStr,
    timezone: tz,
    scheduledAt: scheduledIso,
    runCount: String(task.runCount + 1)
  };
  return template.replace(/\{\{\s*([a-zA-Z0-9_.]+)\s*\}\}/g, (full, key) => {
    return key in vars ? vars[key] : full;
  });
}

// src/core/api.ts
function sendJson(res, status, body) {
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store"
  });
  res.end(JSON.stringify(body));
}
function registerSchedulerHttpRoutes(params) {
  const { ctx, engine, ensureReady } = params;
  const prefix = params.prefix.replace(/\/+$/, "") || "/api/random-schedule";
  const httpServer = getOptionalService(ctx, "webServer") ?? getOptionalService(ctx, "httpServer");
  if (!httpServer) {
    return () => {
    };
  }
  const checkAdminAuth = (req) => {
    const adminToken = engine.store.getConfig().adminToken.trim();
    if (adminToken) {
      const auth = String(req.headers.authorization ?? "");
      const token = auth.startsWith("Bearer ") ? auth.slice(7).trim() : String(req.headers["x-random-schedule-token"] ?? "");
      if (!token || !safeStringEqual(token, adminToken)) return false;
    }
    if (String(req.headers["sec-fetch-site"] ?? "") === "cross-site") return false;
    return true;
  };
  return httpServer.register({
    kind: "prefix",
    path: prefix,
    auth: "required",
    handler: async (req, res) => {
      await ensureReady();
      if (!checkAdminAuth(req)) {
        sendJson(res, 403, { ok: false, error: "Forbidden" });
        return;
      }
      const url = new URL(req.url ?? "/", "http://127.0.0.1");
      const subPath = url.pathname.slice(prefix.length) || "/";
      const method = (req.method ?? "GET").toUpperCase();
      const parseBody = async () => {
        if (method === "GET" || method === "HEAD") return {};
        const raw = await readHttpBody(req);
        if (!raw.length) return {};
        return JSON.parse(raw.toString("utf8"));
      };
      try {
        if (method === "POST" && subPath === "/rpc") {
          const body = await parseBody();
          const result = await dispatchRandomScheduleRpc({
            ctx,
            engine,
            ensureReady,
            endpoint: String(body.endpoint ?? ""),
            payload: body.payload
          });
          sendJson(res, result.ok ? 200 : 400, result);
          return;
        }
        if (method === "GET" && subPath === "/state") {
          const result = await dispatchRandomScheduleRpc({
            ctx,
            engine,
            ensureReady,
            endpoint: "state",
            payload: {}
          });
          sendJson(res, result.ok ? 200 : 500, result);
          return;
        }
        if (method === "POST" && subPath === "/tasks") {
          const body = await parseBody();
          const result = await dispatchRandomScheduleRpc({
            ctx,
            engine,
            ensureReady,
            endpoint: "task.create",
            payload: body
          });
          sendJson(res, result.ok ? 200 : 400, result);
          return;
        }
        const taskMatch = subPath.match(/^\/tasks\/([^/]+)(?:\/(run|reroll|toggle))?$/);
        if (taskMatch) {
          const id = decodeURIComponent(taskMatch[1]);
          const action = taskMatch[2];
          if (!action && method === "PATCH") {
            const body = await parseBody();
            const result = await dispatchRandomScheduleRpc({
              ctx,
              engine,
              ensureReady,
              endpoint: "task.update",
              payload: { id, patch: body }
            });
            sendJson(res, result.ok ? 200 : 400, result);
            return;
          }
          if (!action && method === "DELETE") {
            const result = await dispatchRandomScheduleRpc({
              ctx,
              engine,
              ensureReady,
              endpoint: "task.delete",
              payload: { id }
            });
            sendJson(res, result.ok ? 200 : 400, result);
            return;
          }
          if (action === "run" && method === "POST") {
            const result = await dispatchRandomScheduleRpc({
              ctx,
              engine,
              ensureReady,
              endpoint: "task.run",
              payload: { id }
            });
            sendJson(res, result.ok ? 200 : 400, result);
            return;
          }
          if (action === "reroll" && method === "POST") {
            const result = await dispatchRandomScheduleRpc({
              ctx,
              engine,
              ensureReady,
              endpoint: "task.reroll",
              payload: { id }
            });
            sendJson(res, result.ok ? 200 : 400, result);
            return;
          }
          if (action === "toggle" && method === "POST") {
            const body = await parseBody();
            const result = await dispatchRandomScheduleRpc({
              ctx,
              engine,
              ensureReady,
              endpoint: "task.toggle",
              payload: { id, enabled: body.enabled }
            });
            sendJson(res, result.ok ? 200 : 400, result);
            return;
          }
        }
        if (method === "POST" && subPath === "/preview") {
          const body = await parseBody();
          const result = await dispatchRandomScheduleRpc({
            ctx,
            engine,
            ensureReady,
            endpoint: "schedule.preview",
            payload: body
          });
          sendJson(res, result.ok ? 200 : 400, result);
          return;
        }
        if (method === "PATCH" && subPath === "/config") {
          const body = await parseBody();
          const result = await dispatchRandomScheduleRpc({
            ctx,
            engine,
            ensureReady,
            endpoint: "config.update",
            payload: body
          });
          sendJson(res, result.ok ? 200 : 400, result);
          return;
        }
        sendJson(res, 404, { ok: false, error: `Not found: ${method} ${subPath}` });
      } catch (err) {
        sendJson(res, 400, {
          ok: false,
          error: { code: "bad-request", message: err instanceof Error ? err.message : String(err) }
        });
      }
    }
  });
}

// src/core/engine.ts
import { randomUUID as randomUUID2 } from "node:crypto";

// src/core/executor.ts
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
async function executeTaskTarget(execCtx) {
  if (execCtx.task.target.kind === "command") {
    return executeCommandTarget(execCtx, execCtx.task.target);
  }
  return executeAgentTarget(execCtx, execCtx.task.target);
}
async function executeCommandTarget(execCtx, target) {
  const nowMs = Date.now();
  const command = renderTaskTemplate(target.command, execCtx.task, nowMs, execCtx.scheduledAt).trim();
  if (!command) {
    return { status: "error", error: "\u672C\u5730\u547D\u4EE4\u4E3A\u7A7A\uFF0C\u65E0\u6CD5\u6267\u884C" };
  }
  const cwdCandidate = target.cwd?.trim() || execCtx.globalConfig.defaultWorkspace?.trim() || getWorkspaceService(execCtx.ctx)?.list()?.[0]?.path || process.cwd();
  const cwd = resolve(cwdCandidate);
  if (!existsSync(cwd)) {
    await mkdir(cwd, { recursive: true });
  }
  const timeoutMs = Math.max(5, target.timeoutSec || 120) * 1e3;
  const maxCaptureBytes = 64 * 1024;
  return new Promise((resolveOutcome) => {
    let stdout = "";
    let stderr = "";
    let settled = false;
    let timedOut = false;
    let aborted = false;
    const child = spawn(command, {
      shell: true,
      cwd,
      env: target.env ? { ...process.env, ...target.env } : process.env,
      windowsHide: true
    });
    const killChild = () => {
      try {
        child.kill("SIGTERM");
      } catch {
      }
      setTimeout(() => {
        try {
          if (child.exitCode === null) child.kill("SIGKILL");
        } catch {
        }
      }, 2e3).unref();
    };
    const timer = setTimeout(() => {
      timedOut = true;
      killChild();
    }, timeoutMs);
    const onAbort = () => {
      aborted = true;
      killChild();
    };
    if (execCtx.signal.aborted) {
      onAbort();
    } else {
      execCtx.signal.addEventListener("abort", onAbort, { once: true });
    }
    const cleanup = () => {
      clearTimeout(timer);
      execCtx.signal.removeEventListener("abort", onAbort);
    };
    const finish = (outcome) => {
      if (settled) return;
      settled = true;
      cleanup();
      resolveOutcome(outcome);
    };
    const appendBounded = (buf, chunk) => {
      if (buf.length >= maxCaptureBytes) return buf;
      const str = typeof chunk === "string" ? chunk : chunk.toString("utf8");
      return (buf + str).slice(0, maxCaptureBytes);
    };
    child.stdout?.on("data", (chunk) => {
      stdout = appendBounded(stdout, chunk);
    });
    child.stderr?.on("data", (chunk) => {
      stderr = appendBounded(stderr, chunk);
    });
    child.on("error", (err) => {
      finish({
        status: "error",
        exitCode: null,
        outputPreview: formatCommandOutput(stdout, stderr),
        error: err instanceof Error ? err.message : String(err)
      });
    });
    child.on("close", (code) => {
      const preview = formatCommandOutput(stdout, stderr);
      if (aborted) {
        finish({
          status: "cancelled",
          exitCode: code,
          outputPreview: preview,
          error: "\u4EFB\u52A1\u5DF2\u88AB\u624B\u52A8\u53D6\u6D88\u6216\u63D2\u4EF6\u505C\u6B62"
        });
        return;
      }
      if (timedOut) {
        finish({
          status: "timeout",
          exitCode: code,
          outputPreview: preview,
          error: `\u547D\u4EE4\u6267\u884C\u8D85\u65F6\uFF08>${Math.round(timeoutMs / 1e3)}s\uFF09`
        });
        return;
      }
      if (code === 0) {
        finish({
          status: "success",
          exitCode: 0,
          outputPreview: preview || "(\u547D\u4EE4\u5DF2\u9000\u51FA\uFF0C\u65E0\u8F93\u51FA)"
        });
      } else {
        finish({
          status: "error",
          exitCode: code,
          outputPreview: preview,
          error: `\u547D\u4EE4\u9000\u51FA\u7801\u975E\u96F6\uFF1A${String(code)}`
        });
      }
    });
  });
}
function formatCommandOutput(stdout, stderr) {
  const parts = [];
  if (stdout.trim()) parts.push(stdout.trim());
  if (stderr.trim()) parts.push(`[stderr]
${stderr.trim()}`);
  return truncatePreview(parts.join("\n\n"), 4e3);
}
async function executeAgentTarget(execCtx, target) {
  const { ctx, task, globalConfig, signal } = execCtx;
  const agents = getOptionalService(ctx, "agents");
  if (!agents) {
    return { status: "error", error: "DSH agents \u670D\u52A1\u4E0D\u53EF\u7528\uFF08ctx.agents \u672A\u6302\u8F7D\uFF09" };
  }
  const nowMs = Date.now();
  const promptText = renderTaskTemplate(target.prompt, task, nowMs, execCtx.scheduledAt).trim();
  if (!promptText) {
    return { status: "error", error: "Agent Prompt \u4E3A\u7A7A\uFF0C\u65E0\u6CD5\u6267\u884C" };
  }
  const workspaceSvc = getWorkspaceService(ctx);
  const presetsSvc = getOptionalService(ctx, "agentPresets");
  const defaultModelSvc = getOptionalService(
    ctx,
    "agentDefaultModel"
  );
  const cwdCandidate = target.workspacePath?.trim() || globalConfig.defaultWorkspace?.trim() || workspaceSvc?.list()?.[0]?.path || process.cwd();
  const cwd = resolve(cwdCandidate);
  if (!existsSync(cwd)) {
    await mkdir(cwd, { recursive: true });
  }
  const presetId = target.presetId?.trim() || globalConfig.defaultPreset?.trim() || void 0;
  const defaultSel = defaultModelSvc?.currentSelection();
  const provider = target.provider?.trim() || defaultSel?.provider;
  const model = target.model?.trim() || defaultSel?.model;
  const agentOptions = {
    ...provider ? { provider } : {},
    ...model ? { model } : {}
  };
  let composedPresetId;
  let presetSetup;
  if (presetsSvc) {
    try {
      const resolved = await presetsSvc.resolve(presetId);
      composedPresetId = resolved.id;
      presetSetup = async (agentCtx) => {
        await presetsSvc.mount(agentCtx, resolved.id);
      };
    } catch (err) {
      execCtx.onLog?.("warn", `\u89E3\u6790 Preset \u5931\u8D25\uFF0C\u56DE\u9000\u9ED8\u8BA4\u7EC4\u5408: ${String(err)}`);
    }
  }
  let agent;
  let ownedHandle;
  let sessionId = "";
  let newBoundSessionId;
  try {
    if (target.sessionMode === "reuse") {
      const candidateSessionId = target.targetSessionId?.trim() || task.boundSessionId?.trim();
      if (candidateSessionId) {
        const live = agents.get(candidateSessionId);
        if (live) {
          agent = live;
          sessionId = live.id;
        } else {
          try {
            ownedHandle = await agents.resume({
              resumeSessionId: candidateSessionId,
              agentOptions,
              setup: presetSetup
            });
            agent = ownedHandle.agent;
            sessionId = agent.id;
          } catch (err) {
            execCtx.onLog?.(
              "warn",
              `\u65E0\u6CD5\u6062\u590D\u590D\u7528\u4F1A\u8BDD ${candidateSessionId}\uFF0C\u5C06\u521B\u5EFA\u65B0\u4F1A\u8BDD: ${String(err)}`
            );
            const created = await createFreshAgent(agents, workspaceSvc, cwd, task.id, composedPresetId, agentOptions, presetSetup);
            ownedHandle = created.handle;
            agent = created.handle.agent;
            sessionId = created.sessionId;
            if (!target.targetSessionId?.trim()) {
              newBoundSessionId = sessionId;
            }
          }
        }
      } else {
        const created = await createFreshAgent(agents, workspaceSvc, cwd, task.id, composedPresetId, agentOptions, presetSetup);
        ownedHandle = created.handle;
        agent = created.handle.agent;
        sessionId = created.sessionId;
        newBoundSessionId = sessionId;
      }
    } else {
      const created = await createFreshAgent(agents, workspaceSvc, cwd, task.id, composedPresetId, agentOptions, presetSetup);
      ownedHandle = created.handle;
      agent = created.handle.agent;
      sessionId = created.sessionId;
    }
  } catch (err) {
    return {
      status: "error",
      error: `\u521B\u5EFA/\u6062\u590D DSH Agent \u5931\u8D25: ${err instanceof Error ? err.message : String(err)}`
    };
  }
  const textChunks = [];
  let stepReceivedDelta = false;
  let turnError;
  let timedOut = false;
  let aborted = false;
  const seenSeqs = /* @__PURE__ */ new Set();
  const disposers = [];
  const handleSessionEvent = (session, event) => {
    if (!session || session.id !== sessionId) return;
    if (typeof event.seq === "number") {
      if (seenSeqs.has(event.seq)) return;
      seenSeqs.add(event.seq);
    }
    const data = event.data ?? event;
    if (event.type === "step/start") {
      stepReceivedDelta = false;
      if (textChunks.length > 0) textChunks.push("\n\n");
    } else if (event.type === "assistant/chunk" && data.chunk?.type === "text-delta" && data.chunk.text) {
      stepReceivedDelta = true;
      textChunks.push(data.chunk.text);
    } else if (event.type === "assistant/message") {
      if (!stepReceivedDelta) {
        const blocks = data.message?.content ?? [];
        const texts = blocks.filter((b) => b.type === "text" && typeof b.text === "string").map((b) => b.text).filter(Boolean);
        if (texts.length > 0) {
          textChunks.push(texts.join("\n"));
        }
      }
    } else if (event.type === "turn/end") {
      const reason = data.reason;
      if (reason?.kind === "error") {
        const code = reason.error?.code ? `[${reason.error.code}] ` : "";
        turnError = `${code}${reason.error?.message || "\u6A21\u578B\u8C03\u7528\u5931\u8D25"}`;
      } else if (reason?.kind === "aborted") {
        turnError = turnError || "\u4EFB\u52A1\u5DF2\u4E2D\u6B62";
      } else if (reason?.kind === "blocked") {
        turnError = "\u8BF7\u6C42\u88AB\u62E6\u622A\u6216\u62D2\u7EDD";
      }
    }
  };
  const handleStreamFrame = (payload) => {
    const frame = payload?.frame;
    if (!frame || frame.type !== "chunk" || frame.chunk?.type !== "text-delta") return;
    if (typeof frame.attemptId === "string") {
      const colon = frame.attemptId.lastIndexOf(":");
      const sid = colon > 0 ? frame.attemptId.slice(0, colon) : frame.attemptId;
      if (sid !== sessionId) return;
    }
    if (typeof frame.chunk.text === "string") {
      stepReceivedDelta = true;
      textChunks.push(frame.chunk.text);
    }
  };
  const handleAgentError = (payload) => {
    const sid = payload?.agent?.id ?? payload?.agent?.session?.id;
    if (sid && sid !== sessionId) return;
    turnError = payload?.error instanceof Error ? payload.error.message : String(payload?.error ?? "Agent \u5F02\u5E38");
  };
  const listenOn = (targetCtx) => {
    if (!targetCtx || typeof targetCtx.on !== "function") return;
    try {
      disposers.push(targetCtx.on("session/event", handleSessionEvent));
      disposers.push(targetCtx.on("agent/assistant-stream", handleStreamFrame));
      disposers.push(targetCtx.on("agent/error", handleAgentError));
    } catch {
    }
  };
  listenOn(ctx);
  if (agent.ctx && agent.ctx !== ctx) {
    listenOn(agent.ctx);
  }
  const timeoutMs = Math.max(15, target.timeoutSec || 300) * 1e3;
  let timer;
  const onAbort = () => {
    aborted = true;
    try {
      agent.cancel({ kind: "user" });
    } catch {
    }
  };
  if (signal.aborted) {
    onAbort();
  } else {
    signal.addEventListener("abort", onAbort, { once: true });
  }
  try {
    if (agent.status === "running") {
      await Promise.race([
        agent.whenIdle(),
        new Promise((r) => setTimeout(r, 15e3))
      ]);
    }
    const message = Object.freeze({
      id: `randsched-${randomUUID()}`,
      role: "user",
      content: [{ type: "text", text: promptText }],
      source: {
        kind: "user",
        plugin: "dsh-random-schedule",
        taskId: task.id,
        taskName: task.name
      }
    });
    const timeoutPromise = new Promise((resolveTimeout) => {
      timer = setTimeout(() => {
        timedOut = true;
        try {
          agent.cancel({ kind: "hook", reason: "dsh-random-schedule timeout" });
        } catch {
        }
        resolveTimeout("timeout");
      }, timeoutMs);
    });
    agent.followup(message);
    await Promise.race([agent.whenIdle().then(() => "done"), timeoutPromise]);
  } catch (err) {
    turnError = err instanceof Error ? err.message : String(err);
  } finally {
    if (timer) clearTimeout(timer);
    signal.removeEventListener("abort", onAbort);
    for (const d of disposers) {
      try {
        d();
      } catch {
      }
    }
    if (ownedHandle) {
      await ownedHandle.dispose().catch(() => {
      });
    }
  }
  const preview = truncatePreview(textChunks.join(""), 4e3);
  if (aborted) {
    return {
      status: "cancelled",
      sessionId,
      boundSessionId: newBoundSessionId,
      outputPreview: preview,
      error: "\u4EFB\u52A1\u5DF2\u88AB\u53D6\u6D88"
    };
  }
  if (timedOut) {
    return {
      status: "timeout",
      sessionId,
      boundSessionId: newBoundSessionId,
      outputPreview: preview,
      error: `Agent \u6267\u884C\u8D85\u65F6\uFF08>${Math.round(timeoutMs / 1e3)}s\uFF09`
    };
  }
  if (turnError) {
    return {
      status: "error",
      sessionId,
      boundSessionId: newBoundSessionId,
      outputPreview: preview,
      error: turnError
    };
  }
  return {
    status: "success",
    sessionId,
    boundSessionId: newBoundSessionId,
    outputPreview: preview || "(Agent \u5DF2\u5B8C\u6210\u56DE\u5408)"
  };
}
async function createFreshAgent(agents, workspaceSvc, cwd, taskId, agentPreset, agentOptions, setup) {
  let workspaceEntity;
  if (workspaceSvc) {
    try {
      workspaceEntity = await workspaceSvc.create(cwd);
    } catch {
    }
  }
  const effectiveCwd = workspaceEntity?.path || cwd;
  const safePrefix = taskId.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 10) || "task";
  const sessionId = `rsched-${safePrefix}-${randomUUID().slice(0, 10)}`;
  const handle = await agents.create({
    sessionId,
    meta: {
      cwd: effectiveCwd,
      ...agentPreset ? { agentPreset } : {}
    },
    agentOptions,
    setup
  });
  if (workspaceEntity && typeof workspaceEntity.attachSession === "function") {
    await workspaceEntity.attachSession(sessionId).catch(() => {
    });
  }
  return { handle, sessionId };
}

// src/core/engine.ts
var MAX_SLEEP_SLICE_MS = 3e4;
var MISFIRE_GRACE_MS = 9e4;
var RandomSchedulerEngine = class {
  constructor(ctx, store, options) {
    this.ctx = ctx;
    this.store = store;
    this.now = options?.now ?? (() => Date.now());
    this.rng = options?.rng ?? cryptoRandomFloat;
    this.executor = options?.executor ?? executeTaskTarget;
  }
  activeRuns = /* @__PURE__ */ new Map();
  // key = runId
  activeByTask = /* @__PURE__ */ new Map();
  // key = taskId -> runId
  logs = [];
  timer = null;
  started = false;
  tickInFlight = false;
  now;
  rng;
  executor;
  recordLog(level, scope, message) {
    this.logs.push({ time: this.now(), level, scope, message });
    if (this.logs.length > 150) {
      this.logs.splice(0, this.logs.length - 150);
    }
    if (level === "error") this.ctx.logger.error(`[dsh-random-schedule:${scope}] ${message}`);
    else if (level === "warn") this.ctx.logger.warn(`[dsh-random-schedule:${scope}] ${message}`);
    else this.ctx.logger.info(`[dsh-random-schedule:${scope}] ${message}`);
  }
  getLogs() {
    return [...this.logs].reverse();
  }
  getActiveRuns() {
    return [...this.activeRuns.values()].map((e) => structuredClone(e.record));
  }
  async start() {
    if (this.started) return;
    this.started = true;
    await this.reconcileSchedulesOnStartup();
    this.armTimer();
    this.recordLog("info", "engine", `\u8C03\u5EA6\u5F15\u64CE\u5DF2\u542F\u52A8\uFF0C\u5DF2\u52A0\u8F7D ${this.store.listTasks().length} \u4E2A\u4EFB\u52A1`);
  }
  async stop() {
    this.started = false;
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    for (const entry of this.activeRuns.values()) {
      entry.controller.abort();
    }
    this.activeRuns.clear();
    this.activeByTask.clear();
    this.recordLog("info", "engine", "\u8C03\u5EA6\u5F15\u64CE\u5DF2\u505C\u6B62");
  }
  async reconcileSchedulesOnStartup() {
    const nowMs = this.now();
    const tasks = this.store.listTasks();
    for (const task of tasks) {
      if (!task.enabled) continue;
      if (task.maxRuns && task.maxRuns > 0 && task.runCount >= task.maxRuns) {
        task.enabled = false;
        task.nextRunAt = void 0;
        await this.store.upsertTask(task);
        continue;
      }
      if (!task.nextRunAt) {
        const next = computeNextRun(task, nowMs, this.rng);
        task.nextRunAt = next.nextRunAt;
        task.nextOccurrenceKey = next.occurrenceKey;
        task.updatedAt = nowMs;
        await this.store.upsertTask(task);
      }
    }
  }
  armTimer() {
    if (!this.started) return;
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    const config = this.store.getConfig();
    if (config.paused) {
      this.timer = setTimeout(() => {
        void this.tick();
      }, MAX_SLEEP_SLICE_MS);
      this.timer.unref?.();
      return;
    }
    const nowMs = this.now();
    let earliest;
    for (const task of this.store.listTasks()) {
      if (!task.enabled || !task.nextRunAt) continue;
      if (this.activeByTask.has(task.id)) continue;
      if (earliest === void 0 || task.nextRunAt < earliest) {
        earliest = task.nextRunAt;
      }
    }
    const delayMs = earliest === void 0 ? MAX_SLEEP_SLICE_MS : Math.min(MAX_SLEEP_SLICE_MS, Math.max(250, earliest - nowMs));
    this.timer = setTimeout(() => {
      void this.tick();
    }, delayMs);
    this.timer.unref?.();
  }
  /** Inspect due tasks and dispatch them (respecting concurrency & misfire policies). */
  async tick() {
    if (!this.started || this.tickInFlight) return;
    this.tickInFlight = true;
    try {
      const config = this.store.getConfig();
      if (config.paused) return;
      const nowMs = this.now();
      const tasks = this.store.listTasks().filter((t) => t.enabled && typeof t.nextRunAt === "number" && t.nextRunAt <= nowMs).sort((a, b) => (a.nextRunAt ?? 0) - (b.nextRunAt ?? 0));
      for (const task of tasks) {
        if (this.activeByTask.has(task.id)) continue;
        const scheduledAt = task.nextRunAt;
        const isMisfire = nowMs - scheduledAt > MISFIRE_GRACE_MS;
        if (isMisfire && task.misfirePolicy === "skip") {
          const next = computeNextRun(task, nowMs, this.rng);
          task.nextRunAt = next.nextRunAt;
          task.nextOccurrenceKey = next.occurrenceKey;
          task.updatedAt = nowMs;
          await this.store.upsertTask(task);
          this.recordLog(
            "warn",
            task.id,
            `\u4EFB\u52A1\u300C${task.name}\u300D\u9519\u8FC7\u8BA1\u5212\u65F6\u95F4 (${new Date(scheduledAt).toLocaleString()})\uFF0C\u6309\u7B56\u7565\u8DF3\u8FC7\u5E76\u91CD\u62BD\u81F3 ${new Date(next.nextRunAt).toLocaleString()}`
          );
          continue;
        }
        if (this.activeRuns.size >= config.maxConcurrentRuns) {
          this.recordLog(
            "warn",
            "engine",
            `\u5E76\u53D1\u6570\u5DF2\u8FBE\u4E0A\u9650 (${config.maxConcurrentRuns})\uFF0C\u4EFB\u52A1\u300C${task.name}\u300D\u7B49\u5F85\u7A7A\u4F4D`
          );
          break;
        }
        const occurrenceKey = task.nextOccurrenceKey;
        if (occurrenceKey) {
          if (task.lastWindowKey === occurrenceKey) {
            task.lastWindowRunCount = (task.lastWindowRunCount ?? 0) + 1;
          } else {
            task.lastWindowKey = occurrenceKey;
            task.lastWindowRunCount = 1;
          }
        }
        const nextCount = task.runCount + 1;
        if (task.maxRuns && task.maxRuns > 0 && nextCount >= task.maxRuns) {
          task.nextRunAt = void 0;
          task.nextOccurrenceKey = void 0;
        } else {
          const next = computeNextRun(task, nowMs, this.rng);
          task.nextRunAt = next.nextRunAt;
          task.nextOccurrenceKey = next.occurrenceKey;
        }
        task.updatedAt = nowMs;
        await this.store.upsertTask(task);
        this.launchRun(task, isMisfire ? "misfire" : "scheduled", scheduledAt);
      }
    } catch (err) {
      this.recordLog("error", "engine", `\u8C03\u5EA6 tick \u5F02\u5E38: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      this.tickInFlight = false;
      this.armTimer();
    }
  }
  launchRun(task, trigger, scheduledAt) {
    const runId = `run-${randomUUID2().slice(0, 12)}`;
    const startedAt = this.now();
    const record = {
      id: runId,
      taskId: task.id,
      taskName: task.name,
      trigger,
      scheduledAt,
      startedAt,
      status: "running",
      targetKind: task.target.kind
    };
    const controller = new AbortController();
    this.activeRuns.set(runId, { record, controller });
    this.activeByTask.set(task.id, runId);
    this.recordLog(
      "info",
      task.id,
      `\u5F00\u59CB\u6267\u884C\u4EFB\u52A1\u300C${task.name}\u300D(${trigger}, target=${task.target.kind}${task.nextRunAt ? `, \u4E0B\u6B21\u968F\u673A\u65F6\u95F4=${new Date(task.nextRunAt).toLocaleString()}` : ""})`
    );
    void this.store.recordRun(record).catch(() => {
    });
    void this.executeAndFinalize(task, record, controller.signal);
    return structuredClone(record);
  }
  async executeAndFinalize(snapshotTask, record, signal) {
    let outcome;
    try {
      outcome = await this.executor({
        ctx: this.ctx,
        globalConfig: this.store.getConfig(),
        task: snapshotTask,
        scheduledAt: record.scheduledAt,
        signal,
        onLog: (level, msg) => this.recordLog(level, snapshotTask.id, msg)
      });
    } catch (err) {
      outcome = {
        status: "error",
        error: err instanceof Error ? err.message : String(err)
      };
    }
    const finishedAt = this.now();
    record.finishedAt = finishedAt;
    record.durationMs = Math.max(0, finishedAt - record.startedAt);
    record.status = outcome.status;
    record.sessionId = outcome.sessionId;
    record.exitCode = outcome.exitCode;
    record.outputPreview = outcome.outputPreview;
    record.error = outcome.error;
    this.activeRuns.delete(record.id);
    if (this.activeByTask.get(snapshotTask.id) === record.id) {
      this.activeByTask.delete(snapshotTask.id);
    }
    await this.store.recordRun(record).catch((err) => {
      this.recordLog("error", "store", `\u5199\u5165\u8FD0\u884C\u5386\u53F2\u5931\u8D25: ${String(err)}`);
    });
    const latest = this.store.getTask(snapshotTask.id);
    if (latest) {
      latest.lastRunAt = finishedAt;
      latest.lastStatus = outcome.status;
      latest.lastError = outcome.error;
      latest.runCount = (latest.runCount ?? 0) + 1;
      if (outcome.boundSessionId) {
        latest.boundSessionId = outcome.boundSessionId;
      }
      if (latest.maxRuns && latest.maxRuns > 0 && latest.runCount >= latest.maxRuns) {
        latest.enabled = false;
        latest.nextRunAt = void 0;
        latest.nextOccurrenceKey = void 0;
        this.recordLog("info", latest.id, `\u4EFB\u52A1\u300C${latest.name}\u300D\u5DF2\u8FBE\u5230\u6700\u5927\u6267\u884C\u6B21\u6570 (${latest.maxRuns})\uFF0C\u81EA\u52A8\u505C\u7528`);
      }
      latest.updatedAt = finishedAt;
      await this.store.upsertTask(latest).catch(() => {
      });
    }
    if (outcome.status === "success") {
      this.recordLog(
        "info",
        snapshotTask.id,
        `\u4EFB\u52A1\u300C${snapshotTask.name}\u300D\u6267\u884C\u6210\u529F (${record.durationMs}ms${outcome.sessionId ? `, session=${outcome.sessionId}` : ""})`
      );
    } else {
      this.recordLog(
        "error",
        snapshotTask.id,
        `\u4EFB\u52A1\u300C${snapshotTask.name}\u300D\u6267\u884C\u7ED3\u675F (${outcome.status}): ${outcome.error || "\u672A\u77E5\u9519\u8BEF"}`
      );
    }
    this.armTimer();
  }
  // ── Public CRUD & Actions ──────────────────────────────────────────────────
  async createTask(input) {
    const name2 = String(input.name ?? "").trim();
    if (!name2) throw new Error("\u4EFB\u52A1\u540D\u79F0\u4E0D\u80FD\u4E3A\u7A7A");
    const schedule = normalizeAndValidateRule(input.schedule);
    const target = sanitizeTarget(input.target);
    if (target.kind === "agent" && !target.prompt) {
      throw new Error("Agent \u4EFB\u52A1\u7684 Prompt \u4E0D\u80FD\u4E3A\u7A7A");
    }
    if (target.kind === "command" && !target.command) {
      throw new Error("\u672C\u5730\u547D\u4EE4\u4EFB\u52A1\u7684\u547D\u4EE4\u4E0D\u80FD\u4E3A\u7A7A");
    }
    const nowMs = this.now();
    const globalCfg = this.store.getConfig();
    const timezone = resolveTimezone(input.timezone || globalCfg.defaultTimezone);
    const enabled = input.enabled !== false;
    const maxRuns = input.maxRuns && input.maxRuns > 0 ? clampInt(input.maxRuns, 1, 1e5, 0) : void 0;
    const task = {
      id: `task-${randomUUID2().slice(0, 8)}`,
      name: name2,
      description: input.description?.trim() || void 0,
      enabled,
      timezone,
      schedule,
      target,
      misfirePolicy: input.misfirePolicy === "run_once" ? "run_once" : "skip",
      maxRuns,
      runCount: 0,
      createdAt: nowMs,
      updatedAt: nowMs
    };
    if (enabled) {
      const next = computeNextRun(task, nowMs, this.rng);
      task.nextRunAt = next.nextRunAt;
      task.nextOccurrenceKey = next.occurrenceKey;
    }
    const saved = await this.store.upsertTask(task);
    this.recordLog(
      "info",
      saved.id,
      `\u521B\u5EFA\u968F\u673A\u5B9A\u65F6\u4EFB\u52A1\u300C${saved.name}\u300D${saved.nextRunAt ? `\uFF0C\u9996\u6B21\u968F\u673A\u89E6\u53D1\uFF1A${new Date(saved.nextRunAt).toLocaleString()}` : ""}`
    );
    this.armTimer();
    return saved;
  }
  async updateTask(id, patch) {
    const existing = this.store.getTask(id);
    if (!existing) throw new Error(`\u627E\u4E0D\u5230\u4EFB\u52A1\uFF1A${id}`);
    const nowMs = this.now();
    const nextSchedule = patch.schedule ? normalizeAndValidateRule(patch.schedule) : existing.schedule;
    const nextTarget = patch.target ? sanitizeTarget(patch.target) : existing.target;
    if (nextTarget.kind === "agent" && !nextTarget.prompt) {
      throw new Error("Agent \u4EFB\u52A1\u7684 Prompt \u4E0D\u80FD\u4E3A\u7A7A");
    }
    if (nextTarget.kind === "command" && !nextTarget.command) {
      throw new Error("\u672C\u5730\u547D\u4EE4\u4EFB\u52A1\u7684\u547D\u4EE4\u4E0D\u80FD\u4E3A\u7A7A");
    }
    const scheduleChanged = Boolean(patch.schedule) || Boolean(patch.timezone && patch.timezone !== existing.timezone) || Boolean(patch.reroll);
    const updated = {
      ...existing,
      name: patch.name !== void 0 ? String(patch.name).trim() || existing.name : existing.name,
      description: patch.description !== void 0 ? patch.description.trim() || void 0 : existing.description,
      enabled: patch.enabled !== void 0 ? Boolean(patch.enabled) : existing.enabled,
      timezone: patch.timezone ? resolveTimezone(patch.timezone) : existing.timezone,
      schedule: nextSchedule,
      target: nextTarget,
      misfirePolicy: patch.misfirePolicy !== void 0 ? patch.misfirePolicy === "run_once" ? "run_once" : "skip" : existing.misfirePolicy,
      maxRuns: patch.maxRuns !== void 0 ? patch.maxRuns && patch.maxRuns > 0 ? clampInt(patch.maxRuns, 1, 1e5, 0) : void 0 : existing.maxRuns,
      updatedAt: nowMs
    };
    if (scheduleChanged) {
      updated.lastWindowKey = void 0;
      updated.lastWindowRunCount = void 0;
    }
    if (!updated.enabled) {
      updated.nextRunAt = void 0;
      updated.nextOccurrenceKey = void 0;
    } else if (scheduleChanged || !updated.nextRunAt || updated.nextRunAt <= nowMs) {
      const next = computeNextRun(updated, nowMs, this.rng);
      updated.nextRunAt = next.nextRunAt;
      updated.nextOccurrenceKey = next.occurrenceKey;
    }
    const saved = await this.store.upsertTask(updated);
    this.recordLog(
      "info",
      saved.id,
      `\u66F4\u65B0\u4EFB\u52A1\u300C${saved.name}\u300D${saved.enabled && saved.nextRunAt ? `\uFF0C\u4E0B\u6B21\u968F\u673A\u89E6\u53D1\uFF1A${new Date(saved.nextRunAt).toLocaleString()}` : "\uFF08\u5DF2\u505C\u7528\uFF09"}`
    );
    this.armTimer();
    return saved;
  }
  async deleteTask(id) {
    const activeRunId = this.activeByTask.get(id);
    if (activeRunId) {
      this.cancelRun(activeRunId);
    }
    const existing = this.store.getTask(id);
    const deleted = await this.store.deleteTask(id);
    if (deleted && existing) {
      this.recordLog("info", id, `\u5DF2\u5220\u9664\u4EFB\u52A1\u300C${existing.name}\u300D`);
      this.armTimer();
    }
    return deleted;
  }
  async toggleTask(id, enabled) {
    return this.updateTask(id, { enabled });
  }
  async rerollTask(id) {
    const existing = this.store.getTask(id);
    if (!existing) throw new Error(`\u627E\u4E0D\u5230\u4EFB\u52A1\uFF1A${id}`);
    const nowMs = this.now();
    const next = computeNextRun(existing, nowMs, this.rng);
    existing.nextRunAt = next.nextRunAt;
    existing.nextOccurrenceKey = next.occurrenceKey;
    existing.updatedAt = nowMs;
    const saved = await this.store.upsertTask(existing);
    this.recordLog(
      "info",
      saved.id,
      `\u5DF2\u91CD\u62BD\u4EFB\u52A1\u300C${saved.name}\u300D\u4E0B\u6B21\u968F\u673A\u89E6\u53D1\u65F6\u95F4\uFF1A${new Date(next.nextRunAt).toLocaleString()}`
    );
    this.armTimer();
    return saved;
  }
  async runTaskNow(id) {
    const task = this.store.getTask(id);
    if (!task) throw new Error(`\u627E\u4E0D\u5230\u4EFB\u52A1\uFF1A${id}`);
    if (this.activeByTask.has(id)) {
      throw new Error(`\u4EFB\u52A1\u300C${task.name}\u300D\u6B63\u5728\u8FD0\u884C\u4E2D\uFF0C\u8BF7\u7A0D\u5019`);
    }
    return this.launchRun(task, "manual", this.now());
  }
  cancelRun(runId) {
    const entry = this.activeRuns.get(runId);
    if (!entry) return false;
    entry.controller.abort();
    this.recordLog("warn", entry.record.taskId, `\u5DF2\u53D1\u9001\u53D6\u6D88\u4FE1\u53F7\u7ED9\u8FD0\u884C\u5B9E\u4F8B ${runId}`);
    return true;
  }
  async updateGlobalConfig(patch) {
    const updated = await this.store.updateConfig(patch);
    this.recordLog("info", "config", `\u5DF2\u66F4\u65B0\u5168\u5C40\u914D\u7F6E (paused=${updated.paused}, maxConcurrent=${updated.maxConcurrentRuns})`);
    this.armTimer();
    return updated;
  }
  previewRule(schedule, timezone, count = 5) {
    const tz = resolveTimezone(timezone || this.store.getConfig().defaultTimezone);
    return previewUpcomingRuns(schedule, tz, count, this.now(), this.rng);
  }
  async getStateSnapshot() {
    const agentPresetsSvc = getOptionalService(
      this.ctx,
      "agentPresets"
    );
    const workspaceSvc = getWorkspaceService(this.ctx);
    const defaultModelSvc = getOptionalService(
      this.ctx,
      "agentDefaultModel"
    );
    const presets = await agentPresetsSvc?.list().catch(() => []) ?? [];
    const workspaces = workspaceSvc?.list().map((w) => ({ id: w.id, path: w.path, title: w.title })) ?? [];
    const defaultModel = defaultModelSvc?.currentSelection();
    return {
      config: this.store.getConfig(),
      tasks: this.store.listTasks(),
      activeRuns: this.getActiveRuns(),
      history: this.store.listHistory(void 0, 100),
      logs: this.getLogs(),
      workspaces,
      presets,
      defaultModel,
      serverNow: this.now()
    };
  }
};

// src/core/store.ts
import { mkdir as mkdir2, readFile, rename, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { dirname, join, resolve as resolve2 } from "node:path";
function resolveSchedulerDataDir(customDir) {
  if (customDir && customDir.trim()) {
    return resolve2(customDir.trim());
  }
  const dshHome = process.env.DSH_HOME?.trim() ? resolve2(process.env.DSH_HOME.trim()) : join(homedir(), ".dsh");
  return join(dshHome, "storages", "random-schedule");
}
var SchedulerStore = class {
  dataDir;
  stateFile;
  state;
  writeQueue = Promise.resolve();
  constructor(dataDir) {
    this.dataDir = resolveSchedulerDataDir(dataDir);
    this.stateFile = join(this.dataDir, "state.json");
    this.state = {
      version: 1,
      config: mergeGlobalConfig(null),
      tasks: [],
      history: []
    };
  }
  async load() {
    await mkdir2(this.dataDir, { recursive: true });
    try {
      const raw = await readFile(this.stateFile, "utf8");
      const parsed = JSON.parse(raw);
      this.state = {
        version: 1,
        config: mergeGlobalConfig(parsed.config),
        tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
        history: Array.isArray(parsed.history) ? parsed.history : []
      };
      let dirty = false;
      for (const rec of this.state.history) {
        if (rec.status === "running") {
          rec.status = "cancelled";
          rec.finishedAt = rec.finishedAt ?? Date.now();
          rec.durationMs = rec.finishedAt - rec.startedAt;
          rec.error = rec.error || "\u5BBF\u4E3B\u91CD\u542F\uFF0C\u4E0A\u6B21\u672A\u5B8C\u6210\u7684\u4EFB\u52A1\u5DF2\u6807\u8BB0\u4E2D\u6B62";
          dirty = true;
        }
      }
      if (dirty) await this.save();
    } catch (err) {
      const code = err?.code;
      if (code !== "ENOENT") {
        throw err;
      }
      await this.save();
    }
    return this.state;
  }
  getConfig() {
    return structuredClone(this.state.config);
  }
  async updateConfig(patch) {
    this.state.config = mergeGlobalConfig({ ...this.state.config, ...patch });
    this.trimHistory();
    await this.save();
    return this.getConfig();
  }
  listTasks() {
    return this.state.tasks.map((t) => structuredClone(t));
  }
  getTask(id) {
    const found = this.state.tasks.find((t) => t.id === id);
    return found ? structuredClone(found) : void 0;
  }
  async upsertTask(task) {
    const idx = this.state.tasks.findIndex((t) => t.id === task.id);
    const copy = structuredClone(task);
    if (idx >= 0) {
      this.state.tasks[idx] = copy;
    } else {
      this.state.tasks.unshift(copy);
    }
    await this.save();
    return structuredClone(copy);
  }
  async deleteTask(id) {
    const idx = this.state.tasks.findIndex((t) => t.id === id);
    if (idx < 0) return false;
    this.state.tasks.splice(idx, 1);
    await this.save();
    return true;
  }
  listHistory(taskId, limit) {
    let items = this.state.history;
    if (taskId) {
      items = items.filter((r) => r.taskId === taskId);
    }
    const max = limit && limit > 0 ? limit : items.length;
    return items.slice(0, max).map((r) => structuredClone(r));
  }
  async recordRun(record) {
    const idx = this.state.history.findIndex((r) => r.id === record.id);
    const copy = structuredClone(record);
    if (idx >= 0) {
      this.state.history[idx] = copy;
    } else {
      this.state.history.unshift(copy);
    }
    this.trimHistory();
    await this.save();
  }
  async clearHistory(taskId) {
    const before = this.state.history.length;
    if (taskId) {
      this.state.history = this.state.history.filter((r) => r.taskId !== taskId);
    } else {
      this.state.history = [];
    }
    const removed = before - this.state.history.length;
    if (removed > 0) await this.save();
    return removed;
  }
  trimHistory() {
    const max = this.state.config.maxHistoryEntries;
    if (this.state.history.length > max) {
      this.state.history.length = max;
    }
  }
  async save() {
    const payload = JSON.stringify(this.state, null, 2) + "\n";
    this.writeQueue = this.writeQueue.then(async () => {
      await mkdir2(dirname(this.stateFile), { recursive: true });
      const tmp = `${this.stateFile}.${process.pid}.${Date.now()}.tmp`;
      await writeFile(tmp, payload, { encoding: "utf8", mode: 384 });
      await rename(tmp, this.stateFile);
    });
    return this.writeQueue;
  }
};

// src/core/tools.ts
var cachedDefineTool;
async function resolveDefineTool() {
  if (cachedDefineTool !== void 0) return cachedDefineTool;
  try {
    const pkgName = "@deepseek-ai/dsh-tools";
    const mod = await import(pkgName);
    cachedDefineTool = typeof mod?.defineTool === "function" ? mod.defineTool : null;
  } catch {
    cachedDefineTool = null;
  }
  return cachedDefineTool;
}
function buildScheduleFromArgs(args) {
  const mode = String(args.mode ?? "window").trim();
  const days = normalizeWeekdays(args.daysOfWeek);
  if (mode === "interval") {
    const minIntervalSec = Number(args.minIntervalSec ?? (args.minIntervalMinutes ? Number(args.minIntervalMinutes) * 60 : 1800));
    const maxIntervalSec = Number(args.maxIntervalSec ?? (args.maxIntervalMinutes ? Number(args.maxIntervalMinutes) * 60 : 7200));
    return {
      mode: "interval",
      minIntervalSec,
      maxIntervalSec,
      activeDaysOfWeek: days,
      activeStartTime: args.activeStartTime ? String(args.activeStartTime) : void 0,
      activeEndTime: args.activeEndTime ? String(args.activeEndTime) : void 0
    };
  }
  if (mode === "jitter") {
    const minOffsetSec = Number(args.minOffsetSec ?? (args.minOffsetMinutes !== void 0 ? Number(args.minOffsetMinutes) * 60 : 0));
    const maxOffsetSec = Number(args.maxOffsetSec ?? (args.maxOffsetMinutes !== void 0 ? Number(args.maxOffsetMinutes) * 60 : 1800));
    return {
      mode: "jitter",
      baseTime: String(args.baseTime ?? "09:00"),
      daysOfWeek: days,
      minOffsetSec,
      maxOffsetSec
    };
  }
  return {
    mode: "window",
    startTime: String(args.startTime ?? "09:00"),
    endTime: String(args.endTime ?? "11:30"),
    daysOfWeek: days,
    runsPerWindow: Number(args.runsPerWindow ?? 1)
  };
}
function buildTargetFromArgs(args) {
  const kind = String(args.targetKind ?? (args.command && !args.prompt ? "command" : "agent")).trim();
  if (kind === "command") {
    return {
      kind: "command",
      command: String(args.command ?? ""),
      cwd: args.cwd ? String(args.cwd) : void 0,
      timeoutSec: Number(args.timeoutSec ?? 120)
    };
  }
  return {
    kind: "agent",
    prompt: String(args.prompt ?? ""),
    sessionMode: args.sessionMode === "reuse" ? "reuse" : "new",
    targetSessionId: args.targetSessionId ? String(args.targetSessionId) : void 0,
    workspacePath: args.workspacePath ? String(args.workspacePath) : void 0,
    presetId: args.presetId ? String(args.presetId) : void 0,
    provider: args.provider ? String(args.provider) : void 0,
    model: args.model ? String(args.model) : void 0,
    timeoutSec: Number(args.timeoutSec ?? 300)
  };
}
function formatTaskSummary(task) {
  return {
    id: task.id,
    name: task.name,
    enabled: task.enabled,
    timezone: task.timezone,
    ruleSummary: describeScheduleRule(task.schedule, "zh"),
    schedule: task.schedule,
    targetKind: task.target.kind,
    nextRunAt: task.nextRunAt ? new Date(task.nextRunAt).toISOString() : null,
    nextRunLocal: task.nextRunAt ? new Date(task.nextRunAt).toLocaleString() : null,
    lastRunAt: task.lastRunAt ? new Date(task.lastRunAt).toISOString() : null,
    lastStatus: task.lastStatus ?? null,
    runCount: task.runCount,
    maxRuns: task.maxRuns ?? null
  };
}
function createSchedulerToolSpecs(engine, ensureReady) {
  const jsonRender = (_args, value) => [
    { type: "text", text: typeof value === "string" ? value : JSON.stringify(value, null, 2) }
  ];
  return [
    {
      name: "random_schedule_list",
      description: "List all randomized scheduled tasks in dsh-random-schedule, including schedule rules, next random trigger time, and execution stats.",
      parameters: {
        includeDisabled: {
          type: "boolean",
          required: false,
          description: "Include disabled tasks (default: true)."
        }
      },
      output: { schema: { type: "string" }, render: jsonRender },
      async execute(args = {}) {
        await ensureReady();
        const includeDisabled = args.includeDisabled !== false;
        const tasks = engine.store.listTasks().filter((t) => includeDisabled || t.enabled).map(formatTaskSummary);
        return JSON.stringify(
          {
            paused: engine.store.getConfig().paused,
            count: tasks.length,
            tasks
          },
          null,
          2
        );
      }
    },
    {
      name: "random_schedule_create",
      description: 'Create a new randomized scheduled task. Supports three random modes: "window" (random time inside HH:mm-HH:mm), "interval" (random interval between minIntervalSec and maxIntervalSec), and "jitter" (baseTime HH:mm + random offset in seconds). Target can be "agent" (send prompt to DSH agent) or "command" (run local shell command).',
      parameters: {
        name: { type: "string", required: true, description: "Task display name." },
        description: { type: "string", required: false, description: "Optional task notes." },
        mode: {
          type: "string",
          required: true,
          description: 'Schedule mode: "window", "interval", or "jitter".'
        },
        startTime: { type: "string", required: false, description: '[window] Window start "HH:mm".' },
        endTime: { type: "string", required: false, description: '[window] Window end "HH:mm" (supports cross-midnight).' },
        runsPerWindow: { type: "number", required: false, description: "[window] Random executions per window (1-20, default 1)." },
        minIntervalSec: { type: "number", required: false, description: "[interval] Minimum random interval in seconds (>=5)." },
        maxIntervalSec: { type: "number", required: false, description: "[interval] Maximum random interval in seconds." },
        activeStartTime: { type: "string", required: false, description: '[interval] Optional active hours start "HH:mm".' },
        activeEndTime: { type: "string", required: false, description: '[interval] Optional active hours end "HH:mm".' },
        baseTime: { type: "string", required: false, description: '[jitter] Base time "HH:mm".' },
        minOffsetSec: { type: "number", required: false, description: "[jitter] Min random offset in seconds (negative = earlier)." },
        maxOffsetSec: { type: "number", required: false, description: "[jitter] Max random offset in seconds." },
        daysOfWeek: {
          type: "array",
          required: false,
          description: "Allowed weekdays 0=Sun..6=Sat. Omit or empty array for every day."
        },
        targetKind: {
          type: "string",
          required: false,
          description: 'Execution target: "agent" (default) or "command".'
        },
        prompt: { type: "string", required: false, description: "[agent] Prompt sent to DSH agent." },
        sessionMode: { type: "string", required: false, description: '[agent] "new" (default) or "reuse".' },
        targetSessionId: { type: "string", required: false, description: '[agent] Optional existing session ID when sessionMode is "reuse".' },
        workspacePath: { type: "string", required: false, description: "[agent] Workspace directory path." },
        presetId: { type: "string", required: false, description: "[agent] Optional DSH agent preset ID." },
        command: { type: "string", required: false, description: "[command] Shell command to execute." },
        cwd: { type: "string", required: false, description: "[command] Working directory for command." },
        timeoutSec: { type: "number", required: false, description: "Execution timeout in seconds." },
        timezone: { type: "string", required: false, description: 'IANA timezone, e.g. "Asia/Shanghai".' },
        misfirePolicy: { type: "string", required: false, description: '"skip" (default) or "run_once".' },
        maxRuns: { type: "number", required: false, description: "Optional max execution count before auto-disabling." },
        enabled: { type: "boolean", required: false, description: "Whether enabled immediately (default true)." }
      },
      output: { schema: { type: "string" }, render: jsonRender },
      async execute(args) {
        await ensureReady();
        const created = await engine.createTask({
          name: String(args.name ?? ""),
          description: args.description ? String(args.description) : void 0,
          enabled: args.enabled !== false,
          timezone: args.timezone ? String(args.timezone) : void 0,
          schedule: buildScheduleFromArgs(args),
          target: buildTargetFromArgs(args),
          misfirePolicy: args.misfirePolicy === "run_once" ? "run_once" : "skip",
          maxRuns: args.maxRuns ? Number(args.maxRuns) : void 0
        });
        return JSON.stringify({ created: formatTaskSummary(created) }, null, 2);
      }
    },
    {
      name: "random_schedule_update",
      description: "Update an existing randomized scheduled task: toggle enabled, reroll next random trigger time, or modify prompt/command/schedule.",
      parameters: {
        id: { type: "string", required: true, description: "Task ID to update." },
        name: { type: "string", required: false, description: "New task name." },
        enabled: { type: "boolean", required: false, description: "Enable or disable the task." },
        reroll: { type: "boolean", required: false, description: "If true, immediately draw a brand new random nextRunAt." },
        mode: { type: "string", required: false, description: 'If changing schedule, set mode: "window", "interval", or "jitter".' },
        startTime: { type: "string", required: false, description: "[window] Start HH:mm." },
        endTime: { type: "string", required: false, description: "[window] End HH:mm." },
        runsPerWindow: { type: "number", required: false, description: "[window] Runs per window." },
        minIntervalSec: { type: "number", required: false, description: "[interval] Min interval seconds." },
        maxIntervalSec: { type: "number", required: false, description: "[interval] Max interval seconds." },
        baseTime: { type: "string", required: false, description: "[jitter] Base time HH:mm." },
        minOffsetSec: { type: "number", required: false, description: "[jitter] Min offset seconds." },
        maxOffsetSec: { type: "number", required: false, description: "[jitter] Max offset seconds." },
        daysOfWeek: { type: "array", required: false, description: "Allowed weekdays 0..6." },
        prompt: { type: "string", required: false, description: "Updated agent prompt." },
        command: { type: "string", required: false, description: "Updated shell command." },
        timezone: { type: "string", required: false, description: "Updated IANA timezone." }
      },
      output: { schema: { type: "string" }, render: jsonRender },
      async execute(args) {
        await ensureReady();
        const id = String(args.id ?? "").trim();
        const existing = engine.store.getTask(id);
        if (!existing) {
          return JSON.stringify({ error: `Task not found: ${id}` });
        }
        if (args.reroll && args.mode === void 0 && args.enabled === void 0 && args.prompt === void 0 && args.command === void 0 && args.name === void 0) {
          const rerolled = await engine.rerollTask(id);
          return JSON.stringify({ updated: formatTaskSummary(rerolled) }, null, 2);
        }
        const patch = {};
        if (args.name !== void 0) patch.name = String(args.name);
        if (args.enabled !== void 0) patch.enabled = Boolean(args.enabled);
        if (args.timezone !== void 0) patch.timezone = String(args.timezone);
        if (args.reroll) patch.reroll = true;
        if (args.mode !== void 0) {
          patch.schedule = buildScheduleFromArgs(args);
        }
        if (args.prompt !== void 0 && existing.target.kind === "agent") {
          patch.target = { ...existing.target, prompt: String(args.prompt) };
        } else if (args.command !== void 0 && existing.target.kind === "command") {
          patch.target = { ...existing.target, command: String(args.command) };
        }
        const updated = await engine.updateTask(id, patch);
        return JSON.stringify({ updated: formatTaskSummary(updated) }, null, 2);
      }
    },
    {
      name: "random_schedule_delete",
      description: "Delete a randomized scheduled task by ID.",
      parameters: {
        id: { type: "string", required: true, description: "Task ID to delete." }
      },
      output: { schema: { type: "string" }, render: jsonRender },
      async execute(args) {
        await ensureReady();
        const deleted = await engine.deleteTask(String(args.id ?? "").trim());
        return JSON.stringify({ deleted, id: args.id });
      }
    },
    {
      name: "random_schedule_run_now",
      description: "Trigger a randomized scheduled task immediately for testing or on-demand execution.",
      parameters: {
        id: { type: "string", required: true, description: "Task ID to execute now." }
      },
      output: { schema: { type: "string" }, render: jsonRender },
      async execute(args) {
        await ensureReady();
        const run = await engine.runTaskNow(String(args.id ?? "").trim());
        return JSON.stringify({ started: run }, null, 2);
      }
    },
    {
      name: "random_schedule_history",
      description: "View recent execution history of randomized scheduled tasks.",
      parameters: {
        taskId: { type: "string", required: false, description: "Optional task ID filter." },
        limit: { type: "number", required: false, description: "Max number of records (default 10, max 50)." }
      },
      output: { schema: { type: "string" }, render: jsonRender },
      async execute(args = {}) {
        await ensureReady();
        const limit = Math.min(50, Math.max(1, Number(args.limit) || 10));
        const records = engine.store.listHistory(args.taskId?.trim() || void 0, limit);
        return JSON.stringify({ count: records.length, records }, null, 2);
      }
    }
  ];
}
function installAgentToolsBridge(params) {
  const { ctx, engine, ensureReady } = params;
  const specs = createSchedulerToolSpecs(engine, ensureReady);
  const disposers = [];
  const attachedScopes = /* @__PURE__ */ new WeakSet();
  const registerOntoToolsService = async (tools, scopeLabel) => {
    if (attachedScopes.has(tools)) return;
    attachedScopes.add(tools);
    const defineTool = await resolveDefineTool();
    const localDisposers = [];
    for (const spec of specs) {
      try {
        const toolObj = defineTool ? defineTool(spec) : spec;
        const dispose = tools.register(toolObj);
        if (typeof dispose === "function") {
          localDisposers.push(dispose);
        }
      } catch (err) {
        ctx.logger.warn(
          `[dsh-random-schedule] Failed to register tool ${String(spec.name)} (${scopeLabel}):`,
          err
        );
      }
    }
    if (localDisposers.length > 0) {
      disposers.push(...localDisposers);
    }
    engine.recordLog("info", "tools", `\u5DF2\u6CE8\u518C ${specs.length} \u4E2A\u968F\u673A\u5B9A\u65F6\u7BA1\u7406 Agent \u5DE5\u5177 (${scopeLabel})`);
  };
  const attachToContext = (targetCtx, label) => {
    if (!targetCtx) return;
    const directTools = getOptionalService(targetCtx, "tools");
    if (directTools && typeof directTools.register === "function") {
      void registerOntoToolsService(directTools, label);
      return;
    }
    if (typeof targetCtx.inject === "function") {
      try {
        const d = targetCtx.inject(["tools"], (toolCtx) => {
          const t = getOptionalService(toolCtx, "tools");
          if (t && typeof t.register === "function") {
            void registerOntoToolsService(t, label);
          }
        });
        if (typeof d === "function") disposers.push(d);
      } catch {
      }
    }
  };
  attachToContext(ctx, "host");
  const attachAgent = (agent) => {
    if (!agent?.ctx || agent.ctx === ctx) return;
    attachToContext(agent.ctx, `agent:${agent.id}`);
  };
  const attachExistingAgents = () => {
    const agents = getOptionalService(ctx, "agents");
    if (!agents || typeof agents.list !== "function") return;
    for (const agent of agents.list()) {
      attachAgent(agent);
    }
  };
  attachExistingAgents();
  if (typeof ctx.inject === "function") {
    const d = ctx.inject(["agents"], () => attachExistingAgents());
    if (typeof d === "function") disposers.push(d);
  }
  if (typeof ctx.on === "function") {
    disposers.push(
      ctx.on("agent/created", (payload) => {
        attachAgent(payload?.agent);
      })
    );
  }
  return () => {
    for (const d of disposers.splice(0)) {
      try {
        d();
      } catch {
      }
    }
  };
}

// src/host/index.ts
var name = "dsh-random-schedule";
var inject = [];
var RandomScheduleRuntime = class {
  constructor(ctx, config = {}) {
    this.ctx = ctx;
    this.config = config;
    this.store = new SchedulerStore(config.dataDir);
    this.engine = new RandomSchedulerEngine(ctx, this.store);
  }
  store;
  engine;
  started = false;
  startPromise = null;
  toolsDisposer = null;
  async ensureLoaded() {
    if (this.started) return;
    if (!this.startPromise) {
      this.startPromise = this.start();
    }
    return this.startPromise;
  }
  async start() {
    if (this.started) return;
    await this.store.load();
    if (this.config.registerAgentTools !== false && !this.toolsDisposer) {
      this.toolsDisposer = installAgentToolsBridge({
        ctx: this.ctx,
        engine: this.engine,
        ensureReady: () => this.ensureLoaded()
      });
    }
    if (this.config.autoStart !== false) {
      await this.engine.start();
    }
    this.started = true;
    this.ctx.logger.info(
      `[dsh-random-schedule] Ready (dataDir=${this.store.dataDir}, apiPrefix=${this.config.apiPrefix || "/api/random-schedule"}).`
    );
  }
  handleRpc(endpoint, payload) {
    return dispatchRandomScheduleRpc({
      ctx: this.ctx,
      engine: this.engine,
      ensureReady: () => this.ensureLoaded(),
      endpoint,
      payload
    });
  }
  mountConnectionRpc(connCtx) {
    const conn = getOptionalService(connCtx, "connection");
    if (!conn) return () => {
    };
    const disposers = [];
    if (typeof conn.rpc?.handle === "function") {
      try {
        const dispose = conn.rpc.handle(
          "/random-schedule",
          async (endpoint, payload) => this.handleRpc(endpoint, payload),
          { authority: "trusted-host" }
        );
        if (typeof dispose === "function") {
          disposers.push(() => {
            void Promise.resolve(dispose()).catch(() => {
            });
          });
        }
        this.ctx.logger.info("[dsh-random-schedule] Mounted Connection RPC channel /random-schedule");
      } catch (err) {
        this.ctx.logger.warn("[dsh-random-schedule] Failed to mount Connection RPC:", err);
      }
    }
    if (typeof conn.fetch?.register === "function") {
      try {
        const dispose = conn.fetch.register({
          path: "/api/random-schedule.rpc",
          methods: ["POST"],
          requestBody: "buffered",
          fetch: async (request) => {
            try {
              const body = await request.json();
              const res = await this.handleRpc(String(body.endpoint || ""), body.payload);
              return Response.json(res);
            } catch (err) {
              return Response.json(
                { ok: false, error: { code: "bad-request", message: String(err), details: {} } },
                { status: 400 }
              );
            }
          }
        });
        if (typeof dispose === "function") disposers.push(dispose);
        this.ctx.logger.info("[dsh-random-schedule] Mounted Connection Fetch route /api/random-schedule.rpc");
      } catch (err) {
        this.ctx.logger.warn("[dsh-random-schedule] Failed to mount Connection Fetch route:", err);
      }
    }
    return () => {
      for (const d of disposers) {
        try {
          d();
        } catch {
        }
      }
    };
  }
  mountHttpRoutes(httpCtx) {
    return registerSchedulerHttpRoutes({
      ctx: httpCtx,
      prefix: this.config.apiPrefix || "/api/random-schedule",
      engine: this.engine,
      ensureReady: () => this.ensureLoaded()
    });
  }
  async dispose() {
    if (this.toolsDisposer) {
      this.toolsDisposer();
      this.toolsDisposer = null;
    }
    await this.engine.stop();
    this.started = false;
    this.startPromise = null;
    this.ctx.logger.info("[dsh-random-schedule] Stopped.");
  }
};
function apply(ctx, config = {}) {
  const runtime = new RandomScheduleRuntime(ctx, config);
  let connectionMounted = false;
  let httpRoutesMounted = false;
  ctx.effect(() => {
    void runtime.ensureLoaded().catch((err) => {
      ctx.logger.error("[dsh-random-schedule] Initialization failed:", err);
    });
    return () => {
      void runtime.dispose();
    };
  }, "dsh-random-schedule: runtime");
  if (typeof ctx.inject === "function") {
    const mountWebConnection = (webConnCtx, label) => {
      if (connectionMounted) return;
      connectionMounted = true;
      webConnCtx.effect(() => {
        const dispose = runtime.mountConnectionRpc(webConnCtx);
        return () => {
          connectionMounted = false;
          dispose();
        };
      }, `dsh-random-schedule: connection rpc (${label})`);
    };
    const mountWebHttpRoutes = (httpCtx, label) => {
      if (httpRoutesMounted) return;
      httpRoutesMounted = true;
      httpCtx.effect(() => {
        const dispose = runtime.mountHttpRoutes(httpCtx);
        return () => {
          httpRoutesMounted = false;
          dispose();
        };
      }, `dsh-random-schedule: http routes (${label})`);
    };
    ctx.inject(["connection", "webServer"], (webConnCtx) => mountWebConnection(webConnCtx, "webServer"));
    ctx.inject(["connection", "httpServer"], (webConnCtx) => mountWebConnection(webConnCtx, "httpServer"));
    ctx.inject(["connection"], (connCtx) => {
      if (connectionMounted) return;
      if (connCtx.get?.("webServer") !== void 0 || connCtx.get?.("httpServer") !== void 0) return;
      mountWebConnection(connCtx, "desktop");
    });
    ctx.inject(["webServer"], (httpCtx) => mountWebHttpRoutes(httpCtx, "webServer"));
    ctx.inject(["httpServer"], (httpCtx) => mountWebHttpRoutes(httpCtx, "httpServer"));
  } else if (getOptionalService(ctx, "webServer") || getOptionalService(ctx, "httpServer")) {
    ctx.effect(() => runtime.mountHttpRoutes(ctx), "dsh-random-schedule: http routes");
  }
}
var index_default = { name, inject, apply };
export {
  RandomScheduleRuntime,
  RandomSchedulerEngine,
  SchedulerStore,
  addCalendarDays,
  apply,
  clampInt,
  computeNextRun,
  createDefaultAgentTarget,
  createDefaultCommandTarget,
  createDefaultGlobalConfig,
  createDefaultIntervalRule,
  createDefaultJitterRule,
  createDefaultWindowRule,
  createSchedulerToolSpecs,
  cryptoRandomFloat,
  index_default as default,
  describeScheduleRule,
  detectLocalTimezone,
  executeAgentTarget,
  executeCommandTarget,
  executeTaskTarget,
  formatDateKey,
  formatDurationCompact,
  formatWeekdays,
  getZonedDateParts,
  inject,
  installAgentToolsBridge,
  isValidTimezone,
  mergeGlobalConfig,
  name,
  normalizeAndValidateRule,
  normalizeWeekdays,
  parseTimeOfDay,
  previewUpcomingRuns,
  resolveTimezone,
  sanitizeTarget,
  zonedToUtcMs
};
//# sourceMappingURL=index.js.map
