window.__ModuleLoader__.load({
  id: "dsh-random-schedule",
  factory: (require) => {
    var module = { exports: {} };
    var exports = module.exports;
    Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/client/index.tsx
var index_exports = {};
__export(index_exports, {
  apply: () => apply,
  inject: () => inject
});
module.exports = __toCommonJS(index_exports);
var import_react = require("react");

// src/shared/defaults.ts
var DEFAULT_TIMEZONE = "Asia/Shanghai";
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

// src/client/index.tsx
var import_jsx_runtime = require("react/jsx-runtime");
var NS = "dsh-random-schedule";
var PANEL_ID = "random-schedule";
var STYLE_ID = "dsh-random-schedule/ui.css";
var zh = {
  nav: "\u968F\u673A\u5B9A\u65F6\u4EFB\u52A1",
  title: "\u968F\u673A\u5B9A\u65F6\u4EFB\u52A1",
  subtitle: "\u652F\u6301\u65F6\u6BB5\u7A97\u53E3\u968F\u673A\u3001\u968F\u673A\u95F4\u9694\u5FAA\u73AF\u3001\u57FA\u51C6\u65F6\u95F4\u6296\u52A8\uFF1B\u81EA\u52A8\u89E6\u53D1 DSH Agent \u6216\u672C\u5730\u547D\u4EE4"
};
var en = {
  nav: "Random Cron",
  title: "Random Scheduler (dsh-random-schedule)",
  subtitle: "Run DSH Agent prompts or shell commands at randomized times (window, interval, jitter)"
};
var WEEKDAY_LABELS = [
  { day: 1, label: "\u5468\u4E00" },
  { day: 2, label: "\u5468\u4E8C" },
  { day: 3, label: "\u5468\u4E09" },
  { day: 4, label: "\u5468\u56DB" },
  { day: 5, label: "\u5468\u4E94" },
  { day: 6, label: "\u5468\u516D" },
  { day: 0, label: "\u5468\u65E5" }
];
var COMMON_TIMEZONES = [
  "Asia/Shanghai",
  "Asia/Tokyo",
  "Asia/Singapore",
  "Asia/Hong_Kong",
  "UTC",
  "America/New_York",
  "America/Los_Angeles",
  "Europe/London",
  "Europe/Berlin"
];
var STYLES = `
.rsched-page {
  height: 100%;
  width: 100%;
  overflow-y: auto;
  box-sizing: border-box;
  padding: 26px 34px 42px;
}
.rsched-page-inner {
  max-width: 1100px;
  margin: 0 auto;
}
.rsched-root {
  display: flex;
  flex-direction: column;
  gap: 16px;
  font-size: 13px;
  color: var(--dsw-alias-label-primary, var(--dsw-alias-text-primary, #1f2937));
  padding-bottom: 24px;
  min-width: 0;
}
.rsched-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: 12px;
  border-bottom: 1px solid var(--dsw-alias-border-primary, rgba(128,128,128,0.22));
  padding-bottom: 12px;
}
.rsched-title { font-size: 18px; font-weight: 600; margin: 0 0 4px 0; }
.rsched-sub { font-size: 12px; opacity: 0.72; margin: 0; }
.rsched-tabs { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; }
.rsched-tab {
  padding: 6px 12px;
  border-radius: 8px;
  border: 1px solid var(--dsw-alias-border-primary, rgba(128,128,128,0.25));
  background: transparent;
  color: inherit;
  cursor: pointer;
  font-size: 12px;
}
.rsched-tab.active {
  background: var(--dsw-alias-brand-primary, #4f6ef7);
  border-color: var(--dsw-alias-brand-primary, #4f6ef7);
  color: #fff;
}
.rsched-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 10px;
}
.rsched-stat {
  border: 1px solid var(--dsw-alias-border-primary, rgba(128,128,128,0.22));
  border-radius: 10px;
  padding: 12px 14px;
  background: var(--dsw-alias-bg-secondary, rgba(128,128,128,0.04));
}
.rsched-stat-num { font-size: 20px; font-weight: 700; margin-top: 2px; }
.rsched-stat-label { font-size: 11px; opacity: 0.68; }
.rsched-card {
  border: 1px solid var(--dsw-alias-border-primary, rgba(128,128,128,0.22));
  border-radius: 10px;
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  background: var(--dsw-alias-bg-secondary, rgba(128,128,128,0.03));
}
.rsched-task-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  flex-wrap: wrap;
}
.rsched-badges { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; }
.rsched-badge {
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 99px;
  background: rgba(128,128,128,0.14);
  white-space: nowrap;
}
.rsched-badge.brand { background: rgba(79,110,247,0.16); color: #4f6ef7; }
.rsched-badge.ok { background: rgba(34,197,94,0.16); color: #16a34a; }
.rsched-badge.warn { background: rgba(245,158,11,0.18); color: #d97706; }
.rsched-badge.err { background: rgba(239,68,68,0.16); color: #ef4444; }
.rsched-actions { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; }
.rsched-btn {
  padding: 6px 11px;
  border-radius: 7px;
  border: 1px solid var(--dsw-alias-border-primary, rgba(128,128,128,0.28));
  background: transparent;
  color: inherit;
  cursor: pointer;
  font-size: 12px;
}
.rsched-btn:hover:not(:disabled) { background: rgba(128,128,128,0.1); }
.rsched-btn.primary {
  background: var(--dsw-alias-brand-primary, #4f6ef7);
  border-color: var(--dsw-alias-brand-primary, #4f6ef7);
  color: #fff;
}
.rsched-btn.primary:hover:not(:disabled) { opacity: 0.92; }
.rsched-btn.danger {
  background: rgba(239,68,68,0.12);
  border-color: rgba(239,68,68,0.4);
  color: #ef4444;
}
.rsched-btn:disabled { opacity: 0.5; cursor: not-allowed; }
.rsched-row {
  display: grid;
  grid-template-columns: 145px minmax(0, 1fr);
  gap: 10px;
  align-items: center;
}
@media (max-width: 680px) {
  .rsched-row { grid-template-columns: 1fr; gap: 4px; }
}
.rsched-label { font-size: 12px; opacity: 0.82; }
.rsched-input, .rsched-select, .rsched-textarea {
  width: 100%;
  box-sizing: border-box;
  padding: 7px 10px;
  border-radius: 7px;
  border: 1px solid var(--dsw-alias-border-primary, rgba(128,128,128,0.3));
  background: var(--dsw-alias-bg-primary, transparent);
  color: inherit;
  font-size: 13px;
  font-family: inherit;
}
.rsched-textarea { min-height: 82px; resize: vertical; line-height: 1.5; }
.rsched-inline { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
.rsched-chip {
  padding: 4px 10px;
  border-radius: 99px;
  border: 1px solid var(--dsw-alias-border-primary, rgba(128,128,128,0.3));
  background: transparent;
  color: inherit;
  cursor: pointer;
  font-size: 12px;
}
.rsched-chip.selected {
  background: var(--dsw-alias-brand-primary, #4f6ef7);
  border-color: var(--dsw-alias-brand-primary, #4f6ef7);
  color: #fff;
}
.rsched-hint {
  font-size: 12px;
  padding: 9px 12px;
  border-radius: 8px;
  background: rgba(79,110,247,0.08);
  line-height: 1.5;
}
.rsched-err {
  font-size: 12px;
  padding: 9px 12px;
  border-radius: 8px;
  background: rgba(239,68,68,0.12);
  color: #ef4444;
  word-break: break-word;
}
.rsched-preview-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 12px;
  padding: 8px 10px;
  border-radius: 8px;
  background: rgba(128,128,128,0.07);
}
.rsched-pre {
  margin: 0;
  padding: 8px 10px;
  border-radius: 6px;
  background: rgba(128,128,128,0.08);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 12px;
  white-space: pre-wrap;
  word-break: break-word;
  max-height: 220px;
  overflow-y: auto;
}
.rsched-meta-line {
  font-size: 12px;
  opacity: 0.78;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}
`;
function injectStyles() {
  if (typeof document === "undefined") return;
  if (document.querySelector(`style[data-plugin-css="${STYLE_ID}"]`)) return;
  const tag = document.createElement("style");
  tag.dataset.plugin = NS;
  tag.dataset.pluginCss = STYLE_ID;
  tag.textContent = STYLES;
  document.head.appendChild(tag);
}
async function callHost(connection, endpoint, payload = {}) {
  const errors = [];
  try {
    const res = await fetch("/api/random-schedule.rpc", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ endpoint, payload })
    });
    if (res.status !== 404 && res.status !== 405) {
      const json = await res.json();
      if (!res.ok || !json.ok) {
        throw new Error(json.error?.message || `HTTP ${res.status}`);
      }
      return json.value;
    }
    errors.push(`fetch(/api/random-schedule.rpc): HTTP ${res.status}`);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (!msg.includes("HTTP 404") && !msg.includes("HTTP 405")) {
      throw err;
    }
    errors.push(msg);
  }
  if (connection?.rpc?.call) {
    try {
      const res = await connection.rpc.call("/random-schedule", endpoint, payload);
      if (res && res.ok) return res.value;
      const errMsg = res && !res.ok ? res.error?.message || "RPC error" : "Invalid RPC response";
      throw new Error(errMsg);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (!msg.includes("HTTP 404") && !msg.includes("HTTP 405") && !msg.includes("transport failure")) {
        throw err;
      }
      errors.push(msg);
    }
  }
  const fallbackRes = await fetch("/api/random-schedule/rpc", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ endpoint, payload })
  });
  const fallbackJson = await fallbackRes.json();
  if (!fallbackRes.ok || !fallbackJson.ok) {
    throw new Error(fallbackJson.error?.message || errors.join("; ") || `HTTP ${fallbackRes.status}`);
  }
  return fallbackJson.value;
}
function formatDateTime(ts, timezone) {
  if (!ts) return "\u2014";
  try {
    return new Intl.DateTimeFormat("zh-CN", {
      timeZone: timezone || DEFAULT_TIMEZONE,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      weekday: "short",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23"
    }).format(new Date(ts));
  } catch {
    return new Date(ts).toLocaleString();
  }
}
function formatCountdown(targetMs, nowMs) {
  if (!targetMs) return "\u672A\u6392\u7A0B";
  const diffSec = Math.round((targetMs - nowMs) / 1e3);
  if (diffSec <= 0) return "\u5373\u5C06\u89E6\u53D1...";
  const days = Math.floor(diffSec / 86400);
  const hours = Math.floor(diffSec % 86400 / 3600);
  const mins = Math.floor(diffSec % 3600 / 60);
  const secs = diffSec % 60;
  if (days > 0) return `${days}\u5929 ${hours}\u5C0F\u65F6 ${mins}\u5206\u540E`;
  if (hours > 0) return `${hours}\u5C0F\u65F6 ${mins}\u5206 ${secs}\u79D2\u540E`;
  if (mins > 0) return `${mins}\u5206 ${secs}\u79D2\u540E`;
  return `${secs}\u79D2\u540E`;
}
function statusBadge(status) {
  switch (status) {
    case "running":
      return { text: "\u8FD0\u884C\u4E2D", cls: "brand" };
    case "success":
      return { text: "\u6210\u529F", cls: "ok" };
    case "timeout":
      return { text: "\u8D85\u65F6", cls: "warn" };
    case "cancelled":
      return { text: "\u5DF2\u53D6\u6D88", cls: "warn" };
    case "error":
      return { text: "\u5931\u8D25", cls: "err" };
    default:
      return { text: "\u5F85\u6267\u884C", cls: "" };
  }
}
function modeLabel(mode) {
  if (mode === "window") return "\u65F6\u6BB5\u7A97\u53E3\u968F\u673A";
  if (mode === "interval") return "\u968F\u673A\u95F4\u9694\u5FAA\u73AF";
  return "\u57FA\u51C6\u65F6\u95F4+\u6296\u52A8";
}
function createBlankDraft(config) {
  return {
    name: "",
    description: "",
    enabled: true,
    timezone: config?.defaultTimezone || DEFAULT_TIMEZONE,
    misfirePolicy: "skip",
    maxRuns: 0,
    schedule: createDefaultWindowRule(),
    target: createDefaultAgentTarget(config?.defaultWorkspace || "", config?.defaultPreset || "")
  };
}
function taskToDraft(task) {
  return {
    editingId: task.id,
    name: task.name,
    description: task.description || "",
    enabled: task.enabled,
    timezone: task.timezone,
    misfirePolicy: task.misfirePolicy,
    maxRuns: task.maxRuns || 0,
    schedule: structuredClone(task.schedule),
    target: structuredClone(task.target)
  };
}
function RandomScheduleIcon() {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", { width: "18", height: "18", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round", children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", { cx: "12", cy: "12", r: "9" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polyline", { points: "12 7 12 12 15.5 14" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M18.5 3.5l2 2-2 2" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M5.5 3.5l-2 2 2 2" })
  ] });
}
function RandomSchedulePanel({ connection, fullPage }) {
  injectStyles();
  const [state, setState] = (0, import_react.useState)(null);
  const [loading, setLoading] = (0, import_react.useState)(true);
  const [saving, setSaving] = (0, import_react.useState)(false);
  const [error, setError] = (0, import_react.useState)(null);
  const [notice, setNotice] = (0, import_react.useState)(null);
  const [tab, setTab] = (0, import_react.useState)("tasks");
  const [draft, setDraft] = (0, import_react.useState)(null);
  const [previewRuns, setPreviewRuns] = (0, import_react.useState)([]);
  const [draftGlobal, setDraftGlobal] = (0, import_react.useState)(null);
  const [nowMs, setNowMs] = (0, import_react.useState)(() => Date.now());
  const [expandedRunId, setExpandedRunId] = (0, import_react.useState)(null);
  const [intervalUnit, setIntervalUnit] = (0, import_react.useState)("min");
  const refresh = (0, import_react.useCallback)(async () => {
    try {
      const snap = await callHost(connection, "state");
      setState(snap);
      setDraftGlobal((prev) => prev ?? snap.config);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }, [connection]);
  (0, import_react.useEffect)(() => {
    void refresh();
    const poll = setInterval(() => {
      void refresh();
    }, 4e3);
    return () => clearInterval(poll);
  }, [refresh]);
  (0, import_react.useEffect)(() => {
    const ticker = setInterval(() => setNowMs(Date.now()), 1e3);
    return () => clearInterval(ticker);
  }, []);
  const flashNotice = (msg) => {
    setNotice(msg);
    setTimeout(() => {
      setNotice((curr) => curr === msg ? null : curr);
    }, 3500);
  };
  const openCreateEditor = () => {
    const nextDraft = createBlankDraft(state?.config);
    setDraft(nextDraft);
    setIntervalUnit("min");
    setPreviewRuns([]);
    void runPreview(nextDraft.schedule, nextDraft.timezone);
  };
  const openEditEditor = (task) => {
    const nextDraft = taskToDraft(task);
    setDraft(nextDraft);
    if (task.schedule.mode === "interval") {
      if (task.schedule.minIntervalSec % 3600 === 0 && task.schedule.maxIntervalSec % 3600 === 0) {
        setIntervalUnit("hour");
      } else if (task.schedule.minIntervalSec % 60 === 0 && task.schedule.maxIntervalSec % 60 === 0) {
        setIntervalUnit("min");
      } else {
        setIntervalUnit("sec");
      }
    }
    setPreviewRuns([]);
    void runPreview(nextDraft.schedule, nextDraft.timezone);
  };
  const runPreview = async (schedule, timezone) => {
    try {
      const res = await callHost(connection, "schedule.preview", { schedule, timezone, count: 5 });
      setPreviewRuns(res.runs || []);
    } catch {
      setPreviewRuns([]);
    }
  };
  const saveDraft = async () => {
    if (!draft) return;
    setSaving(true);
    setError(null);
    try {
      const input = {
        name: draft.name.trim(),
        description: draft.description.trim() || void 0,
        enabled: draft.enabled,
        timezone: draft.timezone.trim() || DEFAULT_TIMEZONE,
        schedule: draft.schedule,
        target: draft.target,
        misfirePolicy: draft.misfirePolicy,
        maxRuns: draft.maxRuns > 0 ? draft.maxRuns : void 0
      };
      if (draft.editingId) {
        await callHost(connection, "task.update", { id: draft.editingId, patch: input });
        flashNotice(`\u5DF2\u66F4\u65B0\u4EFB\u52A1\u300C${input.name}\u300D`);
      } else {
        await callHost(connection, "task.create", input);
        flashNotice(`\u5DF2\u521B\u5EFA\u968F\u673A\u5B9A\u65F6\u4EFB\u52A1\u300C${input.name}\u300D`);
      }
      setDraft(null);
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setSaving(false);
    }
  };
  const toggleTask = async (task) => {
    try {
      await callHost(connection, "task.toggle", { id: task.id, enabled: !task.enabled });
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  };
  const rerollTask = async (task) => {
    try {
      const updated = await callHost(connection, "task.reroll", { id: task.id });
      flashNotice(`\u5DF2\u91CD\u62BD\u300C${task.name}\u300D\u4E0B\u6B21\u65F6\u95F4\uFF1A${formatDateTime(updated.nextRunAt, updated.timezone)}`);
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  };
  const runNow = async (task) => {
    try {
      await callHost(connection, "task.run", { id: task.id });
      flashNotice(`\u5DF2\u7ACB\u5373\u89E6\u53D1\u300C${task.name}\u300D`);
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  };
  const deleteTask = async (task) => {
    if (typeof window !== "undefined" && !window.confirm(`\u786E\u5B9A\u5220\u9664\u4EFB\u52A1\u300C${task.name}\u300D\u5417\uFF1F`)) {
      return;
    }
    try {
      await callHost(connection, "task.delete", { id: task.id });
      flashNotice(`\u5DF2\u5220\u9664\u4EFB\u52A1\u300C${task.name}\u300D`);
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  };
  const cancelRun = async (runId) => {
    try {
      await callHost(connection, "run.cancel", { runId });
      flashNotice("\u5DF2\u53D1\u9001\u53D6\u6D88\u4FE1\u53F7");
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  };
  const clearHistory = async () => {
    try {
      await callHost(connection, "history.clear", {});
      flashNotice("\u5DF2\u6E05\u7A7A\u6267\u884C\u5386\u53F2");
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  };
  const toggleGlobalPause = async () => {
    if (!state) return;
    try {
      const updated = await callHost(connection, "config.update", {
        paused: !state.config.paused
      });
      setDraftGlobal(updated);
      flashNotice(updated.paused ? "\u5DF2\u5168\u5C40\u6682\u505C\u6240\u6709\u5B9A\u65F6\u8C03\u5EA6" : "\u5DF2\u6062\u590D\u5168\u5C40\u5B9A\u65F6\u8C03\u5EA6");
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  };
  const saveGlobalSettings = async () => {
    if (!draftGlobal) return;
    setSaving(true);
    setError(null);
    try {
      const updated = await callHost(
        connection,
        "config.update",
        draftGlobal
      );
      setDraftGlobal(updated);
      flashNotice("\u5DF2\u4FDD\u5B58\u5168\u5C40\u8BBE\u7F6E");
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setSaving(false);
    }
  };
  const stats = (0, import_react.useMemo)(() => {
    const tasks = state?.tasks ?? [];
    const enabled = tasks.filter((t) => t.enabled).length;
    const running = state?.activeRuns?.length ?? 0;
    const totalRuns = tasks.reduce((sum, t) => sum + (t.runCount || 0), 0);
    return { total: tasks.length, enabled, running, totalRuns };
  }, [state]);
  const activeTaskIds = (0, import_react.useMemo)(() => {
    return new Set((state?.activeRuns ?? []).map((r) => r.taskId));
  }, [state]);
  const switchScheduleMode = (mode) => {
    if (!draft) return;
    const nextRule = mode === "window" ? createDefaultWindowRule() : mode === "interval" ? createDefaultIntervalRule() : createDefaultJitterRule();
    setDraft({ ...draft, schedule: nextRule });
    void runPreview(nextRule, draft.timezone);
  };
  const switchTargetKind = (kind) => {
    if (!draft) return;
    const nextTarget = kind === "agent" ? createDefaultAgentTarget(state?.config.defaultWorkspace, state?.config.defaultPreset) : createDefaultCommandTarget(state?.config.defaultWorkspace);
    setDraft({ ...draft, target: nextTarget });
  };
  const patchAgentTarget = (patch) => {
    if (!draft || draft.target.kind !== "agent") return;
    setDraft({ ...draft, target: { ...draft.target, ...patch, kind: "agent" } });
  };
  const patchCommandTarget = (patch) => {
    if (!draft || draft.target.kind !== "command") return;
    setDraft({ ...draft, target: { ...draft.target, ...patch, kind: "command" } });
  };
  const toggleWeekday = (current, day) => {
    if (current.includes(day)) return current.filter((d) => d !== day);
    return [...current, day].sort((a, b) => a - b);
  };
  const unitFactor = intervalUnit === "hour" ? 3600 : intervalUnit === "min" ? 60 : 1;
  const content = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-root", children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-header", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { className: "rsched-title", children: zh.title }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "rsched-sub", children: zh.subtitle })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-tabs", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
          "button",
          {
            className: `rsched-tab ${tab === "tasks" ? "active" : ""}`,
            onClick: () => setTab("tasks"),
            children: [
              "\u5B9A\u65F6\u4EFB\u52A1 (",
              stats.total,
              ")"
            ]
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
          "button",
          {
            className: `rsched-tab ${tab === "history" ? "active" : ""}`,
            onClick: () => setTab("history"),
            children: [
              "\u6267\u884C\u5386\u53F2 (",
              state?.history.length ?? 0,
              ")"
            ]
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          "button",
          {
            className: `rsched-tab ${tab === "settings" ? "active" : ""}`,
            onClick: () => setTab("settings"),
            children: "\u5168\u5C40\u8BBE\u7F6E"
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          "button",
          {
            className: `rsched-tab ${tab === "logs" ? "active" : ""}`,
            onClick: () => setTab("logs"),
            children: "\u8FD0\u884C\u65E5\u5FD7"
          }
        )
      ] })
    ] }),
    error && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-err", children: [
      "\u26A0\uFE0F ",
      error
    ] }),
    notice && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-hint", children: [
      "\u2705 ",
      notice
    ] }),
    loading && !state ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "rsched-card", children: "\u6B63\u5728\u8FDE\u63A5 dsh-random-schedule \u5BBF\u4E3B\u670D\u52A1..." }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-stats", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-stat", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "rsched-stat-label", children: "\u8C03\u5EA6\u5668\u72B6\u6001" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "rsched-stat-num", style: { color: state?.config.paused ? "#d97706" : "#16a34a" }, children: state?.config.paused ? "\u5DF2\u5168\u5C40\u6682\u505C" : "\u8FD0\u884C\u4E2D" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-stat", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "rsched-stat-label", children: "\u5DF2\u542F\u7528 / \u603B\u4EFB\u52A1" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-stat-num", children: [
            stats.enabled,
            " / ",
            stats.total
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-stat", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "rsched-stat-label", children: "\u5F53\u524D\u6267\u884C\u4E2D" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "rsched-stat-num", children: stats.running })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-stat", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "rsched-stat-label", children: "\u7D2F\u8BA1\u89E6\u53D1\u6B21\u6570" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "rsched-stat-num", children: stats.totalRuns })
        ] })
      ] }),
      tab === "tasks" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-inline", style: { justifyContent: "space-between" }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-actions", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "rsched-btn primary", onClick: openCreateEditor, children: "+ \u65B0\u5EFA\u968F\u673A\u5B9A\u65F6\u4EFB\u52A1" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "rsched-btn", onClick: toggleGlobalPause, children: state?.config.paused ? "\u25B6 \u6062\u590D\u5168\u5C40\u8C03\u5EA6" : "\u23F8 \u5168\u5C40\u6682\u505C" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "rsched-btn", onClick: () => void refresh(), children: "\u5237\u65B0\u72B6\u6001" })
        ] }),
        draft && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-card", style: { borderColor: "var(--dsw-alias-brand-primary, #4f6ef7)" }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-task-top", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: draft.editingId ? "\u7F16\u8F91\u968F\u673A\u5B9A\u65F6\u4EFB\u52A1" : "\u65B0\u5EFA\u968F\u673A\u5B9A\u65F6\u4EFB\u52A1" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "rsched-btn", onClick: () => setDraft(null), children: "\u53D6\u6D88" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-row", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "rsched-label", children: "\u4EFB\u52A1\u540D\u79F0 *" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
              "input",
              {
                className: "rsched-input",
                placeholder: "\u4F8B\u5982\uFF1A\u6BCF\u65E5\u4E0A\u5348\u968F\u673A\u5DE1\u68C0 / \u5B9A\u65F6\u968F\u673A\u6253\u5361\u63D0\u9192",
                value: draft.name,
                onChange: (e) => setDraft({ ...draft, name: e.target.value })
              }
            )
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-row", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "rsched-label", children: "\u5907\u6CE8\u8BF4\u660E" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
              "input",
              {
                className: "rsched-input",
                placeholder: "\u53EF\u9009\u8BF4\u660E",
                value: draft.description,
                onChange: (e) => setDraft({ ...draft, description: e.target.value })
              }
            )
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-row", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "rsched-label", children: "\u968F\u673A\u8C03\u5EA6\u6A21\u5F0F" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "rsched-inline", children: ["window", "interval", "jitter"].map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
              "button",
              {
                type: "button",
                className: `rsched-chip ${draft.schedule.mode === m ? "selected" : ""}`,
                onClick: () => switchScheduleMode(m),
                children: modeLabel(m)
              },
              m
            )) })
          ] }),
          draft.schedule.mode === "window" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-row", children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "rsched-label", children: "\u968F\u673A\u65F6\u95F4\u7A97\u53E3" }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-inline", children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  "input",
                  {
                    className: "rsched-input",
                    style: { width: 130 },
                    type: "time",
                    value: draft.schedule.startTime,
                    onChange: (e) => setDraft({
                      ...draft,
                      schedule: { ...draft.schedule, startTime: e.target.value }
                    })
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "\u81F3" }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  "input",
                  {
                    className: "rsched-input",
                    style: { width: 130 },
                    type: "time",
                    value: draft.schedule.endTime,
                    onChange: (e) => setDraft({
                      ...draft,
                      schedule: { ...draft.schedule, endTime: e.target.value }
                    })
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { fontSize: 11, opacity: 0.68 }, children: "\uFF08\u7ED3\u675F\u65E9\u4E8E\u5F00\u59CB\u5219\u81EA\u52A8\u8DE8\u5348\u591C\uFF09" })
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-row", children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "rsched-label", children: "\u5355\u7A97\u53E3\u6267\u884C\u6B21\u6570" }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-inline", children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  "input",
                  {
                    className: "rsched-input",
                    style: { width: 90 },
                    type: "number",
                    min: 1,
                    max: 20,
                    value: draft.schedule.runsPerWindow,
                    onChange: (e) => setDraft({
                      ...draft,
                      schedule: {
                        ...draft.schedule,
                        runsPerWindow: Math.max(1, Math.min(20, Number(e.target.value) || 1))
                      }
                    })
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { fontSize: 12, opacity: 0.7 }, children: "\u6B21 / \u6BCF\u4E2A\u5339\u914D\u7A97\u53E3" })
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-row", children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "rsched-label", children: "\u91CD\u590D\u661F\u671F" }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-inline", children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  "button",
                  {
                    type: "button",
                    className: `rsched-chip ${draft.schedule.daysOfWeek.length === 0 ? "selected" : ""}`,
                    onClick: () => setDraft({
                      ...draft,
                      schedule: { ...draft.schedule, daysOfWeek: [] }
                    }),
                    children: "\u6BCF\u5929"
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  "button",
                  {
                    type: "button",
                    className: "rsched-chip",
                    onClick: () => setDraft({
                      ...draft,
                      schedule: { ...draft.schedule, daysOfWeek: [1, 2, 3, 4, 5] }
                    }),
                    children: "\u5DE5\u4F5C\u65E5"
                  }
                ),
                WEEKDAY_LABELS.map(({ day, label }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  "button",
                  {
                    type: "button",
                    className: `rsched-chip ${draft.schedule.mode === "window" && draft.schedule.daysOfWeek.includes(day) ? "selected" : ""}`,
                    onClick: () => setDraft({
                      ...draft,
                      schedule: {
                        ...draft.schedule,
                        daysOfWeek: toggleWeekday(draft.schedule.daysOfWeek, day)
                      }
                    }),
                    children: label
                  },
                  day
                ))
              ] })
            ] })
          ] }),
          draft.schedule.mode === "interval" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-row", children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "rsched-label", children: "\u968F\u673A\u95F4\u9694\u8303\u56F4" }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-inline", children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  "input",
                  {
                    className: "rsched-input",
                    style: { width: 95 },
                    type: "number",
                    min: 1,
                    value: Math.max(1, Math.round(draft.schedule.minIntervalSec / unitFactor)),
                    onChange: (e) => {
                      const minSec = Math.max(5, Math.round((Number(e.target.value) || 1) * unitFactor));
                      const cur = draft.schedule;
                      setDraft({
                        ...draft,
                        schedule: {
                          ...cur,
                          minIntervalSec: minSec,
                          maxIntervalSec: Math.max(minSec, cur.maxIntervalSec)
                        }
                      });
                    }
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "~" }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  "input",
                  {
                    className: "rsched-input",
                    style: { width: 95 },
                    type: "number",
                    min: 1,
                    value: Math.max(1, Math.round(draft.schedule.maxIntervalSec / unitFactor)),
                    onChange: (e) => {
                      const cur = draft.schedule;
                      const maxSec = Math.max(cur.minIntervalSec, Math.round((Number(e.target.value) || 1) * unitFactor));
                      setDraft({
                        ...draft,
                        schedule: { ...cur, maxIntervalSec: maxSec }
                      });
                    }
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                  "select",
                  {
                    className: "rsched-select",
                    style: { width: 88 },
                    value: intervalUnit,
                    onChange: (e) => setIntervalUnit(e.target.value),
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: "sec", children: "\u79D2" }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: "min", children: "\u5206\u949F" }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: "hour", children: "\u5C0F\u65F6" })
                    ]
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { style: { fontSize: 11, opacity: 0.7 }, children: [
                  "(",
                  formatDurationCompact(draft.schedule.minIntervalSec),
                  " ~ ",
                  formatDurationCompact(draft.schedule.maxIntervalSec),
                  ")"
                ] })
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-row", children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "rsched-label", children: "\u6D3B\u8DC3\u65F6\u6BB5\uFF08\u53EF\u9009\uFF09" }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-inline", children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  "input",
                  {
                    className: "rsched-input",
                    style: { width: 130 },
                    type: "time",
                    value: draft.schedule.activeStartTime || "",
                    onChange: (e) => setDraft({
                      ...draft,
                      schedule: {
                        ...draft.schedule,
                        activeStartTime: e.target.value || void 0
                      }
                    })
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "\u81F3" }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  "input",
                  {
                    className: "rsched-input",
                    style: { width: 130 },
                    type: "time",
                    value: draft.schedule.activeEndTime || "",
                    onChange: (e) => setDraft({
                      ...draft,
                      schedule: {
                        ...draft.schedule,
                        activeEndTime: e.target.value || void 0
                      }
                    })
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  "button",
                  {
                    type: "button",
                    className: "rsched-btn",
                    onClick: () => setDraft({
                      ...draft,
                      schedule: {
                        ...draft.schedule,
                        activeStartTime: void 0,
                        activeEndTime: void 0
                      }
                    }),
                    children: "\u5168\u5929\u8FD0\u884C"
                  }
                )
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-row", children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "rsched-label", children: "\u6D3B\u8DC3\u661F\u671F" }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-inline", children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  "button",
                  {
                    type: "button",
                    className: `rsched-chip ${draft.schedule.activeDaysOfWeek.length === 0 ? "selected" : ""}`,
                    onClick: () => setDraft({
                      ...draft,
                      schedule: { ...draft.schedule, activeDaysOfWeek: [] }
                    }),
                    children: "\u6BCF\u5929"
                  }
                ),
                WEEKDAY_LABELS.map(({ day, label }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  "button",
                  {
                    type: "button",
                    className: `rsched-chip ${draft.schedule.mode === "interval" && draft.schedule.activeDaysOfWeek.includes(day) ? "selected" : ""}`,
                    onClick: () => setDraft({
                      ...draft,
                      schedule: {
                        ...draft.schedule,
                        activeDaysOfWeek: toggleWeekday(
                          draft.schedule.activeDaysOfWeek,
                          day
                        )
                      }
                    }),
                    children: label
                  },
                  day
                ))
              ] })
            ] })
          ] }),
          draft.schedule.mode === "jitter" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-row", children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "rsched-label", children: "\u57FA\u51C6\u65F6\u95F4" }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                "input",
                {
                  className: "rsched-input",
                  style: { width: 140 },
                  type: "time",
                  value: draft.schedule.baseTime,
                  onChange: (e) => setDraft({
                    ...draft,
                    schedule: { ...draft.schedule, baseTime: e.target.value }
                  })
                }
              )
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-row", children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "rsched-label", children: "\u968F\u673A\u6296\u52A8\uFF08\u5206\u949F\uFF09" }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-inline", children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  "input",
                  {
                    className: "rsched-input",
                    style: { width: 100 },
                    type: "number",
                    min: -720,
                    max: 720,
                    value: Math.round(draft.schedule.minOffsetSec / 60),
                    onChange: (e) => {
                      const cur = draft.schedule;
                      const minOff = Math.round((Number(e.target.value) || 0) * 60);
                      setDraft({
                        ...draft,
                        schedule: {
                          ...cur,
                          minOffsetSec: minOff,
                          maxOffsetSec: Math.max(minOff, cur.maxOffsetSec)
                        }
                      });
                    }
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "~" }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  "input",
                  {
                    className: "rsched-input",
                    style: { width: 100 },
                    type: "number",
                    min: -720,
                    max: 720,
                    value: Math.round(draft.schedule.maxOffsetSec / 60),
                    onChange: (e) => {
                      const cur = draft.schedule;
                      const maxOff = Math.max(cur.minOffsetSec, Math.round((Number(e.target.value) || 0) * 60));
                      setDraft({
                        ...draft,
                        schedule: { ...cur, maxOffsetSec: maxOff }
                      });
                    }
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { fontSize: 11, opacity: 0.68 }, children: "\uFF08\u652F\u6301\u8D1F\u6570\u63D0\u524D\uFF0C\u4F8B\u5982 -10 ~ +30 \u5206\u949F\uFF09" })
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-row", children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "rsched-label", children: "\u91CD\u590D\u661F\u671F" }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-inline", children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  "button",
                  {
                    type: "button",
                    className: `rsched-chip ${draft.schedule.daysOfWeek.length === 0 ? "selected" : ""}`,
                    onClick: () => setDraft({
                      ...draft,
                      schedule: { ...draft.schedule, daysOfWeek: [] }
                    }),
                    children: "\u6BCF\u5929"
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  "button",
                  {
                    type: "button",
                    className: "rsched-chip",
                    onClick: () => setDraft({
                      ...draft,
                      schedule: { ...draft.schedule, daysOfWeek: [1, 2, 3, 4, 5] }
                    }),
                    children: "\u5DE5\u4F5C\u65E5"
                  }
                ),
                WEEKDAY_LABELS.map(({ day, label }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  "button",
                  {
                    type: "button",
                    className: `rsched-chip ${draft.schedule.mode === "jitter" && draft.schedule.daysOfWeek.includes(day) ? "selected" : ""}`,
                    onClick: () => setDraft({
                      ...draft,
                      schedule: {
                        ...draft.schedule,
                        daysOfWeek: toggleWeekday(draft.schedule.daysOfWeek, day)
                      }
                    }),
                    children: label
                  },
                  day
                ))
              ] })
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-row", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "rsched-label", children: "\u968F\u673A\u62BD\u6837\u9884\u89C8" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 6 }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-inline", children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  "button",
                  {
                    type: "button",
                    className: "rsched-btn",
                    onClick: () => void runPreview(draft.schedule, draft.timezone),
                    children: "\u{1F3B2} \u91CD\u65B0\u6A21\u62DF\u672A\u6765 5 \u6B21\u968F\u673A\u89E6\u53D1"
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { style: { fontSize: 11, opacity: 0.7 }, children: [
                  "\u89C4\u5219\uFF1A",
                  describeScheduleRule(draft.schedule, "zh")
                ] })
              ] }),
              previewRuns.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "rsched-preview-list", children: previewRuns.map((r, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
                "#",
                i + 1,
                " \xB7 ",
                r.localLabel
              ] }, `${r.timestamp}-${i}`)) })
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("hr", { style: { border: 0, borderTop: "1px solid rgba(128,128,128,0.18)", width: "100%" } }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-row", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "rsched-label", children: "\u6267\u884C\u76EE\u6807\u7C7B\u578B" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-inline", children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                "button",
                {
                  type: "button",
                  className: `rsched-chip ${draft.target.kind === "agent" ? "selected" : ""}`,
                  onClick: () => switchTargetKind("agent"),
                  children: "\u{1F916} \u89E6\u53D1 DSH Agent"
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                "button",
                {
                  type: "button",
                  className: `rsched-chip ${draft.target.kind === "command" ? "selected" : ""}`,
                  onClick: () => switchTargetKind("command"),
                  children: "\u{1F4BB} \u6267\u884C\u672C\u5730\u547D\u4EE4"
                }
              )
            ] })
          ] }),
          draft.target.kind === "agent" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-row", children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "rsched-label", children: "Prompt \u6307\u4EE4 *" }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 6 }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  "textarea",
                  {
                    className: "rsched-textarea",
                    placeholder: "\u8F93\u5165\u5230\u8FBE\u968F\u673A\u65F6\u95F4\u540E\u53D1\u7ED9 Agent \u7684\u6307\u4EE4...",
                    value: draft.target.prompt,
                    onChange: (e) => patchAgentTarget({ prompt: e.target.value })
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-inline", style: { fontSize: 11, opacity: 0.72 }, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "\u53EF\u7528\u53D8\u91CF\uFF1A" }),
                  ["{{now}}", "{{date}}", "{{time}}", "{{task.name}}", "{{runCount}}"].map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                    "button",
                    {
                      type: "button",
                      className: "rsched-chip",
                      style: { fontSize: 11, padding: "2px 7px" },
                      onClick: () => patchAgentTarget({
                        prompt: `${draft.target.kind === "agent" ? draft.target.prompt : ""}${v}`
                      }),
                      children: v
                    },
                    v
                  ))
                ] })
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-row", children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "rsched-label", children: "\u4F1A\u8BDD\u6A21\u5F0F" }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-inline", children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                  "select",
                  {
                    className: "rsched-select",
                    style: { width: 200 },
                    value: draft.target.sessionMode,
                    onChange: (e) => patchAgentTarget({
                      sessionMode: e.target.value === "reuse" ? "reuse" : "new"
                    }),
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: "new", children: "\u6BCF\u6B21\u65B0\u5EFA\u72EC\u7ACB\u4F1A\u8BDD" }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: "reuse", children: "\u590D\u7528\u56FA\u5B9A\u4F1A\u8BDD\uFF08\u53EF\u8054\u52A8 IM \u63A8\u9001\uFF09" })
                    ]
                  }
                ),
                draft.target.sessionMode === "reuse" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  "input",
                  {
                    className: "rsched-input",
                    style: { flex: 1, minWidth: 200 },
                    placeholder: "\u53EF\u9009\uFF1A\u586B\u5199\u5DF2\u6709 Session ID\uFF08\u7559\u7A7A\u5219\u81EA\u52A8\u521B\u5EFA\u5E76\u6301\u4E45\u590D\u7528\uFF09",
                    value: draft.target.targetSessionId || "",
                    onChange: (e) => patchAgentTarget({ targetSessionId: e.target.value })
                  }
                )
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-row", children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "rsched-label", children: "\u5DE5\u4F5C\u533A\u76EE\u5F55" }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-inline", children: [
                state && state.workspaces.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                  "select",
                  {
                    className: "rsched-select",
                    style: { width: 220 },
                    value: state.workspaces.some((w) => w.path === (draft.target.kind === "agent" ? draft.target.workspacePath : "")) ? draft.target.workspacePath : "",
                    onChange: (e) => {
                      if (e.target.value) {
                        patchAgentTarget({ workspacePath: e.target.value });
                      }
                    },
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: "", children: "\u9009\u62E9\u5DF2\u6709\u5DE5\u4F5C\u533A..." }),
                      state.workspaces.map((w) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: w.path, children: w.title ? `${w.title} (${w.path})` : w.path }, w.id))
                    ]
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  "input",
                  {
                    className: "rsched-input",
                    style: { flex: 1, minWidth: 180 },
                    placeholder: "\u7559\u7A7A\u5219\u4F7F\u7528\u5168\u5C40\u9ED8\u8BA4\u5DE5\u4F5C\u533A",
                    value: draft.target.workspacePath || "",
                    onChange: (e) => patchAgentTarget({ workspacePath: e.target.value })
                  }
                )
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-row", children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "rsched-label", children: "Preset / \u6A21\u578B\u8986\u76D6" }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-inline", children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                  "select",
                  {
                    className: "rsched-select",
                    style: { width: 180 },
                    value: draft.target.presetId || "",
                    onChange: (e) => patchAgentTarget({ presetId: e.target.value }),
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: "", children: "\u9ED8\u8BA4 Agent Preset" }),
                      (state?.presets ?? []).map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: p.id, children: p.name || p.id }, p.id))
                    ]
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  "input",
                  {
                    className: "rsched-input",
                    style: { width: 150 },
                    placeholder: "Provider\uFF08\u53EF\u9009\uFF09",
                    value: draft.target.provider || "",
                    onChange: (e) => patchAgentTarget({ provider: e.target.value })
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  "input",
                  {
                    className: "rsched-input",
                    style: { width: 160 },
                    placeholder: "Model\uFF08\u53EF\u9009\uFF09",
                    value: draft.target.model || "",
                    onChange: (e) => patchAgentTarget({ model: e.target.value })
                  }
                )
              ] })
            ] })
          ] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-row", children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "rsched-label", children: "Shell \u547D\u4EE4 *" }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                "textarea",
                {
                  className: "rsched-textarea",
                  placeholder: "\u4F8B\u5982\uFF1Apython scripts/sync.py --date {{date}}",
                  value: draft.target.command,
                  onChange: (e) => patchCommandTarget({ command: e.target.value })
                }
              )
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-row", children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "rsched-label", children: "\u5DE5\u4F5C\u76EE\u5F55 (cwd)" }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                "input",
                {
                  className: "rsched-input",
                  placeholder: "\u7559\u7A7A\u5219\u4F7F\u7528\u9ED8\u8BA4\u5DE5\u4F5C\u533A\u6216\u5F53\u524D\u8FDB\u7A0B\u76EE\u5F55",
                  value: draft.target.cwd || "",
                  onChange: (e) => patchCommandTarget({ cwd: e.target.value })
                }
              )
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-row", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "rsched-label", children: "\u9AD8\u7EA7\u8BBE\u7F6E" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-inline", children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                "select",
                {
                  className: "rsched-select",
                  style: { width: 175 },
                  value: draft.timezone,
                  onChange: (e) => setDraft({ ...draft, timezone: e.target.value }),
                  children: [
                    !COMMON_TIMEZONES.includes(draft.timezone) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: draft.timezone, children: draft.timezone }),
                    COMMON_TIMEZONES.map((tz) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: tz, children: tz }, tz))
                  ]
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                "select",
                {
                  className: "rsched-select",
                  style: { width: 170 },
                  value: draft.misfirePolicy,
                  onChange: (e) => setDraft({ ...draft, misfirePolicy: e.target.value }),
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: "skip", children: "\u9519\u7A97\u7B56\u7565\uFF1A\u8DF3\u8FC7\u5E76\u91CD\u62BD" }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: "run_once", children: "\u9519\u7A97\u7B56\u7565\uFF1A\u8865\u8DD1\u4E00\u6B21" })
                  ]
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                "input",
                {
                  className: "rsched-input",
                  style: { width: 110 },
                  type: "number",
                  min: 5,
                  max: 7200,
                  title: "\u8D85\u65F6\u65F6\u95F4\uFF08\u79D2\uFF09",
                  value: draft.target.timeoutSec,
                  onChange: (e) => setDraft({
                    ...draft,
                    target: { ...draft.target, timeoutSec: Number(e.target.value) || 120 }
                  })
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { fontSize: 11, opacity: 0.7 }, children: "\u79D2\u8D85\u65F6" }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                "input",
                {
                  className: "rsched-input",
                  style: { width: 100 },
                  type: "number",
                  min: 0,
                  title: "\u6700\u5927\u6267\u884C\u6B21\u6570\uFF080=\u65E0\u9650\uFF09",
                  value: draft.maxRuns,
                  onChange: (e) => setDraft({ ...draft, maxRuns: Math.max(0, Number(e.target.value) || 0) })
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { fontSize: 11, opacity: 0.7 }, children: "\u6B21\u4E0A\u9650(0\u65E0\u9650)" })
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-actions", style: { justifyContent: "flex-end" }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "rsched-btn", onClick: () => setDraft(null), children: "\u53D6\u6D88" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "rsched-btn primary", disabled: saving, onClick: saveDraft, children: saving ? "\u4FDD\u5B58\u4E2D..." : draft.editingId ? "\u4FDD\u5B58\u4FEE\u6539" : "\u521B\u5EFA\u5E76\u542F\u7528" })
          ] })
        ] }),
        !state || state.tasks.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-card", style: { alignItems: "center", padding: "32px 16px", opacity: 0.8 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: "\u8FD8\u6CA1\u6709\u4EFB\u4F55\u968F\u673A\u5B9A\u65F6\u4EFB\u52A1\u3002" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { fontSize: 12, opacity: 0.72 }, children: [
            "\u70B9\u51FB\u4E0A\u65B9\u300C\u65B0\u5EFA\u968F\u673A\u5B9A\u65F6\u4EFB\u52A1\u300D\uFF0C\u6216\u76F4\u63A5\u5728\u5BF9\u8BDD\u91CC\u8BA9 Agent \u8C03\u7528 ",
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: "random_schedule_create" }),
            " \u5DE5\u5177\u521B\u5EFA\u3002"
          ] })
        ] }) : state.tasks.map((task) => {
          const running = activeTaskIds.has(task.id);
          const sb = statusBadge(running ? "running" : task.lastStatus);
          return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-card", style: { opacity: task.enabled ? 1 : 0.68 }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-task-top", children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-badges", style: { marginBottom: 4 }, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { style: { fontSize: 14 }, children: task.name }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "rsched-badge brand", children: modeLabel(task.schedule.mode) }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "rsched-badge", children: task.target.kind === "agent" ? "\u{1F916} DSH Agent" : "\u{1F4BB} \u672C\u5730\u547D\u4EE4" }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `rsched-badge ${sb.cls}`, children: sb.text }),
                  !task.enabled && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "rsched-badge warn", children: "\u5DF2\u505C\u7528" })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { fontSize: 12, opacity: 0.82 }, children: [
                  describeScheduleRule(task.schedule, "zh"),
                  " \xB7 \u65F6\u533A ",
                  task.timezone
                ] }),
                task.description && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { fontSize: 12, opacity: 0.65, marginTop: 2 }, children: task.description })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-actions", children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "rsched-btn", onClick: () => void toggleTask(task), children: task.enabled ? "\u505C\u7528" : "\u542F\u7528" }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  "button",
                  {
                    className: "rsched-btn",
                    disabled: !task.enabled,
                    title: "\u91CD\u65B0\u968F\u673A\u62BD\u53D6\u4E0B\u6B21\u89E6\u53D1\u65F6\u95F4",
                    onClick: () => void rerollTask(task),
                    children: "\u{1F3B2} \u91CD\u62BD\u65F6\u95F4"
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  "button",
                  {
                    className: "rsched-btn primary",
                    disabled: running,
                    onClick: () => void runNow(task),
                    children: running ? "\u8FD0\u884C\u4E2D..." : "\u25B6 \u7ACB\u5373\u8FD0\u884C"
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "rsched-btn", onClick: () => openEditEditor(task), children: "\u7F16\u8F91" }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "rsched-btn danger", onClick: () => void deleteTask(task), children: "\u5220\u9664" })
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-meta-line", children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
                "\u23F0 \u4E0B\u6B21\u968F\u673A\u89E6\u53D1\uFF1A",
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: task.enabled ? formatDateTime(task.nextRunAt, task.timezone) : "\u5DF2\u505C\u7528" }),
                task.enabled && task.nextRunAt ? ` (${formatCountdown(task.nextRunAt, nowMs)})` : ""
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
                "\u5DF2\u6267\u884C\uFF1A",
                task.runCount,
                task.maxRuns ? ` / ${task.maxRuns}` : "",
                " \u6B21"
              ] }),
              task.lastRunAt && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
                "\u4E0A\u6B21\u6267\u884C\uFF1A",
                formatDateTime(task.lastRunAt, task.timezone)
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { fontSize: 12, opacity: 0.74, wordBreak: "break-word" }, children: task.target.kind === "agent" ? `Prompt: ${task.target.prompt.slice(0, 140)}${task.target.prompt.length > 140 ? "\u2026" : ""}` : `Command: ${task.target.command}` }),
            task.lastError && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { fontSize: 12, color: "#ef4444" }, children: [
              "\u6700\u8FD1\u9519\u8BEF\uFF1A",
              task.lastError
            ] })
          ] }, task.id);
        })
      ] }),
      tab === "history" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-card", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-task-top", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
            "\u6267\u884C\u8BB0\u5F55\uFF08\u6700\u8FD1 ",
            state?.history.length ?? 0,
            " \u6761\uFF09"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "rsched-btn danger", onClick: () => void clearHistory(), children: "\u6E05\u7A7A\u5386\u53F2" })
        ] }),
        !state || state.history.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { opacity: 0.65 }, children: "\u6682\u65E0\u6267\u884C\u8BB0\u5F55\u3002" }) : state.history.map((rec) => {
          const sb = statusBadge(rec.status);
          const expanded = expandedRunId === rec.id;
          return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
            "div",
            {
              style: {
                border: "1px solid rgba(128,128,128,0.2)",
                borderRadius: 8,
                padding: "10px 12px",
                display: "flex",
                flexDirection: "column",
                gap: 6
              },
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-task-top", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-badges", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: rec.taskName }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `rsched-badge ${sb.cls}`, children: sb.text }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "rsched-badge", children: rec.trigger === "manual" ? "\u624B\u52A8\u89E6\u53D1" : rec.trigger === "misfire" ? "\u9519\u7A97\u8865\u8DD1" : "\u968F\u673A\u5B9A\u65F6" }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "rsched-badge", children: rec.targetKind === "agent" ? "Agent" : "Shell" }),
                    typeof rec.durationMs === "number" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { style: { fontSize: 11, opacity: 0.7 }, children: [
                      (rec.durationMs / 1e3).toFixed(1),
                      "s"
                    ] })
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-actions", children: [
                    rec.status === "running" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "rsched-btn danger", onClick: () => void cancelRun(rec.id), children: "\u4E2D\u6B62" }),
                    (rec.outputPreview || rec.error) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                      "button",
                      {
                        className: "rsched-btn",
                        onClick: () => setExpandedRunId(expanded ? null : rec.id),
                        children: expanded ? "\u6536\u8D77\u8BE6\u60C5" : "\u67E5\u770B\u8F93\u51FA"
                      }
                    )
                  ] })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-meta-line", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
                    "\u5F00\u59CB\uFF1A",
                    formatDateTime(rec.startedAt)
                  ] }),
                  rec.scheduledAt && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
                    "\u8BA1\u5212\uFF1A",
                    formatDateTime(rec.scheduledAt)
                  ] }),
                  rec.sessionId && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
                    "Session: ",
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: rec.sessionId })
                  ] }),
                  rec.exitCode !== void 0 && rec.exitCode !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
                    "Exit: ",
                    rec.exitCode
                  ] })
                ] }),
                expanded && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
                  rec.error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "rsched-err", children: rec.error }),
                  rec.outputPreview && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", { className: "rsched-pre", children: rec.outputPreview })
                ] })
              ]
            },
            rec.id
          );
        })
      ] }),
      tab === "settings" && draftGlobal && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-card", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "\u5168\u5C40\u8C03\u5EA6\u914D\u7F6E" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-row", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "rsched-label", children: "\u5168\u5C40\u6682\u505C\u5F00\u5173" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { className: "rsched-inline", style: { cursor: "pointer" }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
              "input",
              {
                type: "checkbox",
                checked: draftGlobal.paused,
                onChange: (e) => setDraftGlobal({ ...draftGlobal, paused: e.target.checked })
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "\u6682\u505C\u6240\u6709\u81EA\u52A8\u89E6\u53D1\uFF08\u624B\u52A8\u201C\u7ACB\u5373\u8FD0\u884C\u201D\u4ECD\u53EF\u7528\uFF09" })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-row", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "rsched-label", children: "\u9ED8\u8BA4\u65F6\u533A" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            "input",
            {
              className: "rsched-input",
              value: draftGlobal.defaultTimezone,
              onChange: (e) => setDraftGlobal({ ...draftGlobal, defaultTimezone: e.target.value })
            }
          )
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-row", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "rsched-label", children: "\u9ED8\u8BA4\u5DE5\u4F5C\u533A\u8DEF\u5F84" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            "input",
            {
              className: "rsched-input",
              placeholder: "\u7559\u7A7A\u5219\u4F18\u5148\u4F7F\u7528 DSH \u7B2C\u4E00\u4E2A\u5DE5\u4F5C\u533A",
              value: draftGlobal.defaultWorkspace,
              onChange: (e) => setDraftGlobal({ ...draftGlobal, defaultWorkspace: e.target.value })
            }
          )
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-row", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "rsched-label", children: "\u9ED8\u8BA4 Agent Preset" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
            "select",
            {
              className: "rsched-select",
              value: draftGlobal.defaultPreset,
              onChange: (e) => setDraftGlobal({ ...draftGlobal, defaultPreset: e.target.value }),
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: "", children: "\u8DDF\u968F DSH \u9ED8\u8BA4" }),
                (state?.presets ?? []).map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: p.id, children: p.name || p.id }, p.id))
              ]
            }
          )
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-row", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "rsched-label", children: "\u6700\u5927\u5E76\u53D1\u6267\u884C\u6570" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            "input",
            {
              className: "rsched-input",
              type: "number",
              min: 1,
              max: 20,
              value: draftGlobal.maxConcurrentRuns,
              onChange: (e) => setDraftGlobal({ ...draftGlobal, maxConcurrentRuns: Number(e.target.value) || 3 })
            }
          )
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-row", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "rsched-label", children: "\u5386\u53F2\u8BB0\u5F55\u4FDD\u7559\u6761\u6570" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            "input",
            {
              className: "rsched-input",
              type: "number",
              min: 20,
              max: 2e3,
              value: draftGlobal.maxHistoryEntries,
              onChange: (e) => setDraftGlobal({ ...draftGlobal, maxHistoryEntries: Number(e.target.value) || 200 })
            }
          )
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "rsched-actions", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "rsched-btn primary", disabled: saving, onClick: saveGlobalSettings, children: "\u4FDD\u5B58\u5168\u5C40\u8BBE\u7F6E" }) })
      ] }),
      tab === "logs" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rsched-card", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "\u5B9E\u65F6\u8FD0\u884C\u65E5\u5FD7\uFF08\u6BCF 4 \u79D2\u81EA\u52A8\u5237\u65B0\uFF09" }),
        !state || state.logs.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { opacity: 0.65 }, children: "\u6682\u65E0\u65E5\u5FD7\u3002" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          "div",
          {
            style: {
              display: "flex",
              flexDirection: "column",
              gap: 6,
              maxHeight: 480,
              overflowY: "auto",
              fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
              fontSize: 12
            },
            children: state.logs.map((entry, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
              "div",
              {
                style: {
                  padding: "6px 8px",
                  borderRadius: 6,
                  background: entry.level === "error" ? "rgba(239,68,68,0.12)" : entry.level === "warn" ? "rgba(245,158,11,0.12)" : "rgba(128,128,128,0.08)",
                  color: entry.level === "error" ? "#ef4444" : "inherit",
                  wordBreak: "break-word"
                },
                children: [
                  "[",
                  new Date(entry.time).toLocaleTimeString(),
                  "] [",
                  entry.scope,
                  "] ",
                  entry.message
                ]
              },
              `${entry.time}-${idx}`
            ))
          }
        )
      ] })
    ] })
  ] });
  if (fullPage) {
    return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "rsched-page", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "rsched-page-inner", children: content }) });
  }
  return content;
}
var inject = ["slots", "locale", "connection"];
function apply(ctx) {
  ctx.effect(() => ctx.locale.register(NS, { zh, en }), "dsh-random-schedule: dictionaries");
  const t = ctx.locale.bind(NS);
  const connection = typeof ctx.get === "function" ? ctx.get("connection") : ctx.connection;
  ctx.slots.inject(
    "main",
    () => ctx.slots.register(
      {
        name: "main",
        key: PANEL_ID,
        locale: NS,
        inject: () => ({ connection, fullPage: true })
      },
      RandomSchedulePanel
    )
  );
  ctx.slots.inject(
    "sidebar.panellist",
    () => ctx.slots.register(
      {
        name: "sidebar.panellist",
        id: PANEL_ID,
        order: 6,
        label: () => t("nav"),
        locale: NS
      },
      RandomScheduleIcon
    )
  );
  ctx.slots.inject(
    "settings.section",
    () => ctx.slots.register(
      {
        name: "settings.section",
        id: PANEL_ID,
        order: 62,
        label: () => t("nav"),
        locale: NS,
        inject: () => ({ connection, fullPage: false })
      },
      RandomSchedulePanel
    )
  );
}
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsic3JjL2NsaWVudC9pbmRleC50c3giLCAic3JjL3NoYXJlZC9kZWZhdWx0cy50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiaW1wb3J0IFJlYWN0LCB7IHVzZUNhbGxiYWNrLCB1c2VFZmZlY3QsIHVzZU1lbW8sIHVzZVN0YXRlIH0gZnJvbSAncmVhY3QnO1xuaW1wb3J0IHtcbiAgY3JlYXRlRGVmYXVsdEFnZW50VGFyZ2V0LFxuICBjcmVhdGVEZWZhdWx0Q29tbWFuZFRhcmdldCxcbiAgY3JlYXRlRGVmYXVsdEludGVydmFsUnVsZSxcbiAgY3JlYXRlRGVmYXVsdEppdHRlclJ1bGUsXG4gIGNyZWF0ZURlZmF1bHRXaW5kb3dSdWxlLFxuICBERUZBVUxUX1RJTUVaT05FLFxuICBkZXNjcmliZVNjaGVkdWxlUnVsZSxcbiAgZm9ybWF0RHVyYXRpb25Db21wYWN0LFxufSBmcm9tICcuLi9zaGFyZWQvZGVmYXVsdHMuanMnO1xuaW1wb3J0IHR5cGUge1xuICBBZ2VudFRhc2tUYXJnZXQsXG4gIENvbW1hbmRUYXNrVGFyZ2V0LFxuICBJbnRlcnZhbFNjaGVkdWxlUnVsZSxcbiAgSml0dGVyU2NoZWR1bGVSdWxlLFxuICBNaXNmaXJlUG9saWN5LFxuICBSYW5kb21TY2hlZHVsZUdsb2JhbENvbmZpZyxcbiAgUmFuZG9tU2NoZWR1bGVUYXNrLFxuICBSdW5TdGF0dXMsXG4gIFNjaGVkdWxlTW9kZSxcbiAgU2NoZWR1bGVSdWxlLFxuICBTY2hlZHVsZXJTdGF0ZVNuYXBzaG90LFxuICBUYXNrSW5wdXQsXG4gIFRhc2tSdW5SZWNvcmQsXG4gIFRhc2tUYXJnZXQsXG4gIFdlZWtkYXksXG4gIFdpbmRvd1NjaGVkdWxlUnVsZSxcbn0gZnJvbSAnLi4vc2hhcmVkL3R5cGVzLmpzJztcblxuY29uc3QgTlMgPSAnZHNoLXJhbmRvbS1zY2hlZHVsZSc7XG5jb25zdCBQQU5FTF9JRCA9ICdyYW5kb20tc2NoZWR1bGUnO1xuY29uc3QgU1RZTEVfSUQgPSAnZHNoLXJhbmRvbS1zY2hlZHVsZS91aS5jc3MnO1xuXG5jb25zdCB6aCA9IHtcbiAgbmF2OiAnXHU5NjhGXHU2NzNBXHU1QjlBXHU2NUY2XHU0RUZCXHU1MkExJyxcbiAgdGl0bGU6ICdcdTk2OEZcdTY3M0FcdTVCOUFcdTY1RjZcdTRFRkJcdTUyQTEnLFxuICBzdWJ0aXRsZTogJ1x1NjUyRlx1NjMwMVx1NjVGNlx1NkJCNVx1N0E5N1x1NTNFM1x1OTY4Rlx1NjczQVx1MzAwMVx1OTY4Rlx1NjczQVx1OTVGNFx1OTY5NFx1NUZBQVx1NzNBRlx1MzAwMVx1NTdGQVx1NTFDNlx1NjVGNlx1OTVGNFx1NjI5Nlx1NTJBOFx1RkYxQlx1ODFFQVx1NTJBOFx1ODlFNlx1NTNEMSBEU0ggQWdlbnQgXHU2MjE2XHU2NzJDXHU1NzMwXHU1NDdEXHU0RUU0Jyxcbn07XG5cbmNvbnN0IGVuID0ge1xuICBuYXY6ICdSYW5kb20gQ3JvbicsXG4gIHRpdGxlOiAnUmFuZG9tIFNjaGVkdWxlciAoZHNoLXJhbmRvbS1zY2hlZHVsZSknLFxuICBzdWJ0aXRsZTogJ1J1biBEU0ggQWdlbnQgcHJvbXB0cyBvciBzaGVsbCBjb21tYW5kcyBhdCByYW5kb21pemVkIHRpbWVzICh3aW5kb3csIGludGVydmFsLCBqaXR0ZXIpJyxcbn07XG5cbmNvbnN0IFdFRUtEQVlfTEFCRUxTOiBBcnJheTx7IGRheTogV2Vla2RheTsgbGFiZWw6IHN0cmluZyB9PiA9IFtcbiAgeyBkYXk6IDEsIGxhYmVsOiAnXHU1NDY4XHU0RTAwJyB9LFxuICB7IGRheTogMiwgbGFiZWw6ICdcdTU0NjhcdTRFOEMnIH0sXG4gIHsgZGF5OiAzLCBsYWJlbDogJ1x1NTQ2OFx1NEUwOScgfSxcbiAgeyBkYXk6IDQsIGxhYmVsOiAnXHU1NDY4XHU1NkRCJyB9LFxuICB7IGRheTogNSwgbGFiZWw6ICdcdTU0NjhcdTRFOTQnIH0sXG4gIHsgZGF5OiA2LCBsYWJlbDogJ1x1NTQ2OFx1NTE2RCcgfSxcbiAgeyBkYXk6IDAsIGxhYmVsOiAnXHU1NDY4XHU2NUU1JyB9LFxuXTtcblxuY29uc3QgQ09NTU9OX1RJTUVaT05FUyA9IFtcbiAgJ0FzaWEvU2hhbmdoYWknLFxuICAnQXNpYS9Ub2t5bycsXG4gICdBc2lhL1NpbmdhcG9yZScsXG4gICdBc2lhL0hvbmdfS29uZycsXG4gICdVVEMnLFxuICAnQW1lcmljYS9OZXdfWW9yaycsXG4gICdBbWVyaWNhL0xvc19BbmdlbGVzJyxcbiAgJ0V1cm9wZS9Mb25kb24nLFxuICAnRXVyb3BlL0JlcmxpbicsXG5dO1xuXG5jb25zdCBTVFlMRVMgPSBgXG4ucnNjaGVkLXBhZ2Uge1xuICBoZWlnaHQ6IDEwMCU7XG4gIHdpZHRoOiAxMDAlO1xuICBvdmVyZmxvdy15OiBhdXRvO1xuICBib3gtc2l6aW5nOiBib3JkZXItYm94O1xuICBwYWRkaW5nOiAyNnB4IDM0cHggNDJweDtcbn1cbi5yc2NoZWQtcGFnZS1pbm5lciB7XG4gIG1heC13aWR0aDogMTEwMHB4O1xuICBtYXJnaW46IDAgYXV0bztcbn1cbi5yc2NoZWQtcm9vdCB7XG4gIGRpc3BsYXk6IGZsZXg7XG4gIGZsZXgtZGlyZWN0aW9uOiBjb2x1bW47XG4gIGdhcDogMTZweDtcbiAgZm9udC1zaXplOiAxM3B4O1xuICBjb2xvcjogdmFyKC0tZHN3LWFsaWFzLWxhYmVsLXByaW1hcnksIHZhcigtLWRzdy1hbGlhcy10ZXh0LXByaW1hcnksICMxZjI5MzcpKTtcbiAgcGFkZGluZy1ib3R0b206IDI0cHg7XG4gIG1pbi13aWR0aDogMDtcbn1cbi5yc2NoZWQtaGVhZGVyIHtcbiAgZGlzcGxheTogZmxleDtcbiAganVzdGlmeS1jb250ZW50OiBzcGFjZS1iZXR3ZWVuO1xuICBhbGlnbi1pdGVtczogZmxleC1zdGFydDtcbiAgZmxleC13cmFwOiB3cmFwO1xuICBnYXA6IDEycHg7XG4gIGJvcmRlci1ib3R0b206IDFweCBzb2xpZCB2YXIoLS1kc3ctYWxpYXMtYm9yZGVyLXByaW1hcnksIHJnYmEoMTI4LDEyOCwxMjgsMC4yMikpO1xuICBwYWRkaW5nLWJvdHRvbTogMTJweDtcbn1cbi5yc2NoZWQtdGl0bGUgeyBmb250LXNpemU6IDE4cHg7IGZvbnQtd2VpZ2h0OiA2MDA7IG1hcmdpbjogMCAwIDRweCAwOyB9XG4ucnNjaGVkLXN1YiB7IGZvbnQtc2l6ZTogMTJweDsgb3BhY2l0eTogMC43MjsgbWFyZ2luOiAwOyB9XG4ucnNjaGVkLXRhYnMgeyBkaXNwbGF5OiBmbGV4OyBnYXA6IDZweDsgZmxleC13cmFwOiB3cmFwOyBhbGlnbi1pdGVtczogY2VudGVyOyB9XG4ucnNjaGVkLXRhYiB7XG4gIHBhZGRpbmc6IDZweCAxMnB4O1xuICBib3JkZXItcmFkaXVzOiA4cHg7XG4gIGJvcmRlcjogMXB4IHNvbGlkIHZhcigtLWRzdy1hbGlhcy1ib3JkZXItcHJpbWFyeSwgcmdiYSgxMjgsMTI4LDEyOCwwLjI1KSk7XG4gIGJhY2tncm91bmQ6IHRyYW5zcGFyZW50O1xuICBjb2xvcjogaW5oZXJpdDtcbiAgY3Vyc29yOiBwb2ludGVyO1xuICBmb250LXNpemU6IDEycHg7XG59XG4ucnNjaGVkLXRhYi5hY3RpdmUge1xuICBiYWNrZ3JvdW5kOiB2YXIoLS1kc3ctYWxpYXMtYnJhbmQtcHJpbWFyeSwgIzRmNmVmNyk7XG4gIGJvcmRlci1jb2xvcjogdmFyKC0tZHN3LWFsaWFzLWJyYW5kLXByaW1hcnksICM0ZjZlZjcpO1xuICBjb2xvcjogI2ZmZjtcbn1cbi5yc2NoZWQtc3RhdHMge1xuICBkaXNwbGF5OiBncmlkO1xuICBncmlkLXRlbXBsYXRlLWNvbHVtbnM6IHJlcGVhdChhdXRvLWZpdCwgbWlubWF4KDE1MHB4LCAxZnIpKTtcbiAgZ2FwOiAxMHB4O1xufVxuLnJzY2hlZC1zdGF0IHtcbiAgYm9yZGVyOiAxcHggc29saWQgdmFyKC0tZHN3LWFsaWFzLWJvcmRlci1wcmltYXJ5LCByZ2JhKDEyOCwxMjgsMTI4LDAuMjIpKTtcbiAgYm9yZGVyLXJhZGl1czogMTBweDtcbiAgcGFkZGluZzogMTJweCAxNHB4O1xuICBiYWNrZ3JvdW5kOiB2YXIoLS1kc3ctYWxpYXMtYmctc2Vjb25kYXJ5LCByZ2JhKDEyOCwxMjgsMTI4LDAuMDQpKTtcbn1cbi5yc2NoZWQtc3RhdC1udW0geyBmb250LXNpemU6IDIwcHg7IGZvbnQtd2VpZ2h0OiA3MDA7IG1hcmdpbi10b3A6IDJweDsgfVxuLnJzY2hlZC1zdGF0LWxhYmVsIHsgZm9udC1zaXplOiAxMXB4OyBvcGFjaXR5OiAwLjY4OyB9XG4ucnNjaGVkLWNhcmQge1xuICBib3JkZXI6IDFweCBzb2xpZCB2YXIoLS1kc3ctYWxpYXMtYm9yZGVyLXByaW1hcnksIHJnYmEoMTI4LDEyOCwxMjgsMC4yMikpO1xuICBib3JkZXItcmFkaXVzOiAxMHB4O1xuICBwYWRkaW5nOiAxNHB4IDE2cHg7XG4gIGRpc3BsYXk6IGZsZXg7XG4gIGZsZXgtZGlyZWN0aW9uOiBjb2x1bW47XG4gIGdhcDogMTBweDtcbiAgYmFja2dyb3VuZDogdmFyKC0tZHN3LWFsaWFzLWJnLXNlY29uZGFyeSwgcmdiYSgxMjgsMTI4LDEyOCwwLjAzKSk7XG59XG4ucnNjaGVkLXRhc2stdG9wIHtcbiAgZGlzcGxheTogZmxleDtcbiAganVzdGlmeS1jb250ZW50OiBzcGFjZS1iZXR3ZWVuO1xuICBhbGlnbi1pdGVtczogZmxleC1zdGFydDtcbiAgZ2FwOiAxMnB4O1xuICBmbGV4LXdyYXA6IHdyYXA7XG59XG4ucnNjaGVkLWJhZGdlcyB7IGRpc3BsYXk6IGZsZXg7IGdhcDogNnB4OyBmbGV4LXdyYXA6IHdyYXA7IGFsaWduLWl0ZW1zOiBjZW50ZXI7IH1cbi5yc2NoZWQtYmFkZ2Uge1xuICBmb250LXNpemU6IDExcHg7XG4gIHBhZGRpbmc6IDJweCA4cHg7XG4gIGJvcmRlci1yYWRpdXM6IDk5cHg7XG4gIGJhY2tncm91bmQ6IHJnYmEoMTI4LDEyOCwxMjgsMC4xNCk7XG4gIHdoaXRlLXNwYWNlOiBub3dyYXA7XG59XG4ucnNjaGVkLWJhZGdlLmJyYW5kIHsgYmFja2dyb3VuZDogcmdiYSg3OSwxMTAsMjQ3LDAuMTYpOyBjb2xvcjogIzRmNmVmNzsgfVxuLnJzY2hlZC1iYWRnZS5vayB7IGJhY2tncm91bmQ6IHJnYmEoMzQsMTk3LDk0LDAuMTYpOyBjb2xvcjogIzE2YTM0YTsgfVxuLnJzY2hlZC1iYWRnZS53YXJuIHsgYmFja2dyb3VuZDogcmdiYSgyNDUsMTU4LDExLDAuMTgpOyBjb2xvcjogI2Q5NzcwNjsgfVxuLnJzY2hlZC1iYWRnZS5lcnIgeyBiYWNrZ3JvdW5kOiByZ2JhKDIzOSw2OCw2OCwwLjE2KTsgY29sb3I6ICNlZjQ0NDQ7IH1cbi5yc2NoZWQtYWN0aW9ucyB7IGRpc3BsYXk6IGZsZXg7IGdhcDogNnB4OyBmbGV4LXdyYXA6IHdyYXA7IGFsaWduLWl0ZW1zOiBjZW50ZXI7IH1cbi5yc2NoZWQtYnRuIHtcbiAgcGFkZGluZzogNnB4IDExcHg7XG4gIGJvcmRlci1yYWRpdXM6IDdweDtcbiAgYm9yZGVyOiAxcHggc29saWQgdmFyKC0tZHN3LWFsaWFzLWJvcmRlci1wcmltYXJ5LCByZ2JhKDEyOCwxMjgsMTI4LDAuMjgpKTtcbiAgYmFja2dyb3VuZDogdHJhbnNwYXJlbnQ7XG4gIGNvbG9yOiBpbmhlcml0O1xuICBjdXJzb3I6IHBvaW50ZXI7XG4gIGZvbnQtc2l6ZTogMTJweDtcbn1cbi5yc2NoZWQtYnRuOmhvdmVyOm5vdCg6ZGlzYWJsZWQpIHsgYmFja2dyb3VuZDogcmdiYSgxMjgsMTI4LDEyOCwwLjEpOyB9XG4ucnNjaGVkLWJ0bi5wcmltYXJ5IHtcbiAgYmFja2dyb3VuZDogdmFyKC0tZHN3LWFsaWFzLWJyYW5kLXByaW1hcnksICM0ZjZlZjcpO1xuICBib3JkZXItY29sb3I6IHZhcigtLWRzdy1hbGlhcy1icmFuZC1wcmltYXJ5LCAjNGY2ZWY3KTtcbiAgY29sb3I6ICNmZmY7XG59XG4ucnNjaGVkLWJ0bi5wcmltYXJ5OmhvdmVyOm5vdCg6ZGlzYWJsZWQpIHsgb3BhY2l0eTogMC45MjsgfVxuLnJzY2hlZC1idG4uZGFuZ2VyIHtcbiAgYmFja2dyb3VuZDogcmdiYSgyMzksNjgsNjgsMC4xMik7XG4gIGJvcmRlci1jb2xvcjogcmdiYSgyMzksNjgsNjgsMC40KTtcbiAgY29sb3I6ICNlZjQ0NDQ7XG59XG4ucnNjaGVkLWJ0bjpkaXNhYmxlZCB7IG9wYWNpdHk6IDAuNTsgY3Vyc29yOiBub3QtYWxsb3dlZDsgfVxuLnJzY2hlZC1yb3cge1xuICBkaXNwbGF5OiBncmlkO1xuICBncmlkLXRlbXBsYXRlLWNvbHVtbnM6IDE0NXB4IG1pbm1heCgwLCAxZnIpO1xuICBnYXA6IDEwcHg7XG4gIGFsaWduLWl0ZW1zOiBjZW50ZXI7XG59XG5AbWVkaWEgKG1heC13aWR0aDogNjgwcHgpIHtcbiAgLnJzY2hlZC1yb3cgeyBncmlkLXRlbXBsYXRlLWNvbHVtbnM6IDFmcjsgZ2FwOiA0cHg7IH1cbn1cbi5yc2NoZWQtbGFiZWwgeyBmb250LXNpemU6IDEycHg7IG9wYWNpdHk6IDAuODI7IH1cbi5yc2NoZWQtaW5wdXQsIC5yc2NoZWQtc2VsZWN0LCAucnNjaGVkLXRleHRhcmVhIHtcbiAgd2lkdGg6IDEwMCU7XG4gIGJveC1zaXppbmc6IGJvcmRlci1ib3g7XG4gIHBhZGRpbmc6IDdweCAxMHB4O1xuICBib3JkZXItcmFkaXVzOiA3cHg7XG4gIGJvcmRlcjogMXB4IHNvbGlkIHZhcigtLWRzdy1hbGlhcy1ib3JkZXItcHJpbWFyeSwgcmdiYSgxMjgsMTI4LDEyOCwwLjMpKTtcbiAgYmFja2dyb3VuZDogdmFyKC0tZHN3LWFsaWFzLWJnLXByaW1hcnksIHRyYW5zcGFyZW50KTtcbiAgY29sb3I6IGluaGVyaXQ7XG4gIGZvbnQtc2l6ZTogMTNweDtcbiAgZm9udC1mYW1pbHk6IGluaGVyaXQ7XG59XG4ucnNjaGVkLXRleHRhcmVhIHsgbWluLWhlaWdodDogODJweDsgcmVzaXplOiB2ZXJ0aWNhbDsgbGluZS1oZWlnaHQ6IDEuNTsgfVxuLnJzY2hlZC1pbmxpbmUgeyBkaXNwbGF5OiBmbGV4OyBnYXA6IDhweDsgZmxleC13cmFwOiB3cmFwOyBhbGlnbi1pdGVtczogY2VudGVyOyB9XG4ucnNjaGVkLWNoaXAge1xuICBwYWRkaW5nOiA0cHggMTBweDtcbiAgYm9yZGVyLXJhZGl1czogOTlweDtcbiAgYm9yZGVyOiAxcHggc29saWQgdmFyKC0tZHN3LWFsaWFzLWJvcmRlci1wcmltYXJ5LCByZ2JhKDEyOCwxMjgsMTI4LDAuMykpO1xuICBiYWNrZ3JvdW5kOiB0cmFuc3BhcmVudDtcbiAgY29sb3I6IGluaGVyaXQ7XG4gIGN1cnNvcjogcG9pbnRlcjtcbiAgZm9udC1zaXplOiAxMnB4O1xufVxuLnJzY2hlZC1jaGlwLnNlbGVjdGVkIHtcbiAgYmFja2dyb3VuZDogdmFyKC0tZHN3LWFsaWFzLWJyYW5kLXByaW1hcnksICM0ZjZlZjcpO1xuICBib3JkZXItY29sb3I6IHZhcigtLWRzdy1hbGlhcy1icmFuZC1wcmltYXJ5LCAjNGY2ZWY3KTtcbiAgY29sb3I6ICNmZmY7XG59XG4ucnNjaGVkLWhpbnQge1xuICBmb250LXNpemU6IDEycHg7XG4gIHBhZGRpbmc6IDlweCAxMnB4O1xuICBib3JkZXItcmFkaXVzOiA4cHg7XG4gIGJhY2tncm91bmQ6IHJnYmEoNzksMTEwLDI0NywwLjA4KTtcbiAgbGluZS1oZWlnaHQ6IDEuNTtcbn1cbi5yc2NoZWQtZXJyIHtcbiAgZm9udC1zaXplOiAxMnB4O1xuICBwYWRkaW5nOiA5cHggMTJweDtcbiAgYm9yZGVyLXJhZGl1czogOHB4O1xuICBiYWNrZ3JvdW5kOiByZ2JhKDIzOSw2OCw2OCwwLjEyKTtcbiAgY29sb3I6ICNlZjQ0NDQ7XG4gIHdvcmQtYnJlYWs6IGJyZWFrLXdvcmQ7XG59XG4ucnNjaGVkLXByZXZpZXctbGlzdCB7XG4gIGRpc3BsYXk6IGZsZXg7XG4gIGZsZXgtZGlyZWN0aW9uOiBjb2x1bW47XG4gIGdhcDogNHB4O1xuICBmb250LWZhbWlseTogdWktbW9ub3NwYWNlLCBTRk1vbm8tUmVndWxhciwgTWVubG8sIENvbnNvbGFzLCBtb25vc3BhY2U7XG4gIGZvbnQtc2l6ZTogMTJweDtcbiAgcGFkZGluZzogOHB4IDEwcHg7XG4gIGJvcmRlci1yYWRpdXM6IDhweDtcbiAgYmFja2dyb3VuZDogcmdiYSgxMjgsMTI4LDEyOCwwLjA3KTtcbn1cbi5yc2NoZWQtcHJlIHtcbiAgbWFyZ2luOiAwO1xuICBwYWRkaW5nOiA4cHggMTBweDtcbiAgYm9yZGVyLXJhZGl1czogNnB4O1xuICBiYWNrZ3JvdW5kOiByZ2JhKDEyOCwxMjgsMTI4LDAuMDgpO1xuICBmb250LWZhbWlseTogdWktbW9ub3NwYWNlLCBTRk1vbm8tUmVndWxhciwgTWVubG8sIENvbnNvbGFzLCBtb25vc3BhY2U7XG4gIGZvbnQtc2l6ZTogMTJweDtcbiAgd2hpdGUtc3BhY2U6IHByZS13cmFwO1xuICB3b3JkLWJyZWFrOiBicmVhay13b3JkO1xuICBtYXgtaGVpZ2h0OiAyMjBweDtcbiAgb3ZlcmZsb3cteTogYXV0bztcbn1cbi5yc2NoZWQtbWV0YS1saW5lIHtcbiAgZm9udC1zaXplOiAxMnB4O1xuICBvcGFjaXR5OiAwLjc4O1xuICBkaXNwbGF5OiBmbGV4O1xuICBmbGV4LXdyYXA6IHdyYXA7XG4gIGdhcDogMTJweDtcbn1cbmA7XG5cbmZ1bmN0aW9uIGluamVjdFN0eWxlcygpOiB2b2lkIHtcbiAgaWYgKHR5cGVvZiBkb2N1bWVudCA9PT0gJ3VuZGVmaW5lZCcpIHJldHVybjtcbiAgaWYgKGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3IoYHN0eWxlW2RhdGEtcGx1Z2luLWNzcz1cIiR7U1RZTEVfSUR9XCJdYCkpIHJldHVybjtcbiAgY29uc3QgdGFnID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3R5bGUnKTtcbiAgdGFnLmRhdGFzZXQucGx1Z2luID0gTlM7XG4gIHRhZy5kYXRhc2V0LnBsdWdpbkNzcyA9IFNUWUxFX0lEO1xuICB0YWcudGV4dENvbnRlbnQgPSBTVFlMRVM7XG4gIGRvY3VtZW50LmhlYWQuYXBwZW5kQ2hpbGQodGFnKTtcbn1cblxuaW50ZXJmYWNlIENsaWVudENvbm5lY3Rpb25MaWtlIHtcbiAgcnBjPzoge1xuICAgIGNhbGwoXG4gICAgICBjaGFubmVsOiBzdHJpbmcsXG4gICAgICBlbmRwb2ludDogc3RyaW5nLFxuICAgICAgcGF5bG9hZDogdW5rbm93bixcbiAgICApOiBQcm9taXNlPHsgb2s6IHRydWU7IHZhbHVlOiB1bmtub3duIH0gfCB7IG9rOiBmYWxzZTsgZXJyb3I6IHsgbWVzc2FnZT86IHN0cmluZyB9IH0+O1xuICB9O1xufVxuXG4vKipcbiAqIFRyaXBsZS10cmFuc3BvcnQgaG9zdCBjYWxsZXIgY29tcGF0aWJsZSB3aXRoIERTSCBEZXNrdG9wIChFbGVjdHJvbikgJiBXZWI6XG4gKiAxKSBQT1NUIC9hcGkvcmFuZG9tLXNjaGVkdWxlLnJwYyAoRFNIIENvbm5lY3Rpb24gRmV0Y2gpXG4gKiAyKSBjb25uZWN0aW9uLnJwYy5jYWxsKCcvcmFuZG9tLXNjaGVkdWxlJywgLi4uKSAoRFNIIENvbm5lY3Rpb24gUlBDKVxuICogMykgUE9TVCAvYXBpL3JhbmRvbS1zY2hlZHVsZS9ycGMgKERpcmVjdCBIVFRQIGZhbGxiYWNrKVxuICovXG5hc3luYyBmdW5jdGlvbiBjYWxsSG9zdDxUPihcbiAgY29ubmVjdGlvbjogQ2xpZW50Q29ubmVjdGlvbkxpa2UgfCB1bmRlZmluZWQsXG4gIGVuZHBvaW50OiBzdHJpbmcsXG4gIHBheWxvYWQ6IFJlY29yZDxzdHJpbmcsIHVua25vd24+ID0ge30sXG4pOiBQcm9taXNlPFQ+IHtcbiAgY29uc3QgZXJyb3JzOiBzdHJpbmdbXSA9IFtdO1xuXG4gIHRyeSB7XG4gICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goJy9hcGkvcmFuZG9tLXNjaGVkdWxlLnJwYycsIHtcbiAgICAgIG1ldGhvZDogJ1BPU1QnLFxuICAgICAgaGVhZGVyczogeyAnY29udGVudC10eXBlJzogJ2FwcGxpY2F0aW9uL2pzb24nIH0sXG4gICAgICBib2R5OiBKU09OLnN0cmluZ2lmeSh7IGVuZHBvaW50LCBwYXlsb2FkIH0pLFxuICAgIH0pO1xuICAgIGlmIChyZXMuc3RhdHVzICE9PSA0MDQgJiYgcmVzLnN0YXR1cyAhPT0gNDA1KSB7XG4gICAgICBjb25zdCBqc29uID0gKGF3YWl0IHJlcy5qc29uKCkpIGFzIHsgb2s/OiBib29sZWFuOyB2YWx1ZT86IFQ7IGVycm9yPzogeyBtZXNzYWdlPzogc3RyaW5nIH0gfTtcbiAgICAgIGlmICghcmVzLm9rIHx8ICFqc29uLm9rKSB7XG4gICAgICAgIHRocm93IG5ldyBFcnJvcihqc29uLmVycm9yPy5tZXNzYWdlIHx8IGBIVFRQICR7cmVzLnN0YXR1c31gKTtcbiAgICAgIH1cbiAgICAgIHJldHVybiBqc29uLnZhbHVlIGFzIFQ7XG4gICAgfVxuICAgIGVycm9ycy5wdXNoKGBmZXRjaCgvYXBpL3JhbmRvbS1zY2hlZHVsZS5ycGMpOiBIVFRQICR7cmVzLnN0YXR1c31gKTtcbiAgfSBjYXRjaCAoZXJyKSB7XG4gICAgY29uc3QgbXNnID0gZXJyIGluc3RhbmNlb2YgRXJyb3IgPyBlcnIubWVzc2FnZSA6IFN0cmluZyhlcnIpO1xuICAgIGlmICghbXNnLmluY2x1ZGVzKCdIVFRQIDQwNCcpICYmICFtc2cuaW5jbHVkZXMoJ0hUVFAgNDA1JykpIHtcbiAgICAgIHRocm93IGVycjtcbiAgICB9XG4gICAgZXJyb3JzLnB1c2gobXNnKTtcbiAgfVxuXG4gIGlmIChjb25uZWN0aW9uPy5ycGM/LmNhbGwpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgcmVzID0gYXdhaXQgY29ubmVjdGlvbi5ycGMuY2FsbCgnL3JhbmRvbS1zY2hlZHVsZScsIGVuZHBvaW50LCBwYXlsb2FkKTtcbiAgICAgIGlmIChyZXMgJiYgcmVzLm9rKSByZXR1cm4gcmVzLnZhbHVlIGFzIFQ7XG4gICAgICBjb25zdCBlcnJNc2cgPSByZXMgJiYgIXJlcy5vayA/IHJlcy5lcnJvcj8ubWVzc2FnZSB8fCAnUlBDIGVycm9yJyA6ICdJbnZhbGlkIFJQQyByZXNwb25zZSc7XG4gICAgICB0aHJvdyBuZXcgRXJyb3IoZXJyTXNnKTtcbiAgICB9IGNhdGNoIChlcnIpIHtcbiAgICAgIGNvbnN0IG1zZyA9IGVyciBpbnN0YW5jZW9mIEVycm9yID8gZXJyLm1lc3NhZ2UgOiBTdHJpbmcoZXJyKTtcbiAgICAgIGlmICghbXNnLmluY2x1ZGVzKCdIVFRQIDQwNCcpICYmICFtc2cuaW5jbHVkZXMoJ0hUVFAgNDA1JykgJiYgIW1zZy5pbmNsdWRlcygndHJhbnNwb3J0IGZhaWx1cmUnKSkge1xuICAgICAgICB0aHJvdyBlcnI7XG4gICAgICB9XG4gICAgICBlcnJvcnMucHVzaChtc2cpO1xuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGZhbGxiYWNrUmVzID0gYXdhaXQgZmV0Y2goJy9hcGkvcmFuZG9tLXNjaGVkdWxlL3JwYycsIHtcbiAgICBtZXRob2Q6ICdQT1NUJyxcbiAgICBoZWFkZXJzOiB7ICdjb250ZW50LXR5cGUnOiAnYXBwbGljYXRpb24vanNvbicgfSxcbiAgICBib2R5OiBKU09OLnN0cmluZ2lmeSh7IGVuZHBvaW50LCBwYXlsb2FkIH0pLFxuICB9KTtcbiAgY29uc3QgZmFsbGJhY2tKc29uID0gKGF3YWl0IGZhbGxiYWNrUmVzLmpzb24oKSkgYXMge1xuICAgIG9rPzogYm9vbGVhbjtcbiAgICB2YWx1ZT86IFQ7XG4gICAgZXJyb3I/OiB7IG1lc3NhZ2U/OiBzdHJpbmcgfTtcbiAgfTtcbiAgaWYgKCFmYWxsYmFja1Jlcy5vayB8fCAhZmFsbGJhY2tKc29uLm9rKSB7XG4gICAgdGhyb3cgbmV3IEVycm9yKGZhbGxiYWNrSnNvbi5lcnJvcj8ubWVzc2FnZSB8fCBlcnJvcnMuam9pbignOyAnKSB8fCBgSFRUUCAke2ZhbGxiYWNrUmVzLnN0YXR1c31gKTtcbiAgfVxuICByZXR1cm4gZmFsbGJhY2tKc29uLnZhbHVlIGFzIFQ7XG59XG5cbmZ1bmN0aW9uIGZvcm1hdERhdGVUaW1lKHRzPzogbnVtYmVyLCB0aW1lem9uZT86IHN0cmluZyk6IHN0cmluZyB7XG4gIGlmICghdHMpIHJldHVybiAnXHUyMDE0JztcbiAgdHJ5IHtcbiAgICByZXR1cm4gbmV3IEludGwuRGF0ZVRpbWVGb3JtYXQoJ3poLUNOJywge1xuICAgICAgdGltZVpvbmU6IHRpbWV6b25lIHx8IERFRkFVTFRfVElNRVpPTkUsXG4gICAgICB5ZWFyOiAnbnVtZXJpYycsXG4gICAgICBtb250aDogJzItZGlnaXQnLFxuICAgICAgZGF5OiAnMi1kaWdpdCcsXG4gICAgICB3ZWVrZGF5OiAnc2hvcnQnLFxuICAgICAgaG91cjogJzItZGlnaXQnLFxuICAgICAgbWludXRlOiAnMi1kaWdpdCcsXG4gICAgICBzZWNvbmQ6ICcyLWRpZ2l0JyxcbiAgICAgIGhvdXJDeWNsZTogJ2gyMycsXG4gICAgfSkuZm9ybWF0KG5ldyBEYXRlKHRzKSk7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBuZXcgRGF0ZSh0cykudG9Mb2NhbGVTdHJpbmcoKTtcbiAgfVxufVxuXG5mdW5jdGlvbiBmb3JtYXRDb3VudGRvd24odGFyZ2V0TXM6IG51bWJlciB8IHVuZGVmaW5lZCwgbm93TXM6IG51bWJlcik6IHN0cmluZyB7XG4gIGlmICghdGFyZ2V0TXMpIHJldHVybiAnXHU2NzJBXHU2MzkyXHU3QTBCJztcbiAgY29uc3QgZGlmZlNlYyA9IE1hdGgucm91bmQoKHRhcmdldE1zIC0gbm93TXMpIC8gMTAwMCk7XG4gIGlmIChkaWZmU2VjIDw9IDApIHJldHVybiAnXHU1MzczXHU1QzA2XHU4OUU2XHU1M0QxLi4uJztcbiAgY29uc3QgZGF5cyA9IE1hdGguZmxvb3IoZGlmZlNlYyAvIDg2NDAwKTtcbiAgY29uc3QgaG91cnMgPSBNYXRoLmZsb29yKChkaWZmU2VjICUgODY0MDApIC8gMzYwMCk7XG4gIGNvbnN0IG1pbnMgPSBNYXRoLmZsb29yKChkaWZmU2VjICUgMzYwMCkgLyA2MCk7XG4gIGNvbnN0IHNlY3MgPSBkaWZmU2VjICUgNjA7XG4gIGlmIChkYXlzID4gMCkgcmV0dXJuIGAke2RheXN9XHU1OTI5ICR7aG91cnN9XHU1QzBGXHU2NUY2ICR7bWluc31cdTUyMDZcdTU0MEVgO1xuICBpZiAoaG91cnMgPiAwKSByZXR1cm4gYCR7aG91cnN9XHU1QzBGXHU2NUY2ICR7bWluc31cdTUyMDYgJHtzZWNzfVx1NzlEMlx1NTQwRWA7XG4gIGlmIChtaW5zID4gMCkgcmV0dXJuIGAke21pbnN9XHU1MjA2ICR7c2Vjc31cdTc5RDJcdTU0MEVgO1xuICByZXR1cm4gYCR7c2Vjc31cdTc5RDJcdTU0MEVgO1xufVxuXG5mdW5jdGlvbiBzdGF0dXNCYWRnZShzdGF0dXM/OiBSdW5TdGF0dXMpOiB7IHRleHQ6IHN0cmluZzsgY2xzOiBzdHJpbmcgfSB7XG4gIHN3aXRjaCAoc3RhdHVzKSB7XG4gICAgY2FzZSAncnVubmluZyc6XG4gICAgICByZXR1cm4geyB0ZXh0OiAnXHU4RkQwXHU4ODRDXHU0RTJEJywgY2xzOiAnYnJhbmQnIH07XG4gICAgY2FzZSAnc3VjY2Vzcyc6XG4gICAgICByZXR1cm4geyB0ZXh0OiAnXHU2MjEwXHU1MjlGJywgY2xzOiAnb2snIH07XG4gICAgY2FzZSAndGltZW91dCc6XG4gICAgICByZXR1cm4geyB0ZXh0OiAnXHU4RDg1XHU2NUY2JywgY2xzOiAnd2FybicgfTtcbiAgICBjYXNlICdjYW5jZWxsZWQnOlxuICAgICAgcmV0dXJuIHsgdGV4dDogJ1x1NURGMlx1NTNENlx1NkQ4OCcsIGNsczogJ3dhcm4nIH07XG4gICAgY2FzZSAnZXJyb3InOlxuICAgICAgcmV0dXJuIHsgdGV4dDogJ1x1NTkzMVx1OEQyNScsIGNsczogJ2VycicgfTtcbiAgICBkZWZhdWx0OlxuICAgICAgcmV0dXJuIHsgdGV4dDogJ1x1NUY4NVx1NjI2N1x1ODg0QycsIGNsczogJycgfTtcbiAgfVxufVxuXG5mdW5jdGlvbiBtb2RlTGFiZWwobW9kZTogU2NoZWR1bGVNb2RlKTogc3RyaW5nIHtcbiAgaWYgKG1vZGUgPT09ICd3aW5kb3cnKSByZXR1cm4gJ1x1NjVGNlx1NkJCNVx1N0E5N1x1NTNFM1x1OTY4Rlx1NjczQSc7XG4gIGlmIChtb2RlID09PSAnaW50ZXJ2YWwnKSByZXR1cm4gJ1x1OTY4Rlx1NjczQVx1OTVGNFx1OTY5NFx1NUZBQVx1NzNBRic7XG4gIHJldHVybiAnXHU1N0ZBXHU1MUM2XHU2NUY2XHU5NUY0K1x1NjI5Nlx1NTJBOCc7XG59XG5cbmludGVyZmFjZSBFZGl0b3JEcmFmdCB7XG4gIGVkaXRpbmdJZD86IHN0cmluZztcbiAgbmFtZTogc3RyaW5nO1xuICBkZXNjcmlwdGlvbjogc3RyaW5nO1xuICBlbmFibGVkOiBib29sZWFuO1xuICB0aW1lem9uZTogc3RyaW5nO1xuICBtaXNmaXJlUG9saWN5OiBNaXNmaXJlUG9saWN5O1xuICBtYXhSdW5zOiBudW1iZXI7XG4gIHNjaGVkdWxlOiBTY2hlZHVsZVJ1bGU7XG4gIHRhcmdldDogVGFza1RhcmdldDtcbn1cblxuZnVuY3Rpb24gY3JlYXRlQmxhbmtEcmFmdChjb25maWc/OiBSYW5kb21TY2hlZHVsZUdsb2JhbENvbmZpZyk6IEVkaXRvckRyYWZ0IHtcbiAgcmV0dXJuIHtcbiAgICBuYW1lOiAnJyxcbiAgICBkZXNjcmlwdGlvbjogJycsXG4gICAgZW5hYmxlZDogdHJ1ZSxcbiAgICB0aW1lem9uZTogY29uZmlnPy5kZWZhdWx0VGltZXpvbmUgfHwgREVGQVVMVF9USU1FWk9ORSxcbiAgICBtaXNmaXJlUG9saWN5OiAnc2tpcCcsXG4gICAgbWF4UnVuczogMCxcbiAgICBzY2hlZHVsZTogY3JlYXRlRGVmYXVsdFdpbmRvd1J1bGUoKSxcbiAgICB0YXJnZXQ6IGNyZWF0ZURlZmF1bHRBZ2VudFRhcmdldChjb25maWc/LmRlZmF1bHRXb3Jrc3BhY2UgfHwgJycsIGNvbmZpZz8uZGVmYXVsdFByZXNldCB8fCAnJyksXG4gIH07XG59XG5cbmZ1bmN0aW9uIHRhc2tUb0RyYWZ0KHRhc2s6IFJhbmRvbVNjaGVkdWxlVGFzayk6IEVkaXRvckRyYWZ0IHtcbiAgcmV0dXJuIHtcbiAgICBlZGl0aW5nSWQ6IHRhc2suaWQsXG4gICAgbmFtZTogdGFzay5uYW1lLFxuICAgIGRlc2NyaXB0aW9uOiB0YXNrLmRlc2NyaXB0aW9uIHx8ICcnLFxuICAgIGVuYWJsZWQ6IHRhc2suZW5hYmxlZCxcbiAgICB0aW1lem9uZTogdGFzay50aW1lem9uZSxcbiAgICBtaXNmaXJlUG9saWN5OiB0YXNrLm1pc2ZpcmVQb2xpY3ksXG4gICAgbWF4UnVuczogdGFzay5tYXhSdW5zIHx8IDAsXG4gICAgc2NoZWR1bGU6IHN0cnVjdHVyZWRDbG9uZSh0YXNrLnNjaGVkdWxlKSxcbiAgICB0YXJnZXQ6IHN0cnVjdHVyZWRDbG9uZSh0YXNrLnRhcmdldCksXG4gIH07XG59XG5cbmZ1bmN0aW9uIFJhbmRvbVNjaGVkdWxlSWNvbigpIHtcbiAgcmV0dXJuIChcbiAgICA8c3ZnIHdpZHRoPVwiMThcIiBoZWlnaHQ9XCIxOFwiIHZpZXdCb3g9XCIwIDAgMjQgMjRcIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cImN1cnJlbnRDb2xvclwiIHN0cm9rZVdpZHRoPVwiMS44XCIgc3Ryb2tlTGluZWNhcD1cInJvdW5kXCIgc3Ryb2tlTGluZWpvaW49XCJyb3VuZFwiPlxuICAgICAgPGNpcmNsZSBjeD1cIjEyXCIgY3k9XCIxMlwiIHI9XCI5XCIgLz5cbiAgICAgIDxwb2x5bGluZSBwb2ludHM9XCIxMiA3IDEyIDEyIDE1LjUgMTRcIiAvPlxuICAgICAgPHBhdGggZD1cIk0xOC41IDMuNWwyIDItMiAyXCIgLz5cbiAgICAgIDxwYXRoIGQ9XCJNNS41IDMuNWwtMiAyIDIgMlwiIC8+XG4gICAgPC9zdmc+XG4gICk7XG59XG5cbmludGVyZmFjZSBQYW5lbFByb3BzIHtcbiAgY29ubmVjdGlvbj86IENsaWVudENvbm5lY3Rpb25MaWtlO1xuICBmdWxsUGFnZT86IGJvb2xlYW47XG59XG5cbmZ1bmN0aW9uIFJhbmRvbVNjaGVkdWxlUGFuZWwoeyBjb25uZWN0aW9uLCBmdWxsUGFnZSB9OiBQYW5lbFByb3BzKSB7XG4gIGluamVjdFN0eWxlcygpO1xuXG4gIGNvbnN0IFtzdGF0ZSwgc2V0U3RhdGVdID0gdXNlU3RhdGU8U2NoZWR1bGVyU3RhdGVTbmFwc2hvdCB8IG51bGw+KG51bGwpO1xuICBjb25zdCBbbG9hZGluZywgc2V0TG9hZGluZ10gPSB1c2VTdGF0ZSh0cnVlKTtcbiAgY29uc3QgW3NhdmluZywgc2V0U2F2aW5nXSA9IHVzZVN0YXRlKGZhbHNlKTtcbiAgY29uc3QgW2Vycm9yLCBzZXRFcnJvcl0gPSB1c2VTdGF0ZTxzdHJpbmcgfCBudWxsPihudWxsKTtcbiAgY29uc3QgW25vdGljZSwgc2V0Tm90aWNlXSA9IHVzZVN0YXRlPHN0cmluZyB8IG51bGw+KG51bGwpO1xuICBjb25zdCBbdGFiLCBzZXRUYWJdID0gdXNlU3RhdGU8J3Rhc2tzJyB8ICdoaXN0b3J5JyB8ICdzZXR0aW5ncycgfCAnbG9ncyc+KCd0YXNrcycpO1xuICBjb25zdCBbZHJhZnQsIHNldERyYWZ0XSA9IHVzZVN0YXRlPEVkaXRvckRyYWZ0IHwgbnVsbD4obnVsbCk7XG4gIGNvbnN0IFtwcmV2aWV3UnVucywgc2V0UHJldmlld1J1bnNdID0gdXNlU3RhdGU8XG4gICAgQXJyYXk8eyB0aW1lc3RhbXA6IG51bWJlcjsgaXNvOiBzdHJpbmc7IGxvY2FsTGFiZWw6IHN0cmluZyB9PlxuICA+KFtdKTtcbiAgY29uc3QgW2RyYWZ0R2xvYmFsLCBzZXREcmFmdEdsb2JhbF0gPSB1c2VTdGF0ZTxSYW5kb21TY2hlZHVsZUdsb2JhbENvbmZpZyB8IG51bGw+KG51bGwpO1xuICBjb25zdCBbbm93TXMsIHNldE5vd01zXSA9IHVzZVN0YXRlKCgpID0+IERhdGUubm93KCkpO1xuICBjb25zdCBbZXhwYW5kZWRSdW5JZCwgc2V0RXhwYW5kZWRSdW5JZF0gPSB1c2VTdGF0ZTxzdHJpbmcgfCBudWxsPihudWxsKTtcbiAgY29uc3QgW2ludGVydmFsVW5pdCwgc2V0SW50ZXJ2YWxVbml0XSA9IHVzZVN0YXRlPCdzZWMnIHwgJ21pbicgfCAnaG91cic+KCdtaW4nKTtcblxuICBjb25zdCByZWZyZXNoID0gdXNlQ2FsbGJhY2soYXN5bmMgKCkgPT4ge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBzbmFwID0gYXdhaXQgY2FsbEhvc3Q8U2NoZWR1bGVyU3RhdGVTbmFwc2hvdD4oY29ubmVjdGlvbiwgJ3N0YXRlJyk7XG4gICAgICBzZXRTdGF0ZShzbmFwKTtcbiAgICAgIHNldERyYWZ0R2xvYmFsKChwcmV2KSA9PiBwcmV2ID8/IHNuYXAuY29uZmlnKTtcbiAgICAgIHNldEVycm9yKG51bGwpO1xuICAgIH0gY2F0Y2ggKGVycikge1xuICAgICAgc2V0RXJyb3IoZXJyIGluc3RhbmNlb2YgRXJyb3IgPyBlcnIubWVzc2FnZSA6IFN0cmluZyhlcnIpKTtcbiAgICB9IGZpbmFsbHkge1xuICAgICAgc2V0TG9hZGluZyhmYWxzZSk7XG4gICAgfVxuICB9LCBbY29ubmVjdGlvbl0pO1xuXG4gIHVzZUVmZmVjdCgoKSA9PiB7XG4gICAgdm9pZCByZWZyZXNoKCk7XG4gICAgY29uc3QgcG9sbCA9IHNldEludGVydmFsKCgpID0+IHtcbiAgICAgIHZvaWQgcmVmcmVzaCgpO1xuICAgIH0sIDQwMDApO1xuICAgIHJldHVybiAoKSA9PiBjbGVhckludGVydmFsKHBvbGwpO1xuICB9LCBbcmVmcmVzaF0pO1xuXG4gIHVzZUVmZmVjdCgoKSA9PiB7XG4gICAgY29uc3QgdGlja2VyID0gc2V0SW50ZXJ2YWwoKCkgPT4gc2V0Tm93TXMoRGF0ZS5ub3coKSksIDEwMDApO1xuICAgIHJldHVybiAoKSA9PiBjbGVhckludGVydmFsKHRpY2tlcik7XG4gIH0sIFtdKTtcblxuICBjb25zdCBmbGFzaE5vdGljZSA9IChtc2c6IHN0cmluZykgPT4ge1xuICAgIHNldE5vdGljZShtc2cpO1xuICAgIHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgc2V0Tm90aWNlKChjdXJyKSA9PiAoY3VyciA9PT0gbXNnID8gbnVsbCA6IGN1cnIpKTtcbiAgICB9LCAzNTAwKTtcbiAgfTtcblxuICBjb25zdCBvcGVuQ3JlYXRlRWRpdG9yID0gKCkgPT4ge1xuICAgIGNvbnN0IG5leHREcmFmdCA9IGNyZWF0ZUJsYW5rRHJhZnQoc3RhdGU/LmNvbmZpZyk7XG4gICAgc2V0RHJhZnQobmV4dERyYWZ0KTtcbiAgICBzZXRJbnRlcnZhbFVuaXQoJ21pbicpO1xuICAgIHNldFByZXZpZXdSdW5zKFtdKTtcbiAgICB2b2lkIHJ1blByZXZpZXcobmV4dERyYWZ0LnNjaGVkdWxlLCBuZXh0RHJhZnQudGltZXpvbmUpO1xuICB9O1xuXG4gIGNvbnN0IG9wZW5FZGl0RWRpdG9yID0gKHRhc2s6IFJhbmRvbVNjaGVkdWxlVGFzaykgPT4ge1xuICAgIGNvbnN0IG5leHREcmFmdCA9IHRhc2tUb0RyYWZ0KHRhc2spO1xuICAgIHNldERyYWZ0KG5leHREcmFmdCk7XG4gICAgaWYgKHRhc2suc2NoZWR1bGUubW9kZSA9PT0gJ2ludGVydmFsJykge1xuICAgICAgaWYgKHRhc2suc2NoZWR1bGUubWluSW50ZXJ2YWxTZWMgJSAzNjAwID09PSAwICYmIHRhc2suc2NoZWR1bGUubWF4SW50ZXJ2YWxTZWMgJSAzNjAwID09PSAwKSB7XG4gICAgICAgIHNldEludGVydmFsVW5pdCgnaG91cicpO1xuICAgICAgfSBlbHNlIGlmICh0YXNrLnNjaGVkdWxlLm1pbkludGVydmFsU2VjICUgNjAgPT09IDAgJiYgdGFzay5zY2hlZHVsZS5tYXhJbnRlcnZhbFNlYyAlIDYwID09PSAwKSB7XG4gICAgICAgIHNldEludGVydmFsVW5pdCgnbWluJyk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzZXRJbnRlcnZhbFVuaXQoJ3NlYycpO1xuICAgICAgfVxuICAgIH1cbiAgICBzZXRQcmV2aWV3UnVucyhbXSk7XG4gICAgdm9pZCBydW5QcmV2aWV3KG5leHREcmFmdC5zY2hlZHVsZSwgbmV4dERyYWZ0LnRpbWV6b25lKTtcbiAgfTtcblxuICBjb25zdCBydW5QcmV2aWV3ID0gYXN5bmMgKHNjaGVkdWxlOiBTY2hlZHVsZVJ1bGUsIHRpbWV6b25lOiBzdHJpbmcpID0+IHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgcmVzID0gYXdhaXQgY2FsbEhvc3Q8e1xuICAgICAgICBydW5zOiBBcnJheTx7IHRpbWVzdGFtcDogbnVtYmVyOyBpc286IHN0cmluZzsgbG9jYWxMYWJlbDogc3RyaW5nIH0+O1xuICAgICAgfT4oY29ubmVjdGlvbiwgJ3NjaGVkdWxlLnByZXZpZXcnLCB7IHNjaGVkdWxlLCB0aW1lem9uZSwgY291bnQ6IDUgfSk7XG4gICAgICBzZXRQcmV2aWV3UnVucyhyZXMucnVucyB8fCBbXSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICBzZXRQcmV2aWV3UnVucyhbXSk7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IHNhdmVEcmFmdCA9IGFzeW5jICgpID0+IHtcbiAgICBpZiAoIWRyYWZ0KSByZXR1cm47XG4gICAgc2V0U2F2aW5nKHRydWUpO1xuICAgIHNldEVycm9yKG51bGwpO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBpbnB1dDogVGFza0lucHV0ID0ge1xuICAgICAgICBuYW1lOiBkcmFmdC5uYW1lLnRyaW0oKSxcbiAgICAgICAgZGVzY3JpcHRpb246IGRyYWZ0LmRlc2NyaXB0aW9uLnRyaW0oKSB8fCB1bmRlZmluZWQsXG4gICAgICAgIGVuYWJsZWQ6IGRyYWZ0LmVuYWJsZWQsXG4gICAgICAgIHRpbWV6b25lOiBkcmFmdC50aW1lem9uZS50cmltKCkgfHwgREVGQVVMVF9USU1FWk9ORSxcbiAgICAgICAgc2NoZWR1bGU6IGRyYWZ0LnNjaGVkdWxlLFxuICAgICAgICB0YXJnZXQ6IGRyYWZ0LnRhcmdldCxcbiAgICAgICAgbWlzZmlyZVBvbGljeTogZHJhZnQubWlzZmlyZVBvbGljeSxcbiAgICAgICAgbWF4UnVuczogZHJhZnQubWF4UnVucyA+IDAgPyBkcmFmdC5tYXhSdW5zIDogdW5kZWZpbmVkLFxuICAgICAgfTtcbiAgICAgIGlmIChkcmFmdC5lZGl0aW5nSWQpIHtcbiAgICAgICAgYXdhaXQgY2FsbEhvc3QoY29ubmVjdGlvbiwgJ3Rhc2sudXBkYXRlJywgeyBpZDogZHJhZnQuZWRpdGluZ0lkLCBwYXRjaDogaW5wdXQgfSk7XG4gICAgICAgIGZsYXNoTm90aWNlKGBcdTVERjJcdTY2RjRcdTY1QjBcdTRFRkJcdTUyQTFcdTMwMEMke2lucHV0Lm5hbWV9XHUzMDBEYCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhd2FpdCBjYWxsSG9zdChjb25uZWN0aW9uLCAndGFzay5jcmVhdGUnLCBpbnB1dCBhcyB1bmtub3duIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KTtcbiAgICAgICAgZmxhc2hOb3RpY2UoYFx1NURGMlx1NTIxQlx1NUVGQVx1OTY4Rlx1NjczQVx1NUI5QVx1NjVGNlx1NEVGQlx1NTJBMVx1MzAwQyR7aW5wdXQubmFtZX1cdTMwMERgKTtcbiAgICAgIH1cbiAgICAgIHNldERyYWZ0KG51bGwpO1xuICAgICAgYXdhaXQgcmVmcmVzaCgpO1xuICAgIH0gY2F0Y2ggKGVycikge1xuICAgICAgc2V0RXJyb3IoZXJyIGluc3RhbmNlb2YgRXJyb3IgPyBlcnIubWVzc2FnZSA6IFN0cmluZyhlcnIpKTtcbiAgICB9IGZpbmFsbHkge1xuICAgICAgc2V0U2F2aW5nKGZhbHNlKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgdG9nZ2xlVGFzayA9IGFzeW5jICh0YXNrOiBSYW5kb21TY2hlZHVsZVRhc2spID0+IHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3QoY29ubmVjdGlvbiwgJ3Rhc2sudG9nZ2xlJywgeyBpZDogdGFzay5pZCwgZW5hYmxlZDogIXRhc2suZW5hYmxlZCB9KTtcbiAgICAgIGF3YWl0IHJlZnJlc2goKTtcbiAgICB9IGNhdGNoIChlcnIpIHtcbiAgICAgIHNldEVycm9yKGVyciBpbnN0YW5jZW9mIEVycm9yID8gZXJyLm1lc3NhZ2UgOiBTdHJpbmcoZXJyKSk7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IHJlcm9sbFRhc2sgPSBhc3luYyAodGFzazogUmFuZG9tU2NoZWR1bGVUYXNrKSA9PiB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHVwZGF0ZWQgPSBhd2FpdCBjYWxsSG9zdDxSYW5kb21TY2hlZHVsZVRhc2s+KGNvbm5lY3Rpb24sICd0YXNrLnJlcm9sbCcsIHsgaWQ6IHRhc2suaWQgfSk7XG4gICAgICBmbGFzaE5vdGljZShgXHU1REYyXHU5MUNEXHU2MkJEXHUzMDBDJHt0YXNrLm5hbWV9XHUzMDBEXHU0RTBCXHU2QjIxXHU2NUY2XHU5NUY0XHVGRjFBJHtmb3JtYXREYXRlVGltZSh1cGRhdGVkLm5leHRSdW5BdCwgdXBkYXRlZC50aW1lem9uZSl9YCk7XG4gICAgICBhd2FpdCByZWZyZXNoKCk7XG4gICAgfSBjYXRjaCAoZXJyKSB7XG4gICAgICBzZXRFcnJvcihlcnIgaW5zdGFuY2VvZiBFcnJvciA/IGVyci5tZXNzYWdlIDogU3RyaW5nKGVycikpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBydW5Ob3cgPSBhc3luYyAodGFzazogUmFuZG9tU2NoZWR1bGVUYXNrKSA9PiB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0KGNvbm5lY3Rpb24sICd0YXNrLnJ1bicsIHsgaWQ6IHRhc2suaWQgfSk7XG4gICAgICBmbGFzaE5vdGljZShgXHU1REYyXHU3QUNCXHU1MzczXHU4OUU2XHU1M0QxXHUzMDBDJHt0YXNrLm5hbWV9XHUzMDBEYCk7XG4gICAgICBhd2FpdCByZWZyZXNoKCk7XG4gICAgfSBjYXRjaCAoZXJyKSB7XG4gICAgICBzZXRFcnJvcihlcnIgaW5zdGFuY2VvZiBFcnJvciA/IGVyci5tZXNzYWdlIDogU3RyaW5nKGVycikpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBkZWxldGVUYXNrID0gYXN5bmMgKHRhc2s6IFJhbmRvbVNjaGVkdWxlVGFzaykgPT4ge1xuICAgIGlmICh0eXBlb2Ygd2luZG93ICE9PSAndW5kZWZpbmVkJyAmJiAhd2luZG93LmNvbmZpcm0oYFx1Nzg2RVx1NUI5QVx1NTIyMFx1OTY2NFx1NEVGQlx1NTJBMVx1MzAwQyR7dGFzay5uYW1lfVx1MzAwRFx1NTQxN1x1RkYxRmApKSB7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdChjb25uZWN0aW9uLCAndGFzay5kZWxldGUnLCB7IGlkOiB0YXNrLmlkIH0pO1xuICAgICAgZmxhc2hOb3RpY2UoYFx1NURGMlx1NTIyMFx1OTY2NFx1NEVGQlx1NTJBMVx1MzAwQyR7dGFzay5uYW1lfVx1MzAwRGApO1xuICAgICAgYXdhaXQgcmVmcmVzaCgpO1xuICAgIH0gY2F0Y2ggKGVycikge1xuICAgICAgc2V0RXJyb3IoZXJyIGluc3RhbmNlb2YgRXJyb3IgPyBlcnIubWVzc2FnZSA6IFN0cmluZyhlcnIpKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgY2FuY2VsUnVuID0gYXN5bmMgKHJ1bklkOiBzdHJpbmcpID0+IHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3QoY29ubmVjdGlvbiwgJ3J1bi5jYW5jZWwnLCB7IHJ1bklkIH0pO1xuICAgICAgZmxhc2hOb3RpY2UoJ1x1NURGMlx1NTNEMVx1OTAwMVx1NTNENlx1NkQ4OFx1NEZFMVx1NTNGNycpO1xuICAgICAgYXdhaXQgcmVmcmVzaCgpO1xuICAgIH0gY2F0Y2ggKGVycikge1xuICAgICAgc2V0RXJyb3IoZXJyIGluc3RhbmNlb2YgRXJyb3IgPyBlcnIubWVzc2FnZSA6IFN0cmluZyhlcnIpKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgY2xlYXJIaXN0b3J5ID0gYXN5bmMgKCkgPT4ge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdChjb25uZWN0aW9uLCAnaGlzdG9yeS5jbGVhcicsIHt9KTtcbiAgICAgIGZsYXNoTm90aWNlKCdcdTVERjJcdTZFMDVcdTdBN0FcdTYyNjdcdTg4NENcdTUzODZcdTUzRjInKTtcbiAgICAgIGF3YWl0IHJlZnJlc2goKTtcbiAgICB9IGNhdGNoIChlcnIpIHtcbiAgICAgIHNldEVycm9yKGVyciBpbnN0YW5jZW9mIEVycm9yID8gZXJyLm1lc3NhZ2UgOiBTdHJpbmcoZXJyKSk7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IHRvZ2dsZUdsb2JhbFBhdXNlID0gYXN5bmMgKCkgPT4ge1xuICAgIGlmICghc3RhdGUpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdXBkYXRlZCA9IGF3YWl0IGNhbGxIb3N0PFJhbmRvbVNjaGVkdWxlR2xvYmFsQ29uZmlnPihjb25uZWN0aW9uLCAnY29uZmlnLnVwZGF0ZScsIHtcbiAgICAgICAgcGF1c2VkOiAhc3RhdGUuY29uZmlnLnBhdXNlZCxcbiAgICAgIH0pO1xuICAgICAgc2V0RHJhZnRHbG9iYWwodXBkYXRlZCk7XG4gICAgICBmbGFzaE5vdGljZSh1cGRhdGVkLnBhdXNlZCA/ICdcdTVERjJcdTUxNjhcdTVDNDBcdTY2ODJcdTUwNUNcdTYyNDBcdTY3MDlcdTVCOUFcdTY1RjZcdThDMDNcdTVFQTYnIDogJ1x1NURGMlx1NjA2Mlx1NTkwRFx1NTE2OFx1NUM0MFx1NUI5QVx1NjVGNlx1OEMwM1x1NUVBNicpO1xuICAgICAgYXdhaXQgcmVmcmVzaCgpO1xuICAgIH0gY2F0Y2ggKGVycikge1xuICAgICAgc2V0RXJyb3IoZXJyIGluc3RhbmNlb2YgRXJyb3IgPyBlcnIubWVzc2FnZSA6IFN0cmluZyhlcnIpKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3Qgc2F2ZUdsb2JhbFNldHRpbmdzID0gYXN5bmMgKCkgPT4ge1xuICAgIGlmICghZHJhZnRHbG9iYWwpIHJldHVybjtcbiAgICBzZXRTYXZpbmcodHJ1ZSk7XG4gICAgc2V0RXJyb3IobnVsbCk7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHVwZGF0ZWQgPSBhd2FpdCBjYWxsSG9zdDxSYW5kb21TY2hlZHVsZUdsb2JhbENvbmZpZz4oXG4gICAgICAgIGNvbm5lY3Rpb24sXG4gICAgICAgICdjb25maWcudXBkYXRlJyxcbiAgICAgICAgZHJhZnRHbG9iYWwgYXMgdW5rbm93biBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPixcbiAgICAgICk7XG4gICAgICBzZXREcmFmdEdsb2JhbCh1cGRhdGVkKTtcbiAgICAgIGZsYXNoTm90aWNlKCdcdTVERjJcdTRGRERcdTVCNThcdTUxNjhcdTVDNDBcdThCQkVcdTdGNkUnKTtcbiAgICAgIGF3YWl0IHJlZnJlc2goKTtcbiAgICB9IGNhdGNoIChlcnIpIHtcbiAgICAgIHNldEVycm9yKGVyciBpbnN0YW5jZW9mIEVycm9yID8gZXJyLm1lc3NhZ2UgOiBTdHJpbmcoZXJyKSk7XG4gICAgfSBmaW5hbGx5IHtcbiAgICAgIHNldFNhdmluZyhmYWxzZSk7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IHN0YXRzID0gdXNlTWVtbygoKSA9PiB7XG4gICAgY29uc3QgdGFza3MgPSBzdGF0ZT8udGFza3MgPz8gW107XG4gICAgY29uc3QgZW5hYmxlZCA9IHRhc2tzLmZpbHRlcigodCkgPT4gdC5lbmFibGVkKS5sZW5ndGg7XG4gICAgY29uc3QgcnVubmluZyA9IHN0YXRlPy5hY3RpdmVSdW5zPy5sZW5ndGggPz8gMDtcbiAgICBjb25zdCB0b3RhbFJ1bnMgPSB0YXNrcy5yZWR1Y2UoKHN1bSwgdCkgPT4gc3VtICsgKHQucnVuQ291bnQgfHwgMCksIDApO1xuICAgIHJldHVybiB7IHRvdGFsOiB0YXNrcy5sZW5ndGgsIGVuYWJsZWQsIHJ1bm5pbmcsIHRvdGFsUnVucyB9O1xuICB9LCBbc3RhdGVdKTtcblxuICBjb25zdCBhY3RpdmVUYXNrSWRzID0gdXNlTWVtbygoKSA9PiB7XG4gICAgcmV0dXJuIG5ldyBTZXQoKHN0YXRlPy5hY3RpdmVSdW5zID8/IFtdKS5tYXAoKHIpID0+IHIudGFza0lkKSk7XG4gIH0sIFtzdGF0ZV0pO1xuXG4gIGNvbnN0IHN3aXRjaFNjaGVkdWxlTW9kZSA9IChtb2RlOiBTY2hlZHVsZU1vZGUpID0+IHtcbiAgICBpZiAoIWRyYWZ0KSByZXR1cm47XG4gICAgY29uc3QgbmV4dFJ1bGU6IFNjaGVkdWxlUnVsZSA9XG4gICAgICBtb2RlID09PSAnd2luZG93J1xuICAgICAgICA/IGNyZWF0ZURlZmF1bHRXaW5kb3dSdWxlKClcbiAgICAgICAgOiBtb2RlID09PSAnaW50ZXJ2YWwnXG4gICAgICAgICAgPyBjcmVhdGVEZWZhdWx0SW50ZXJ2YWxSdWxlKClcbiAgICAgICAgICA6IGNyZWF0ZURlZmF1bHRKaXR0ZXJSdWxlKCk7XG4gICAgc2V0RHJhZnQoeyAuLi5kcmFmdCwgc2NoZWR1bGU6IG5leHRSdWxlIH0pO1xuICAgIHZvaWQgcnVuUHJldmlldyhuZXh0UnVsZSwgZHJhZnQudGltZXpvbmUpO1xuICB9O1xuXG4gIGNvbnN0IHN3aXRjaFRhcmdldEtpbmQgPSAoa2luZDogJ2FnZW50JyB8ICdjb21tYW5kJykgPT4ge1xuICAgIGlmICghZHJhZnQpIHJldHVybjtcbiAgICBjb25zdCBuZXh0VGFyZ2V0OiBUYXNrVGFyZ2V0ID1cbiAgICAgIGtpbmQgPT09ICdhZ2VudCdcbiAgICAgICAgPyBjcmVhdGVEZWZhdWx0QWdlbnRUYXJnZXQoc3RhdGU/LmNvbmZpZy5kZWZhdWx0V29ya3NwYWNlLCBzdGF0ZT8uY29uZmlnLmRlZmF1bHRQcmVzZXQpXG4gICAgICAgIDogY3JlYXRlRGVmYXVsdENvbW1hbmRUYXJnZXQoc3RhdGU/LmNvbmZpZy5kZWZhdWx0V29ya3NwYWNlKTtcbiAgICBzZXREcmFmdCh7IC4uLmRyYWZ0LCB0YXJnZXQ6IG5leHRUYXJnZXQgfSk7XG4gIH07XG5cbiAgY29uc3QgcGF0Y2hBZ2VudFRhcmdldCA9IChwYXRjaDogUGFydGlhbDxBZ2VudFRhc2tUYXJnZXQ+KSA9PiB7XG4gICAgaWYgKCFkcmFmdCB8fCBkcmFmdC50YXJnZXQua2luZCAhPT0gJ2FnZW50JykgcmV0dXJuO1xuICAgIHNldERyYWZ0KHsgLi4uZHJhZnQsIHRhcmdldDogeyAuLi5kcmFmdC50YXJnZXQsIC4uLnBhdGNoLCBraW5kOiAnYWdlbnQnIH0gfSk7XG4gIH07XG5cbiAgY29uc3QgcGF0Y2hDb21tYW5kVGFyZ2V0ID0gKHBhdGNoOiBQYXJ0aWFsPENvbW1hbmRUYXNrVGFyZ2V0PikgPT4ge1xuICAgIGlmICghZHJhZnQgfHwgZHJhZnQudGFyZ2V0LmtpbmQgIT09ICdjb21tYW5kJykgcmV0dXJuO1xuICAgIHNldERyYWZ0KHsgLi4uZHJhZnQsIHRhcmdldDogeyAuLi5kcmFmdC50YXJnZXQsIC4uLnBhdGNoLCBraW5kOiAnY29tbWFuZCcgfSB9KTtcbiAgfTtcblxuICBjb25zdCB0b2dnbGVXZWVrZGF5ID0gKGN1cnJlbnQ6IFdlZWtkYXlbXSwgZGF5OiBXZWVrZGF5KTogV2Vla2RheVtdID0+IHtcbiAgICBpZiAoY3VycmVudC5pbmNsdWRlcyhkYXkpKSByZXR1cm4gY3VycmVudC5maWx0ZXIoKGQpID0+IGQgIT09IGRheSk7XG4gICAgcmV0dXJuIFsuLi5jdXJyZW50LCBkYXldLnNvcnQoKGEsIGIpID0+IGEgLSBiKTtcbiAgfTtcblxuICBjb25zdCB1bml0RmFjdG9yID0gaW50ZXJ2YWxVbml0ID09PSAnaG91cicgPyAzNjAwIDogaW50ZXJ2YWxVbml0ID09PSAnbWluJyA/IDYwIDogMTtcblxuICBjb25zdCBjb250ZW50ID0gKFxuICAgIDxkaXYgY2xhc3NOYW1lPVwicnNjaGVkLXJvb3RcIj5cbiAgICAgIDxkaXYgY2xhc3NOYW1lPVwicnNjaGVkLWhlYWRlclwiPlxuICAgICAgICA8ZGl2PlxuICAgICAgICAgIDxoMiBjbGFzc05hbWU9XCJyc2NoZWQtdGl0bGVcIj57emgudGl0bGV9PC9oMj5cbiAgICAgICAgICA8cCBjbGFzc05hbWU9XCJyc2NoZWQtc3ViXCI+e3poLnN1YnRpdGxlfTwvcD5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3NOYW1lPVwicnNjaGVkLXRhYnNcIj5cbiAgICAgICAgICA8YnV0dG9uXG4gICAgICAgICAgICBjbGFzc05hbWU9e2Byc2NoZWQtdGFiICR7dGFiID09PSAndGFza3MnID8gJ2FjdGl2ZScgOiAnJ31gfVxuICAgICAgICAgICAgb25DbGljaz17KCkgPT4gc2V0VGFiKCd0YXNrcycpfVxuICAgICAgICAgID5cbiAgICAgICAgICAgIFx1NUI5QVx1NjVGNlx1NEVGQlx1NTJBMSAoe3N0YXRzLnRvdGFsfSlcbiAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICA8YnV0dG9uXG4gICAgICAgICAgICBjbGFzc05hbWU9e2Byc2NoZWQtdGFiICR7dGFiID09PSAnaGlzdG9yeScgPyAnYWN0aXZlJyA6ICcnfWB9XG4gICAgICAgICAgICBvbkNsaWNrPXsoKSA9PiBzZXRUYWIoJ2hpc3RvcnknKX1cbiAgICAgICAgICA+XG4gICAgICAgICAgICBcdTYyNjdcdTg4NENcdTUzODZcdTUzRjIgKHtzdGF0ZT8uaGlzdG9yeS5sZW5ndGggPz8gMH0pXG4gICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgPGJ1dHRvblxuICAgICAgICAgICAgY2xhc3NOYW1lPXtgcnNjaGVkLXRhYiAke3RhYiA9PT0gJ3NldHRpbmdzJyA/ICdhY3RpdmUnIDogJyd9YH1cbiAgICAgICAgICAgIG9uQ2xpY2s9eygpID0+IHNldFRhYignc2V0dGluZ3MnKX1cbiAgICAgICAgICA+XG4gICAgICAgICAgICBcdTUxNjhcdTVDNDBcdThCQkVcdTdGNkVcbiAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICA8YnV0dG9uXG4gICAgICAgICAgICBjbGFzc05hbWU9e2Byc2NoZWQtdGFiICR7dGFiID09PSAnbG9ncycgPyAnYWN0aXZlJyA6ICcnfWB9XG4gICAgICAgICAgICBvbkNsaWNrPXsoKSA9PiBzZXRUYWIoJ2xvZ3MnKX1cbiAgICAgICAgICA+XG4gICAgICAgICAgICBcdThGRDBcdTg4NENcdTY1RTVcdTVGRDdcbiAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cblxuICAgICAge2Vycm9yICYmIDxkaXYgY2xhc3NOYW1lPVwicnNjaGVkLWVyclwiPlx1MjZBMFx1RkUwRiB7ZXJyb3J9PC9kaXY+fVxuICAgICAge25vdGljZSAmJiA8ZGl2IGNsYXNzTmFtZT1cInJzY2hlZC1oaW50XCI+XHUyNzA1IHtub3RpY2V9PC9kaXY+fVxuXG4gICAgICB7bG9hZGluZyAmJiAhc3RhdGUgPyAoXG4gICAgICAgIDxkaXYgY2xhc3NOYW1lPVwicnNjaGVkLWNhcmRcIj5cdTZCNjNcdTU3MjhcdThGREVcdTYzQTUgZHNoLXJhbmRvbS1zY2hlZHVsZSBcdTVCQkZcdTRFM0JcdTY3MERcdTUyQTEuLi48L2Rpdj5cbiAgICAgICkgOiAoXG4gICAgICAgIDw+XG4gICAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJyc2NoZWQtc3RhdHNcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVwicnNjaGVkLXN0YXRcIj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJyc2NoZWQtc3RhdC1sYWJlbFwiPlx1OEMwM1x1NUVBNlx1NTY2OFx1NzJCNlx1NjAwMTwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cInJzY2hlZC1zdGF0LW51bVwiIHN0eWxlPXt7IGNvbG9yOiBzdGF0ZT8uY29uZmlnLnBhdXNlZCA/ICcjZDk3NzA2JyA6ICcjMTZhMzRhJyB9fT5cbiAgICAgICAgICAgICAgICB7c3RhdGU/LmNvbmZpZy5wYXVzZWQgPyAnXHU1REYyXHU1MTY4XHU1QzQwXHU2NjgyXHU1MDVDJyA6ICdcdThGRDBcdTg4NENcdTRFMkQnfVxuICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJyc2NoZWQtc3RhdFwiPlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cInJzY2hlZC1zdGF0LWxhYmVsXCI+XHU1REYyXHU1NDJGXHU3NTI4IC8gXHU2MDNCXHU0RUZCXHU1MkExPC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVwicnNjaGVkLXN0YXQtbnVtXCI+XG4gICAgICAgICAgICAgICAge3N0YXRzLmVuYWJsZWR9IC8ge3N0YXRzLnRvdGFsfVxuICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJyc2NoZWQtc3RhdFwiPlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cInJzY2hlZC1zdGF0LWxhYmVsXCI+XHU1RjUzXHU1MjREXHU2MjY3XHU4ODRDXHU0RTJEPC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVwicnNjaGVkLXN0YXQtbnVtXCI+e3N0YXRzLnJ1bm5pbmd9PC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVwicnNjaGVkLXN0YXRcIj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJyc2NoZWQtc3RhdC1sYWJlbFwiPlx1N0QyRlx1OEJBMVx1ODlFNlx1NTNEMVx1NkIyMVx1NjU3MDwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cInJzY2hlZC1zdGF0LW51bVwiPntzdGF0cy50b3RhbFJ1bnN9PC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgIHt0YWIgPT09ICd0YXNrcycgJiYgKFxuICAgICAgICAgICAgPD5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJyc2NoZWQtaW5saW5lXCIgc3R5bGU9e3sganVzdGlmeUNvbnRlbnQ6ICdzcGFjZS1iZXR3ZWVuJyB9fT5cbiAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cInJzY2hlZC1hY3Rpb25zXCI+XG4gICAgICAgICAgICAgICAgICA8YnV0dG9uIGNsYXNzTmFtZT1cInJzY2hlZC1idG4gcHJpbWFyeVwiIG9uQ2xpY2s9e29wZW5DcmVhdGVFZGl0b3J9PlxuICAgICAgICAgICAgICAgICAgICArIFx1NjVCMFx1NUVGQVx1OTY4Rlx1NjczQVx1NUI5QVx1NjVGNlx1NEVGQlx1NTJBMVxuICAgICAgICAgICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgICAgICAgICA8YnV0dG9uIGNsYXNzTmFtZT1cInJzY2hlZC1idG5cIiBvbkNsaWNrPXt0b2dnbGVHbG9iYWxQYXVzZX0+XG4gICAgICAgICAgICAgICAgICAgIHtzdGF0ZT8uY29uZmlnLnBhdXNlZCA/ICdcdTI1QjYgXHU2MDYyXHU1OTBEXHU1MTY4XHU1QzQwXHU4QzAzXHU1RUE2JyA6ICdcdTIzRjggXHU1MTY4XHU1QzQwXHU2NjgyXHU1MDVDJ31cbiAgICAgICAgICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICAgIDxidXR0b24gY2xhc3NOYW1lPVwicnNjaGVkLWJ0blwiIG9uQ2xpY2s9eygpID0+IHZvaWQgcmVmcmVzaCgpfT5cbiAgICAgICAgICAgICAgICAgIFx1NTIzN1x1NjVCMFx1NzJCNlx1NjAwMVxuICAgICAgICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgICAgICB7ZHJhZnQgJiYgKFxuICAgICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVwicnNjaGVkLWNhcmRcIiBzdHlsZT17eyBib3JkZXJDb2xvcjogJ3ZhcigtLWRzdy1hbGlhcy1icmFuZC1wcmltYXJ5LCAjNGY2ZWY3KScgfX0+XG4gICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cInJzY2hlZC10YXNrLXRvcFwiPlxuICAgICAgICAgICAgICAgICAgICA8c3Ryb25nPntkcmFmdC5lZGl0aW5nSWQgPyAnXHU3RjE2XHU4RjkxXHU5NjhGXHU2NzNBXHU1QjlBXHU2NUY2XHU0RUZCXHU1MkExJyA6ICdcdTY1QjBcdTVFRkFcdTk2OEZcdTY3M0FcdTVCOUFcdTY1RjZcdTRFRkJcdTUyQTEnfTwvc3Ryb25nPlxuICAgICAgICAgICAgICAgICAgICA8YnV0dG9uIGNsYXNzTmFtZT1cInJzY2hlZC1idG5cIiBvbkNsaWNrPXsoKSA9PiBzZXREcmFmdChudWxsKX0+XG4gICAgICAgICAgICAgICAgICAgICAgXHU1M0Q2XHU2RDg4XG4gICAgICAgICAgICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgICAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVwicnNjaGVkLXJvd1wiPlxuICAgICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzc05hbWU9XCJyc2NoZWQtbGFiZWxcIj5cdTRFRkJcdTUyQTFcdTU0MERcdTc5RjAgKjwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgICAgPGlucHV0XG4gICAgICAgICAgICAgICAgICAgICAgY2xhc3NOYW1lPVwicnNjaGVkLWlucHV0XCJcbiAgICAgICAgICAgICAgICAgICAgICBwbGFjZWhvbGRlcj1cIlx1NEY4Qlx1NTk4Mlx1RkYxQVx1NkJDRlx1NjVFNVx1NEUwQVx1NTM0OFx1OTY4Rlx1NjczQVx1NURFMVx1NjhDMCAvIFx1NUI5QVx1NjVGNlx1OTY4Rlx1NjczQVx1NjI1M1x1NTM2MVx1NjNEMFx1OTE5MlwiXG4gICAgICAgICAgICAgICAgICAgICAgdmFsdWU9e2RyYWZ0Lm5hbWV9XG4gICAgICAgICAgICAgICAgICAgICAgb25DaGFuZ2U9eyhlKSA9PiBzZXREcmFmdCh7IC4uLmRyYWZ0LCBuYW1lOiBlLnRhcmdldC52YWx1ZSB9KX1cbiAgICAgICAgICAgICAgICAgICAgLz5cbiAgICAgICAgICAgICAgICAgIDwvZGl2PlxuXG4gICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cInJzY2hlZC1yb3dcIj5cbiAgICAgICAgICAgICAgICAgICAgPHNwYW4gY2xhc3NOYW1lPVwicnNjaGVkLWxhYmVsXCI+XHU1OTA3XHU2Q0U4XHU4QkY0XHU2NjBFPC9zcGFuPlxuICAgICAgICAgICAgICAgICAgICA8aW5wdXRcbiAgICAgICAgICAgICAgICAgICAgICBjbGFzc05hbWU9XCJyc2NoZWQtaW5wdXRcIlxuICAgICAgICAgICAgICAgICAgICAgIHBsYWNlaG9sZGVyPVwiXHU1M0VGXHU5MDA5XHU4QkY0XHU2NjBFXCJcbiAgICAgICAgICAgICAgICAgICAgICB2YWx1ZT17ZHJhZnQuZGVzY3JpcHRpb259XG4gICAgICAgICAgICAgICAgICAgICAgb25DaGFuZ2U9eyhlKSA9PiBzZXREcmFmdCh7IC4uLmRyYWZ0LCBkZXNjcmlwdGlvbjogZS50YXJnZXQudmFsdWUgfSl9XG4gICAgICAgICAgICAgICAgICAgIC8+XG4gICAgICAgICAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJyc2NoZWQtcm93XCI+XG4gICAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzTmFtZT1cInJzY2hlZC1sYWJlbFwiPlx1OTY4Rlx1NjczQVx1OEMwM1x1NUVBNlx1NkEyMVx1NUYwRjwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJyc2NoZWQtaW5saW5lXCI+XG4gICAgICAgICAgICAgICAgICAgICAgeyhbJ3dpbmRvdycsICdpbnRlcnZhbCcsICdqaXR0ZXInXSBhcyBTY2hlZHVsZU1vZGVbXSkubWFwKChtKSA9PiAoXG4gICAgICAgICAgICAgICAgICAgICAgICA8YnV0dG9uXG4gICAgICAgICAgICAgICAgICAgICAgICAgIGtleT17bX1cbiAgICAgICAgICAgICAgICAgICAgICAgICAgdHlwZT1cImJ1dHRvblwiXG4gICAgICAgICAgICAgICAgICAgICAgICAgIGNsYXNzTmFtZT17YHJzY2hlZC1jaGlwICR7ZHJhZnQuc2NoZWR1bGUubW9kZSA9PT0gbSA/ICdzZWxlY3RlZCcgOiAnJ31gfVxuICAgICAgICAgICAgICAgICAgICAgICAgICBvbkNsaWNrPXsoKSA9PiBzd2l0Y2hTY2hlZHVsZU1vZGUobSl9XG4gICAgICAgICAgICAgICAgICAgICAgICA+XG4gICAgICAgICAgICAgICAgICAgICAgICAgIHttb2RlTGFiZWwobSl9XG4gICAgICAgICAgICAgICAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICAgICAgICAgICAgICApKX1cbiAgICAgICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgICAgICAgICAge2RyYWZ0LnNjaGVkdWxlLm1vZGUgPT09ICd3aW5kb3cnICYmIChcbiAgICAgICAgICAgICAgICAgICAgPD5cbiAgICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cInJzY2hlZC1yb3dcIj5cbiAgICAgICAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzTmFtZT1cInJzY2hlZC1sYWJlbFwiPlx1OTY4Rlx1NjczQVx1NjVGNlx1OTVGNFx1N0E5N1x1NTNFMzwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVwicnNjaGVkLWlubGluZVwiPlxuICAgICAgICAgICAgICAgICAgICAgICAgICA8aW5wdXRcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBjbGFzc05hbWU9XCJyc2NoZWQtaW5wdXRcIlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIHN0eWxlPXt7IHdpZHRoOiAxMzAgfX1cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICB0eXBlPVwidGltZVwiXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgdmFsdWU9e2RyYWZ0LnNjaGVkdWxlLnN0YXJ0VGltZX1cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBvbkNoYW5nZT17KGUpID0+XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICBzZXREcmFmdCh7XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIC4uLmRyYWZ0LFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICBzY2hlZHVsZTogeyAuLi4oZHJhZnQuc2NoZWR1bGUgYXMgV2luZG93U2NoZWR1bGVSdWxlKSwgc3RhcnRUaW1lOiBlLnRhcmdldC52YWx1ZSB9LFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgfSlcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgICAgICAgICAgIC8+XG4gICAgICAgICAgICAgICAgICAgICAgICAgIDxzcGFuPlx1ODFGMzwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgPGlucHV0XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgY2xhc3NOYW1lPVwicnNjaGVkLWlucHV0XCJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBzdHlsZT17eyB3aWR0aDogMTMwIH19XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgdHlwZT1cInRpbWVcIlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIHZhbHVlPXtkcmFmdC5zY2hlZHVsZS5lbmRUaW1lfVxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIG9uQ2hhbmdlPXsoZSkgPT5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIHNldERyYWZ0KHtcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgLi4uZHJhZnQsXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIHNjaGVkdWxlOiB7IC4uLihkcmFmdC5zY2hlZHVsZSBhcyBXaW5kb3dTY2hlZHVsZVJ1bGUpLCBlbmRUaW1lOiBlLnRhcmdldC52YWx1ZSB9LFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgfSlcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgICAgICAgICAgIC8+XG4gICAgICAgICAgICAgICAgICAgICAgICAgIDxzcGFuIHN0eWxlPXt7IGZvbnRTaXplOiAxMSwgb3BhY2l0eTogMC42OCB9fT5cdUZGMDhcdTdFRDNcdTY3NUZcdTY1RTlcdTRFOEVcdTVGMDBcdTU5Q0JcdTUyMTlcdTgxRUFcdTUyQThcdThERThcdTUzNDhcdTU5MUNcdUZGMDk8L3NwYW4+XG4gICAgICAgICAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cInJzY2hlZC1yb3dcIj5cbiAgICAgICAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzTmFtZT1cInJzY2hlZC1sYWJlbFwiPlx1NTM1NVx1N0E5N1x1NTNFM1x1NjI2N1x1ODg0Q1x1NkIyMVx1NjU3MDwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVwicnNjaGVkLWlubGluZVwiPlxuICAgICAgICAgICAgICAgICAgICAgICAgICA8aW5wdXRcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBjbGFzc05hbWU9XCJyc2NoZWQtaW5wdXRcIlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIHN0eWxlPXt7IHdpZHRoOiA5MCB9fVxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIHR5cGU9XCJudW1iZXJcIlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIG1pbj17MX1cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBtYXg9ezIwfVxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIHZhbHVlPXtkcmFmdC5zY2hlZHVsZS5ydW5zUGVyV2luZG93fVxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIG9uQ2hhbmdlPXsoZSkgPT5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIHNldERyYWZ0KHtcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgLi4uZHJhZnQsXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIHNjaGVkdWxlOiB7XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgLi4uKGRyYWZ0LnNjaGVkdWxlIGFzIFdpbmRvd1NjaGVkdWxlUnVsZSksXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgcnVuc1BlcldpbmRvdzogTWF0aC5tYXgoMSwgTWF0aC5taW4oMjAsIE51bWJlcihlLnRhcmdldC52YWx1ZSkgfHwgMSkpLFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICB9LFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgfSlcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgICAgICAgICAgIC8+XG4gICAgICAgICAgICAgICAgICAgICAgICAgIDxzcGFuIHN0eWxlPXt7IGZvbnRTaXplOiAxMiwgb3BhY2l0eTogMC43IH19Plx1NkIyMSAvIFx1NkJDRlx1NEUyQVx1NTMzOVx1OTE0RFx1N0E5N1x1NTNFMzwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVwicnNjaGVkLXJvd1wiPlxuICAgICAgICAgICAgICAgICAgICAgICAgPHNwYW4gY2xhc3NOYW1lPVwicnNjaGVkLWxhYmVsXCI+XHU5MUNEXHU1OTBEXHU2NjFGXHU2NzFGPC9zcGFuPlxuICAgICAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJyc2NoZWQtaW5saW5lXCI+XG4gICAgICAgICAgICAgICAgICAgICAgICAgIDxidXR0b25cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICB0eXBlPVwiYnV0dG9uXCJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBjbGFzc05hbWU9e2Byc2NoZWQtY2hpcCAke2RyYWZ0LnNjaGVkdWxlLmRheXNPZldlZWsubGVuZ3RoID09PSAwID8gJ3NlbGVjdGVkJyA6ICcnfWB9XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgb25DbGljaz17KCkgPT5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIHNldERyYWZ0KHtcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgLi4uZHJhZnQsXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIHNjaGVkdWxlOiB7IC4uLihkcmFmdC5zY2hlZHVsZSBhcyBXaW5kb3dTY2hlZHVsZVJ1bGUpLCBkYXlzT2ZXZWVrOiBbXSB9LFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgfSlcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgICAgICAgICAgID5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBcdTZCQ0ZcdTU5MjlcbiAgICAgICAgICAgICAgICAgICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgICAgICAgICAgICAgICAgIDxidXR0b25cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICB0eXBlPVwiYnV0dG9uXCJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBjbGFzc05hbWU9XCJyc2NoZWQtY2hpcFwiXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgb25DbGljaz17KCkgPT5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIHNldERyYWZ0KHtcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgLi4uZHJhZnQsXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIHNjaGVkdWxlOiB7IC4uLihkcmFmdC5zY2hlZHVsZSBhcyBXaW5kb3dTY2hlZHVsZVJ1bGUpLCBkYXlzT2ZXZWVrOiBbMSwgMiwgMywgNCwgNV0gfSxcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIH0pXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgICAgICAgICAgICA+XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgXHU1REU1XHU0RjVDXHU2NUU1XG4gICAgICAgICAgICAgICAgICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgICAgICAgICAgICAgICAgICB7V0VFS0RBWV9MQUJFTFMubWFwKCh7IGRheSwgbGFiZWwgfSkgPT4gKFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIDxidXR0b25cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIGtleT17ZGF5fVxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgdHlwZT1cImJ1dHRvblwiXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICBjbGFzc05hbWU9e2Byc2NoZWQtY2hpcCAke2RyYWZ0LnNjaGVkdWxlLm1vZGUgPT09ICd3aW5kb3cnICYmIGRyYWZ0LnNjaGVkdWxlLmRheXNPZldlZWsuaW5jbHVkZXMoZGF5KSA/ICdzZWxlY3RlZCcgOiAnJ31gfVxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgb25DbGljaz17KCkgPT5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgc2V0RHJhZnQoe1xuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIC4uLmRyYWZ0LFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIHNjaGVkdWxlOiB7XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAuLi4oZHJhZnQuc2NoZWR1bGUgYXMgV2luZG93U2NoZWR1bGVSdWxlKSxcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIGRheXNPZldlZWs6IHRvZ2dsZVdlZWtkYXkoKGRyYWZ0LnNjaGVkdWxlIGFzIFdpbmRvd1NjaGVkdWxlUnVsZSkuZGF5c09mV2VlaywgZGF5KSxcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICB9LFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICB9KVxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgICAgICAgICAgICAgID5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIHtsYWJlbH1cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgKSl9XG4gICAgICAgICAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgICAgICAgPC8+XG4gICAgICAgICAgICAgICAgICApfVxuXG4gICAgICAgICAgICAgICAgICB7ZHJhZnQuc2NoZWR1bGUubW9kZSA9PT0gJ2ludGVydmFsJyAmJiAoXG4gICAgICAgICAgICAgICAgICAgIDw+XG4gICAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJyc2NoZWQtcm93XCI+XG4gICAgICAgICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzc05hbWU9XCJyc2NoZWQtbGFiZWxcIj5cdTk2OEZcdTY3M0FcdTk1RjRcdTk2OTRcdTgzMDNcdTU2RjQ8L3NwYW4+XG4gICAgICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cInJzY2hlZC1pbmxpbmVcIj5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgPGlucHV0XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgY2xhc3NOYW1lPVwicnNjaGVkLWlucHV0XCJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBzdHlsZT17eyB3aWR0aDogOTUgfX1cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICB0eXBlPVwibnVtYmVyXCJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBtaW49ezF9XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgdmFsdWU9e01hdGgubWF4KDEsIE1hdGgucm91bmQoZHJhZnQuc2NoZWR1bGUubWluSW50ZXJ2YWxTZWMgLyB1bml0RmFjdG9yKSl9XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgb25DaGFuZ2U9eyhlKSA9PiB7XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICBjb25zdCBtaW5TZWMgPSBNYXRoLm1heCg1LCBNYXRoLnJvdW5kKChOdW1iZXIoZS50YXJnZXQudmFsdWUpIHx8IDEpICogdW5pdEZhY3RvcikpO1xuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgY29uc3QgY3VyID0gZHJhZnQuc2NoZWR1bGUgYXMgSW50ZXJ2YWxTY2hlZHVsZVJ1bGU7XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICBzZXREcmFmdCh7XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIC4uLmRyYWZ0LFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICBzY2hlZHVsZToge1xuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIC4uLmN1cixcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICBtaW5JbnRlcnZhbFNlYzogbWluU2VjLFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIG1heEludGVydmFsU2VjOiBNYXRoLm1heChtaW5TZWMsIGN1ci5tYXhJbnRlcnZhbFNlYyksXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIH0sXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICB9KTtcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICB9fVxuICAgICAgICAgICAgICAgICAgICAgICAgICAvPlxuICAgICAgICAgICAgICAgICAgICAgICAgICA8c3Bhbj5+PC9zcGFuPlxuICAgICAgICAgICAgICAgICAgICAgICAgICA8aW5wdXRcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBjbGFzc05hbWU9XCJyc2NoZWQtaW5wdXRcIlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIHN0eWxlPXt7IHdpZHRoOiA5NSB9fVxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIHR5cGU9XCJudW1iZXJcIlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIG1pbj17MX1cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICB2YWx1ZT17TWF0aC5tYXgoMSwgTWF0aC5yb3VuZChkcmFmdC5zY2hlZHVsZS5tYXhJbnRlcnZhbFNlYyAvIHVuaXRGYWN0b3IpKX1cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBvbkNoYW5nZT17KGUpID0+IHtcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIGNvbnN0IGN1ciA9IGRyYWZ0LnNjaGVkdWxlIGFzIEludGVydmFsU2NoZWR1bGVSdWxlO1xuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgY29uc3QgbWF4U2VjID0gTWF0aC5tYXgoY3VyLm1pbkludGVydmFsU2VjLCBNYXRoLnJvdW5kKChOdW1iZXIoZS50YXJnZXQudmFsdWUpIHx8IDEpICogdW5pdEZhY3RvcikpO1xuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgc2V0RHJhZnQoe1xuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAuLi5kcmFmdCxcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgc2NoZWR1bGU6IHsgLi4uY3VyLCBtYXhJbnRlcnZhbFNlYzogbWF4U2VjIH0sXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICB9KTtcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICB9fVxuICAgICAgICAgICAgICAgICAgICAgICAgICAvPlxuICAgICAgICAgICAgICAgICAgICAgICAgICA8c2VsZWN0XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgY2xhc3NOYW1lPVwicnNjaGVkLXNlbGVjdFwiXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgc3R5bGU9e3sgd2lkdGg6IDg4IH19XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgdmFsdWU9e2ludGVydmFsVW5pdH1cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBvbkNoYW5nZT17KGUpID0+IHNldEludGVydmFsVW5pdChlLnRhcmdldC52YWx1ZSBhcyAnc2VjJyB8ICdtaW4nIHwgJ2hvdXInKX1cbiAgICAgICAgICAgICAgICAgICAgICAgICAgPlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIDxvcHRpb24gdmFsdWU9XCJzZWNcIj5cdTc5RDI8L29wdGlvbj5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICA8b3B0aW9uIHZhbHVlPVwibWluXCI+XHU1MjA2XHU5NDlGPC9vcHRpb24+XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgPG9wdGlvbiB2YWx1ZT1cImhvdXJcIj5cdTVDMEZcdTY1RjY8L29wdGlvbj5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgPC9zZWxlY3Q+XG4gICAgICAgICAgICAgICAgICAgICAgICAgIDxzcGFuIHN0eWxlPXt7IGZvbnRTaXplOiAxMSwgb3BhY2l0eTogMC43IH19PlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICh7Zm9ybWF0RHVyYXRpb25Db21wYWN0KGRyYWZ0LnNjaGVkdWxlLm1pbkludGVydmFsU2VjKX0gfiB7Zm9ybWF0RHVyYXRpb25Db21wYWN0KGRyYWZ0LnNjaGVkdWxlLm1heEludGVydmFsU2VjKX0pXG4gICAgICAgICAgICAgICAgICAgICAgICAgIDwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVwicnNjaGVkLXJvd1wiPlxuICAgICAgICAgICAgICAgICAgICAgICAgPHNwYW4gY2xhc3NOYW1lPVwicnNjaGVkLWxhYmVsXCI+XHU2RDNCXHU4REMzXHU2NUY2XHU2QkI1XHVGRjA4XHU1M0VGXHU5MDA5XHVGRjA5PC9zcGFuPlxuICAgICAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJyc2NoZWQtaW5saW5lXCI+XG4gICAgICAgICAgICAgICAgICAgICAgICAgIDxpbnB1dFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIGNsYXNzTmFtZT1cInJzY2hlZC1pbnB1dFwiXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgc3R5bGU9e3sgd2lkdGg6IDEzMCB9fVxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIHR5cGU9XCJ0aW1lXCJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICB2YWx1ZT17ZHJhZnQuc2NoZWR1bGUuYWN0aXZlU3RhcnRUaW1lIHx8ICcnfVxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIG9uQ2hhbmdlPXsoZSkgPT5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIHNldERyYWZ0KHtcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgLi4uZHJhZnQsXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIHNjaGVkdWxlOiB7XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgLi4uKGRyYWZ0LnNjaGVkdWxlIGFzIEludGVydmFsU2NoZWR1bGVSdWxlKSxcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICBhY3RpdmVTdGFydFRpbWU6IGUudGFyZ2V0LnZhbHVlIHx8IHVuZGVmaW5lZCxcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgfSxcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIH0pXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgICAgICAgICAgICAvPlxuICAgICAgICAgICAgICAgICAgICAgICAgICA8c3Bhbj5cdTgxRjM8L3NwYW4+XG4gICAgICAgICAgICAgICAgICAgICAgICAgIDxpbnB1dFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIGNsYXNzTmFtZT1cInJzY2hlZC1pbnB1dFwiXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgc3R5bGU9e3sgd2lkdGg6IDEzMCB9fVxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIHR5cGU9XCJ0aW1lXCJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICB2YWx1ZT17ZHJhZnQuc2NoZWR1bGUuYWN0aXZlRW5kVGltZSB8fCAnJ31cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBvbkNoYW5nZT17KGUpID0+XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICBzZXREcmFmdCh7XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIC4uLmRyYWZ0LFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICBzY2hlZHVsZToge1xuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIC4uLihkcmFmdC5zY2hlZHVsZSBhcyBJbnRlcnZhbFNjaGVkdWxlUnVsZSksXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgYWN0aXZlRW5kVGltZTogZS50YXJnZXQudmFsdWUgfHwgdW5kZWZpbmVkLFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICB9LFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgfSlcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgICAgICAgICAgIC8+XG4gICAgICAgICAgICAgICAgICAgICAgICAgIDxidXR0b25cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICB0eXBlPVwiYnV0dG9uXCJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBjbGFzc05hbWU9XCJyc2NoZWQtYnRuXCJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBvbkNsaWNrPXsoKSA9PlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgc2V0RHJhZnQoe1xuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAuLi5kcmFmdCxcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgc2NoZWR1bGU6IHtcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAuLi4oZHJhZnQuc2NoZWR1bGUgYXMgSW50ZXJ2YWxTY2hlZHVsZVJ1bGUpLFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIGFjdGl2ZVN0YXJ0VGltZTogdW5kZWZpbmVkLFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIGFjdGl2ZUVuZFRpbWU6IHVuZGVmaW5lZCxcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgfSxcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIH0pXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgICAgICAgICAgICA+XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgXHU1MTY4XHU1OTI5XHU4RkQwXHU4ODRDXG4gICAgICAgICAgICAgICAgICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJyc2NoZWQtcm93XCI+XG4gICAgICAgICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzc05hbWU9XCJyc2NoZWQtbGFiZWxcIj5cdTZEM0JcdThEQzNcdTY2MUZcdTY3MUY8L3NwYW4+XG4gICAgICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cInJzY2hlZC1pbmxpbmVcIj5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgPGJ1dHRvblxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIHR5cGU9XCJidXR0b25cIlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIGNsYXNzTmFtZT17YHJzY2hlZC1jaGlwICR7ZHJhZnQuc2NoZWR1bGUuYWN0aXZlRGF5c09mV2Vlay5sZW5ndGggPT09IDAgPyAnc2VsZWN0ZWQnIDogJyd9YH1cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBvbkNsaWNrPXsoKSA9PlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgc2V0RHJhZnQoe1xuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAuLi5kcmFmdCxcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgc2NoZWR1bGU6IHsgLi4uKGRyYWZ0LnNjaGVkdWxlIGFzIEludGVydmFsU2NoZWR1bGVSdWxlKSwgYWN0aXZlRGF5c09mV2VlazogW10gfSxcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIH0pXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgICAgICAgICAgICA+XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgXHU2QkNGXHU1OTI5XG4gICAgICAgICAgICAgICAgICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgICAgICAgICAgICAgICAgICB7V0VFS0RBWV9MQUJFTFMubWFwKCh7IGRheSwgbGFiZWwgfSkgPT4gKFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIDxidXR0b25cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIGtleT17ZGF5fVxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgdHlwZT1cImJ1dHRvblwiXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICBjbGFzc05hbWU9e2Byc2NoZWQtY2hpcCAke2RyYWZ0LnNjaGVkdWxlLm1vZGUgPT09ICdpbnRlcnZhbCcgJiYgZHJhZnQuc2NoZWR1bGUuYWN0aXZlRGF5c09mV2Vlay5pbmNsdWRlcyhkYXkpID8gJ3NlbGVjdGVkJyA6ICcnfWB9XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICBvbkNsaWNrPXsoKSA9PlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICBzZXREcmFmdCh7XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgLi4uZHJhZnQsXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgc2NoZWR1bGU6IHtcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIC4uLihkcmFmdC5zY2hlZHVsZSBhcyBJbnRlcnZhbFNjaGVkdWxlUnVsZSksXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICBhY3RpdmVEYXlzT2ZXZWVrOiB0b2dnbGVXZWVrZGF5KFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAoZHJhZnQuc2NoZWR1bGUgYXMgSW50ZXJ2YWxTY2hlZHVsZVJ1bGUpLmFjdGl2ZURheXNPZldlZWssXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIGRheSxcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICksXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgfSxcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgfSlcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICA+XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICB7bGFiZWx9XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgICAgICAgICAgICAgICAgICkpfVxuICAgICAgICAgICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgICAgICAgIDwvPlxuICAgICAgICAgICAgICAgICAgKX1cblxuICAgICAgICAgICAgICAgICAge2RyYWZ0LnNjaGVkdWxlLm1vZGUgPT09ICdqaXR0ZXInICYmIChcbiAgICAgICAgICAgICAgICAgICAgPD5cbiAgICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cInJzY2hlZC1yb3dcIj5cbiAgICAgICAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzTmFtZT1cInJzY2hlZC1sYWJlbFwiPlx1NTdGQVx1NTFDNlx1NjVGNlx1OTVGNDwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgICAgICAgIDxpbnB1dFxuICAgICAgICAgICAgICAgICAgICAgICAgICBjbGFzc05hbWU9XCJyc2NoZWQtaW5wdXRcIlxuICAgICAgICAgICAgICAgICAgICAgICAgICBzdHlsZT17eyB3aWR0aDogMTQwIH19XG4gICAgICAgICAgICAgICAgICAgICAgICAgIHR5cGU9XCJ0aW1lXCJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgdmFsdWU9e2RyYWZ0LnNjaGVkdWxlLmJhc2VUaW1lfVxuICAgICAgICAgICAgICAgICAgICAgICAgICBvbkNoYW5nZT17KGUpID0+XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgc2V0RHJhZnQoe1xuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgLi4uZHJhZnQsXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICBzY2hlZHVsZTogeyAuLi4oZHJhZnQuc2NoZWR1bGUgYXMgSml0dGVyU2NoZWR1bGVSdWxlKSwgYmFzZVRpbWU6IGUudGFyZ2V0LnZhbHVlIH0sXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgfSlcbiAgICAgICAgICAgICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgICAgICAgICAgLz5cbiAgICAgICAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cInJzY2hlZC1yb3dcIj5cbiAgICAgICAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzTmFtZT1cInJzY2hlZC1sYWJlbFwiPlx1OTY4Rlx1NjczQVx1NjI5Nlx1NTJBOFx1RkYwOFx1NTIwNlx1OTQ5Rlx1RkYwOTwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVwicnNjaGVkLWlubGluZVwiPlxuICAgICAgICAgICAgICAgICAgICAgICAgICA8aW5wdXRcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBjbGFzc05hbWU9XCJyc2NoZWQtaW5wdXRcIlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIHN0eWxlPXt7IHdpZHRoOiAxMDAgfX1cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICB0eXBlPVwibnVtYmVyXCJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBtaW49ey03MjB9XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgbWF4PXs3MjB9XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgdmFsdWU9e01hdGgucm91bmQoZHJhZnQuc2NoZWR1bGUubWluT2Zmc2V0U2VjIC8gNjApfVxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIG9uQ2hhbmdlPXsoZSkgPT4ge1xuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgY29uc3QgY3VyID0gZHJhZnQuc2NoZWR1bGUgYXMgSml0dGVyU2NoZWR1bGVSdWxlO1xuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgY29uc3QgbWluT2ZmID0gTWF0aC5yb3VuZCgoTnVtYmVyKGUudGFyZ2V0LnZhbHVlKSB8fCAwKSAqIDYwKTtcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIHNldERyYWZ0KHtcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgLi4uZHJhZnQsXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIHNjaGVkdWxlOiB7XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgLi4uY3VyLFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIG1pbk9mZnNldFNlYzogbWluT2ZmLFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIG1heE9mZnNldFNlYzogTWF0aC5tYXgobWluT2ZmLCBjdXIubWF4T2Zmc2V0U2VjKSxcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgfSxcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIH0pO1xuICAgICAgICAgICAgICAgICAgICAgICAgICAgIH19XG4gICAgICAgICAgICAgICAgICAgICAgICAgIC8+XG4gICAgICAgICAgICAgICAgICAgICAgICAgIDxzcGFuPn48L3NwYW4+XG4gICAgICAgICAgICAgICAgICAgICAgICAgIDxpbnB1dFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIGNsYXNzTmFtZT1cInJzY2hlZC1pbnB1dFwiXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgc3R5bGU9e3sgd2lkdGg6IDEwMCB9fVxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIHR5cGU9XCJudW1iZXJcIlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIG1pbj17LTcyMH1cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBtYXg9ezcyMH1cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICB2YWx1ZT17TWF0aC5yb3VuZChkcmFmdC5zY2hlZHVsZS5tYXhPZmZzZXRTZWMgLyA2MCl9XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgb25DaGFuZ2U9eyhlKSA9PiB7XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICBjb25zdCBjdXIgPSBkcmFmdC5zY2hlZHVsZSBhcyBKaXR0ZXJTY2hlZHVsZVJ1bGU7XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICBjb25zdCBtYXhPZmYgPSBNYXRoLm1heChjdXIubWluT2Zmc2V0U2VjLCBNYXRoLnJvdW5kKChOdW1iZXIoZS50YXJnZXQudmFsdWUpIHx8IDApICogNjApKTtcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIHNldERyYWZ0KHtcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgLi4uZHJhZnQsXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIHNjaGVkdWxlOiB7IC4uLmN1ciwgbWF4T2Zmc2V0U2VjOiBtYXhPZmYgfSxcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIH0pO1xuICAgICAgICAgICAgICAgICAgICAgICAgICAgIH19XG4gICAgICAgICAgICAgICAgICAgICAgICAgIC8+XG4gICAgICAgICAgICAgICAgICAgICAgICAgIDxzcGFuIHN0eWxlPXt7IGZvbnRTaXplOiAxMSwgb3BhY2l0eTogMC42OCB9fT5cdUZGMDhcdTY1MkZcdTYzMDFcdThEMUZcdTY1NzBcdTYzRDBcdTUyNERcdUZGMENcdTRGOEJcdTU5ODIgLTEwIH4gKzMwIFx1NTIwNlx1OTQ5Rlx1RkYwOTwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVwicnNjaGVkLXJvd1wiPlxuICAgICAgICAgICAgICAgICAgICAgICAgPHNwYW4gY2xhc3NOYW1lPVwicnNjaGVkLWxhYmVsXCI+XHU5MUNEXHU1OTBEXHU2NjFGXHU2NzFGPC9zcGFuPlxuICAgICAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJyc2NoZWQtaW5saW5lXCI+XG4gICAgICAgICAgICAgICAgICAgICAgICAgIDxidXR0b25cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICB0eXBlPVwiYnV0dG9uXCJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBjbGFzc05hbWU9e2Byc2NoZWQtY2hpcCAke2RyYWZ0LnNjaGVkdWxlLmRheXNPZldlZWsubGVuZ3RoID09PSAwID8gJ3NlbGVjdGVkJyA6ICcnfWB9XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgb25DbGljaz17KCkgPT5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIHNldERyYWZ0KHtcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgLi4uZHJhZnQsXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIHNjaGVkdWxlOiB7IC4uLihkcmFmdC5zY2hlZHVsZSBhcyBKaXR0ZXJTY2hlZHVsZVJ1bGUpLCBkYXlzT2ZXZWVrOiBbXSB9LFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgfSlcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgICAgICAgICAgID5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBcdTZCQ0ZcdTU5MjlcbiAgICAgICAgICAgICAgICAgICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgICAgICAgICAgICAgICAgIDxidXR0b25cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICB0eXBlPVwiYnV0dG9uXCJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBjbGFzc05hbWU9XCJyc2NoZWQtY2hpcFwiXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgb25DbGljaz17KCkgPT5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIHNldERyYWZ0KHtcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgLi4uZHJhZnQsXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIHNjaGVkdWxlOiB7IC4uLihkcmFmdC5zY2hlZHVsZSBhcyBKaXR0ZXJTY2hlZHVsZVJ1bGUpLCBkYXlzT2ZXZWVrOiBbMSwgMiwgMywgNCwgNV0gfSxcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIH0pXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgICAgICAgICAgICA+XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgXHU1REU1XHU0RjVDXHU2NUU1XG4gICAgICAgICAgICAgICAgICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgICAgICAgICAgICAgICAgICB7V0VFS0RBWV9MQUJFTFMubWFwKCh7IGRheSwgbGFiZWwgfSkgPT4gKFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIDxidXR0b25cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIGtleT17ZGF5fVxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgdHlwZT1cImJ1dHRvblwiXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICBjbGFzc05hbWU9e2Byc2NoZWQtY2hpcCAke2RyYWZ0LnNjaGVkdWxlLm1vZGUgPT09ICdqaXR0ZXInICYmIGRyYWZ0LnNjaGVkdWxlLmRheXNPZldlZWsuaW5jbHVkZXMoZGF5KSA/ICdzZWxlY3RlZCcgOiAnJ31gfVxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgb25DbGljaz17KCkgPT5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgc2V0RHJhZnQoe1xuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIC4uLmRyYWZ0LFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIHNjaGVkdWxlOiB7XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAuLi4oZHJhZnQuc2NoZWR1bGUgYXMgSml0dGVyU2NoZWR1bGVSdWxlKSxcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIGRheXNPZldlZWs6IHRvZ2dsZVdlZWtkYXkoKGRyYWZ0LnNjaGVkdWxlIGFzIEppdHRlclNjaGVkdWxlUnVsZSkuZGF5c09mV2VlaywgZGF5KSxcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICB9LFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICB9KVxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgICAgICAgICAgICAgID5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIHtsYWJlbH1cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgKSl9XG4gICAgICAgICAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgICAgICAgPC8+XG4gICAgICAgICAgICAgICAgICApfVxuXG4gICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cInJzY2hlZC1yb3dcIj5cbiAgICAgICAgICAgICAgICAgICAgPHNwYW4gY2xhc3NOYW1lPVwicnNjaGVkLWxhYmVsXCI+XHU5NjhGXHU2NzNBXHU2MkJEXHU2ODM3XHU5ODg0XHU4OUM4PC9zcGFuPlxuICAgICAgICAgICAgICAgICAgICA8ZGl2IHN0eWxlPXt7IGRpc3BsYXk6ICdmbGV4JywgZmxleERpcmVjdGlvbjogJ2NvbHVtbicsIGdhcDogNiB9fT5cbiAgICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cInJzY2hlZC1pbmxpbmVcIj5cbiAgICAgICAgICAgICAgICAgICAgICAgIDxidXR0b25cbiAgICAgICAgICAgICAgICAgICAgICAgICAgdHlwZT1cImJ1dHRvblwiXG4gICAgICAgICAgICAgICAgICAgICAgICAgIGNsYXNzTmFtZT1cInJzY2hlZC1idG5cIlxuICAgICAgICAgICAgICAgICAgICAgICAgICBvbkNsaWNrPXsoKSA9PiB2b2lkIHJ1blByZXZpZXcoZHJhZnQuc2NoZWR1bGUsIGRyYWZ0LnRpbWV6b25lKX1cbiAgICAgICAgICAgICAgICAgICAgICAgID5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgXHVEODNDXHVERkIyIFx1OTFDRFx1NjVCMFx1NkEyMVx1NjJERlx1NjcyQVx1Njc2NSA1IFx1NkIyMVx1OTY4Rlx1NjczQVx1ODlFNlx1NTNEMVxuICAgICAgICAgICAgICAgICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgICAgICAgICAgICAgICA8c3BhbiBzdHlsZT17eyBmb250U2l6ZTogMTEsIG9wYWNpdHk6IDAuNyB9fT5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgXHU4OUM0XHU1MjE5XHVGRjFBe2Rlc2NyaWJlU2NoZWR1bGVSdWxlKGRyYWZ0LnNjaGVkdWxlLCAnemgnKX1cbiAgICAgICAgICAgICAgICAgICAgICAgIDwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgICAgICAgICB7cHJldmlld1J1bnMubGVuZ3RoID4gMCAmJiAoXG4gICAgICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cInJzY2hlZC1wcmV2aWV3LWxpc3RcIj5cbiAgICAgICAgICAgICAgICAgICAgICAgICAge3ByZXZpZXdSdW5zLm1hcCgociwgaSkgPT4gKFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIDxkaXYga2V5PXtgJHtyLnRpbWVzdGFtcH0tJHtpfWB9PlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgI3tpICsgMX0gXHUwMEI3IHtyLmxvY2FsTGFiZWx9XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgICAgICAgICAgICAgICkpfVxuICAgICAgICAgICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgICAgICAgICAgKX1cbiAgICAgICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgICAgICAgICAgPGhyIHN0eWxlPXt7IGJvcmRlcjogMCwgYm9yZGVyVG9wOiAnMXB4IHNvbGlkIHJnYmEoMTI4LDEyOCwxMjgsMC4xOCknLCB3aWR0aDogJzEwMCUnIH19IC8+XG5cbiAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVwicnNjaGVkLXJvd1wiPlxuICAgICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzc05hbWU9XCJyc2NoZWQtbGFiZWxcIj5cdTYyNjdcdTg4NENcdTc2RUVcdTY4MDdcdTdDN0JcdTU3OEI8L3NwYW4+XG4gICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVwicnNjaGVkLWlubGluZVwiPlxuICAgICAgICAgICAgICAgICAgICAgIDxidXR0b25cbiAgICAgICAgICAgICAgICAgICAgICAgIHR5cGU9XCJidXR0b25cIlxuICAgICAgICAgICAgICAgICAgICAgICAgY2xhc3NOYW1lPXtgcnNjaGVkLWNoaXAgJHtkcmFmdC50YXJnZXQua2luZCA9PT0gJ2FnZW50JyA/ICdzZWxlY3RlZCcgOiAnJ31gfVxuICAgICAgICAgICAgICAgICAgICAgICAgb25DbGljaz17KCkgPT4gc3dpdGNoVGFyZ2V0S2luZCgnYWdlbnQnKX1cbiAgICAgICAgICAgICAgICAgICAgICA+XG4gICAgICAgICAgICAgICAgICAgICAgICBcdUQ4M0VcdUREMTYgXHU4OUU2XHU1M0QxIERTSCBBZ2VudFxuICAgICAgICAgICAgICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgICAgICAgICAgICAgIDxidXR0b25cbiAgICAgICAgICAgICAgICAgICAgICAgIHR5cGU9XCJidXR0b25cIlxuICAgICAgICAgICAgICAgICAgICAgICAgY2xhc3NOYW1lPXtgcnNjaGVkLWNoaXAgJHtkcmFmdC50YXJnZXQua2luZCA9PT0gJ2NvbW1hbmQnID8gJ3NlbGVjdGVkJyA6ICcnfWB9XG4gICAgICAgICAgICAgICAgICAgICAgICBvbkNsaWNrPXsoKSA9PiBzd2l0Y2hUYXJnZXRLaW5kKCdjb21tYW5kJyl9XG4gICAgICAgICAgICAgICAgICAgICAgPlxuICAgICAgICAgICAgICAgICAgICAgICAgXHVEODNEXHVEQ0JCIFx1NjI2N1x1ODg0Q1x1NjcyQ1x1NTczMFx1NTQ3RFx1NEVFNFxuICAgICAgICAgICAgICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgICAgIDwvZGl2PlxuXG4gICAgICAgICAgICAgICAgICB7ZHJhZnQudGFyZ2V0LmtpbmQgPT09ICdhZ2VudCcgPyAoXG4gICAgICAgICAgICAgICAgICAgIDw+XG4gICAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJyc2NoZWQtcm93XCI+XG4gICAgICAgICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzc05hbWU9XCJyc2NoZWQtbGFiZWxcIj5Qcm9tcHQgXHU2MzA3XHU0RUU0ICo8L3NwYW4+XG4gICAgICAgICAgICAgICAgICAgICAgICA8ZGl2IHN0eWxlPXt7IGRpc3BsYXk6ICdmbGV4JywgZmxleERpcmVjdGlvbjogJ2NvbHVtbicsIGdhcDogNiB9fT5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgPHRleHRhcmVhXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgY2xhc3NOYW1lPVwicnNjaGVkLXRleHRhcmVhXCJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBwbGFjZWhvbGRlcj1cIlx1OEY5M1x1NTE2NVx1NTIzMFx1OEZCRVx1OTY4Rlx1NjczQVx1NjVGNlx1OTVGNFx1NTQwRVx1NTNEMVx1N0VEOSBBZ2VudCBcdTc2ODRcdTYzMDdcdTRFRTQuLi5cIlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIHZhbHVlPXtkcmFmdC50YXJnZXQucHJvbXB0fVxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIG9uQ2hhbmdlPXsoZSkgPT4gcGF0Y2hBZ2VudFRhcmdldCh7IHByb21wdDogZS50YXJnZXQudmFsdWUgfSl9XG4gICAgICAgICAgICAgICAgICAgICAgICAgIC8+XG4gICAgICAgICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVwicnNjaGVkLWlubGluZVwiIHN0eWxlPXt7IGZvbnRTaXplOiAxMSwgb3BhY2l0eTogMC43MiB9fT5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICA8c3Bhbj5cdTUzRUZcdTc1MjhcdTUzRDhcdTkxQ0ZcdUZGMUE8L3NwYW4+XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAge1sne3tub3d9fScsICd7e2RhdGV9fScsICd7e3RpbWV9fScsICd7e3Rhc2submFtZX19JywgJ3t7cnVuQ291bnR9fSddLm1hcCgodikgPT4gKFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgPGJ1dHRvblxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICBrZXk9e3Z9XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIHR5cGU9XCJidXR0b25cIlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICBjbGFzc05hbWU9XCJyc2NoZWQtY2hpcFwiXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIHN0eWxlPXt7IGZvbnRTaXplOiAxMSwgcGFkZGluZzogJzJweCA3cHgnIH19XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIG9uQ2xpY2s9eygpID0+XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgcGF0Y2hBZ2VudFRhcmdldCh7XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICBwcm9tcHQ6IGAke2RyYWZ0LnRhcmdldC5raW5kID09PSAnYWdlbnQnID8gZHJhZnQudGFyZ2V0LnByb21wdCA6ICcnfSR7dn1gLFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIH0pXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgID5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAge3Z9XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICApKX1cbiAgICAgICAgICAgICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVwicnNjaGVkLXJvd1wiPlxuICAgICAgICAgICAgICAgICAgICAgICAgPHNwYW4gY2xhc3NOYW1lPVwicnNjaGVkLWxhYmVsXCI+XHU0RjFBXHU4QkREXHU2QTIxXHU1RjBGPC9zcGFuPlxuICAgICAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJyc2NoZWQtaW5saW5lXCI+XG4gICAgICAgICAgICAgICAgICAgICAgICAgIDxzZWxlY3RcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBjbGFzc05hbWU9XCJyc2NoZWQtc2VsZWN0XCJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBzdHlsZT17eyB3aWR0aDogMjAwIH19XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgdmFsdWU9e2RyYWZ0LnRhcmdldC5zZXNzaW9uTW9kZX1cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBvbkNoYW5nZT17KGUpID0+XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICBwYXRjaEFnZW50VGFyZ2V0KHtcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgc2Vzc2lvbk1vZGU6IGUudGFyZ2V0LnZhbHVlID09PSAncmV1c2UnID8gJ3JldXNlJyA6ICduZXcnLFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgfSlcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgICAgICAgICAgID5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICA8b3B0aW9uIHZhbHVlPVwibmV3XCI+XHU2QkNGXHU2QjIxXHU2NUIwXHU1RUZBXHU3MkVDXHU3QUNCXHU0RjFBXHU4QkREPC9vcHRpb24+XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgPG9wdGlvbiB2YWx1ZT1cInJldXNlXCI+XHU1OTBEXHU3NTI4XHU1NkZBXHU1QjlBXHU0RjFBXHU4QkREXHVGRjA4XHU1M0VGXHU4MDU0XHU1MkE4IElNIFx1NjNBOFx1OTAwMVx1RkYwOTwvb3B0aW9uPlxuICAgICAgICAgICAgICAgICAgICAgICAgICA8L3NlbGVjdD5cbiAgICAgICAgICAgICAgICAgICAgICAgICAge2RyYWZ0LnRhcmdldC5zZXNzaW9uTW9kZSA9PT0gJ3JldXNlJyAmJiAoXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgPGlucHV0XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICBjbGFzc05hbWU9XCJyc2NoZWQtaW5wdXRcIlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgc3R5bGU9e3sgZmxleDogMSwgbWluV2lkdGg6IDIwMCB9fVxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgcGxhY2Vob2xkZXI9XCJcdTUzRUZcdTkwMDlcdUZGMUFcdTU4NkJcdTUxOTlcdTVERjJcdTY3MDkgU2Vzc2lvbiBJRFx1RkYwOFx1NzU1OVx1N0E3QVx1NTIxOVx1ODFFQVx1NTJBOFx1NTIxQlx1NUVGQVx1NUU3Nlx1NjMwMVx1NEU0NVx1NTkwRFx1NzUyOFx1RkYwOVwiXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICB2YWx1ZT17ZHJhZnQudGFyZ2V0LnRhcmdldFNlc3Npb25JZCB8fCAnJ31cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIG9uQ2hhbmdlPXsoZSkgPT4gcGF0Y2hBZ2VudFRhcmdldCh7IHRhcmdldFNlc3Npb25JZDogZS50YXJnZXQudmFsdWUgfSl9XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgLz5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgKX1cbiAgICAgICAgICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICAgICAgICAgIDwvZGl2PlxuXG4gICAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJyc2NoZWQtcm93XCI+XG4gICAgICAgICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzc05hbWU9XCJyc2NoZWQtbGFiZWxcIj5cdTVERTVcdTRGNUNcdTUzM0FcdTc2RUVcdTVGNTU8L3NwYW4+XG4gICAgICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cInJzY2hlZC1pbmxpbmVcIj5cbiAgICAgICAgICAgICAgICAgICAgICAgICAge3N0YXRlICYmIHN0YXRlLndvcmtzcGFjZXMubGVuZ3RoID4gMCAmJiAoXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgPHNlbGVjdFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgY2xhc3NOYW1lPVwicnNjaGVkLXNlbGVjdFwiXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICBzdHlsZT17eyB3aWR0aDogMjIwIH19XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICB2YWx1ZT17XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIHN0YXRlLndvcmtzcGFjZXMuc29tZSgodykgPT4gdy5wYXRoID09PSAoZHJhZnQudGFyZ2V0LmtpbmQgPT09ICdhZ2VudCcgPyBkcmFmdC50YXJnZXQud29ya3NwYWNlUGF0aCA6ICcnKSlcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA/IGRyYWZ0LnRhcmdldC53b3Jrc3BhY2VQYXRoXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgOiAnJ1xuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgb25DaGFuZ2U9eyhlKSA9PiB7XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIGlmIChlLnRhcmdldC52YWx1ZSkge1xuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIHBhdGNoQWdlbnRUYXJnZXQoeyB3b3Jrc3BhY2VQYXRoOiBlLnRhcmdldC52YWx1ZSB9KTtcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgfX1cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICA+XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICA8b3B0aW9uIHZhbHVlPVwiXCI+XHU5MDA5XHU2MkU5XHU1REYyXHU2NzA5XHU1REU1XHU0RjVDXHU1MzNBLi4uPC9vcHRpb24+XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICB7c3RhdGUud29ya3NwYWNlcy5tYXAoKHcpID0+IChcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgPG9wdGlvbiBrZXk9e3cuaWR9IHZhbHVlPXt3LnBhdGh9PlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIHt3LnRpdGxlID8gYCR7dy50aXRsZX0gKCR7dy5wYXRofSlgIDogdy5wYXRofVxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA8L29wdGlvbj5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICkpfVxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIDwvc2VsZWN0PlxuICAgICAgICAgICAgICAgICAgICAgICAgICApfVxuICAgICAgICAgICAgICAgICAgICAgICAgICA8aW5wdXRcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBjbGFzc05hbWU9XCJyc2NoZWQtaW5wdXRcIlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIHN0eWxlPXt7IGZsZXg6IDEsIG1pbldpZHRoOiAxODAgfX1cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBwbGFjZWhvbGRlcj1cIlx1NzU1OVx1N0E3QVx1NTIxOVx1NEY3Rlx1NzUyOFx1NTE2OFx1NUM0MFx1OUVEOFx1OEJBNFx1NURFNVx1NEY1Q1x1NTMzQVwiXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgdmFsdWU9e2RyYWZ0LnRhcmdldC53b3Jrc3BhY2VQYXRoIHx8ICcnfVxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIG9uQ2hhbmdlPXsoZSkgPT4gcGF0Y2hBZ2VudFRhcmdldCh7IHdvcmtzcGFjZVBhdGg6IGUudGFyZ2V0LnZhbHVlIH0pfVxuICAgICAgICAgICAgICAgICAgICAgICAgICAvPlxuICAgICAgICAgICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgICAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cInJzY2hlZC1yb3dcIj5cbiAgICAgICAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzTmFtZT1cInJzY2hlZC1sYWJlbFwiPlByZXNldCAvIFx1NkEyMVx1NTc4Qlx1ODk4Nlx1NzZENjwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVwicnNjaGVkLWlubGluZVwiPlxuICAgICAgICAgICAgICAgICAgICAgICAgICA8c2VsZWN0XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgY2xhc3NOYW1lPVwicnNjaGVkLXNlbGVjdFwiXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgc3R5bGU9e3sgd2lkdGg6IDE4MCB9fVxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIHZhbHVlPXtkcmFmdC50YXJnZXQucHJlc2V0SWQgfHwgJyd9XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgb25DaGFuZ2U9eyhlKSA9PiBwYXRjaEFnZW50VGFyZ2V0KHsgcHJlc2V0SWQ6IGUudGFyZ2V0LnZhbHVlIH0pfVxuICAgICAgICAgICAgICAgICAgICAgICAgICA+XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgPG9wdGlvbiB2YWx1ZT1cIlwiPlx1OUVEOFx1OEJBNCBBZ2VudCBQcmVzZXQ8L29wdGlvbj5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICB7KHN0YXRlPy5wcmVzZXRzID8/IFtdKS5tYXAoKHApID0+IChcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIDxvcHRpb24ga2V5PXtwLmlkfSB2YWx1ZT17cC5pZH0+XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIHtwLm5hbWUgfHwgcC5pZH1cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIDwvb3B0aW9uPlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICkpfVxuICAgICAgICAgICAgICAgICAgICAgICAgICA8L3NlbGVjdD5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgPGlucHV0XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgY2xhc3NOYW1lPVwicnNjaGVkLWlucHV0XCJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBzdHlsZT17eyB3aWR0aDogMTUwIH19XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgcGxhY2Vob2xkZXI9XCJQcm92aWRlclx1RkYwOFx1NTNFRlx1OTAwOVx1RkYwOVwiXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgdmFsdWU9e2RyYWZ0LnRhcmdldC5wcm92aWRlciB8fCAnJ31cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBvbkNoYW5nZT17KGUpID0+IHBhdGNoQWdlbnRUYXJnZXQoeyBwcm92aWRlcjogZS50YXJnZXQudmFsdWUgfSl9XG4gICAgICAgICAgICAgICAgICAgICAgICAgIC8+XG4gICAgICAgICAgICAgICAgICAgICAgICAgIDxpbnB1dFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIGNsYXNzTmFtZT1cInJzY2hlZC1pbnB1dFwiXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgc3R5bGU9e3sgd2lkdGg6IDE2MCB9fVxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIHBsYWNlaG9sZGVyPVwiTW9kZWxcdUZGMDhcdTUzRUZcdTkwMDlcdUZGMDlcIlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIHZhbHVlPXtkcmFmdC50YXJnZXQubW9kZWwgfHwgJyd9XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgb25DaGFuZ2U9eyhlKSA9PiBwYXRjaEFnZW50VGFyZ2V0KHsgbW9kZWw6IGUudGFyZ2V0LnZhbHVlIH0pfVxuICAgICAgICAgICAgICAgICAgICAgICAgICAvPlxuICAgICAgICAgICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgICAgICAgIDwvPlxuICAgICAgICAgICAgICAgICAgKSA6IChcbiAgICAgICAgICAgICAgICAgICAgPD5cbiAgICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cInJzY2hlZC1yb3dcIj5cbiAgICAgICAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzTmFtZT1cInJzY2hlZC1sYWJlbFwiPlNoZWxsIFx1NTQ3RFx1NEVFNCAqPC9zcGFuPlxuICAgICAgICAgICAgICAgICAgICAgICAgPHRleHRhcmVhXG4gICAgICAgICAgICAgICAgICAgICAgICAgIGNsYXNzTmFtZT1cInJzY2hlZC10ZXh0YXJlYVwiXG4gICAgICAgICAgICAgICAgICAgICAgICAgIHBsYWNlaG9sZGVyPVwiXHU0RjhCXHU1OTgyXHVGRjFBcHl0aG9uIHNjcmlwdHMvc3luYy5weSAtLWRhdGUge3tkYXRlfX1cIlxuICAgICAgICAgICAgICAgICAgICAgICAgICB2YWx1ZT17ZHJhZnQudGFyZ2V0LmNvbW1hbmR9XG4gICAgICAgICAgICAgICAgICAgICAgICAgIG9uQ2hhbmdlPXsoZSkgPT4gcGF0Y2hDb21tYW5kVGFyZ2V0KHsgY29tbWFuZDogZS50YXJnZXQudmFsdWUgfSl9XG4gICAgICAgICAgICAgICAgICAgICAgICAvPlxuICAgICAgICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVwicnNjaGVkLXJvd1wiPlxuICAgICAgICAgICAgICAgICAgICAgICAgPHNwYW4gY2xhc3NOYW1lPVwicnNjaGVkLWxhYmVsXCI+XHU1REU1XHU0RjVDXHU3NkVFXHU1RjU1IChjd2QpPC9zcGFuPlxuICAgICAgICAgICAgICAgICAgICAgICAgPGlucHV0XG4gICAgICAgICAgICAgICAgICAgICAgICAgIGNsYXNzTmFtZT1cInJzY2hlZC1pbnB1dFwiXG4gICAgICAgICAgICAgICAgICAgICAgICAgIHBsYWNlaG9sZGVyPVwiXHU3NTU5XHU3QTdBXHU1MjE5XHU0RjdGXHU3NTI4XHU5RUQ4XHU4QkE0XHU1REU1XHU0RjVDXHU1MzNBXHU2MjE2XHU1RjUzXHU1MjREXHU4RkRCXHU3QTBCXHU3NkVFXHU1RjU1XCJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgdmFsdWU9e2RyYWZ0LnRhcmdldC5jd2QgfHwgJyd9XG4gICAgICAgICAgICAgICAgICAgICAgICAgIG9uQ2hhbmdlPXsoZSkgPT4gcGF0Y2hDb21tYW5kVGFyZ2V0KHsgY3dkOiBlLnRhcmdldC52YWx1ZSB9KX1cbiAgICAgICAgICAgICAgICAgICAgICAgIC8+XG4gICAgICAgICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgICAgICAgIDwvPlxuICAgICAgICAgICAgICAgICAgKX1cblxuICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJyc2NoZWQtcm93XCI+XG4gICAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzTmFtZT1cInJzY2hlZC1sYWJlbFwiPlx1OUFEOFx1N0VBN1x1OEJCRVx1N0Y2RTwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJyc2NoZWQtaW5saW5lXCI+XG4gICAgICAgICAgICAgICAgICAgICAgPHNlbGVjdFxuICAgICAgICAgICAgICAgICAgICAgICAgY2xhc3NOYW1lPVwicnNjaGVkLXNlbGVjdFwiXG4gICAgICAgICAgICAgICAgICAgICAgICBzdHlsZT17eyB3aWR0aDogMTc1IH19XG4gICAgICAgICAgICAgICAgICAgICAgICB2YWx1ZT17ZHJhZnQudGltZXpvbmV9XG4gICAgICAgICAgICAgICAgICAgICAgICBvbkNoYW5nZT17KGUpID0+IHNldERyYWZ0KHsgLi4uZHJhZnQsIHRpbWV6b25lOiBlLnRhcmdldC52YWx1ZSB9KX1cbiAgICAgICAgICAgICAgICAgICAgICA+XG4gICAgICAgICAgICAgICAgICAgICAgICB7IUNPTU1PTl9USU1FWk9ORVMuaW5jbHVkZXMoZHJhZnQudGltZXpvbmUpICYmIChcbiAgICAgICAgICAgICAgICAgICAgICAgICAgPG9wdGlvbiB2YWx1ZT17ZHJhZnQudGltZXpvbmV9PntkcmFmdC50aW1lem9uZX08L29wdGlvbj5cbiAgICAgICAgICAgICAgICAgICAgICAgICl9XG4gICAgICAgICAgICAgICAgICAgICAgICB7Q09NTU9OX1RJTUVaT05FUy5tYXAoKHR6KSA9PiAoXG4gICAgICAgICAgICAgICAgICAgICAgICAgIDxvcHRpb24ga2V5PXt0en0gdmFsdWU9e3R6fT5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICB7dHp9XG4gICAgICAgICAgICAgICAgICAgICAgICAgIDwvb3B0aW9uPlxuICAgICAgICAgICAgICAgICAgICAgICAgKSl9XG4gICAgICAgICAgICAgICAgICAgICAgPC9zZWxlY3Q+XG4gICAgICAgICAgICAgICAgICAgICAgPHNlbGVjdFxuICAgICAgICAgICAgICAgICAgICAgICAgY2xhc3NOYW1lPVwicnNjaGVkLXNlbGVjdFwiXG4gICAgICAgICAgICAgICAgICAgICAgICBzdHlsZT17eyB3aWR0aDogMTcwIH19XG4gICAgICAgICAgICAgICAgICAgICAgICB2YWx1ZT17ZHJhZnQubWlzZmlyZVBvbGljeX1cbiAgICAgICAgICAgICAgICAgICAgICAgIG9uQ2hhbmdlPXsoZSkgPT5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgc2V0RHJhZnQoeyAuLi5kcmFmdCwgbWlzZmlyZVBvbGljeTogZS50YXJnZXQudmFsdWUgYXMgTWlzZmlyZVBvbGljeSB9KVxuICAgICAgICAgICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgICAgICAgID5cbiAgICAgICAgICAgICAgICAgICAgICAgIDxvcHRpb24gdmFsdWU9XCJza2lwXCI+XHU5NTE5XHU3QTk3XHU3QjU2XHU3NTY1XHVGRjFBXHU4REYzXHU4RkM3XHU1RTc2XHU5MUNEXHU2MkJEPC9vcHRpb24+XG4gICAgICAgICAgICAgICAgICAgICAgICA8b3B0aW9uIHZhbHVlPVwicnVuX29uY2VcIj5cdTk1MTlcdTdBOTdcdTdCNTZcdTc1NjVcdUZGMUFcdTg4NjVcdThERDFcdTRFMDBcdTZCMjE8L29wdGlvbj5cbiAgICAgICAgICAgICAgICAgICAgICA8L3NlbGVjdD5cbiAgICAgICAgICAgICAgICAgICAgICA8aW5wdXRcbiAgICAgICAgICAgICAgICAgICAgICAgIGNsYXNzTmFtZT1cInJzY2hlZC1pbnB1dFwiXG4gICAgICAgICAgICAgICAgICAgICAgICBzdHlsZT17eyB3aWR0aDogMTEwIH19XG4gICAgICAgICAgICAgICAgICAgICAgICB0eXBlPVwibnVtYmVyXCJcbiAgICAgICAgICAgICAgICAgICAgICAgIG1pbj17NX1cbiAgICAgICAgICAgICAgICAgICAgICAgIG1heD17NzIwMH1cbiAgICAgICAgICAgICAgICAgICAgICAgIHRpdGxlPVwiXHU4RDg1XHU2NUY2XHU2NUY2XHU5NUY0XHVGRjA4XHU3OUQyXHVGRjA5XCJcbiAgICAgICAgICAgICAgICAgICAgICAgIHZhbHVlPXtkcmFmdC50YXJnZXQudGltZW91dFNlY31cbiAgICAgICAgICAgICAgICAgICAgICAgIG9uQ2hhbmdlPXsoZSkgPT5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgc2V0RHJhZnQoe1xuICAgICAgICAgICAgICAgICAgICAgICAgICAgIC4uLmRyYWZ0LFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIHRhcmdldDogeyAuLi5kcmFmdC50YXJnZXQsIHRpbWVvdXRTZWM6IE51bWJlcihlLnRhcmdldC52YWx1ZSkgfHwgMTIwIH0sXG4gICAgICAgICAgICAgICAgICAgICAgICAgIH0pXG4gICAgICAgICAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgICAgICAgLz5cbiAgICAgICAgICAgICAgICAgICAgICA8c3BhbiBzdHlsZT17eyBmb250U2l6ZTogMTEsIG9wYWNpdHk6IDAuNyB9fT5cdTc5RDJcdThEODVcdTY1RjY8L3NwYW4+XG4gICAgICAgICAgICAgICAgICAgICAgPGlucHV0XG4gICAgICAgICAgICAgICAgICAgICAgICBjbGFzc05hbWU9XCJyc2NoZWQtaW5wdXRcIlxuICAgICAgICAgICAgICAgICAgICAgICAgc3R5bGU9e3sgd2lkdGg6IDEwMCB9fVxuICAgICAgICAgICAgICAgICAgICAgICAgdHlwZT1cIm51bWJlclwiXG4gICAgICAgICAgICAgICAgICAgICAgICBtaW49ezB9XG4gICAgICAgICAgICAgICAgICAgICAgICB0aXRsZT1cIlx1NjcwMFx1NTkyN1x1NjI2N1x1ODg0Q1x1NkIyMVx1NjU3MFx1RkYwODA9XHU2NUUwXHU5NjUwXHVGRjA5XCJcbiAgICAgICAgICAgICAgICAgICAgICAgIHZhbHVlPXtkcmFmdC5tYXhSdW5zfVxuICAgICAgICAgICAgICAgICAgICAgICAgb25DaGFuZ2U9eyhlKSA9PiBzZXREcmFmdCh7IC4uLmRyYWZ0LCBtYXhSdW5zOiBNYXRoLm1heCgwLCBOdW1iZXIoZS50YXJnZXQudmFsdWUpIHx8IDApIH0pfVxuICAgICAgICAgICAgICAgICAgICAgIC8+XG4gICAgICAgICAgICAgICAgICAgICAgPHNwYW4gc3R5bGU9e3sgZm9udFNpemU6IDExLCBvcGFjaXR5OiAwLjcgfX0+XHU2QjIxXHU0RTBBXHU5NjUwKDBcdTY1RTBcdTk2NTApPC9zcGFuPlxuICAgICAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgICAgIDwvZGl2PlxuXG4gICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cInJzY2hlZC1hY3Rpb25zXCIgc3R5bGU9e3sganVzdGlmeUNvbnRlbnQ6ICdmbGV4LWVuZCcgfX0+XG4gICAgICAgICAgICAgICAgICAgIDxidXR0b24gY2xhc3NOYW1lPVwicnNjaGVkLWJ0blwiIG9uQ2xpY2s9eygpID0+IHNldERyYWZ0KG51bGwpfT5cbiAgICAgICAgICAgICAgICAgICAgICBcdTUzRDZcdTZEODhcbiAgICAgICAgICAgICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgICAgICAgICAgIDxidXR0b24gY2xhc3NOYW1lPVwicnNjaGVkLWJ0biBwcmltYXJ5XCIgZGlzYWJsZWQ9e3NhdmluZ30gb25DbGljaz17c2F2ZURyYWZ0fT5cbiAgICAgICAgICAgICAgICAgICAgICB7c2F2aW5nID8gJ1x1NEZERFx1NUI1OFx1NEUyRC4uLicgOiBkcmFmdC5lZGl0aW5nSWQgPyAnXHU0RkREXHU1QjU4XHU0RkVFXHU2NTM5JyA6ICdcdTUyMUJcdTVFRkFcdTVFNzZcdTU0MkZcdTc1MjgnfVxuICAgICAgICAgICAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICApfVxuXG4gICAgICAgICAgICAgIHshc3RhdGUgfHwgc3RhdGUudGFza3MubGVuZ3RoID09PSAwID8gKFxuICAgICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVwicnNjaGVkLWNhcmRcIiBzdHlsZT17eyBhbGlnbkl0ZW1zOiAnY2VudGVyJywgcGFkZGluZzogJzMycHggMTZweCcsIG9wYWNpdHk6IDAuOCB9fT5cbiAgICAgICAgICAgICAgICAgIDxkaXY+XHU4RkQ4XHU2Q0ExXHU2NzA5XHU0RUZCXHU0RjU1XHU5NjhGXHU2NzNBXHU1QjlBXHU2NUY2XHU0RUZCXHU1MkExXHUzMDAyPC9kaXY+XG4gICAgICAgICAgICAgICAgICA8ZGl2IHN0eWxlPXt7IGZvbnRTaXplOiAxMiwgb3BhY2l0eTogMC43MiB9fT5cbiAgICAgICAgICAgICAgICAgICAgXHU3MEI5XHU1MUZCXHU0RTBBXHU2NUI5XHUzMDBDXHU2NUIwXHU1RUZBXHU5NjhGXHU2NzNBXHU1QjlBXHU2NUY2XHU0RUZCXHU1MkExXHUzMDBEXHVGRjBDXHU2MjE2XHU3NkY0XHU2M0E1XHU1NzI4XHU1QkY5XHU4QkREXHU5MUNDXHU4QkE5IEFnZW50IFx1OEMwM1x1NzUyOCA8Y29kZT5yYW5kb21fc2NoZWR1bGVfY3JlYXRlPC9jb2RlPiBcdTVERTVcdTUxNzdcdTUyMUJcdTVFRkFcdTMwMDJcbiAgICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICApIDogKFxuICAgICAgICAgICAgICAgIHN0YXRlLnRhc2tzLm1hcCgodGFzaykgPT4ge1xuICAgICAgICAgICAgICAgICAgY29uc3QgcnVubmluZyA9IGFjdGl2ZVRhc2tJZHMuaGFzKHRhc2suaWQpO1xuICAgICAgICAgICAgICAgICAgY29uc3Qgc2IgPSBzdGF0dXNCYWRnZShydW5uaW5nID8gJ3J1bm5pbmcnIDogdGFzay5sYXN0U3RhdHVzKTtcbiAgICAgICAgICAgICAgICAgIHJldHVybiAoXG4gICAgICAgICAgICAgICAgICAgIDxkaXYga2V5PXt0YXNrLmlkfSBjbGFzc05hbWU9XCJyc2NoZWQtY2FyZFwiIHN0eWxlPXt7IG9wYWNpdHk6IHRhc2suZW5hYmxlZCA/IDEgOiAwLjY4IH19PlxuICAgICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVwicnNjaGVkLXRhc2stdG9wXCI+XG4gICAgICAgICAgICAgICAgICAgICAgICA8ZGl2PlxuICAgICAgICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cInJzY2hlZC1iYWRnZXNcIiBzdHlsZT17eyBtYXJnaW5Cb3R0b206IDQgfX0+XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgPHN0cm9uZyBzdHlsZT17eyBmb250U2l6ZTogMTQgfX0+e3Rhc2submFtZX08L3N0cm9uZz5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzc05hbWU9XCJyc2NoZWQtYmFkZ2UgYnJhbmRcIj57bW9kZUxhYmVsKHRhc2suc2NoZWR1bGUubW9kZSl9PC9zcGFuPlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzTmFtZT1cInJzY2hlZC1iYWRnZVwiPlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAge3Rhc2sudGFyZ2V0LmtpbmQgPT09ICdhZ2VudCcgPyAnXHVEODNFXHVERDE2IERTSCBBZ2VudCcgOiAnXHVEODNEXHVEQ0JCIFx1NjcyQ1x1NTczMFx1NTQ3RFx1NEVFNCd9XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgPC9zcGFuPlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzTmFtZT17YHJzY2hlZC1iYWRnZSAke3NiLmNsc31gfT57c2IudGV4dH08L3NwYW4+XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgeyF0YXNrLmVuYWJsZWQgJiYgPHNwYW4gY2xhc3NOYW1lPVwicnNjaGVkLWJhZGdlIHdhcm5cIj5cdTVERjJcdTUwNUNcdTc1Mjg8L3NwYW4+fVxuICAgICAgICAgICAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgPGRpdiBzdHlsZT17eyBmb250U2l6ZTogMTIsIG9wYWNpdHk6IDAuODIgfX0+XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAge2Rlc2NyaWJlU2NoZWR1bGVSdWxlKHRhc2suc2NoZWR1bGUsICd6aCcpfSBcdTAwQjcgXHU2NUY2XHU1MzNBIHt0YXNrLnRpbWV6b25lfVxuICAgICAgICAgICAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgICAgICAgICAgICAge3Rhc2suZGVzY3JpcHRpb24gJiYgKFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIDxkaXYgc3R5bGU9e3sgZm9udFNpemU6IDEyLCBvcGFjaXR5OiAwLjY1LCBtYXJnaW5Ub3A6IDIgfX0+e3Rhc2suZGVzY3JpcHRpb259PC9kaXY+XG4gICAgICAgICAgICAgICAgICAgICAgICAgICl9XG4gICAgICAgICAgICAgICAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJyc2NoZWQtYWN0aW9uc1wiPlxuICAgICAgICAgICAgICAgICAgICAgICAgICA8YnV0dG9uIGNsYXNzTmFtZT1cInJzY2hlZC1idG5cIiBvbkNsaWNrPXsoKSA9PiB2b2lkIHRvZ2dsZVRhc2sodGFzayl9PlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIHt0YXNrLmVuYWJsZWQgPyAnXHU1MDVDXHU3NTI4JyA6ICdcdTU0MkZcdTc1MjgnfVxuICAgICAgICAgICAgICAgICAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgPGJ1dHRvblxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIGNsYXNzTmFtZT1cInJzY2hlZC1idG5cIlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIGRpc2FibGVkPXshdGFzay5lbmFibGVkfVxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIHRpdGxlPVwiXHU5MUNEXHU2NUIwXHU5NjhGXHU2NzNBXHU2MkJEXHU1M0Q2XHU0RTBCXHU2QjIxXHU4OUU2XHU1M0QxXHU2NUY2XHU5NUY0XCJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBvbkNsaWNrPXsoKSA9PiB2b2lkIHJlcm9sbFRhc2sodGFzayl9XG4gICAgICAgICAgICAgICAgICAgICAgICAgID5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBcdUQ4M0NcdURGQjIgXHU5MUNEXHU2MkJEXHU2NUY2XHU5NUY0XG4gICAgICAgICAgICAgICAgICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgICAgICAgICAgICAgICAgICA8YnV0dG9uXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgY2xhc3NOYW1lPVwicnNjaGVkLWJ0biBwcmltYXJ5XCJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBkaXNhYmxlZD17cnVubmluZ31cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBvbkNsaWNrPXsoKSA9PiB2b2lkIHJ1bk5vdyh0YXNrKX1cbiAgICAgICAgICAgICAgICAgICAgICAgICAgPlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIHtydW5uaW5nID8gJ1x1OEZEMFx1ODg0Q1x1NEUyRC4uLicgOiAnXHUyNUI2IFx1N0FDQlx1NTM3M1x1OEZEMFx1ODg0Qyd9XG4gICAgICAgICAgICAgICAgICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgICAgICAgICAgICAgICAgICA8YnV0dG9uIGNsYXNzTmFtZT1cInJzY2hlZC1idG5cIiBvbkNsaWNrPXsoKSA9PiBvcGVuRWRpdEVkaXRvcih0YXNrKX0+XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgXHU3RjE2XHU4RjkxXG4gICAgICAgICAgICAgICAgICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgICAgICAgICAgICAgICAgICA8YnV0dG9uIGNsYXNzTmFtZT1cInJzY2hlZC1idG4gZGFuZ2VyXCIgb25DbGljaz17KCkgPT4gdm9pZCBkZWxldGVUYXNrKHRhc2spfT5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBcdTUyMjBcdTk2NjRcbiAgICAgICAgICAgICAgICAgICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVwicnNjaGVkLW1ldGEtbGluZVwiPlxuICAgICAgICAgICAgICAgICAgICAgICAgPHNwYW4+XG4gICAgICAgICAgICAgICAgICAgICAgICAgIFx1MjNGMCBcdTRFMEJcdTZCMjFcdTk2OEZcdTY3M0FcdTg5RTZcdTUzRDFcdUZGMUFcbiAgICAgICAgICAgICAgICAgICAgICAgICAgPHN0cm9uZz5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICB7dGFzay5lbmFibGVkID8gZm9ybWF0RGF0ZVRpbWUodGFzay5uZXh0UnVuQXQsIHRhc2sudGltZXpvbmUpIDogJ1x1NURGMlx1NTA1Q1x1NzUyOCd9XG4gICAgICAgICAgICAgICAgICAgICAgICAgIDwvc3Ryb25nPlxuICAgICAgICAgICAgICAgICAgICAgICAgICB7dGFzay5lbmFibGVkICYmIHRhc2submV4dFJ1bkF0ID8gYCAoJHtmb3JtYXRDb3VudGRvd24odGFzay5uZXh0UnVuQXQsIG5vd01zKX0pYCA6ICcnfVxuICAgICAgICAgICAgICAgICAgICAgICAgPC9zcGFuPlxuICAgICAgICAgICAgICAgICAgICAgICAgPHNwYW4+XG4gICAgICAgICAgICAgICAgICAgICAgICAgIFx1NURGMlx1NjI2N1x1ODg0Q1x1RkYxQXt0YXNrLnJ1bkNvdW50fVxuICAgICAgICAgICAgICAgICAgICAgICAgICB7dGFzay5tYXhSdW5zID8gYCAvICR7dGFzay5tYXhSdW5zfWAgOiAnJ30gXHU2QjIxXG4gICAgICAgICAgICAgICAgICAgICAgICA8L3NwYW4+XG4gICAgICAgICAgICAgICAgICAgICAgICB7dGFzay5sYXN0UnVuQXQgJiYgKFxuICAgICAgICAgICAgICAgICAgICAgICAgICA8c3Bhbj5cdTRFMEFcdTZCMjFcdTYyNjdcdTg4NENcdUZGMUF7Zm9ybWF0RGF0ZVRpbWUodGFzay5sYXN0UnVuQXQsIHRhc2sudGltZXpvbmUpfTwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgICAgICAgICl9XG4gICAgICAgICAgICAgICAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgICAgICAgICAgICAgICA8ZGl2IHN0eWxlPXt7IGZvbnRTaXplOiAxMiwgb3BhY2l0eTogMC43NCwgd29yZEJyZWFrOiAnYnJlYWstd29yZCcgfX0+XG4gICAgICAgICAgICAgICAgICAgICAgICB7dGFzay50YXJnZXQua2luZCA9PT0gJ2FnZW50J1xuICAgICAgICAgICAgICAgICAgICAgICAgICA/IGBQcm9tcHQ6ICR7dGFzay50YXJnZXQucHJvbXB0LnNsaWNlKDAsIDE0MCl9JHt0YXNrLnRhcmdldC5wcm9tcHQubGVuZ3RoID4gMTQwID8gJ1x1MjAyNicgOiAnJ31gXG4gICAgICAgICAgICAgICAgICAgICAgICAgIDogYENvbW1hbmQ6ICR7dGFzay50YXJnZXQuY29tbWFuZH1gfVxuICAgICAgICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICAgICAgICAgIHt0YXNrLmxhc3RFcnJvciAmJiAoXG4gICAgICAgICAgICAgICAgICAgICAgICA8ZGl2IHN0eWxlPXt7IGZvbnRTaXplOiAxMiwgY29sb3I6ICcjZWY0NDQ0JyB9fT5cdTY3MDBcdThGRDFcdTk1MTlcdThCRUZcdUZGMUF7dGFzay5sYXN0RXJyb3J9PC9kaXY+XG4gICAgICAgICAgICAgICAgICAgICAgKX1cbiAgICAgICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgICAgICApO1xuICAgICAgICAgICAgICAgIH0pXG4gICAgICAgICAgICAgICl9XG4gICAgICAgICAgICA8Lz5cbiAgICAgICAgICApfVxuXG4gICAgICAgICAge3RhYiA9PT0gJ2hpc3RvcnknICYmIChcbiAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVwicnNjaGVkLWNhcmRcIj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJyc2NoZWQtdGFzay10b3BcIj5cbiAgICAgICAgICAgICAgICA8c3Ryb25nPlx1NjI2N1x1ODg0Q1x1OEJCMFx1NUY1NVx1RkYwOFx1NjcwMFx1OEZEMSB7c3RhdGU/Lmhpc3RvcnkubGVuZ3RoID8/IDB9IFx1Njc2MVx1RkYwOTwvc3Ryb25nPlxuICAgICAgICAgICAgICAgIDxidXR0b24gY2xhc3NOYW1lPVwicnNjaGVkLWJ0biBkYW5nZXJcIiBvbkNsaWNrPXsoKSA9PiB2b2lkIGNsZWFySGlzdG9yeSgpfT5cbiAgICAgICAgICAgICAgICAgIFx1NkUwNVx1N0E3QVx1NTM4Nlx1NTNGMlxuICAgICAgICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgeyFzdGF0ZSB8fCBzdGF0ZS5oaXN0b3J5Lmxlbmd0aCA9PT0gMCA/IChcbiAgICAgICAgICAgICAgICA8ZGl2IHN0eWxlPXt7IG9wYWNpdHk6IDAuNjUgfX0+XHU2NjgyXHU2NUUwXHU2MjY3XHU4ODRDXHU4QkIwXHU1RjU1XHUzMDAyPC9kaXY+XG4gICAgICAgICAgICAgICkgOiAoXG4gICAgICAgICAgICAgICAgc3RhdGUuaGlzdG9yeS5tYXAoKHJlYzogVGFza1J1blJlY29yZCkgPT4ge1xuICAgICAgICAgICAgICAgICAgY29uc3Qgc2IgPSBzdGF0dXNCYWRnZShyZWMuc3RhdHVzKTtcbiAgICAgICAgICAgICAgICAgIGNvbnN0IGV4cGFuZGVkID0gZXhwYW5kZWRSdW5JZCA9PT0gcmVjLmlkO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuIChcbiAgICAgICAgICAgICAgICAgICAgPGRpdlxuICAgICAgICAgICAgICAgICAgICAgIGtleT17cmVjLmlkfVxuICAgICAgICAgICAgICAgICAgICAgIHN0eWxlPXt7XG4gICAgICAgICAgICAgICAgICAgICAgICBib3JkZXI6ICcxcHggc29saWQgcmdiYSgxMjgsMTI4LDEyOCwwLjIpJyxcbiAgICAgICAgICAgICAgICAgICAgICAgIGJvcmRlclJhZGl1czogOCxcbiAgICAgICAgICAgICAgICAgICAgICAgIHBhZGRpbmc6ICcxMHB4IDEycHgnLFxuICAgICAgICAgICAgICAgICAgICAgICAgZGlzcGxheTogJ2ZsZXgnLFxuICAgICAgICAgICAgICAgICAgICAgICAgZmxleERpcmVjdGlvbjogJ2NvbHVtbicsXG4gICAgICAgICAgICAgICAgICAgICAgICBnYXA6IDYsXG4gICAgICAgICAgICAgICAgICAgICAgfX1cbiAgICAgICAgICAgICAgICAgICAgPlxuICAgICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVwicnNjaGVkLXRhc2stdG9wXCI+XG4gICAgICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cInJzY2hlZC1iYWRnZXNcIj5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgPHN0cm9uZz57cmVjLnRhc2tOYW1lfTwvc3Ryb25nPlxuICAgICAgICAgICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzc05hbWU9e2Byc2NoZWQtYmFkZ2UgJHtzYi5jbHN9YH0+e3NiLnRleHR9PC9zcGFuPlxuICAgICAgICAgICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzc05hbWU9XCJyc2NoZWQtYmFkZ2VcIj5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICB7cmVjLnRyaWdnZXIgPT09ICdtYW51YWwnXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICA/ICdcdTYyNEJcdTUyQThcdTg5RTZcdTUzRDEnXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICA6IHJlYy50cmlnZ2VyID09PSAnbWlzZmlyZSdcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgPyAnXHU5NTE5XHU3QTk3XHU4ODY1XHU4REQxJ1xuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA6ICdcdTk2OEZcdTY3M0FcdTVCOUFcdTY1RjYnfVxuICAgICAgICAgICAgICAgICAgICAgICAgICA8L3NwYW4+XG4gICAgICAgICAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzTmFtZT1cInJzY2hlZC1iYWRnZVwiPlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIHtyZWMudGFyZ2V0S2luZCA9PT0gJ2FnZW50JyA/ICdBZ2VudCcgOiAnU2hlbGwnfVxuICAgICAgICAgICAgICAgICAgICAgICAgICA8L3NwYW4+XG4gICAgICAgICAgICAgICAgICAgICAgICAgIHt0eXBlb2YgcmVjLmR1cmF0aW9uTXMgPT09ICdudW1iZXInICYmIChcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICA8c3BhbiBzdHlsZT17eyBmb250U2l6ZTogMTEsIG9wYWNpdHk6IDAuNyB9fT57KHJlYy5kdXJhdGlvbk1zIC8gMTAwMCkudG9GaXhlZCgxKX1zPC9zcGFuPlxuICAgICAgICAgICAgICAgICAgICAgICAgICApfVxuICAgICAgICAgICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cInJzY2hlZC1hY3Rpb25zXCI+XG4gICAgICAgICAgICAgICAgICAgICAgICAgIHtyZWMuc3RhdHVzID09PSAncnVubmluZycgJiYgKFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIDxidXR0b24gY2xhc3NOYW1lPVwicnNjaGVkLWJ0biBkYW5nZXJcIiBvbkNsaWNrPXsoKSA9PiB2b2lkIGNhbmNlbFJ1bihyZWMuaWQpfT5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIFx1NEUyRFx1NkI2MlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgICAgICAgICAgICAgICAgICApfVxuICAgICAgICAgICAgICAgICAgICAgICAgICB7KHJlYy5vdXRwdXRQcmV2aWV3IHx8IHJlYy5lcnJvcikgJiYgKFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIDxidXR0b25cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIGNsYXNzTmFtZT1cInJzY2hlZC1idG5cIlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgb25DbGljaz17KCkgPT4gc2V0RXhwYW5kZWRSdW5JZChleHBhbmRlZCA/IG51bGwgOiByZWMuaWQpfVxuICAgICAgICAgICAgICAgICAgICAgICAgICAgID5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIHtleHBhbmRlZCA/ICdcdTY1MzZcdThENzdcdThCRTZcdTYwQzUnIDogJ1x1NjdFNVx1NzcwQlx1OEY5M1x1NTFGQSd9XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgICAgICAgICAgICAgICAgICl9XG4gICAgICAgICAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVwicnNjaGVkLW1ldGEtbGluZVwiPlxuICAgICAgICAgICAgICAgICAgICAgICAgPHNwYW4+XHU1RjAwXHU1OUNCXHVGRjFBe2Zvcm1hdERhdGVUaW1lKHJlYy5zdGFydGVkQXQpfTwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgICAgICAgIHtyZWMuc2NoZWR1bGVkQXQgJiYgPHNwYW4+XHU4QkExXHU1MjEyXHVGRjFBe2Zvcm1hdERhdGVUaW1lKHJlYy5zY2hlZHVsZWRBdCl9PC9zcGFuPn1cbiAgICAgICAgICAgICAgICAgICAgICAgIHtyZWMuc2Vzc2lvbklkICYmIChcbiAgICAgICAgICAgICAgICAgICAgICAgICAgPHNwYW4+XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgU2Vzc2lvbjogPGNvZGU+e3JlYy5zZXNzaW9uSWR9PC9jb2RlPlxuICAgICAgICAgICAgICAgICAgICAgICAgICA8L3NwYW4+XG4gICAgICAgICAgICAgICAgICAgICAgICApfVxuICAgICAgICAgICAgICAgICAgICAgICAge3JlYy5leGl0Q29kZSAhPT0gdW5kZWZpbmVkICYmIHJlYy5leGl0Q29kZSAhPT0gbnVsbCAmJiAoXG4gICAgICAgICAgICAgICAgICAgICAgICAgIDxzcGFuPkV4aXQ6IHtyZWMuZXhpdENvZGV9PC9zcGFuPlxuICAgICAgICAgICAgICAgICAgICAgICAgKX1cbiAgICAgICAgICAgICAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgICAgICAgICAgICAgIHtleHBhbmRlZCAmJiAoXG4gICAgICAgICAgICAgICAgICAgICAgICA8PlxuICAgICAgICAgICAgICAgICAgICAgICAgICB7cmVjLmVycm9yICYmIDxkaXYgY2xhc3NOYW1lPVwicnNjaGVkLWVyclwiPntyZWMuZXJyb3J9PC9kaXY+fVxuICAgICAgICAgICAgICAgICAgICAgICAgICB7cmVjLm91dHB1dFByZXZpZXcgJiYgPHByZSBjbGFzc05hbWU9XCJyc2NoZWQtcHJlXCI+e3JlYy5vdXRwdXRQcmV2aWV3fTwvcHJlPn1cbiAgICAgICAgICAgICAgICAgICAgICAgIDwvPlxuICAgICAgICAgICAgICAgICAgICAgICl9XG4gICAgICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICAgICAgKTtcbiAgICAgICAgICAgICAgICB9KVxuICAgICAgICAgICAgICApfVxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgKX1cblxuICAgICAgICAgIHt0YWIgPT09ICdzZXR0aW5ncycgJiYgZHJhZnRHbG9iYWwgJiYgKFxuICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJyc2NoZWQtY2FyZFwiPlxuICAgICAgICAgICAgICA8c3Ryb25nPlx1NTE2OFx1NUM0MFx1OEMwM1x1NUVBNlx1OTE0RFx1N0Y2RTwvc3Ryb25nPlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cInJzY2hlZC1yb3dcIj5cbiAgICAgICAgICAgICAgICA8c3BhbiBjbGFzc05hbWU9XCJyc2NoZWQtbGFiZWxcIj5cdTUxNjhcdTVDNDBcdTY2ODJcdTUwNUNcdTVGMDBcdTUxNzM8L3NwYW4+XG4gICAgICAgICAgICAgICAgPGxhYmVsIGNsYXNzTmFtZT1cInJzY2hlZC1pbmxpbmVcIiBzdHlsZT17eyBjdXJzb3I6ICdwb2ludGVyJyB9fT5cbiAgICAgICAgICAgICAgICAgIDxpbnB1dFxuICAgICAgICAgICAgICAgICAgICB0eXBlPVwiY2hlY2tib3hcIlxuICAgICAgICAgICAgICAgICAgICBjaGVja2VkPXtkcmFmdEdsb2JhbC5wYXVzZWR9XG4gICAgICAgICAgICAgICAgICAgIG9uQ2hhbmdlPXsoZSkgPT4gc2V0RHJhZnRHbG9iYWwoeyAuLi5kcmFmdEdsb2JhbCwgcGF1c2VkOiBlLnRhcmdldC5jaGVja2VkIH0pfVxuICAgICAgICAgICAgICAgICAgLz5cbiAgICAgICAgICAgICAgICAgIDxzcGFuPlx1NjY4Mlx1NTA1Q1x1NjI0MFx1NjcwOVx1ODFFQVx1NTJBOFx1ODlFNlx1NTNEMVx1RkYwOFx1NjI0Qlx1NTJBOFx1MjAxQ1x1N0FDQlx1NTM3M1x1OEZEMFx1ODg0Q1x1MjAxRFx1NEVDRFx1NTNFRlx1NzUyOFx1RkYwOTwvc3Bhbj5cbiAgICAgICAgICAgICAgICA8L2xhYmVsPlxuICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJyc2NoZWQtcm93XCI+XG4gICAgICAgICAgICAgICAgPHNwYW4gY2xhc3NOYW1lPVwicnNjaGVkLWxhYmVsXCI+XHU5RUQ4XHU4QkE0XHU2NUY2XHU1MzNBPC9zcGFuPlxuICAgICAgICAgICAgICAgIDxpbnB1dFxuICAgICAgICAgICAgICAgICAgY2xhc3NOYW1lPVwicnNjaGVkLWlucHV0XCJcbiAgICAgICAgICAgICAgICAgIHZhbHVlPXtkcmFmdEdsb2JhbC5kZWZhdWx0VGltZXpvbmV9XG4gICAgICAgICAgICAgICAgICBvbkNoYW5nZT17KGUpID0+IHNldERyYWZ0R2xvYmFsKHsgLi4uZHJhZnRHbG9iYWwsIGRlZmF1bHRUaW1lem9uZTogZS50YXJnZXQudmFsdWUgfSl9XG4gICAgICAgICAgICAgICAgLz5cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVwicnNjaGVkLXJvd1wiPlxuICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzTmFtZT1cInJzY2hlZC1sYWJlbFwiPlx1OUVEOFx1OEJBNFx1NURFNVx1NEY1Q1x1NTMzQVx1OERFRlx1NUY4NDwvc3Bhbj5cbiAgICAgICAgICAgICAgICA8aW5wdXRcbiAgICAgICAgICAgICAgICAgIGNsYXNzTmFtZT1cInJzY2hlZC1pbnB1dFwiXG4gICAgICAgICAgICAgICAgICBwbGFjZWhvbGRlcj1cIlx1NzU1OVx1N0E3QVx1NTIxOVx1NEYxOFx1NTE0OFx1NEY3Rlx1NzUyOCBEU0ggXHU3QjJDXHU0RTAwXHU0RTJBXHU1REU1XHU0RjVDXHU1MzNBXCJcbiAgICAgICAgICAgICAgICAgIHZhbHVlPXtkcmFmdEdsb2JhbC5kZWZhdWx0V29ya3NwYWNlfVxuICAgICAgICAgICAgICAgICAgb25DaGFuZ2U9eyhlKSA9PiBzZXREcmFmdEdsb2JhbCh7IC4uLmRyYWZ0R2xvYmFsLCBkZWZhdWx0V29ya3NwYWNlOiBlLnRhcmdldC52YWx1ZSB9KX1cbiAgICAgICAgICAgICAgICAvPlxuICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJyc2NoZWQtcm93XCI+XG4gICAgICAgICAgICAgICAgPHNwYW4gY2xhc3NOYW1lPVwicnNjaGVkLWxhYmVsXCI+XHU5RUQ4XHU4QkE0IEFnZW50IFByZXNldDwvc3Bhbj5cbiAgICAgICAgICAgICAgICA8c2VsZWN0XG4gICAgICAgICAgICAgICAgICBjbGFzc05hbWU9XCJyc2NoZWQtc2VsZWN0XCJcbiAgICAgICAgICAgICAgICAgIHZhbHVlPXtkcmFmdEdsb2JhbC5kZWZhdWx0UHJlc2V0fVxuICAgICAgICAgICAgICAgICAgb25DaGFuZ2U9eyhlKSA9PiBzZXREcmFmdEdsb2JhbCh7IC4uLmRyYWZ0R2xvYmFsLCBkZWZhdWx0UHJlc2V0OiBlLnRhcmdldC52YWx1ZSB9KX1cbiAgICAgICAgICAgICAgICA+XG4gICAgICAgICAgICAgICAgICA8b3B0aW9uIHZhbHVlPVwiXCI+XHU4RERGXHU5NjhGIERTSCBcdTlFRDhcdThCQTQ8L29wdGlvbj5cbiAgICAgICAgICAgICAgICAgIHsoc3RhdGU/LnByZXNldHMgPz8gW10pLm1hcCgocCkgPT4gKFxuICAgICAgICAgICAgICAgICAgICA8b3B0aW9uIGtleT17cC5pZH0gdmFsdWU9e3AuaWR9PlxuICAgICAgICAgICAgICAgICAgICAgIHtwLm5hbWUgfHwgcC5pZH1cbiAgICAgICAgICAgICAgICAgICAgPC9vcHRpb24+XG4gICAgICAgICAgICAgICAgICApKX1cbiAgICAgICAgICAgICAgICA8L3NlbGVjdD5cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVwicnNjaGVkLXJvd1wiPlxuICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzTmFtZT1cInJzY2hlZC1sYWJlbFwiPlx1NjcwMFx1NTkyN1x1NUU3Nlx1NTNEMVx1NjI2N1x1ODg0Q1x1NjU3MDwvc3Bhbj5cbiAgICAgICAgICAgICAgICA8aW5wdXRcbiAgICAgICAgICAgICAgICAgIGNsYXNzTmFtZT1cInJzY2hlZC1pbnB1dFwiXG4gICAgICAgICAgICAgICAgICB0eXBlPVwibnVtYmVyXCJcbiAgICAgICAgICAgICAgICAgIG1pbj17MX1cbiAgICAgICAgICAgICAgICAgIG1heD17MjB9XG4gICAgICAgICAgICAgICAgICB2YWx1ZT17ZHJhZnRHbG9iYWwubWF4Q29uY3VycmVudFJ1bnN9XG4gICAgICAgICAgICAgICAgICBvbkNoYW5nZT17KGUpID0+XG4gICAgICAgICAgICAgICAgICAgIHNldERyYWZ0R2xvYmFsKHsgLi4uZHJhZnRHbG9iYWwsIG1heENvbmN1cnJlbnRSdW5zOiBOdW1iZXIoZS50YXJnZXQudmFsdWUpIHx8IDMgfSlcbiAgICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICAvPlxuICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJyc2NoZWQtcm93XCI+XG4gICAgICAgICAgICAgICAgPHNwYW4gY2xhc3NOYW1lPVwicnNjaGVkLWxhYmVsXCI+XHU1Mzg2XHU1M0YyXHU4QkIwXHU1RjU1XHU0RkREXHU3NTU5XHU2NzYxXHU2NTcwPC9zcGFuPlxuICAgICAgICAgICAgICAgIDxpbnB1dFxuICAgICAgICAgICAgICAgICAgY2xhc3NOYW1lPVwicnNjaGVkLWlucHV0XCJcbiAgICAgICAgICAgICAgICAgIHR5cGU9XCJudW1iZXJcIlxuICAgICAgICAgICAgICAgICAgbWluPXsyMH1cbiAgICAgICAgICAgICAgICAgIG1heD17MjAwMH1cbiAgICAgICAgICAgICAgICAgIHZhbHVlPXtkcmFmdEdsb2JhbC5tYXhIaXN0b3J5RW50cmllc31cbiAgICAgICAgICAgICAgICAgIG9uQ2hhbmdlPXsoZSkgPT5cbiAgICAgICAgICAgICAgICAgICAgc2V0RHJhZnRHbG9iYWwoeyAuLi5kcmFmdEdsb2JhbCwgbWF4SGlzdG9yeUVudHJpZXM6IE51bWJlcihlLnRhcmdldC52YWx1ZSkgfHwgMjAwIH0pXG4gICAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgLz5cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVwicnNjaGVkLWFjdGlvbnNcIj5cbiAgICAgICAgICAgICAgICA8YnV0dG9uIGNsYXNzTmFtZT1cInJzY2hlZC1idG4gcHJpbWFyeVwiIGRpc2FibGVkPXtzYXZpbmd9IG9uQ2xpY2s9e3NhdmVHbG9iYWxTZXR0aW5nc30+XG4gICAgICAgICAgICAgICAgICBcdTRGRERcdTVCNThcdTUxNjhcdTVDNDBcdThCQkVcdTdGNkVcbiAgICAgICAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICApfVxuXG4gICAgICAgICAge3RhYiA9PT0gJ2xvZ3MnICYmIChcbiAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVwicnNjaGVkLWNhcmRcIj5cbiAgICAgICAgICAgICAgPHN0cm9uZz5cdTVCOUVcdTY1RjZcdThGRDBcdTg4NENcdTY1RTVcdTVGRDdcdUZGMDhcdTZCQ0YgNCBcdTc5RDJcdTgxRUFcdTUyQThcdTUyMzdcdTY1QjBcdUZGMDk8L3N0cm9uZz5cbiAgICAgICAgICAgICAgeyFzdGF0ZSB8fCBzdGF0ZS5sb2dzLmxlbmd0aCA9PT0gMCA/IChcbiAgICAgICAgICAgICAgICA8ZGl2IHN0eWxlPXt7IG9wYWNpdHk6IDAuNjUgfX0+XHU2NjgyXHU2NUUwXHU2NUU1XHU1RkQ3XHUzMDAyPC9kaXY+XG4gICAgICAgICAgICAgICkgOiAoXG4gICAgICAgICAgICAgICAgPGRpdlxuICAgICAgICAgICAgICAgICAgc3R5bGU9e3tcbiAgICAgICAgICAgICAgICAgICAgZGlzcGxheTogJ2ZsZXgnLFxuICAgICAgICAgICAgICAgICAgICBmbGV4RGlyZWN0aW9uOiAnY29sdW1uJyxcbiAgICAgICAgICAgICAgICAgICAgZ2FwOiA2LFxuICAgICAgICAgICAgICAgICAgICBtYXhIZWlnaHQ6IDQ4MCxcbiAgICAgICAgICAgICAgICAgICAgb3ZlcmZsb3dZOiAnYXV0bycsXG4gICAgICAgICAgICAgICAgICAgIGZvbnRGYW1pbHk6ICd1aS1tb25vc3BhY2UsIFNGTW9uby1SZWd1bGFyLCBNZW5sbywgQ29uc29sYXMsIG1vbm9zcGFjZScsXG4gICAgICAgICAgICAgICAgICAgIGZvbnRTaXplOiAxMixcbiAgICAgICAgICAgICAgICAgIH19XG4gICAgICAgICAgICAgICAgPlxuICAgICAgICAgICAgICAgICAge3N0YXRlLmxvZ3MubWFwKChlbnRyeSwgaWR4KSA9PiAoXG4gICAgICAgICAgICAgICAgICAgIDxkaXZcbiAgICAgICAgICAgICAgICAgICAgICBrZXk9e2Ake2VudHJ5LnRpbWV9LSR7aWR4fWB9XG4gICAgICAgICAgICAgICAgICAgICAgc3R5bGU9e3tcbiAgICAgICAgICAgICAgICAgICAgICAgIHBhZGRpbmc6ICc2cHggOHB4JyxcbiAgICAgICAgICAgICAgICAgICAgICAgIGJvcmRlclJhZGl1czogNixcbiAgICAgICAgICAgICAgICAgICAgICAgIGJhY2tncm91bmQ6XG4gICAgICAgICAgICAgICAgICAgICAgICAgIGVudHJ5LmxldmVsID09PSAnZXJyb3InXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgPyAncmdiYSgyMzksNjgsNjgsMC4xMiknXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgOiBlbnRyeS5sZXZlbCA9PT0gJ3dhcm4nXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICA/ICdyZ2JhKDI0NSwxNTgsMTEsMC4xMiknXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICA6ICdyZ2JhKDEyOCwxMjgsMTI4LDAuMDgpJyxcbiAgICAgICAgICAgICAgICAgICAgICAgIGNvbG9yOiBlbnRyeS5sZXZlbCA9PT0gJ2Vycm9yJyA/ICcjZWY0NDQ0JyA6ICdpbmhlcml0JyxcbiAgICAgICAgICAgICAgICAgICAgICAgIHdvcmRCcmVhazogJ2JyZWFrLXdvcmQnLFxuICAgICAgICAgICAgICAgICAgICAgIH19XG4gICAgICAgICAgICAgICAgICAgID5cbiAgICAgICAgICAgICAgICAgICAgICBbe25ldyBEYXRlKGVudHJ5LnRpbWUpLnRvTG9jYWxlVGltZVN0cmluZygpfV0gW3tlbnRyeS5zY29wZX1dIHtlbnRyeS5tZXNzYWdlfVxuICAgICAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgICAgICkpfVxuICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICApfVxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgKX1cbiAgICAgICAgPC8+XG4gICAgICApfVxuICAgIDwvZGl2PlxuICApO1xuXG4gIGlmIChmdWxsUGFnZSkge1xuICAgIHJldHVybiAoXG4gICAgICA8ZGl2IGNsYXNzTmFtZT1cInJzY2hlZC1wYWdlXCI+XG4gICAgICAgIDxkaXYgY2xhc3NOYW1lPVwicnNjaGVkLXBhZ2UtaW5uZXJcIj57Y29udGVudH08L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgICk7XG4gIH1cbiAgcmV0dXJuIGNvbnRlbnQ7XG59XG5cbmV4cG9ydCBjb25zdCBpbmplY3QgPSBbJ3Nsb3RzJywgJ2xvY2FsZScsICdjb25uZWN0aW9uJ107XG5cbmV4cG9ydCBmdW5jdGlvbiBhcHBseShjdHg6IGFueSk6IHZvaWQge1xuICBjdHguZWZmZWN0KCgpID0+IGN0eC5sb2NhbGUucmVnaXN0ZXIoTlMsIHsgemgsIGVuIH0pLCAnZHNoLXJhbmRvbS1zY2hlZHVsZTogZGljdGlvbmFyaWVzJyk7XG4gIGNvbnN0IHQgPSBjdHgubG9jYWxlLmJpbmQoTlMpO1xuICBjb25zdCBjb25uZWN0aW9uID0gdHlwZW9mIGN0eC5nZXQgPT09ICdmdW5jdGlvbicgPyBjdHguZ2V0KCdjb25uZWN0aW9uJykgOiBjdHguY29ubmVjdGlvbjtcblxuICAvLyAxLiBQcmltYXJ5IGVudHJ5OiBMZWZ0IHNpZGViYXIgcGFuZWwgKyBmdWxsLXdpZHRoIG1haW4gcGFnZVxuICBjdHguc2xvdHMuaW5qZWN0KCdtYWluJywgKCkgPT5cbiAgICBjdHguc2xvdHMucmVnaXN0ZXIoXG4gICAgICB7XG4gICAgICAgIG5hbWU6ICdtYWluJyxcbiAgICAgICAga2V5OiBQQU5FTF9JRCxcbiAgICAgICAgbG9jYWxlOiBOUyxcbiAgICAgICAgaW5qZWN0OiAoKSA9PiAoeyBjb25uZWN0aW9uLCBmdWxsUGFnZTogdHJ1ZSB9KSxcbiAgICAgIH0sXG4gICAgICBSYW5kb21TY2hlZHVsZVBhbmVsLFxuICAgICksXG4gICk7XG5cbiAgY3R4LnNsb3RzLmluamVjdCgnc2lkZWJhci5wYW5lbGxpc3QnLCAoKSA9PlxuICAgIGN0eC5zbG90cy5yZWdpc3RlcihcbiAgICAgIHtcbiAgICAgICAgbmFtZTogJ3NpZGViYXIucGFuZWxsaXN0JyxcbiAgICAgICAgaWQ6IFBBTkVMX0lELFxuICAgICAgICBvcmRlcjogNixcbiAgICAgICAgbGFiZWw6ICgpID0+IHQoJ25hdicpLFxuICAgICAgICBsb2NhbGU6IE5TLFxuICAgICAgfSxcbiAgICAgIFJhbmRvbVNjaGVkdWxlSWNvbixcbiAgICApLFxuICApO1xuXG4gIC8vIDIuIFNlY29uZGFyeSBlbnRyeTogU2V0dGluZ3MgLT4gUmFuZG9tIFNjaGVkdWxlclxuICBjdHguc2xvdHMuaW5qZWN0KCdzZXR0aW5ncy5zZWN0aW9uJywgKCkgPT5cbiAgICBjdHguc2xvdHMucmVnaXN0ZXIoXG4gICAgICB7XG4gICAgICAgIG5hbWU6ICdzZXR0aW5ncy5zZWN0aW9uJyxcbiAgICAgICAgaWQ6IFBBTkVMX0lELFxuICAgICAgICBvcmRlcjogNjIsXG4gICAgICAgIGxhYmVsOiAoKSA9PiB0KCduYXYnKSxcbiAgICAgICAgbG9jYWxlOiBOUyxcbiAgICAgICAgaW5qZWN0OiAoKSA9PiAoeyBjb25uZWN0aW9uLCBmdWxsUGFnZTogZmFsc2UgfSksXG4gICAgICB9LFxuICAgICAgUmFuZG9tU2NoZWR1bGVQYW5lbCxcbiAgICApLFxuICApO1xufVxuIiwgImltcG9ydCB0eXBlIHtcbiAgQWdlbnRUYXNrVGFyZ2V0LFxuICBDb21tYW5kVGFza1RhcmdldCxcbiAgSW50ZXJ2YWxTY2hlZHVsZVJ1bGUsXG4gIEppdHRlclNjaGVkdWxlUnVsZSxcbiAgUmFuZG9tU2NoZWR1bGVHbG9iYWxDb25maWcsXG4gIFNjaGVkdWxlUnVsZSxcbiAgVGFza1RhcmdldCxcbiAgV2Vla2RheSxcbiAgV2luZG93U2NoZWR1bGVSdWxlLFxufSBmcm9tICcuL3R5cGVzLmpzJztcblxuZXhwb3J0IGNvbnN0IERFRkFVTFRfVElNRVpPTkUgPSAnQXNpYS9TaGFuZ2hhaSc7XG5cbmV4cG9ydCBmdW5jdGlvbiBkZXRlY3RMb2NhbFRpbWV6b25lKCk6IHN0cmluZyB7XG4gIHJldHVybiBERUZBVUxUX1RJTUVaT05FO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlRGVmYXVsdEdsb2JhbENvbmZpZygpOiBSYW5kb21TY2hlZHVsZUdsb2JhbENvbmZpZyB7XG4gIHJldHVybiB7XG4gICAgcGF1c2VkOiBmYWxzZSxcbiAgICBkZWZhdWx0VGltZXpvbmU6IERFRkFVTFRfVElNRVpPTkUsXG4gICAgZGVmYXVsdFdvcmtzcGFjZTogJycsXG4gICAgZGVmYXVsdFByZXNldDogJycsXG4gICAgbWF4Q29uY3VycmVudFJ1bnM6IDMsXG4gICAgbWF4SGlzdG9yeUVudHJpZXM6IDIwMCxcbiAgICBhZG1pblRva2VuOiAnJyxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIG1lcmdlR2xvYmFsQ29uZmlnKFxuICByYXc/OiBQYXJ0aWFsPFJhbmRvbVNjaGVkdWxlR2xvYmFsQ29uZmlnPiB8IG51bGwsXG4pOiBSYW5kb21TY2hlZHVsZUdsb2JhbENvbmZpZyB7XG4gIGNvbnN0IGJhc2UgPSBjcmVhdGVEZWZhdWx0R2xvYmFsQ29uZmlnKCk7XG4gIGlmICghcmF3IHx8IHR5cGVvZiByYXcgIT09ICdvYmplY3QnKSByZXR1cm4gYmFzZTtcbiAgcmV0dXJuIHtcbiAgICBwYXVzZWQ6IHR5cGVvZiByYXcucGF1c2VkID09PSAnYm9vbGVhbicgPyByYXcucGF1c2VkIDogYmFzZS5wYXVzZWQsXG4gICAgZGVmYXVsdFRpbWV6b25lOlxuICAgICAgdHlwZW9mIHJhdy5kZWZhdWx0VGltZXpvbmUgPT09ICdzdHJpbmcnICYmIHJhdy5kZWZhdWx0VGltZXpvbmUudHJpbSgpXG4gICAgICAgID8gcmF3LmRlZmF1bHRUaW1lem9uZS50cmltKClcbiAgICAgICAgOiBiYXNlLmRlZmF1bHRUaW1lem9uZSxcbiAgICBkZWZhdWx0V29ya3NwYWNlOlxuICAgICAgdHlwZW9mIHJhdy5kZWZhdWx0V29ya3NwYWNlID09PSAnc3RyaW5nJyA/IHJhdy5kZWZhdWx0V29ya3NwYWNlLnRyaW0oKSA6IGJhc2UuZGVmYXVsdFdvcmtzcGFjZSxcbiAgICBkZWZhdWx0UHJlc2V0OlxuICAgICAgdHlwZW9mIHJhdy5kZWZhdWx0UHJlc2V0ID09PSAnc3RyaW5nJyA/IHJhdy5kZWZhdWx0UHJlc2V0LnRyaW0oKSA6IGJhc2UuZGVmYXVsdFByZXNldCxcbiAgICBtYXhDb25jdXJyZW50UnVuczogY2xhbXBJbnQocmF3Lm1heENvbmN1cnJlbnRSdW5zLCAxLCAyMCwgYmFzZS5tYXhDb25jdXJyZW50UnVucyksXG4gICAgbWF4SGlzdG9yeUVudHJpZXM6IGNsYW1wSW50KHJhdy5tYXhIaXN0b3J5RW50cmllcywgMjAsIDIwMDAsIGJhc2UubWF4SGlzdG9yeUVudHJpZXMpLFxuICAgIGFkbWluVG9rZW46IHR5cGVvZiByYXcuYWRtaW5Ub2tlbiA9PT0gJ3N0cmluZycgPyByYXcuYWRtaW5Ub2tlbiA6IGJhc2UuYWRtaW5Ub2tlbixcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZURlZmF1bHRXaW5kb3dSdWxlKCk6IFdpbmRvd1NjaGVkdWxlUnVsZSB7XG4gIHJldHVybiB7XG4gICAgbW9kZTogJ3dpbmRvdycsXG4gICAgc3RhcnRUaW1lOiAnMDk6MDAnLFxuICAgIGVuZFRpbWU6ICcxMTozMCcsXG4gICAgZGF5c09mV2VlazogWzEsIDIsIDMsIDQsIDVdLFxuICAgIHJ1bnNQZXJXaW5kb3c6IDEsXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVEZWZhdWx0SW50ZXJ2YWxSdWxlKCk6IEludGVydmFsU2NoZWR1bGVSdWxlIHtcbiAgcmV0dXJuIHtcbiAgICBtb2RlOiAnaW50ZXJ2YWwnLFxuICAgIG1pbkludGVydmFsU2VjOiAxODAwLCAvLyAzMCBtaW5cbiAgICBtYXhJbnRlcnZhbFNlYzogNzIwMCwgLy8gMTIwIG1pblxuICAgIGFjdGl2ZURheXNPZldlZWs6IFtdLFxuICAgIGFjdGl2ZVN0YXJ0VGltZTogJzA4OjAwJyxcbiAgICBhY3RpdmVFbmRUaW1lOiAnMjM6MDAnLFxuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlRGVmYXVsdEppdHRlclJ1bGUoKTogSml0dGVyU2NoZWR1bGVSdWxlIHtcbiAgcmV0dXJuIHtcbiAgICBtb2RlOiAnaml0dGVyJyxcbiAgICBiYXNlVGltZTogJzA5OjAwJyxcbiAgICBkYXlzT2ZXZWVrOiBbMSwgMiwgMywgNCwgNV0sXG4gICAgbWluT2Zmc2V0U2VjOiAwLFxuICAgIG1heE9mZnNldFNlYzogMTgwMCwgLy8gKzAgfiArMzAgbWluXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVEZWZhdWx0QWdlbnRUYXJnZXQoZGVmYXVsdFdvcmtzcGFjZSA9ICcnLCBkZWZhdWx0UHJlc2V0ID0gJycpOiBBZ2VudFRhc2tUYXJnZXQge1xuICByZXR1cm4ge1xuICAgIGtpbmQ6ICdhZ2VudCcsXG4gICAgcHJvbXB0OiAnXHU4QkY3XHU2OEMwXHU2N0U1XHU0RUNBXHU2NUU1XHU1Rjg1XHU1MjlFXHU1NDhDXHU1REU1XHU0RjVDXHU1MzNBXHU2NzAwXHU2NUIwXHU1M0Q4XHU2NkY0XHVGRjBDXHU3RUQ5XHU2MjExXHU0RTAwXHU0RUZEXHU3QjgwXHU2NjBFXHU2NDU4XHU4OTgxXHUzMDAyJyxcbiAgICBzZXNzaW9uTW9kZTogJ25ldycsXG4gICAgdGFyZ2V0U2Vzc2lvbklkOiAnJyxcbiAgICB3b3Jrc3BhY2VQYXRoOiBkZWZhdWx0V29ya3NwYWNlLFxuICAgIHByZXNldElkOiBkZWZhdWx0UHJlc2V0LFxuICAgIHByb3ZpZGVyOiAnJyxcbiAgICBtb2RlbDogJycsXG4gICAgdGltZW91dFNlYzogMzAwLFxuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlRGVmYXVsdENvbW1hbmRUYXJnZXQoZGVmYXVsdFdvcmtzcGFjZSA9ICcnKTogQ29tbWFuZFRhc2tUYXJnZXQge1xuICByZXR1cm4ge1xuICAgIGtpbmQ6ICdjb21tYW5kJyxcbiAgICBjb21tYW5kOiAnJyxcbiAgICBjd2Q6IGRlZmF1bHRXb3Jrc3BhY2UsXG4gICAgdGltZW91dFNlYzogMTIwLFxuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY2xhbXBJbnQodmFsdWU6IHVua25vd24sIG1pbjogbnVtYmVyLCBtYXg6IG51bWJlciwgZmFsbGJhY2s6IG51bWJlcik6IG51bWJlciB7XG4gIGNvbnN0IG51bSA9IE51bWJlcih2YWx1ZSk7XG4gIGlmICghTnVtYmVyLmlzRmluaXRlKG51bSkpIHJldHVybiBmYWxsYmFjaztcbiAgcmV0dXJuIE1hdGgubWluKG1heCwgTWF0aC5tYXgobWluLCBNYXRoLnJvdW5kKG51bSkpKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIG5vcm1hbGl6ZVdlZWtkYXlzKGRheXM6IHVua25vd24pOiBXZWVrZGF5W10ge1xuICBpZiAoIUFycmF5LmlzQXJyYXkoZGF5cykpIHJldHVybiBbXTtcbiAgY29uc3Qgc2V0ID0gbmV3IFNldDxXZWVrZGF5PigpO1xuICBmb3IgKGNvbnN0IGQgb2YgZGF5cykge1xuICAgIGNvbnN0IG4gPSBOdW1iZXIoZCk7XG4gICAgaWYgKE51bWJlci5pc0ludGVnZXIobikgJiYgbiA+PSAwICYmIG4gPD0gNikge1xuICAgICAgc2V0LmFkZChuIGFzIFdlZWtkYXkpO1xuICAgIH1cbiAgfVxuICByZXR1cm4gWy4uLnNldF0uc29ydCgoYSwgYikgPT4gYSAtIGIpO1xufVxuXG5jb25zdCBXRUVLREFZX1pIID0gWydcdTU0NjhcdTY1RTUnLCAnXHU1NDY4XHU0RTAwJywgJ1x1NTQ2OFx1NEU4QycsICdcdTU0NjhcdTRFMDknLCAnXHU1NDY4XHU1NkRCJywgJ1x1NTQ2OFx1NEU5NCcsICdcdTU0NjhcdTUxNkQnXSBhcyBjb25zdDtcbmNvbnN0IFdFRUtEQVlfRU4gPSBbJ1N1bicsICdNb24nLCAnVHVlJywgJ1dlZCcsICdUaHUnLCAnRnJpJywgJ1NhdCddIGFzIGNvbnN0O1xuXG5leHBvcnQgZnVuY3Rpb24gZm9ybWF0V2Vla2RheXMoZGF5czogV2Vla2RheVtdLCBsYW5nOiAnemgnIHwgJ2VuJyA9ICd6aCcpOiBzdHJpbmcge1xuICBjb25zdCBzb3J0ZWQgPSBub3JtYWxpemVXZWVrZGF5cyhkYXlzKTtcbiAgaWYgKHNvcnRlZC5sZW5ndGggPT09IDAgfHwgc29ydGVkLmxlbmd0aCA9PT0gNykge1xuICAgIHJldHVybiBsYW5nID09PSAnemgnID8gJ1x1NkJDRlx1NTkyOScgOiAnRXZlcnkgZGF5JztcbiAgfVxuICBpZiAoc29ydGVkLmxlbmd0aCA9PT0gNSAmJiBzb3J0ZWQuam9pbignLCcpID09PSAnMSwyLDMsNCw1Jykge1xuICAgIHJldHVybiBsYW5nID09PSAnemgnID8gJ1x1NURFNVx1NEY1Q1x1NjVFNScgOiAnV2Vla2RheXMnO1xuICB9XG4gIGlmIChzb3J0ZWQubGVuZ3RoID09PSAyICYmIHNvcnRlZC5qb2luKCcsJykgPT09ICcwLDYnKSB7XG4gICAgcmV0dXJuIGxhbmcgPT09ICd6aCcgPyAnXHU1NDY4XHU2NzJCJyA6ICdXZWVrZW5kcyc7XG4gIH1cbiAgY29uc3QgbGFiZWxzID0gbGFuZyA9PT0gJ3poJyA/IFdFRUtEQVlfWkggOiBXRUVLREFZX0VOO1xuICByZXR1cm4gc29ydGVkLm1hcCgoZCkgPT4gbGFiZWxzW2RdKS5qb2luKCdcdTMwMDEnKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGZvcm1hdER1cmF0aW9uQ29tcGFjdChzZWNvbmRzOiBudW1iZXIsIGxhbmc6ICd6aCcgfCAnZW4nID0gJ3poJyk6IHN0cmluZyB7XG4gIGNvbnN0IGFicyA9IE1hdGguYWJzKE1hdGgucm91bmQoc2Vjb25kcykpO1xuICBjb25zdCBzaWduID0gc2Vjb25kcyA8IDAgPyAnLScgOiAnJztcbiAgaWYgKGFicyA9PT0gMCkgcmV0dXJuIGxhbmcgPT09ICd6aCcgPyAnMFx1NzlEMicgOiAnMHMnO1xuICBpZiAoYWJzICUgMzYwMCA9PT0gMCkge1xuICAgIGNvbnN0IGggPSBhYnMgLyAzNjAwO1xuICAgIHJldHVybiBsYW5nID09PSAnemgnID8gYCR7c2lnbn0ke2h9XHU1QzBGXHU2NUY2YCA6IGAke3NpZ259JHtofWhgO1xuICB9XG4gIGlmIChhYnMgJSA2MCA9PT0gMCkge1xuICAgIGNvbnN0IG0gPSBhYnMgLyA2MDtcbiAgICByZXR1cm4gbGFuZyA9PT0gJ3poJyA/IGAke3NpZ259JHttfVx1NTIwNlx1OTQ5RmAgOiBgJHtzaWdufSR7bX1tYDtcbiAgfVxuICBpZiAoYWJzID49IDM2MDApIHtcbiAgICBjb25zdCBoID0gTWF0aC5mbG9vcihhYnMgLyAzNjAwKTtcbiAgICBjb25zdCBtID0gTWF0aC5mbG9vcigoYWJzICUgMzYwMCkgLyA2MCk7XG4gICAgcmV0dXJuIGxhbmcgPT09ICd6aCcgPyBgJHtzaWdufSR7aH1cdTVDMEZcdTY1RjYke219XHU1MjA2YCA6IGAke3NpZ259JHtofWgke219bWA7XG4gIH1cbiAgaWYgKGFicyA+PSA2MCkge1xuICAgIGNvbnN0IG0gPSBNYXRoLmZsb29yKGFicyAvIDYwKTtcbiAgICBjb25zdCBzID0gYWJzICUgNjA7XG4gICAgcmV0dXJuIGxhbmcgPT09ICd6aCcgPyBgJHtzaWdufSR7bX1cdTUyMDYke3N9XHU3OUQyYCA6IGAke3NpZ259JHttfW0ke3N9c2A7XG4gIH1cbiAgcmV0dXJuIGxhbmcgPT09ICd6aCcgPyBgJHtzaWdufSR7YWJzfVx1NzlEMmAgOiBgJHtzaWdufSR7YWJzfXNgO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZGVzY3JpYmVTY2hlZHVsZVJ1bGUocnVsZTogU2NoZWR1bGVSdWxlLCBsYW5nOiAnemgnIHwgJ2VuJyA9ICd6aCcpOiBzdHJpbmcge1xuICBpZiAocnVsZS5tb2RlID09PSAnd2luZG93Jykge1xuICAgIGNvbnN0IGRheXMgPSBmb3JtYXRXZWVrZGF5cyhydWxlLmRheXNPZldlZWssIGxhbmcpO1xuICAgIGNvbnN0IGNyb3NzID0gcnVsZS5lbmRUaW1lIDwgcnVsZS5zdGFydFRpbWUgPyAobGFuZyA9PT0gJ3poJyA/ICdcdUZGMDhcdThERThcdTY1RTVcdUZGMDknIDogJyAobmV4dCBkYXkpJykgOiAnJztcbiAgICBjb25zdCBjb3VudCA9XG4gICAgICBydWxlLnJ1bnNQZXJXaW5kb3cgPiAxXG4gICAgICAgID8gbGFuZyA9PT0gJ3poJ1xuICAgICAgICAgID8gYFx1RkYwQ1x1NkJDRlx1N0E5N1x1OTY4Rlx1NjczQSAke3J1bGUucnVuc1BlcldpbmRvd30gXHU2QjIxYFxuICAgICAgICAgIDogYCwgJHtydWxlLnJ1bnNQZXJXaW5kb3d9eC93aW5kb3dgXG4gICAgICAgIDogJyc7XG4gICAgcmV0dXJuIGxhbmcgPT09ICd6aCdcbiAgICAgID8gYCR7ZGF5c30gJHtydWxlLnN0YXJ0VGltZX0gfiAke3J1bGUuZW5kVGltZX0ke2Nyb3NzfSBcdTk2OEZcdTY3M0FcdTg5RTZcdTUzRDEke2NvdW50fWBcbiAgICAgIDogYCR7ZGF5c30gcmFuZG9tIGluICR7cnVsZS5zdGFydFRpbWV9LSR7cnVsZS5lbmRUaW1lfSR7Y3Jvc3N9JHtjb3VudH1gO1xuICB9XG5cbiAgaWYgKHJ1bGUubW9kZSA9PT0gJ2ludGVydmFsJykge1xuICAgIGNvbnN0IG1pblN0ciA9IGZvcm1hdER1cmF0aW9uQ29tcGFjdChydWxlLm1pbkludGVydmFsU2VjLCBsYW5nKTtcbiAgICBjb25zdCBtYXhTdHIgPSBmb3JtYXREdXJhdGlvbkNvbXBhY3QocnVsZS5tYXhJbnRlcnZhbFNlYywgbGFuZyk7XG4gICAgY29uc3QgYmFzZSA9XG4gICAgICBsYW5nID09PSAnemgnXG4gICAgICAgID8gYFx1NkJDRlx1OTY5NCAke21pblN0cn0gfiAke21heFN0cn0gXHU5NjhGXHU2NzNBXHU1RkFBXHU3M0FGYFxuICAgICAgICA6IGBFdmVyeSAke21pblN0cn1cdTIwMTMke21heFN0cn0gcmFuZG9tbHlgO1xuICAgIGNvbnN0IHBhcnRzOiBzdHJpbmdbXSA9IFtiYXNlXTtcbiAgICBpZiAocnVsZS5hY3RpdmVEYXlzT2ZXZWVrLmxlbmd0aCA+IDAgJiYgcnVsZS5hY3RpdmVEYXlzT2ZXZWVrLmxlbmd0aCA8IDcpIHtcbiAgICAgIHBhcnRzLnB1c2goZm9ybWF0V2Vla2RheXMocnVsZS5hY3RpdmVEYXlzT2ZXZWVrLCBsYW5nKSk7XG4gICAgfVxuICAgIGlmIChydWxlLmFjdGl2ZVN0YXJ0VGltZSAmJiBydWxlLmFjdGl2ZUVuZFRpbWUpIHtcbiAgICAgIHBhcnRzLnB1c2goXG4gICAgICAgIGxhbmcgPT09ICd6aCdcbiAgICAgICAgICA/IGBcdTRFQzUgJHtydWxlLmFjdGl2ZVN0YXJ0VGltZX1+JHtydWxlLmFjdGl2ZUVuZFRpbWV9YFxuICAgICAgICAgIDogYGFjdGl2ZSAke3J1bGUuYWN0aXZlU3RhcnRUaW1lfS0ke3J1bGUuYWN0aXZlRW5kVGltZX1gLFxuICAgICAgKTtcbiAgICB9XG4gICAgcmV0dXJuIHBhcnRzLmpvaW4oJyBcdTAwQjcgJyk7XG4gIH1cblxuICAvLyBqaXR0ZXJcbiAgY29uc3QgZGF5cyA9IGZvcm1hdFdlZWtkYXlzKHJ1bGUuZGF5c09mV2VlaywgbGFuZyk7XG4gIGNvbnN0IG1pbk9mZiA9IGZvcm1hdFNpZ25lZE9mZnNldChydWxlLm1pbk9mZnNldFNlYywgbGFuZyk7XG4gIGNvbnN0IG1heE9mZiA9IGZvcm1hdFNpZ25lZE9mZnNldChydWxlLm1heE9mZnNldFNlYywgbGFuZyk7XG4gIHJldHVybiBsYW5nID09PSAnemgnXG4gICAgPyBgJHtkYXlzfSAke3J1bGUuYmFzZVRpbWV9IFx1NTdGQVx1NTFDNlx1RkYwOFx1NjI5Nlx1NTJBOCAke21pbk9mZn0gfiAke21heE9mZn1cdUZGMDlgXG4gICAgOiBgJHtkYXlzfSBhdCAke3J1bGUuYmFzZVRpbWV9IChqaXR0ZXIgJHttaW5PZmZ9IHRvICR7bWF4T2ZmfSlgO1xufVxuXG5mdW5jdGlvbiBmb3JtYXRTaWduZWRPZmZzZXQoc2VjOiBudW1iZXIsIGxhbmc6ICd6aCcgfCAnZW4nKTogc3RyaW5nIHtcbiAgaWYgKHNlYyA9PT0gMCkgcmV0dXJuICcwJztcbiAgY29uc3QgcHJlZml4ID0gc2VjID4gMCA/ICcrJyA6ICcnO1xuICByZXR1cm4gYCR7cHJlZml4fSR7Zm9ybWF0RHVyYXRpb25Db21wYWN0KHNlYywgbGFuZyl9YDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHNhbml0aXplVGFyZ2V0KHJhdzogVGFza1RhcmdldCk6IFRhc2tUYXJnZXQge1xuICBpZiAocmF3LmtpbmQgPT09ICdjb21tYW5kJykge1xuICAgIHJldHVybiB7XG4gICAgICBraW5kOiAnY29tbWFuZCcsXG4gICAgICBjb21tYW5kOiBTdHJpbmcocmF3LmNvbW1hbmQgPz8gJycpLnRyaW0oKSxcbiAgICAgIGN3ZDogcmF3LmN3ZD8udHJpbSgpIHx8IHVuZGVmaW5lZCxcbiAgICAgIHRpbWVvdXRTZWM6IGNsYW1wSW50KHJhdy50aW1lb3V0U2VjLCA1LCAzNjAwLCAxMjApLFxuICAgICAgZW52OiByYXcuZW52ICYmIHR5cGVvZiByYXcuZW52ID09PSAnb2JqZWN0JyA/IHsgLi4ucmF3LmVudiB9IDogdW5kZWZpbmVkLFxuICAgIH07XG4gIH1cbiAgcmV0dXJuIHtcbiAgICBraW5kOiAnYWdlbnQnLFxuICAgIHByb21wdDogU3RyaW5nKHJhdy5wcm9tcHQgPz8gJycpLnRyaW0oKSxcbiAgICBzZXNzaW9uTW9kZTogcmF3LnNlc3Npb25Nb2RlID09PSAncmV1c2UnID8gJ3JldXNlJyA6ICduZXcnLFxuICAgIHRhcmdldFNlc3Npb25JZDogcmF3LnRhcmdldFNlc3Npb25JZD8udHJpbSgpIHx8IHVuZGVmaW5lZCxcbiAgICB3b3Jrc3BhY2VQYXRoOiByYXcud29ya3NwYWNlUGF0aD8udHJpbSgpIHx8IHVuZGVmaW5lZCxcbiAgICBwcmVzZXRJZDogcmF3LnByZXNldElkPy50cmltKCkgfHwgdW5kZWZpbmVkLFxuICAgIHByb3ZpZGVyOiByYXcucHJvdmlkZXI/LnRyaW0oKSB8fCB1bmRlZmluZWQsXG4gICAgbW9kZWw6IHJhdy5tb2RlbD8udHJpbSgpIHx8IHVuZGVmaW5lZCxcbiAgICB0aW1lb3V0U2VjOiBjbGFtcEludChyYXcudGltZW91dFNlYywgMTUsIDcyMDAsIDMwMCksXG4gIH07XG59XG4iXSwKICAibWFwcGluZ3Mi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QTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQWtNZixTQUFTLGVBQXFCO0FBQzVCLE1BQUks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

    return module.exports;
  }
});
