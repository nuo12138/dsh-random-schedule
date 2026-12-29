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
function detectLocalTimezone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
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
  nav: "\u968F\u673A\u5B9A\u65F6",
  title: "\u968F\u673A\u5B9A\u65F6\u4EFB\u52A1\u8C03\u5EA6\u5668 (dsh-random-schedule)",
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
      timeZone: timezone || void 0,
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
    timezone: config?.defaultTimezone || detectLocalTimezone(),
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
        timezone: draft.timezone.trim() || detectLocalTimezone(),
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
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsic3JjL2NsaWVudC9pbmRleC50c3giLCAic3JjL3NoYXJlZC9kZWZhdWx0cy50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiaW1wb3J0IFJlYWN0LCB7IHVzZUNhbGxiYWNrLCB1c2VFZmZlY3QsIHVzZU1lbW8sIHVzZVN0YXRlIH0gZnJvbSAncmVhY3QnO1xuaW1wb3J0IHtcbiAgY3JlYXRlRGVmYXVsdEFnZW50VGFyZ2V0LFxuICBjcmVhdGVEZWZhdWx0Q29tbWFuZFRhcmdldCxcbiAgY3JlYXRlRGVmYXVsdEludGVydmFsUnVsZSxcbiAgY3JlYXRlRGVmYXVsdEppdHRlclJ1bGUsXG4gIGNyZWF0ZURlZmF1bHRXaW5kb3dSdWxlLFxuICBkZXNjcmliZVNjaGVkdWxlUnVsZSxcbiAgZGV0ZWN0TG9jYWxUaW1lem9uZSxcbiAgZm9ybWF0RHVyYXRpb25Db21wYWN0LFxufSBmcm9tICcuLi9zaGFyZWQvZGVmYXVsdHMuanMnO1xuaW1wb3J0IHR5cGUge1xuICBBZ2VudFRhc2tUYXJnZXQsXG4gIENvbW1hbmRUYXNrVGFyZ2V0LFxuICBJbnRlcnZhbFNjaGVkdWxlUnVsZSxcbiAgSml0dGVyU2NoZWR1bGVSdWxlLFxuICBNaXNmaXJlUG9saWN5LFxuICBSYW5kb21TY2hlZHVsZUdsb2JhbENvbmZpZyxcbiAgUmFuZG9tU2NoZWR1bGVUYXNrLFxuICBSdW5TdGF0dXMsXG4gIFNjaGVkdWxlTW9kZSxcbiAgU2NoZWR1bGVSdWxlLFxuICBTY2hlZHVsZXJTdGF0ZVNuYXBzaG90LFxuICBUYXNrSW5wdXQsXG4gIFRhc2tSdW5SZWNvcmQsXG4gIFRhc2tUYXJnZXQsXG4gIFdlZWtkYXksXG4gIFdpbmRvd1NjaGVkdWxlUnVsZSxcbn0gZnJvbSAnLi4vc2hhcmVkL3R5cGVzLmpzJztcblxuY29uc3QgTlMgPSAnZHNoLXJhbmRvbS1zY2hlZHVsZSc7XG5jb25zdCBQQU5FTF9JRCA9ICdyYW5kb20tc2NoZWR1bGUnO1xuY29uc3QgU1RZTEVfSUQgPSAnZHNoLXJhbmRvbS1zY2hlZHVsZS91aS5jc3MnO1xuXG5jb25zdCB6aCA9IHtcbiAgbmF2OiAnXHU5NjhGXHU2NzNBXHU1QjlBXHU2NUY2JyxcbiAgdGl0bGU6ICdcdTk2OEZcdTY3M0FcdTVCOUFcdTY1RjZcdTRFRkJcdTUyQTFcdThDMDNcdTVFQTZcdTU2NjggKGRzaC1yYW5kb20tc2NoZWR1bGUpJyxcbiAgc3VidGl0bGU6ICdcdTY1MkZcdTYzMDFcdTY1RjZcdTZCQjVcdTdBOTdcdTUzRTNcdTk2OEZcdTY3M0FcdTMwMDFcdTk2OEZcdTY3M0FcdTk1RjRcdTk2OTRcdTVGQUFcdTczQUZcdTMwMDFcdTU3RkFcdTUxQzZcdTY1RjZcdTk1RjRcdTYyOTZcdTUyQThcdUZGMUJcdTgxRUFcdTUyQThcdTg5RTZcdTUzRDEgRFNIIEFnZW50IFx1NjIxNlx1NjcyQ1x1NTczMFx1NTQ3RFx1NEVFNCcsXG59O1xuXG5jb25zdCBlbiA9IHtcbiAgbmF2OiAnUmFuZG9tIENyb24nLFxuICB0aXRsZTogJ1JhbmRvbSBTY2hlZHVsZXIgKGRzaC1yYW5kb20tc2NoZWR1bGUpJyxcbiAgc3VidGl0bGU6ICdSdW4gRFNIIEFnZW50IHByb21wdHMgb3Igc2hlbGwgY29tbWFuZHMgYXQgcmFuZG9taXplZCB0aW1lcyAod2luZG93LCBpbnRlcnZhbCwgaml0dGVyKScsXG59O1xuXG5jb25zdCBXRUVLREFZX0xBQkVMUzogQXJyYXk8eyBkYXk6IFdlZWtkYXk7IGxhYmVsOiBzdHJpbmcgfT4gPSBbXG4gIHsgZGF5OiAxLCBsYWJlbDogJ1x1NTQ2OFx1NEUwMCcgfSxcbiAgeyBkYXk6IDIsIGxhYmVsOiAnXHU1NDY4XHU0RThDJyB9LFxuICB7IGRheTogMywgbGFiZWw6ICdcdTU0NjhcdTRFMDknIH0sXG4gIHsgZGF5OiA0LCBsYWJlbDogJ1x1NTQ2OFx1NTZEQicgfSxcbiAgeyBkYXk6IDUsIGxhYmVsOiAnXHU1NDY4XHU0RTk0JyB9LFxuICB7IGRheTogNiwgbGFiZWw6ICdcdTU0NjhcdTUxNkQnIH0sXG4gIHsgZGF5OiAwLCBsYWJlbDogJ1x1NTQ2OFx1NjVFNScgfSxcbl07XG5cbmNvbnN0IENPTU1PTl9USU1FWk9ORVMgPSBbXG4gICdBc2lhL1NoYW5naGFpJyxcbiAgJ0FzaWEvVG9reW8nLFxuICAnQXNpYS9TaW5nYXBvcmUnLFxuICAnQXNpYS9Ib25nX0tvbmcnLFxuICAnVVRDJyxcbiAgJ0FtZXJpY2EvTmV3X1lvcmsnLFxuICAnQW1lcmljYS9Mb3NfQW5nZWxlcycsXG4gICdFdXJvcGUvTG9uZG9uJyxcbiAgJ0V1cm9wZS9CZXJsaW4nLFxuXTtcblxuY29uc3QgU1RZTEVTID0gYFxuLnJzY2hlZC1wYWdlIHtcbiAgaGVpZ2h0OiAxMDAlO1xuICB3aWR0aDogMTAwJTtcbiAgb3ZlcmZsb3cteTogYXV0bztcbiAgYm94LXNpemluZzogYm9yZGVyLWJveDtcbiAgcGFkZGluZzogMjZweCAzNHB4IDQycHg7XG59XG4ucnNjaGVkLXBhZ2UtaW5uZXIge1xuICBtYXgtd2lkdGg6IDExMDBweDtcbiAgbWFyZ2luOiAwIGF1dG87XG59XG4ucnNjaGVkLXJvb3Qge1xuICBkaXNwbGF5OiBmbGV4O1xuICBmbGV4LWRpcmVjdGlvbjogY29sdW1uO1xuICBnYXA6IDE2cHg7XG4gIGZvbnQtc2l6ZTogMTNweDtcbiAgY29sb3I6IHZhcigtLWRzdy1hbGlhcy1sYWJlbC1wcmltYXJ5LCB2YXIoLS1kc3ctYWxpYXMtdGV4dC1wcmltYXJ5LCAjMWYyOTM3KSk7XG4gIHBhZGRpbmctYm90dG9tOiAyNHB4O1xuICBtaW4td2lkdGg6IDA7XG59XG4ucnNjaGVkLWhlYWRlciB7XG4gIGRpc3BsYXk6IGZsZXg7XG4gIGp1c3RpZnktY29udGVudDogc3BhY2UtYmV0d2VlbjtcbiAgYWxpZ24taXRlbXM6IGZsZXgtc3RhcnQ7XG4gIGZsZXgtd3JhcDogd3JhcDtcbiAgZ2FwOiAxMnB4O1xuICBib3JkZXItYm90dG9tOiAxcHggc29saWQgdmFyKC0tZHN3LWFsaWFzLWJvcmRlci1wcmltYXJ5LCByZ2JhKDEyOCwxMjgsMTI4LDAuMjIpKTtcbiAgcGFkZGluZy1ib3R0b206IDEycHg7XG59XG4ucnNjaGVkLXRpdGxlIHsgZm9udC1zaXplOiAxOHB4OyBmb250LXdlaWdodDogNjAwOyBtYXJnaW46IDAgMCA0cHggMDsgfVxuLnJzY2hlZC1zdWIgeyBmb250LXNpemU6IDEycHg7IG9wYWNpdHk6IDAuNzI7IG1hcmdpbjogMDsgfVxuLnJzY2hlZC10YWJzIHsgZGlzcGxheTogZmxleDsgZ2FwOiA2cHg7IGZsZXgtd3JhcDogd3JhcDsgYWxpZ24taXRlbXM6IGNlbnRlcjsgfVxuLnJzY2hlZC10YWIge1xuICBwYWRkaW5nOiA2cHggMTJweDtcbiAgYm9yZGVyLXJhZGl1czogOHB4O1xuICBib3JkZXI6IDFweCBzb2xpZCB2YXIoLS1kc3ctYWxpYXMtYm9yZGVyLXByaW1hcnksIHJnYmEoMTI4LDEyOCwxMjgsMC4yNSkpO1xuICBiYWNrZ3JvdW5kOiB0cmFuc3BhcmVudDtcbiAgY29sb3I6IGluaGVyaXQ7XG4gIGN1cnNvcjogcG9pbnRlcjtcbiAgZm9udC1zaXplOiAxMnB4O1xufVxuLnJzY2hlZC10YWIuYWN0aXZlIHtcbiAgYmFja2dyb3VuZDogdmFyKC0tZHN3LWFsaWFzLWJyYW5kLXByaW1hcnksICM0ZjZlZjcpO1xuICBib3JkZXItY29sb3I6IHZhcigtLWRzdy1hbGlhcy1icmFuZC1wcmltYXJ5LCAjNGY2ZWY3KTtcbiAgY29sb3I6ICNmZmY7XG59XG4ucnNjaGVkLXN0YXRzIHtcbiAgZGlzcGxheTogZ3JpZDtcbiAgZ3JpZC10ZW1wbGF0ZS1jb2x1bW5zOiByZXBlYXQoYXV0by1maXQsIG1pbm1heCgxNTBweCwgMWZyKSk7XG4gIGdhcDogMTBweDtcbn1cbi5yc2NoZWQtc3RhdCB7XG4gIGJvcmRlcjogMXB4IHNvbGlkIHZhcigtLWRzdy1hbGlhcy1ib3JkZXItcHJpbWFyeSwgcmdiYSgxMjgsMTI4LDEyOCwwLjIyKSk7XG4gIGJvcmRlci1yYWRpdXM6IDEwcHg7XG4gIHBhZGRpbmc6IDEycHggMTRweDtcbiAgYmFja2dyb3VuZDogdmFyKC0tZHN3LWFsaWFzLWJnLXNlY29uZGFyeSwgcmdiYSgxMjgsMTI4LDEyOCwwLjA0KSk7XG59XG4ucnNjaGVkLXN0YXQtbnVtIHsgZm9udC1zaXplOiAyMHB4OyBmb250LXdlaWdodDogNzAwOyBtYXJnaW4tdG9wOiAycHg7IH1cbi5yc2NoZWQtc3RhdC1sYWJlbCB7IGZvbnQtc2l6ZTogMTFweDsgb3BhY2l0eTogMC42ODsgfVxuLnJzY2hlZC1jYXJkIHtcbiAgYm9yZGVyOiAxcHggc29saWQgdmFyKC0tZHN3LWFsaWFzLWJvcmRlci1wcmltYXJ5LCByZ2JhKDEyOCwxMjgsMTI4LDAuMjIpKTtcbiAgYm9yZGVyLXJhZGl1czogMTBweDtcbiAgcGFkZGluZzogMTRweCAxNnB4O1xuICBkaXNwbGF5OiBmbGV4O1xuICBmbGV4LWRpcmVjdGlvbjogY29sdW1uO1xuICBnYXA6IDEwcHg7XG4gIGJhY2tncm91bmQ6IHZhcigtLWRzdy1hbGlhcy1iZy1zZWNvbmRhcnksIHJnYmEoMTI4LDEyOCwxMjgsMC4wMykpO1xufVxuLnJzY2hlZC10YXNrLXRvcCB7XG4gIGRpc3BsYXk6IGZsZXg7XG4gIGp1c3RpZnktY29udGVudDogc3BhY2UtYmV0d2VlbjtcbiAgYWxpZ24taXRlbXM6IGZsZXgtc3RhcnQ7XG4gIGdhcDogMTJweDtcbiAgZmxleC13cmFwOiB3cmFwO1xufVxuLnJzY2hlZC1iYWRnZXMgeyBkaXNwbGF5OiBmbGV4OyBnYXA6IDZweDsgZmxleC13cmFwOiB3cmFwOyBhbGlnbi1pdGVtczogY2VudGVyOyB9XG4ucnNjaGVkLWJhZGdlIHtcbiAgZm9udC1zaXplOiAxMXB4O1xuICBwYWRkaW5nOiAycHggOHB4O1xuICBib3JkZXItcmFkaXVzOiA5OXB4O1xuICBiYWNrZ3JvdW5kOiByZ2JhKDEyOCwxMjgsMTI4LDAuMTQpO1xuICB3aGl0ZS1zcGFjZTogbm93cmFwO1xufVxuLnJzY2hlZC1iYWRnZS5icmFuZCB7IGJhY2tncm91bmQ6IHJnYmEoNzksMTEwLDI0NywwLjE2KTsgY29sb3I6ICM0ZjZlZjc7IH1cbi5yc2NoZWQtYmFkZ2Uub2sgeyBiYWNrZ3JvdW5kOiByZ2JhKDM0LDE5Nyw5NCwwLjE2KTsgY29sb3I6ICMxNmEzNGE7IH1cbi5yc2NoZWQtYmFkZ2Uud2FybiB7IGJhY2tncm91bmQ6IHJnYmEoMjQ1LDE1OCwxMSwwLjE4KTsgY29sb3I6ICNkOTc3MDY7IH1cbi5yc2NoZWQtYmFkZ2UuZXJyIHsgYmFja2dyb3VuZDogcmdiYSgyMzksNjgsNjgsMC4xNik7IGNvbG9yOiAjZWY0NDQ0OyB9XG4ucnNjaGVkLWFjdGlvbnMgeyBkaXNwbGF5OiBmbGV4OyBnYXA6IDZweDsgZmxleC13cmFwOiB3cmFwOyBhbGlnbi1pdGVtczogY2VudGVyOyB9XG4ucnNjaGVkLWJ0biB7XG4gIHBhZGRpbmc6IDZweCAxMXB4O1xuICBib3JkZXItcmFkaXVzOiA3cHg7XG4gIGJvcmRlcjogMXB4IHNvbGlkIHZhcigtLWRzdy1hbGlhcy1ib3JkZXItcHJpbWFyeSwgcmdiYSgxMjgsMTI4LDEyOCwwLjI4KSk7XG4gIGJhY2tncm91bmQ6IHRyYW5zcGFyZW50O1xuICBjb2xvcjogaW5oZXJpdDtcbiAgY3Vyc29yOiBwb2ludGVyO1xuICBmb250LXNpemU6IDEycHg7XG59XG4ucnNjaGVkLWJ0bjpob3Zlcjpub3QoOmRpc2FibGVkKSB7IGJhY2tncm91bmQ6IHJnYmEoMTI4LDEyOCwxMjgsMC4xKTsgfVxuLnJzY2hlZC1idG4ucHJpbWFyeSB7XG4gIGJhY2tncm91bmQ6IHZhcigtLWRzdy1hbGlhcy1icmFuZC1wcmltYXJ5LCAjNGY2ZWY3KTtcbiAgYm9yZGVyLWNvbG9yOiB2YXIoLS1kc3ctYWxpYXMtYnJhbmQtcHJpbWFyeSwgIzRmNmVmNyk7XG4gIGNvbG9yOiAjZmZmO1xufVxuLnJzY2hlZC1idG4ucHJpbWFyeTpob3Zlcjpub3QoOmRpc2FibGVkKSB7IG9wYWNpdHk6IDAuOTI7IH1cbi5yc2NoZWQtYnRuLmRhbmdlciB7XG4gIGJhY2tncm91bmQ6IHJnYmEoMjM5LDY4LDY4LDAuMTIpO1xuICBib3JkZXItY29sb3I6IHJnYmEoMjM5LDY4LDY4LDAuNCk7XG4gIGNvbG9yOiAjZWY0NDQ0O1xufVxuLnJzY2hlZC1idG46ZGlzYWJsZWQgeyBvcGFjaXR5OiAwLjU7IGN1cnNvcjogbm90LWFsbG93ZWQ7IH1cbi5yc2NoZWQtcm93IHtcbiAgZGlzcGxheTogZ3JpZDtcbiAgZ3JpZC10ZW1wbGF0ZS1jb2x1bW5zOiAxNDVweCBtaW5tYXgoMCwgMWZyKTtcbiAgZ2FwOiAxMHB4O1xuICBhbGlnbi1pdGVtczogY2VudGVyO1xufVxuQG1lZGlhIChtYXgtd2lkdGg6IDY4MHB4KSB7XG4gIC5yc2NoZWQtcm93IHsgZ3JpZC10ZW1wbGF0ZS1jb2x1bW5zOiAxZnI7IGdhcDogNHB4OyB9XG59XG4ucnNjaGVkLWxhYmVsIHsgZm9udC1zaXplOiAxMnB4OyBvcGFjaXR5OiAwLjgyOyB9XG4ucnNjaGVkLWlucHV0LCAucnNjaGVkLXNlbGVjdCwgLnJzY2hlZC10ZXh0YXJlYSB7XG4gIHdpZHRoOiAxMDAlO1xuICBib3gtc2l6aW5nOiBib3JkZXItYm94O1xuICBwYWRkaW5nOiA3cHggMTBweDtcbiAgYm9yZGVyLXJhZGl1czogN3B4O1xuICBib3JkZXI6IDFweCBzb2xpZCB2YXIoLS1kc3ctYWxpYXMtYm9yZGVyLXByaW1hcnksIHJnYmEoMTI4LDEyOCwxMjgsMC4zKSk7XG4gIGJhY2tncm91bmQ6IHZhcigtLWRzdy1hbGlhcy1iZy1wcmltYXJ5LCB0cmFuc3BhcmVudCk7XG4gIGNvbG9yOiBpbmhlcml0O1xuICBmb250LXNpemU6IDEzcHg7XG4gIGZvbnQtZmFtaWx5OiBpbmhlcml0O1xufVxuLnJzY2hlZC10ZXh0YXJlYSB7IG1pbi1oZWlnaHQ6IDgycHg7IHJlc2l6ZTogdmVydGljYWw7IGxpbmUtaGVpZ2h0OiAxLjU7IH1cbi5yc2NoZWQtaW5saW5lIHsgZGlzcGxheTogZmxleDsgZ2FwOiA4cHg7IGZsZXgtd3JhcDogd3JhcDsgYWxpZ24taXRlbXM6IGNlbnRlcjsgfVxuLnJzY2hlZC1jaGlwIHtcbiAgcGFkZGluZzogNHB4IDEwcHg7XG4gIGJvcmRlci1yYWRpdXM6IDk5cHg7XG4gIGJvcmRlcjogMXB4IHNvbGlkIHZhcigtLWRzdy1hbGlhcy1ib3JkZXItcHJpbWFyeSwgcmdiYSgxMjgsMTI4LDEyOCwwLjMpKTtcbiAgYmFja2dyb3VuZDogdHJhbnNwYXJlbnQ7XG4gIGNvbG9yOiBpbmhlcml0O1xuICBjdXJzb3I6IHBvaW50ZXI7XG4gIGZvbnQtc2l6ZTogMTJweDtcbn1cbi5yc2NoZWQtY2hpcC5zZWxlY3RlZCB7XG4gIGJhY2tncm91bmQ6IHZhcigtLWRzdy1hbGlhcy1icmFuZC1wcmltYXJ5LCAjNGY2ZWY3KTtcbiAgYm9yZGVyLWNvbG9yOiB2YXIoLS1kc3ctYWxpYXMtYnJhbmQtcHJpbWFyeSwgIzRmNmVmNyk7XG4gIGNvbG9yOiAjZmZmO1xufVxuLnJzY2hlZC1oaW50IHtcbiAgZm9udC1zaXplOiAxMnB4O1xuICBwYWRkaW5nOiA5cHggMTJweDtcbiAgYm9yZGVyLXJhZGl1czogOHB4O1xuICBiYWNrZ3JvdW5kOiByZ2JhKDc5LDExMCwyNDcsMC4wOCk7XG4gIGxpbmUtaGVpZ2h0OiAxLjU7XG59XG4ucnNjaGVkLWVyciB7XG4gIGZvbnQtc2l6ZTogMTJweDtcbiAgcGFkZGluZzogOXB4IDEycHg7XG4gIGJvcmRlci1yYWRpdXM6IDhweDtcbiAgYmFja2dyb3VuZDogcmdiYSgyMzksNjgsNjgsMC4xMik7XG4gIGNvbG9yOiAjZWY0NDQ0O1xuICB3b3JkLWJyZWFrOiBicmVhay13b3JkO1xufVxuLnJzY2hlZC1wcmV2aWV3LWxpc3Qge1xuICBkaXNwbGF5OiBmbGV4O1xuICBmbGV4LWRpcmVjdGlvbjogY29sdW1uO1xuICBnYXA6IDRweDtcbiAgZm9udC1mYW1pbHk6IHVpLW1vbm9zcGFjZSwgU0ZNb25vLVJlZ3VsYXIsIE1lbmxvLCBDb25zb2xhcywgbW9ub3NwYWNlO1xuICBmb250LXNpemU6IDEycHg7XG4gIHBhZGRpbmc6IDhweCAxMHB4O1xuICBib3JkZXItcmFkaXVzOiA4cHg7XG4gIGJhY2tncm91bmQ6IHJnYmEoMTI4LDEyOCwxMjgsMC4wNyk7XG59XG4ucnNjaGVkLXByZSB7XG4gIG1hcmdpbjogMDtcbiAgcGFkZGluZzogOHB4IDEwcHg7XG4gIGJvcmRlci1yYWRpdXM6IDZweDtcbiAgYmFja2dyb3VuZDogcmdiYSgxMjgsMTI4LDEyOCwwLjA4KTtcbiAgZm9udC1mYW1pbHk6IHVpLW1vbm9zcGFjZSwgU0ZNb25vLVJlZ3VsYXIsIE1lbmxvLCBDb25zb2xhcywgbW9ub3NwYWNlO1xuICBmb250LXNpemU6IDEycHg7XG4gIHdoaXRlLXNwYWNlOiBwcmUtd3JhcDtcbiAgd29yZC1icmVhazogYnJlYWstd29yZDtcbiAgbWF4LWhlaWdodDogMjIwcHg7XG4gIG92ZXJmbG93LXk6IGF1dG87XG59XG4ucnNjaGVkLW1ldGEtbGluZSB7XG4gIGZvbnQtc2l6ZTogMTJweDtcbiAgb3BhY2l0eTogMC43ODtcbiAgZGlzcGxheTogZmxleDtcbiAgZmxleC13cmFwOiB3cmFwO1xuICBnYXA6IDEycHg7XG59XG5gO1xuXG5mdW5jdGlvbiBpbmplY3RTdHlsZXMoKTogdm9pZCB7XG4gIGlmICh0eXBlb2YgZG9jdW1lbnQgPT09ICd1bmRlZmluZWQnKSByZXR1cm47XG4gIGlmIChkb2N1bWVudC5xdWVyeVNlbGVjdG9yKGBzdHlsZVtkYXRhLXBsdWdpbi1jc3M9XCIke1NUWUxFX0lEfVwiXWApKSByZXR1cm47XG4gIGNvbnN0IHRhZyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3N0eWxlJyk7XG4gIHRhZy5kYXRhc2V0LnBsdWdpbiA9IE5TO1xuICB0YWcuZGF0YXNldC5wbHVnaW5Dc3MgPSBTVFlMRV9JRDtcbiAgdGFnLnRleHRDb250ZW50ID0gU1RZTEVTO1xuICBkb2N1bWVudC5oZWFkLmFwcGVuZENoaWxkKHRhZyk7XG59XG5cbmludGVyZmFjZSBDbGllbnRDb25uZWN0aW9uTGlrZSB7XG4gIHJwYz86IHtcbiAgICBjYWxsKFxuICAgICAgY2hhbm5lbDogc3RyaW5nLFxuICAgICAgZW5kcG9pbnQ6IHN0cmluZyxcbiAgICAgIHBheWxvYWQ6IHVua25vd24sXG4gICAgKTogUHJvbWlzZTx7IG9rOiB0cnVlOyB2YWx1ZTogdW5rbm93biB9IHwgeyBvazogZmFsc2U7IGVycm9yOiB7IG1lc3NhZ2U/OiBzdHJpbmcgfSB9PjtcbiAgfTtcbn1cblxuLyoqXG4gKiBUcmlwbGUtdHJhbnNwb3J0IGhvc3QgY2FsbGVyIGNvbXBhdGlibGUgd2l0aCBEU0ggRGVza3RvcCAoRWxlY3Ryb24pICYgV2ViOlxuICogMSkgUE9TVCAvYXBpL3JhbmRvbS1zY2hlZHVsZS5ycGMgKERTSCBDb25uZWN0aW9uIEZldGNoKVxuICogMikgY29ubmVjdGlvbi5ycGMuY2FsbCgnL3JhbmRvbS1zY2hlZHVsZScsIC4uLikgKERTSCBDb25uZWN0aW9uIFJQQylcbiAqIDMpIFBPU1QgL2FwaS9yYW5kb20tc2NoZWR1bGUvcnBjIChEaXJlY3QgSFRUUCBmYWxsYmFjaylcbiAqL1xuYXN5bmMgZnVuY3Rpb24gY2FsbEhvc3Q8VD4oXG4gIGNvbm5lY3Rpb246IENsaWVudENvbm5lY3Rpb25MaWtlIHwgdW5kZWZpbmVkLFxuICBlbmRwb2ludDogc3RyaW5nLFxuICBwYXlsb2FkOiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiA9IHt9LFxuKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IGVycm9yczogc3RyaW5nW10gPSBbXTtcblxuICB0cnkge1xuICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKCcvYXBpL3JhbmRvbS1zY2hlZHVsZS5ycGMnLCB7XG4gICAgICBtZXRob2Q6ICdQT1NUJyxcbiAgICAgIGhlYWRlcnM6IHsgJ2NvbnRlbnQtdHlwZSc6ICdhcHBsaWNhdGlvbi9qc29uJyB9LFxuICAgICAgYm9keTogSlNPTi5zdHJpbmdpZnkoeyBlbmRwb2ludCwgcGF5bG9hZCB9KSxcbiAgICB9KTtcbiAgICBpZiAocmVzLnN0YXR1cyAhPT0gNDA0ICYmIHJlcy5zdGF0dXMgIT09IDQwNSkge1xuICAgICAgY29uc3QganNvbiA9IChhd2FpdCByZXMuanNvbigpKSBhcyB7IG9rPzogYm9vbGVhbjsgdmFsdWU/OiBUOyBlcnJvcj86IHsgbWVzc2FnZT86IHN0cmluZyB9IH07XG4gICAgICBpZiAoIXJlcy5vayB8fCAhanNvbi5vaykge1xuICAgICAgICB0aHJvdyBuZXcgRXJyb3IoanNvbi5lcnJvcj8ubWVzc2FnZSB8fCBgSFRUUCAke3Jlcy5zdGF0dXN9YCk7XG4gICAgICB9XG4gICAgICByZXR1cm4ganNvbi52YWx1ZSBhcyBUO1xuICAgIH1cbiAgICBlcnJvcnMucHVzaChgZmV0Y2goL2FwaS9yYW5kb20tc2NoZWR1bGUucnBjKTogSFRUUCAke3Jlcy5zdGF0dXN9YCk7XG4gIH0gY2F0Y2ggKGVycikge1xuICAgIGNvbnN0IG1zZyA9IGVyciBpbnN0YW5jZW9mIEVycm9yID8gZXJyLm1lc3NhZ2UgOiBTdHJpbmcoZXJyKTtcbiAgICBpZiAoIW1zZy5pbmNsdWRlcygnSFRUUCA0MDQnKSAmJiAhbXNnLmluY2x1ZGVzKCdIVFRQIDQwNScpKSB7XG4gICAgICB0aHJvdyBlcnI7XG4gICAgfVxuICAgIGVycm9ycy5wdXNoKG1zZyk7XG4gIH1cblxuICBpZiAoY29ubmVjdGlvbj8ucnBjPy5jYWxsKSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGNvbm5lY3Rpb24ucnBjLmNhbGwoJy9yYW5kb20tc2NoZWR1bGUnLCBlbmRwb2ludCwgcGF5bG9hZCk7XG4gICAgICBpZiAocmVzICYmIHJlcy5vaykgcmV0dXJuIHJlcy52YWx1ZSBhcyBUO1xuICAgICAgY29uc3QgZXJyTXNnID0gcmVzICYmICFyZXMub2sgPyByZXMuZXJyb3I/Lm1lc3NhZ2UgfHwgJ1JQQyBlcnJvcicgOiAnSW52YWxpZCBSUEMgcmVzcG9uc2UnO1xuICAgICAgdGhyb3cgbmV3IEVycm9yKGVyck1zZyk7XG4gICAgfSBjYXRjaCAoZXJyKSB7XG4gICAgICBjb25zdCBtc2cgPSBlcnIgaW5zdGFuY2VvZiBFcnJvciA/IGVyci5tZXNzYWdlIDogU3RyaW5nKGVycik7XG4gICAgICBpZiAoIW1zZy5pbmNsdWRlcygnSFRUUCA0MDQnKSAmJiAhbXNnLmluY2x1ZGVzKCdIVFRQIDQwNScpICYmICFtc2cuaW5jbHVkZXMoJ3RyYW5zcG9ydCBmYWlsdXJlJykpIHtcbiAgICAgICAgdGhyb3cgZXJyO1xuICAgICAgfVxuICAgICAgZXJyb3JzLnB1c2gobXNnKTtcbiAgICB9XG4gIH1cblxuICBjb25zdCBmYWxsYmFja1JlcyA9IGF3YWl0IGZldGNoKCcvYXBpL3JhbmRvbS1zY2hlZHVsZS9ycGMnLCB7XG4gICAgbWV0aG9kOiAnUE9TVCcsXG4gICAgaGVhZGVyczogeyAnY29udGVudC10eXBlJzogJ2FwcGxpY2F0aW9uL2pzb24nIH0sXG4gICAgYm9keTogSlNPTi5zdHJpbmdpZnkoeyBlbmRwb2ludCwgcGF5bG9hZCB9KSxcbiAgfSk7XG4gIGNvbnN0IGZhbGxiYWNrSnNvbiA9IChhd2FpdCBmYWxsYmFja1Jlcy5qc29uKCkpIGFzIHtcbiAgICBvaz86IGJvb2xlYW47XG4gICAgdmFsdWU/OiBUO1xuICAgIGVycm9yPzogeyBtZXNzYWdlPzogc3RyaW5nIH07XG4gIH07XG4gIGlmICghZmFsbGJhY2tSZXMub2sgfHwgIWZhbGxiYWNrSnNvbi5vaykge1xuICAgIHRocm93IG5ldyBFcnJvcihmYWxsYmFja0pzb24uZXJyb3I/Lm1lc3NhZ2UgfHwgZXJyb3JzLmpvaW4oJzsgJykgfHwgYEhUVFAgJHtmYWxsYmFja1Jlcy5zdGF0dXN9YCk7XG4gIH1cbiAgcmV0dXJuIGZhbGxiYWNrSnNvbi52YWx1ZSBhcyBUO1xufVxuXG5mdW5jdGlvbiBmb3JtYXREYXRlVGltZSh0cz86IG51bWJlciwgdGltZXpvbmU/OiBzdHJpbmcpOiBzdHJpbmcge1xuICBpZiAoIXRzKSByZXR1cm4gJ1x1MjAxNCc7XG4gIHRyeSB7XG4gICAgcmV0dXJuIG5ldyBJbnRsLkRhdGVUaW1lRm9ybWF0KCd6aC1DTicsIHtcbiAgICAgIHRpbWVab25lOiB0aW1lem9uZSB8fCB1bmRlZmluZWQsXG4gICAgICB5ZWFyOiAnbnVtZXJpYycsXG4gICAgICBtb250aDogJzItZGlnaXQnLFxuICAgICAgZGF5OiAnMi1kaWdpdCcsXG4gICAgICB3ZWVrZGF5OiAnc2hvcnQnLFxuICAgICAgaG91cjogJzItZGlnaXQnLFxuICAgICAgbWludXRlOiAnMi1kaWdpdCcsXG4gICAgICBzZWNvbmQ6ICcyLWRpZ2l0JyxcbiAgICAgIGhvdXJDeWNsZTogJ2gyMycsXG4gICAgfSkuZm9ybWF0KG5ldyBEYXRlKHRzKSk7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBuZXcgRGF0ZSh0cykudG9Mb2NhbGVTdHJpbmcoKTtcbiAgfVxufVxuXG5mdW5jdGlvbiBmb3JtYXRDb3VudGRvd24odGFyZ2V0TXM6IG51bWJlciB8IHVuZGVmaW5lZCwgbm93TXM6IG51bWJlcik6IHN0cmluZyB7XG4gIGlmICghdGFyZ2V0TXMpIHJldHVybiAnXHU2NzJBXHU2MzkyXHU3QTBCJztcbiAgY29uc3QgZGlmZlNlYyA9IE1hdGgucm91bmQoKHRhcmdldE1zIC0gbm93TXMpIC8gMTAwMCk7XG4gIGlmIChkaWZmU2VjIDw9IDApIHJldHVybiAnXHU1MzczXHU1QzA2XHU4OUU2XHU1M0QxLi4uJztcbiAgY29uc3QgZGF5cyA9IE1hdGguZmxvb3IoZGlmZlNlYyAvIDg2NDAwKTtcbiAgY29uc3QgaG91cnMgPSBNYXRoLmZsb29yKChkaWZmU2VjICUgODY0MDApIC8gMzYwMCk7XG4gIGNvbnN0IG1pbnMgPSBNYXRoLmZsb29yKChkaWZmU2VjICUgMzYwMCkgLyA2MCk7XG4gIGNvbnN0IHNlY3MgPSBkaWZmU2VjICUgNjA7XG4gIGlmIChkYXlzID4gMCkgcmV0dXJuIGAke2RheXN9XHU1OTI5ICR7aG91cnN9XHU1QzBGXHU2NUY2ICR7bWluc31cdTUyMDZcdTU0MEVgO1xuICBpZiAoaG91cnMgPiAwKSByZXR1cm4gYCR7aG91cnN9XHU1QzBGXHU2NUY2ICR7bWluc31cdTUyMDYgJHtzZWNzfVx1NzlEMlx1NTQwRWA7XG4gIGlmIChtaW5zID4gMCkgcmV0dXJuIGAke21pbnN9XHU1MjA2ICR7c2Vjc31cdTc5RDJcdTU0MEVgO1xuICByZXR1cm4gYCR7c2Vjc31cdTc5RDJcdTU0MEVgO1xufVxuXG5mdW5jdGlvbiBzdGF0dXNCYWRnZShzdGF0dXM/OiBSdW5TdGF0dXMpOiB7IHRleHQ6IHN0cmluZzsgY2xzOiBzdHJpbmcgfSB7XG4gIHN3aXRjaCAoc3RhdHVzKSB7XG4gICAgY2FzZSAncnVubmluZyc6XG4gICAgICByZXR1cm4geyB0ZXh0OiAnXHU4RkQwXHU4ODRDXHU0RTJEJywgY2xzOiAnYnJhbmQnIH07XG4gICAgY2FzZSAnc3VjY2Vzcyc6XG4gICAgICByZXR1cm4geyB0ZXh0OiAnXHU2MjEwXHU1MjlGJywgY2xzOiAnb2snIH07XG4gICAgY2FzZSAndGltZW91dCc6XG4gICAgICByZXR1cm4geyB0ZXh0OiAnXHU4RDg1XHU2NUY2JywgY2xzOiAnd2FybicgfTtcbiAgICBjYXNlICdjYW5jZWxsZWQnOlxuICAgICAgcmV0dXJuIHsgdGV4dDogJ1x1NURGMlx1NTNENlx1NkQ4OCcsIGNsczogJ3dhcm4nIH07XG4gICAgY2FzZSAnZXJyb3InOlxuICAgICAgcmV0dXJuIHsgdGV4dDogJ1x1NTkzMVx1OEQyNScsIGNsczogJ2VycicgfTtcbiAgICBkZWZhdWx0OlxuICAgICAgcmV0dXJuIHsgdGV4dDogJ1x1NUY4NVx1NjI2N1x1ODg0QycsIGNsczogJycgfTtcbiAgfVxufVxuXG5mdW5jdGlvbiBtb2RlTGFiZWwobW9kZTogU2NoZWR1bGVNb2RlKTogc3RyaW5nIHtcbiAgaWYgKG1vZGUgPT09ICd3aW5kb3cnKSByZXR1cm4gJ1x1NjVGNlx1NkJCNVx1N0E5N1x1NTNFM1x1OTY4Rlx1NjczQSc7XG4gIGlmIChtb2RlID09PSAnaW50ZXJ2YWwnKSByZXR1cm4gJ1x1OTY4Rlx1NjczQVx1OTVGNFx1OTY5NFx1NUZBQVx1NzNBRic7XG4gIHJldHVybiAnXHU1N0ZBXHU1MUM2XHU2NUY2XHU5NUY0K1x1NjI5Nlx1NTJBOCc7XG59XG5cbmludGVyZmFjZSBFZGl0b3JEcmFmdCB7XG4gIGVkaXRpbmdJZD86IHN0cmluZztcbiAgbmFtZTogc3RyaW5nO1xuICBkZXNjcmlwdGlvbjogc3RyaW5nO1xuICBlbmFibGVkOiBib29sZWFuO1xuICB0aW1lem9uZTogc3RyaW5nO1xuICBtaXNmaXJlUG9saWN5OiBNaXNmaXJlUG9saWN5O1xuICBtYXhSdW5zOiBudW1iZXI7XG4gIHNjaGVkdWxlOiBTY2hlZHVsZVJ1bGU7XG4gIHRhcmdldDogVGFza1RhcmdldDtcbn1cblxuZnVuY3Rpb24gY3JlYXRlQmxhbmtEcmFmdChjb25maWc/OiBSYW5kb21TY2hlZHVsZUdsb2JhbENvbmZpZyk6IEVkaXRvckRyYWZ0IHtcbiAgcmV0dXJuIHtcbiAgICBuYW1lOiAnJyxcbiAgICBkZXNjcmlwdGlvbjogJycsXG4gICAgZW5hYmxlZDogdHJ1ZSxcbiAgICB0aW1lem9uZTogY29uZmlnPy5kZWZhdWx0VGltZXpvbmUgfHwgZGV0ZWN0TG9jYWxUaW1lem9uZSgpLFxuICAgIG1pc2ZpcmVQb2xpY3k6ICdza2lwJyxcbiAgICBtYXhSdW5zOiAwLFxuICAgIHNjaGVkdWxlOiBjcmVhdGVEZWZhdWx0V2luZG93UnVsZSgpLFxuICAgIHRhcmdldDogY3JlYXRlRGVmYXVsdEFnZW50VGFyZ2V0KGNvbmZpZz8uZGVmYXVsdFdvcmtzcGFjZSB8fCAnJywgY29uZmlnPy5kZWZhdWx0UHJlc2V0IHx8ICcnKSxcbiAgfTtcbn1cblxuZnVuY3Rpb24gdGFza1RvRHJhZnQodGFzazogUmFuZG9tU2NoZWR1bGVUYXNrKTogRWRpdG9yRHJhZnQge1xuICByZXR1cm4ge1xuICAgIGVkaXRpbmdJZDogdGFzay5pZCxcbiAgICBuYW1lOiB0YXNrLm5hbWUsXG4gICAgZGVzY3JpcHRpb246IHRhc2suZGVzY3JpcHRpb24gfHwgJycsXG4gICAgZW5hYmxlZDogdGFzay5lbmFibGVkLFxuICAgIHRpbWV6b25lOiB0YXNrLnRpbWV6b25lLFxuICAgIG1pc2ZpcmVQb2xpY3k6IHRhc2subWlzZmlyZVBvbGljeSxcbiAgICBtYXhSdW5zOiB0YXNrLm1heFJ1bnMgfHwgMCxcbiAgICBzY2hlZHVsZTogc3RydWN0dXJlZENsb25lKHRhc2suc2NoZWR1bGUpLFxuICAgIHRhcmdldDogc3RydWN0dXJlZENsb25lKHRhc2sudGFyZ2V0KSxcbiAgfTtcbn1cblxuZnVuY3Rpb24gUmFuZG9tU2NoZWR1bGVJY29uKCkge1xuICByZXR1cm4gKFxuICAgIDxzdmcgd2lkdGg9XCIxOFwiIGhlaWdodD1cIjE4XCIgdmlld0JveD1cIjAgMCAyNCAyNFwiIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwiY3VycmVudENvbG9yXCIgc3Ryb2tlV2lkdGg9XCIxLjhcIiBzdHJva2VMaW5lY2FwPVwicm91bmRcIiBzdHJva2VMaW5lam9pbj1cInJvdW5kXCI+XG4gICAgICA8Y2lyY2xlIGN4PVwiMTJcIiBjeT1cIjEyXCIgcj1cIjlcIiAvPlxuICAgICAgPHBvbHlsaW5lIHBvaW50cz1cIjEyIDcgMTIgMTIgMTUuNSAxNFwiIC8+XG4gICAgICA8cGF0aCBkPVwiTTE4LjUgMy41bDIgMi0yIDJcIiAvPlxuICAgICAgPHBhdGggZD1cIk01LjUgMy41bC0yIDIgMiAyXCIgLz5cbiAgICA8L3N2Zz5cbiAgKTtcbn1cblxuaW50ZXJmYWNlIFBhbmVsUHJvcHMge1xuICBjb25uZWN0aW9uPzogQ2xpZW50Q29ubmVjdGlvbkxpa2U7XG4gIGZ1bGxQYWdlPzogYm9vbGVhbjtcbn1cblxuZnVuY3Rpb24gUmFuZG9tU2NoZWR1bGVQYW5lbCh7IGNvbm5lY3Rpb24sIGZ1bGxQYWdlIH06IFBhbmVsUHJvcHMpIHtcbiAgaW5qZWN0U3R5bGVzKCk7XG5cbiAgY29uc3QgW3N0YXRlLCBzZXRTdGF0ZV0gPSB1c2VTdGF0ZTxTY2hlZHVsZXJTdGF0ZVNuYXBzaG90IHwgbnVsbD4obnVsbCk7XG4gIGNvbnN0IFtsb2FkaW5nLCBzZXRMb2FkaW5nXSA9IHVzZVN0YXRlKHRydWUpO1xuICBjb25zdCBbc2F2aW5nLCBzZXRTYXZpbmddID0gdXNlU3RhdGUoZmFsc2UpO1xuICBjb25zdCBbZXJyb3IsIHNldEVycm9yXSA9IHVzZVN0YXRlPHN0cmluZyB8IG51bGw+KG51bGwpO1xuICBjb25zdCBbbm90aWNlLCBzZXROb3RpY2VdID0gdXNlU3RhdGU8c3RyaW5nIHwgbnVsbD4obnVsbCk7XG4gIGNvbnN0IFt0YWIsIHNldFRhYl0gPSB1c2VTdGF0ZTwndGFza3MnIHwgJ2hpc3RvcnknIHwgJ3NldHRpbmdzJyB8ICdsb2dzJz4oJ3Rhc2tzJyk7XG4gIGNvbnN0IFtkcmFmdCwgc2V0RHJhZnRdID0gdXNlU3RhdGU8RWRpdG9yRHJhZnQgfCBudWxsPihudWxsKTtcbiAgY29uc3QgW3ByZXZpZXdSdW5zLCBzZXRQcmV2aWV3UnVuc10gPSB1c2VTdGF0ZTxcbiAgICBBcnJheTx7IHRpbWVzdGFtcDogbnVtYmVyOyBpc286IHN0cmluZzsgbG9jYWxMYWJlbDogc3RyaW5nIH0+XG4gID4oW10pO1xuICBjb25zdCBbZHJhZnRHbG9iYWwsIHNldERyYWZ0R2xvYmFsXSA9IHVzZVN0YXRlPFJhbmRvbVNjaGVkdWxlR2xvYmFsQ29uZmlnIHwgbnVsbD4obnVsbCk7XG4gIGNvbnN0IFtub3dNcywgc2V0Tm93TXNdID0gdXNlU3RhdGUoKCkgPT4gRGF0ZS5ub3coKSk7XG4gIGNvbnN0IFtleHBhbmRlZFJ1bklkLCBzZXRFeHBhbmRlZFJ1bklkXSA9IHVzZVN0YXRlPHN0cmluZyB8IG51bGw+KG51bGwpO1xuICBjb25zdCBbaW50ZXJ2YWxVbml0LCBzZXRJbnRlcnZhbFVuaXRdID0gdXNlU3RhdGU8J3NlYycgfCAnbWluJyB8ICdob3VyJz4oJ21pbicpO1xuXG4gIGNvbnN0IHJlZnJlc2ggPSB1c2VDYWxsYmFjayhhc3luYyAoKSA9PiB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHNuYXAgPSBhd2FpdCBjYWxsSG9zdDxTY2hlZHVsZXJTdGF0ZVNuYXBzaG90Pihjb25uZWN0aW9uLCAnc3RhdGUnKTtcbiAgICAgIHNldFN0YXRlKHNuYXApO1xuICAgICAgc2V0RHJhZnRHbG9iYWwoKHByZXYpID0+IHByZXYgPz8gc25hcC5jb25maWcpO1xuICAgICAgc2V0RXJyb3IobnVsbCk7XG4gICAgfSBjYXRjaCAoZXJyKSB7XG4gICAgICBzZXRFcnJvcihlcnIgaW5zdGFuY2VvZiBFcnJvciA/IGVyci5tZXNzYWdlIDogU3RyaW5nKGVycikpO1xuICAgIH0gZmluYWxseSB7XG4gICAgICBzZXRMb2FkaW5nKGZhbHNlKTtcbiAgICB9XG4gIH0sIFtjb25uZWN0aW9uXSk7XG5cbiAgdXNlRWZmZWN0KCgpID0+IHtcbiAgICB2b2lkIHJlZnJlc2goKTtcbiAgICBjb25zdCBwb2xsID0gc2V0SW50ZXJ2YWwoKCkgPT4ge1xuICAgICAgdm9pZCByZWZyZXNoKCk7XG4gICAgfSwgNDAwMCk7XG4gICAgcmV0dXJuICgpID0+IGNsZWFySW50ZXJ2YWwocG9sbCk7XG4gIH0sIFtyZWZyZXNoXSk7XG5cbiAgdXNlRWZmZWN0KCgpID0+IHtcbiAgICBjb25zdCB0aWNrZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiBzZXROb3dNcyhEYXRlLm5vdygpKSwgMTAwMCk7XG4gICAgcmV0dXJuICgpID0+IGNsZWFySW50ZXJ2YWwodGlja2VyKTtcbiAgfSwgW10pO1xuXG4gIGNvbnN0IGZsYXNoTm90aWNlID0gKG1zZzogc3RyaW5nKSA9PiB7XG4gICAgc2V0Tm90aWNlKG1zZyk7XG4gICAgc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBzZXROb3RpY2UoKGN1cnIpID0+IChjdXJyID09PSBtc2cgPyBudWxsIDogY3VycikpO1xuICAgIH0sIDM1MDApO1xuICB9O1xuXG4gIGNvbnN0IG9wZW5DcmVhdGVFZGl0b3IgPSAoKSA9PiB7XG4gICAgY29uc3QgbmV4dERyYWZ0ID0gY3JlYXRlQmxhbmtEcmFmdChzdGF0ZT8uY29uZmlnKTtcbiAgICBzZXREcmFmdChuZXh0RHJhZnQpO1xuICAgIHNldEludGVydmFsVW5pdCgnbWluJyk7XG4gICAgc2V0UHJldmlld1J1bnMoW10pO1xuICAgIHZvaWQgcnVuUHJldmlldyhuZXh0RHJhZnQuc2NoZWR1bGUsIG5leHREcmFmdC50aW1lem9uZSk7XG4gIH07XG5cbiAgY29uc3Qgb3BlbkVkaXRFZGl0b3IgPSAodGFzazogUmFuZG9tU2NoZWR1bGVUYXNrKSA9PiB7XG4gICAgY29uc3QgbmV4dERyYWZ0ID0gdGFza1RvRHJhZnQodGFzayk7XG4gICAgc2V0RHJhZnQobmV4dERyYWZ0KTtcbiAgICBpZiAodGFzay5zY2hlZHVsZS5tb2RlID09PSAnaW50ZXJ2YWwnKSB7XG4gICAgICBpZiAodGFzay5zY2hlZHVsZS5taW5JbnRlcnZhbFNlYyAlIDM2MDAgPT09IDAgJiYgdGFzay5zY2hlZHVsZS5tYXhJbnRlcnZhbFNlYyAlIDM2MDAgPT09IDApIHtcbiAgICAgICAgc2V0SW50ZXJ2YWxVbml0KCdob3VyJyk7XG4gICAgICB9IGVsc2UgaWYgKHRhc2suc2NoZWR1bGUubWluSW50ZXJ2YWxTZWMgJSA2MCA9PT0gMCAmJiB0YXNrLnNjaGVkdWxlLm1heEludGVydmFsU2VjICUgNjAgPT09IDApIHtcbiAgICAgICAgc2V0SW50ZXJ2YWxVbml0KCdtaW4nKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNldEludGVydmFsVW5pdCgnc2VjJyk7XG4gICAgICB9XG4gICAgfVxuICAgIHNldFByZXZpZXdSdW5zKFtdKTtcbiAgICB2b2lkIHJ1blByZXZpZXcobmV4dERyYWZ0LnNjaGVkdWxlLCBuZXh0RHJhZnQudGltZXpvbmUpO1xuICB9O1xuXG4gIGNvbnN0IHJ1blByZXZpZXcgPSBhc3luYyAoc2NoZWR1bGU6IFNjaGVkdWxlUnVsZSwgdGltZXpvbmU6IHN0cmluZykgPT4ge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBjYWxsSG9zdDx7XG4gICAgICAgIHJ1bnM6IEFycmF5PHsgdGltZXN0YW1wOiBudW1iZXI7IGlzbzogc3RyaW5nOyBsb2NhbExhYmVsOiBzdHJpbmcgfT47XG4gICAgICB9Pihjb25uZWN0aW9uLCAnc2NoZWR1bGUucHJldmlldycsIHsgc2NoZWR1bGUsIHRpbWV6b25lLCBjb3VudDogNSB9KTtcbiAgICAgIHNldFByZXZpZXdSdW5zKHJlcy5ydW5zIHx8IFtdKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHNldFByZXZpZXdSdW5zKFtdKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3Qgc2F2ZURyYWZ0ID0gYXN5bmMgKCkgPT4ge1xuICAgIGlmICghZHJhZnQpIHJldHVybjtcbiAgICBzZXRTYXZpbmcodHJ1ZSk7XG4gICAgc2V0RXJyb3IobnVsbCk7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGlucHV0OiBUYXNrSW5wdXQgPSB7XG4gICAgICAgIG5hbWU6IGRyYWZ0Lm5hbWUudHJpbSgpLFxuICAgICAgICBkZXNjcmlwdGlvbjogZHJhZnQuZGVzY3JpcHRpb24udHJpbSgpIHx8IHVuZGVmaW5lZCxcbiAgICAgICAgZW5hYmxlZDogZHJhZnQuZW5hYmxlZCxcbiAgICAgICAgdGltZXpvbmU6IGRyYWZ0LnRpbWV6b25lLnRyaW0oKSB8fCBkZXRlY3RMb2NhbFRpbWV6b25lKCksXG4gICAgICAgIHNjaGVkdWxlOiBkcmFmdC5zY2hlZHVsZSxcbiAgICAgICAgdGFyZ2V0OiBkcmFmdC50YXJnZXQsXG4gICAgICAgIG1pc2ZpcmVQb2xpY3k6IGRyYWZ0Lm1pc2ZpcmVQb2xpY3ksXG4gICAgICAgIG1heFJ1bnM6IGRyYWZ0Lm1heFJ1bnMgPiAwID8gZHJhZnQubWF4UnVucyA6IHVuZGVmaW5lZCxcbiAgICAgIH07XG4gICAgICBpZiAoZHJhZnQuZWRpdGluZ0lkKSB7XG4gICAgICAgIGF3YWl0IGNhbGxIb3N0KGNvbm5lY3Rpb24sICd0YXNrLnVwZGF0ZScsIHsgaWQ6IGRyYWZ0LmVkaXRpbmdJZCwgcGF0Y2g6IGlucHV0IH0pO1xuICAgICAgICBmbGFzaE5vdGljZShgXHU1REYyXHU2NkY0XHU2NUIwXHU0RUZCXHU1MkExXHUzMDBDJHtpbnB1dC5uYW1lfVx1MzAwRGApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYXdhaXQgY2FsbEhvc3QoY29ubmVjdGlvbiwgJ3Rhc2suY3JlYXRlJywgaW5wdXQgYXMgdW5rbm93biBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPik7XG4gICAgICAgIGZsYXNoTm90aWNlKGBcdTVERjJcdTUyMUJcdTVFRkFcdTk2OEZcdTY3M0FcdTVCOUFcdTY1RjZcdTRFRkJcdTUyQTFcdTMwMEMke2lucHV0Lm5hbWV9XHUzMDBEYCk7XG4gICAgICB9XG4gICAgICBzZXREcmFmdChudWxsKTtcbiAgICAgIGF3YWl0IHJlZnJlc2goKTtcbiAgICB9IGNhdGNoIChlcnIpIHtcbiAgICAgIHNldEVycm9yKGVyciBpbnN0YW5jZW9mIEVycm9yID8gZXJyLm1lc3NhZ2UgOiBTdHJpbmcoZXJyKSk7XG4gICAgfSBmaW5hbGx5IHtcbiAgICAgIHNldFNhdmluZyhmYWxzZSk7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IHRvZ2dsZVRhc2sgPSBhc3luYyAodGFzazogUmFuZG9tU2NoZWR1bGVUYXNrKSA9PiB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0KGNvbm5lY3Rpb24sICd0YXNrLnRvZ2dsZScsIHsgaWQ6IHRhc2suaWQsIGVuYWJsZWQ6ICF0YXNrLmVuYWJsZWQgfSk7XG4gICAgICBhd2FpdCByZWZyZXNoKCk7XG4gICAgfSBjYXRjaCAoZXJyKSB7XG4gICAgICBzZXRFcnJvcihlcnIgaW5zdGFuY2VvZiBFcnJvciA/IGVyci5tZXNzYWdlIDogU3RyaW5nKGVycikpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCByZXJvbGxUYXNrID0gYXN5bmMgKHRhc2s6IFJhbmRvbVNjaGVkdWxlVGFzaykgPT4ge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB1cGRhdGVkID0gYXdhaXQgY2FsbEhvc3Q8UmFuZG9tU2NoZWR1bGVUYXNrPihjb25uZWN0aW9uLCAndGFzay5yZXJvbGwnLCB7IGlkOiB0YXNrLmlkIH0pO1xuICAgICAgZmxhc2hOb3RpY2UoYFx1NURGMlx1OTFDRFx1NjJCRFx1MzAwQyR7dGFzay5uYW1lfVx1MzAwRFx1NEUwQlx1NkIyMVx1NjVGNlx1OTVGNFx1RkYxQSR7Zm9ybWF0RGF0ZVRpbWUodXBkYXRlZC5uZXh0UnVuQXQsIHVwZGF0ZWQudGltZXpvbmUpfWApO1xuICAgICAgYXdhaXQgcmVmcmVzaCgpO1xuICAgIH0gY2F0Y2ggKGVycikge1xuICAgICAgc2V0RXJyb3IoZXJyIGluc3RhbmNlb2YgRXJyb3IgPyBlcnIubWVzc2FnZSA6IFN0cmluZyhlcnIpKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgcnVuTm93ID0gYXN5bmMgKHRhc2s6IFJhbmRvbVNjaGVkdWxlVGFzaykgPT4ge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdChjb25uZWN0aW9uLCAndGFzay5ydW4nLCB7IGlkOiB0YXNrLmlkIH0pO1xuICAgICAgZmxhc2hOb3RpY2UoYFx1NURGMlx1N0FDQlx1NTM3M1x1ODlFNlx1NTNEMVx1MzAwQyR7dGFzay5uYW1lfVx1MzAwRGApO1xuICAgICAgYXdhaXQgcmVmcmVzaCgpO1xuICAgIH0gY2F0Y2ggKGVycikge1xuICAgICAgc2V0RXJyb3IoZXJyIGluc3RhbmNlb2YgRXJyb3IgPyBlcnIubWVzc2FnZSA6IFN0cmluZyhlcnIpKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgZGVsZXRlVGFzayA9IGFzeW5jICh0YXNrOiBSYW5kb21TY2hlZHVsZVRhc2spID0+IHtcbiAgICBpZiAodHlwZW9mIHdpbmRvdyAhPT0gJ3VuZGVmaW5lZCcgJiYgIXdpbmRvdy5jb25maXJtKGBcdTc4NkVcdTVCOUFcdTUyMjBcdTk2NjRcdTRFRkJcdTUyQTFcdTMwMEMke3Rhc2submFtZX1cdTMwMERcdTU0MTdcdUZGMUZgKSkge1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3QoY29ubmVjdGlvbiwgJ3Rhc2suZGVsZXRlJywgeyBpZDogdGFzay5pZCB9KTtcbiAgICAgIGZsYXNoTm90aWNlKGBcdTVERjJcdTUyMjBcdTk2NjRcdTRFRkJcdTUyQTFcdTMwMEMke3Rhc2submFtZX1cdTMwMERgKTtcbiAgICAgIGF3YWl0IHJlZnJlc2goKTtcbiAgICB9IGNhdGNoIChlcnIpIHtcbiAgICAgIHNldEVycm9yKGVyciBpbnN0YW5jZW9mIEVycm9yID8gZXJyLm1lc3NhZ2UgOiBTdHJpbmcoZXJyKSk7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGNhbmNlbFJ1biA9IGFzeW5jIChydW5JZDogc3RyaW5nKSA9PiB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0KGNvbm5lY3Rpb24sICdydW4uY2FuY2VsJywgeyBydW5JZCB9KTtcbiAgICAgIGZsYXNoTm90aWNlKCdcdTVERjJcdTUzRDFcdTkwMDFcdTUzRDZcdTZEODhcdTRGRTFcdTUzRjcnKTtcbiAgICAgIGF3YWl0IHJlZnJlc2goKTtcbiAgICB9IGNhdGNoIChlcnIpIHtcbiAgICAgIHNldEVycm9yKGVyciBpbnN0YW5jZW9mIEVycm9yID8gZXJyLm1lc3NhZ2UgOiBTdHJpbmcoZXJyKSk7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGNsZWFySGlzdG9yeSA9IGFzeW5jICgpID0+IHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3QoY29ubmVjdGlvbiwgJ2hpc3RvcnkuY2xlYXInLCB7fSk7XG4gICAgICBmbGFzaE5vdGljZSgnXHU1REYyXHU2RTA1XHU3QTdBXHU2MjY3XHU4ODRDXHU1Mzg2XHU1M0YyJyk7XG4gICAgICBhd2FpdCByZWZyZXNoKCk7XG4gICAgfSBjYXRjaCAoZXJyKSB7XG4gICAgICBzZXRFcnJvcihlcnIgaW5zdGFuY2VvZiBFcnJvciA/IGVyci5tZXNzYWdlIDogU3RyaW5nKGVycikpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCB0b2dnbGVHbG9iYWxQYXVzZSA9IGFzeW5jICgpID0+IHtcbiAgICBpZiAoIXN0YXRlKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHVwZGF0ZWQgPSBhd2FpdCBjYWxsSG9zdDxSYW5kb21TY2hlZHVsZUdsb2JhbENvbmZpZz4oY29ubmVjdGlvbiwgJ2NvbmZpZy51cGRhdGUnLCB7XG4gICAgICAgIHBhdXNlZDogIXN0YXRlLmNvbmZpZy5wYXVzZWQsXG4gICAgICB9KTtcbiAgICAgIHNldERyYWZ0R2xvYmFsKHVwZGF0ZWQpO1xuICAgICAgZmxhc2hOb3RpY2UodXBkYXRlZC5wYXVzZWQgPyAnXHU1REYyXHU1MTY4XHU1QzQwXHU2NjgyXHU1MDVDXHU2MjQwXHU2NzA5XHU1QjlBXHU2NUY2XHU4QzAzXHU1RUE2JyA6ICdcdTVERjJcdTYwNjJcdTU5MERcdTUxNjhcdTVDNDBcdTVCOUFcdTY1RjZcdThDMDNcdTVFQTYnKTtcbiAgICAgIGF3YWl0IHJlZnJlc2goKTtcbiAgICB9IGNhdGNoIChlcnIpIHtcbiAgICAgIHNldEVycm9yKGVyciBpbnN0YW5jZW9mIEVycm9yID8gZXJyLm1lc3NhZ2UgOiBTdHJpbmcoZXJyKSk7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IHNhdmVHbG9iYWxTZXR0aW5ncyA9IGFzeW5jICgpID0+IHtcbiAgICBpZiAoIWRyYWZ0R2xvYmFsKSByZXR1cm47XG4gICAgc2V0U2F2aW5nKHRydWUpO1xuICAgIHNldEVycm9yKG51bGwpO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB1cGRhdGVkID0gYXdhaXQgY2FsbEhvc3Q8UmFuZG9tU2NoZWR1bGVHbG9iYWxDb25maWc+KFxuICAgICAgICBjb25uZWN0aW9uLFxuICAgICAgICAnY29uZmlnLnVwZGF0ZScsXG4gICAgICAgIGRyYWZ0R2xvYmFsIGFzIHVua25vd24gYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4sXG4gICAgICApO1xuICAgICAgc2V0RHJhZnRHbG9iYWwodXBkYXRlZCk7XG4gICAgICBmbGFzaE5vdGljZSgnXHU1REYyXHU0RkREXHU1QjU4XHU1MTY4XHU1QzQwXHU4QkJFXHU3RjZFJyk7XG4gICAgICBhd2FpdCByZWZyZXNoKCk7XG4gICAgfSBjYXRjaCAoZXJyKSB7XG4gICAgICBzZXRFcnJvcihlcnIgaW5zdGFuY2VvZiBFcnJvciA/IGVyci5tZXNzYWdlIDogU3RyaW5nKGVycikpO1xuICAgIH0gZmluYWxseSB7XG4gICAgICBzZXRTYXZpbmcoZmFsc2UpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBzdGF0cyA9IHVzZU1lbW8oKCkgPT4ge1xuICAgIGNvbnN0IHRhc2tzID0gc3RhdGU/LnRhc2tzID8/IFtdO1xuICAgIGNvbnN0IGVuYWJsZWQgPSB0YXNrcy5maWx0ZXIoKHQpID0+IHQuZW5hYmxlZCkubGVuZ3RoO1xuICAgIGNvbnN0IHJ1bm5pbmcgPSBzdGF0ZT8uYWN0aXZlUnVucz8ubGVuZ3RoID8/IDA7XG4gICAgY29uc3QgdG90YWxSdW5zID0gdGFza3MucmVkdWNlKChzdW0sIHQpID0+IHN1bSArICh0LnJ1bkNvdW50IHx8IDApLCAwKTtcbiAgICByZXR1cm4geyB0b3RhbDogdGFza3MubGVuZ3RoLCBlbmFibGVkLCBydW5uaW5nLCB0b3RhbFJ1bnMgfTtcbiAgfSwgW3N0YXRlXSk7XG5cbiAgY29uc3QgYWN0aXZlVGFza0lkcyA9IHVzZU1lbW8oKCkgPT4ge1xuICAgIHJldHVybiBuZXcgU2V0KChzdGF0ZT8uYWN0aXZlUnVucyA/PyBbXSkubWFwKChyKSA9PiByLnRhc2tJZCkpO1xuICB9LCBbc3RhdGVdKTtcblxuICBjb25zdCBzd2l0Y2hTY2hlZHVsZU1vZGUgPSAobW9kZTogU2NoZWR1bGVNb2RlKSA9PiB7XG4gICAgaWYgKCFkcmFmdCkgcmV0dXJuO1xuICAgIGNvbnN0IG5leHRSdWxlOiBTY2hlZHVsZVJ1bGUgPVxuICAgICAgbW9kZSA9PT0gJ3dpbmRvdydcbiAgICAgICAgPyBjcmVhdGVEZWZhdWx0V2luZG93UnVsZSgpXG4gICAgICAgIDogbW9kZSA9PT0gJ2ludGVydmFsJ1xuICAgICAgICAgID8gY3JlYXRlRGVmYXVsdEludGVydmFsUnVsZSgpXG4gICAgICAgICAgOiBjcmVhdGVEZWZhdWx0Sml0dGVyUnVsZSgpO1xuICAgIHNldERyYWZ0KHsgLi4uZHJhZnQsIHNjaGVkdWxlOiBuZXh0UnVsZSB9KTtcbiAgICB2b2lkIHJ1blByZXZpZXcobmV4dFJ1bGUsIGRyYWZ0LnRpbWV6b25lKTtcbiAgfTtcblxuICBjb25zdCBzd2l0Y2hUYXJnZXRLaW5kID0gKGtpbmQ6ICdhZ2VudCcgfCAnY29tbWFuZCcpID0+IHtcbiAgICBpZiAoIWRyYWZ0KSByZXR1cm47XG4gICAgY29uc3QgbmV4dFRhcmdldDogVGFza1RhcmdldCA9XG4gICAgICBraW5kID09PSAnYWdlbnQnXG4gICAgICAgID8gY3JlYXRlRGVmYXVsdEFnZW50VGFyZ2V0KHN0YXRlPy5jb25maWcuZGVmYXVsdFdvcmtzcGFjZSwgc3RhdGU/LmNvbmZpZy5kZWZhdWx0UHJlc2V0KVxuICAgICAgICA6IGNyZWF0ZURlZmF1bHRDb21tYW5kVGFyZ2V0KHN0YXRlPy5jb25maWcuZGVmYXVsdFdvcmtzcGFjZSk7XG4gICAgc2V0RHJhZnQoeyAuLi5kcmFmdCwgdGFyZ2V0OiBuZXh0VGFyZ2V0IH0pO1xuICB9O1xuXG4gIGNvbnN0IHBhdGNoQWdlbnRUYXJnZXQgPSAocGF0Y2g6IFBhcnRpYWw8QWdlbnRUYXNrVGFyZ2V0PikgPT4ge1xuICAgIGlmICghZHJhZnQgfHwgZHJhZnQudGFyZ2V0LmtpbmQgIT09ICdhZ2VudCcpIHJldHVybjtcbiAgICBzZXREcmFmdCh7IC4uLmRyYWZ0LCB0YXJnZXQ6IHsgLi4uZHJhZnQudGFyZ2V0LCAuLi5wYXRjaCwga2luZDogJ2FnZW50JyB9IH0pO1xuICB9O1xuXG4gIGNvbnN0IHBhdGNoQ29tbWFuZFRhcmdldCA9IChwYXRjaDogUGFydGlhbDxDb21tYW5kVGFza1RhcmdldD4pID0+IHtcbiAgICBpZiAoIWRyYWZ0IHx8IGRyYWZ0LnRhcmdldC5raW5kICE9PSAnY29tbWFuZCcpIHJldHVybjtcbiAgICBzZXREcmFmdCh7IC4uLmRyYWZ0LCB0YXJnZXQ6IHsgLi4uZHJhZnQudGFyZ2V0LCAuLi5wYXRjaCwga2luZDogJ2NvbW1hbmQnIH0gfSk7XG4gIH07XG5cbiAgY29uc3QgdG9nZ2xlV2Vla2RheSA9IChjdXJyZW50OiBXZWVrZGF5W10sIGRheTogV2Vla2RheSk6IFdlZWtkYXlbXSA9PiB7XG4gICAgaWYgKGN1cnJlbnQuaW5jbHVkZXMoZGF5KSkgcmV0dXJuIGN1cnJlbnQuZmlsdGVyKChkKSA9PiBkICE9PSBkYXkpO1xuICAgIHJldHVybiBbLi4uY3VycmVudCwgZGF5XS5zb3J0KChhLCBiKSA9PiBhIC0gYik7XG4gIH07XG5cbiAgY29uc3QgdW5pdEZhY3RvciA9IGludGVydmFsVW5pdCA9PT0gJ2hvdXInID8gMzYwMCA6IGludGVydmFsVW5pdCA9PT0gJ21pbicgPyA2MCA6IDE7XG5cbiAgY29uc3QgY29udGVudCA9IChcbiAgICA8ZGl2IGNsYXNzTmFtZT1cInJzY2hlZC1yb290XCI+XG4gICAgICA8ZGl2IGNsYXNzTmFtZT1cInJzY2hlZC1oZWFkZXJcIj5cbiAgICAgICAgPGRpdj5cbiAgICAgICAgICA8aDIgY2xhc3NOYW1lPVwicnNjaGVkLXRpdGxlXCI+e3poLnRpdGxlfTwvaDI+XG4gICAgICAgICAgPHAgY2xhc3NOYW1lPVwicnNjaGVkLXN1YlwiPnt6aC5zdWJ0aXRsZX08L3A+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cInJzY2hlZC10YWJzXCI+XG4gICAgICAgICAgPGJ1dHRvblxuICAgICAgICAgICAgY2xhc3NOYW1lPXtgcnNjaGVkLXRhYiAke3RhYiA9PT0gJ3Rhc2tzJyA/ICdhY3RpdmUnIDogJyd9YH1cbiAgICAgICAgICAgIG9uQ2xpY2s9eygpID0+IHNldFRhYigndGFza3MnKX1cbiAgICAgICAgICA+XG4gICAgICAgICAgICBcdTVCOUFcdTY1RjZcdTRFRkJcdTUyQTEgKHtzdGF0cy50b3RhbH0pXG4gICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgPGJ1dHRvblxuICAgICAgICAgICAgY2xhc3NOYW1lPXtgcnNjaGVkLXRhYiAke3RhYiA9PT0gJ2hpc3RvcnknID8gJ2FjdGl2ZScgOiAnJ31gfVxuICAgICAgICAgICAgb25DbGljaz17KCkgPT4gc2V0VGFiKCdoaXN0b3J5Jyl9XG4gICAgICAgICAgPlxuICAgICAgICAgICAgXHU2MjY3XHU4ODRDXHU1Mzg2XHU1M0YyICh7c3RhdGU/Lmhpc3RvcnkubGVuZ3RoID8/IDB9KVxuICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgIDxidXR0b25cbiAgICAgICAgICAgIGNsYXNzTmFtZT17YHJzY2hlZC10YWIgJHt0YWIgPT09ICdzZXR0aW5ncycgPyAnYWN0aXZlJyA6ICcnfWB9XG4gICAgICAgICAgICBvbkNsaWNrPXsoKSA9PiBzZXRUYWIoJ3NldHRpbmdzJyl9XG4gICAgICAgICAgPlxuICAgICAgICAgICAgXHU1MTY4XHU1QzQwXHU4QkJFXHU3RjZFXG4gICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgPGJ1dHRvblxuICAgICAgICAgICAgY2xhc3NOYW1lPXtgcnNjaGVkLXRhYiAke3RhYiA9PT0gJ2xvZ3MnID8gJ2FjdGl2ZScgOiAnJ31gfVxuICAgICAgICAgICAgb25DbGljaz17KCkgPT4gc2V0VGFiKCdsb2dzJyl9XG4gICAgICAgICAgPlxuICAgICAgICAgICAgXHU4RkQwXHU4ODRDXHU2NUU1XHU1RkQ3XG4gICAgICAgICAgPC9idXR0b24+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG5cbiAgICAgIHtlcnJvciAmJiA8ZGl2IGNsYXNzTmFtZT1cInJzY2hlZC1lcnJcIj5cdTI2QTBcdUZFMEYge2Vycm9yfTwvZGl2Pn1cbiAgICAgIHtub3RpY2UgJiYgPGRpdiBjbGFzc05hbWU9XCJyc2NoZWQtaGludFwiPlx1MjcwNSB7bm90aWNlfTwvZGl2Pn1cblxuICAgICAge2xvYWRpbmcgJiYgIXN0YXRlID8gKFxuICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cInJzY2hlZC1jYXJkXCI+XHU2QjYzXHU1NzI4XHU4RkRFXHU2M0E1IGRzaC1yYW5kb20tc2NoZWR1bGUgXHU1QkJGXHU0RTNCXHU2NzBEXHU1MkExLi4uPC9kaXY+XG4gICAgICApIDogKFxuICAgICAgICA8PlxuICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVwicnNjaGVkLXN0YXRzXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cInJzY2hlZC1zdGF0XCI+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVwicnNjaGVkLXN0YXQtbGFiZWxcIj5cdThDMDNcdTVFQTZcdTU2NjhcdTcyQjZcdTYwMDE8L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJyc2NoZWQtc3RhdC1udW1cIiBzdHlsZT17eyBjb2xvcjogc3RhdGU/LmNvbmZpZy5wYXVzZWQgPyAnI2Q5NzcwNicgOiAnIzE2YTM0YScgfX0+XG4gICAgICAgICAgICAgICAge3N0YXRlPy5jb25maWcucGF1c2VkID8gJ1x1NURGMlx1NTE2OFx1NUM0MFx1NjY4Mlx1NTA1QycgOiAnXHU4RkQwXHU4ODRDXHU0RTJEJ31cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVwicnNjaGVkLXN0YXRcIj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJyc2NoZWQtc3RhdC1sYWJlbFwiPlx1NURGMlx1NTQyRlx1NzUyOCAvIFx1NjAzQlx1NEVGQlx1NTJBMTwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cInJzY2hlZC1zdGF0LW51bVwiPlxuICAgICAgICAgICAgICAgIHtzdGF0cy5lbmFibGVkfSAvIHtzdGF0cy50b3RhbH1cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVwicnNjaGVkLXN0YXRcIj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJyc2NoZWQtc3RhdC1sYWJlbFwiPlx1NUY1M1x1NTI0RFx1NjI2N1x1ODg0Q1x1NEUyRDwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cInJzY2hlZC1zdGF0LW51bVwiPntzdGF0cy5ydW5uaW5nfTwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cInJzY2hlZC1zdGF0XCI+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVwicnNjaGVkLXN0YXQtbGFiZWxcIj5cdTdEMkZcdThCQTFcdTg5RTZcdTUzRDFcdTZCMjFcdTY1NzA8L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJyc2NoZWQtc3RhdC1udW1cIj57c3RhdHMudG90YWxSdW5zfTwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgICB7dGFiID09PSAndGFza3MnICYmIChcbiAgICAgICAgICAgIDw+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVwicnNjaGVkLWlubGluZVwiIHN0eWxlPXt7IGp1c3RpZnlDb250ZW50OiAnc3BhY2UtYmV0d2VlbicgfX0+XG4gICAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJyc2NoZWQtYWN0aW9uc1wiPlxuICAgICAgICAgICAgICAgICAgPGJ1dHRvbiBjbGFzc05hbWU9XCJyc2NoZWQtYnRuIHByaW1hcnlcIiBvbkNsaWNrPXtvcGVuQ3JlYXRlRWRpdG9yfT5cbiAgICAgICAgICAgICAgICAgICAgKyBcdTY1QjBcdTVFRkFcdTk2OEZcdTY3M0FcdTVCOUFcdTY1RjZcdTRFRkJcdTUyQTFcbiAgICAgICAgICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgICAgICAgICAgPGJ1dHRvbiBjbGFzc05hbWU9XCJyc2NoZWQtYnRuXCIgb25DbGljaz17dG9nZ2xlR2xvYmFsUGF1c2V9PlxuICAgICAgICAgICAgICAgICAgICB7c3RhdGU/LmNvbmZpZy5wYXVzZWQgPyAnXHUyNUI2IFx1NjA2Mlx1NTkwRFx1NTE2OFx1NUM0MFx1OEMwM1x1NUVBNicgOiAnXHUyM0Y4IFx1NTE2OFx1NUM0MFx1NjY4Mlx1NTA1Qyd9XG4gICAgICAgICAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgICA8YnV0dG9uIGNsYXNzTmFtZT1cInJzY2hlZC1idG5cIiBvbkNsaWNrPXsoKSA9PiB2b2lkIHJlZnJlc2goKX0+XG4gICAgICAgICAgICAgICAgICBcdTUyMzdcdTY1QjBcdTcyQjZcdTYwMDFcbiAgICAgICAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgICAgICAge2RyYWZ0ICYmIChcbiAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cInJzY2hlZC1jYXJkXCIgc3R5bGU9e3sgYm9yZGVyQ29sb3I6ICd2YXIoLS1kc3ctYWxpYXMtYnJhbmQtcHJpbWFyeSwgIzRmNmVmNyknIH19PlxuICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJyc2NoZWQtdGFzay10b3BcIj5cbiAgICAgICAgICAgICAgICAgICAgPHN0cm9uZz57ZHJhZnQuZWRpdGluZ0lkID8gJ1x1N0YxNlx1OEY5MVx1OTY4Rlx1NjczQVx1NUI5QVx1NjVGNlx1NEVGQlx1NTJBMScgOiAnXHU2NUIwXHU1RUZBXHU5NjhGXHU2NzNBXHU1QjlBXHU2NUY2XHU0RUZCXHU1MkExJ308L3N0cm9uZz5cbiAgICAgICAgICAgICAgICAgICAgPGJ1dHRvbiBjbGFzc05hbWU9XCJyc2NoZWQtYnRuXCIgb25DbGljaz17KCkgPT4gc2V0RHJhZnQobnVsbCl9PlxuICAgICAgICAgICAgICAgICAgICAgIFx1NTNENlx1NkQ4OFxuICAgICAgICAgICAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICAgICAgICAgIDwvZGl2PlxuXG4gICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cInJzY2hlZC1yb3dcIj5cbiAgICAgICAgICAgICAgICAgICAgPHNwYW4gY2xhc3NOYW1lPVwicnNjaGVkLWxhYmVsXCI+XHU0RUZCXHU1MkExXHU1NDBEXHU3OUYwICo8L3NwYW4+XG4gICAgICAgICAgICAgICAgICAgIDxpbnB1dFxuICAgICAgICAgICAgICAgICAgICAgIGNsYXNzTmFtZT1cInJzY2hlZC1pbnB1dFwiXG4gICAgICAgICAgICAgICAgICAgICAgcGxhY2Vob2xkZXI9XCJcdTRGOEJcdTU5ODJcdUZGMUFcdTZCQ0ZcdTY1RTVcdTRFMEFcdTUzNDhcdTk2OEZcdTY3M0FcdTVERTFcdTY4QzAgLyBcdTVCOUFcdTY1RjZcdTk2OEZcdTY3M0FcdTYyNTNcdTUzNjFcdTYzRDBcdTkxOTJcIlxuICAgICAgICAgICAgICAgICAgICAgIHZhbHVlPXtkcmFmdC5uYW1lfVxuICAgICAgICAgICAgICAgICAgICAgIG9uQ2hhbmdlPXsoZSkgPT4gc2V0RHJhZnQoeyAuLi5kcmFmdCwgbmFtZTogZS50YXJnZXQudmFsdWUgfSl9XG4gICAgICAgICAgICAgICAgICAgIC8+XG4gICAgICAgICAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJyc2NoZWQtcm93XCI+XG4gICAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzTmFtZT1cInJzY2hlZC1sYWJlbFwiPlx1NTkwN1x1NkNFOFx1OEJGNFx1NjYwRTwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgICAgPGlucHV0XG4gICAgICAgICAgICAgICAgICAgICAgY2xhc3NOYW1lPVwicnNjaGVkLWlucHV0XCJcbiAgICAgICAgICAgICAgICAgICAgICBwbGFjZWhvbGRlcj1cIlx1NTNFRlx1OTAwOVx1OEJGNFx1NjYwRVwiXG4gICAgICAgICAgICAgICAgICAgICAgdmFsdWU9e2RyYWZ0LmRlc2NyaXB0aW9ufVxuICAgICAgICAgICAgICAgICAgICAgIG9uQ2hhbmdlPXsoZSkgPT4gc2V0RHJhZnQoeyAuLi5kcmFmdCwgZGVzY3JpcHRpb246IGUudGFyZ2V0LnZhbHVlIH0pfVxuICAgICAgICAgICAgICAgICAgICAvPlxuICAgICAgICAgICAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVwicnNjaGVkLXJvd1wiPlxuICAgICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzc05hbWU9XCJyc2NoZWQtbGFiZWxcIj5cdTk2OEZcdTY3M0FcdThDMDNcdTVFQTZcdTZBMjFcdTVGMEY8L3NwYW4+XG4gICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVwicnNjaGVkLWlubGluZVwiPlxuICAgICAgICAgICAgICAgICAgICAgIHsoWyd3aW5kb3cnLCAnaW50ZXJ2YWwnLCAnaml0dGVyJ10gYXMgU2NoZWR1bGVNb2RlW10pLm1hcCgobSkgPT4gKFxuICAgICAgICAgICAgICAgICAgICAgICAgPGJ1dHRvblxuICAgICAgICAgICAgICAgICAgICAgICAgICBrZXk9e219XG4gICAgICAgICAgICAgICAgICAgICAgICAgIHR5cGU9XCJidXR0b25cIlxuICAgICAgICAgICAgICAgICAgICAgICAgICBjbGFzc05hbWU9e2Byc2NoZWQtY2hpcCAke2RyYWZ0LnNjaGVkdWxlLm1vZGUgPT09IG0gPyAnc2VsZWN0ZWQnIDogJyd9YH1cbiAgICAgICAgICAgICAgICAgICAgICAgICAgb25DbGljaz17KCkgPT4gc3dpdGNoU2NoZWR1bGVNb2RlKG0pfVxuICAgICAgICAgICAgICAgICAgICAgICAgPlxuICAgICAgICAgICAgICAgICAgICAgICAgICB7bW9kZUxhYmVsKG0pfVxuICAgICAgICAgICAgICAgICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgICAgICAgICAgICAgKSl9XG4gICAgICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgICAgICAgICAgIHtkcmFmdC5zY2hlZHVsZS5tb2RlID09PSAnd2luZG93JyAmJiAoXG4gICAgICAgICAgICAgICAgICAgIDw+XG4gICAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJyc2NoZWQtcm93XCI+XG4gICAgICAgICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzc05hbWU9XCJyc2NoZWQtbGFiZWxcIj5cdTk2OEZcdTY3M0FcdTY1RjZcdTk1RjRcdTdBOTdcdTUzRTM8L3NwYW4+XG4gICAgICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cInJzY2hlZC1pbmxpbmVcIj5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgPGlucHV0XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgY2xhc3NOYW1lPVwicnNjaGVkLWlucHV0XCJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBzdHlsZT17eyB3aWR0aDogMTMwIH19XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgdHlwZT1cInRpbWVcIlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIHZhbHVlPXtkcmFmdC5zY2hlZHVsZS5zdGFydFRpbWV9XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgb25DaGFuZ2U9eyhlKSA9PlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgc2V0RHJhZnQoe1xuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAuLi5kcmFmdCxcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgc2NoZWR1bGU6IHsgLi4uKGRyYWZ0LnNjaGVkdWxlIGFzIFdpbmRvd1NjaGVkdWxlUnVsZSksIHN0YXJ0VGltZTogZS50YXJnZXQudmFsdWUgfSxcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIH0pXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgICAgICAgICAgICAvPlxuICAgICAgICAgICAgICAgICAgICAgICAgICA8c3Bhbj5cdTgxRjM8L3NwYW4+XG4gICAgICAgICAgICAgICAgICAgICAgICAgIDxpbnB1dFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIGNsYXNzTmFtZT1cInJzY2hlZC1pbnB1dFwiXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgc3R5bGU9e3sgd2lkdGg6IDEzMCB9fVxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIHR5cGU9XCJ0aW1lXCJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICB2YWx1ZT17ZHJhZnQuc2NoZWR1bGUuZW5kVGltZX1cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBvbkNoYW5nZT17KGUpID0+XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICBzZXREcmFmdCh7XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIC4uLmRyYWZ0LFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICBzY2hlZHVsZTogeyAuLi4oZHJhZnQuc2NoZWR1bGUgYXMgV2luZG93U2NoZWR1bGVSdWxlKSwgZW5kVGltZTogZS50YXJnZXQudmFsdWUgfSxcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIH0pXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgICAgICAgICAgICAvPlxuICAgICAgICAgICAgICAgICAgICAgICAgICA8c3BhbiBzdHlsZT17eyBmb250U2l6ZTogMTEsIG9wYWNpdHk6IDAuNjggfX0+XHVGRjA4XHU3RUQzXHU2NzVGXHU2NUU5XHU0RThFXHU1RjAwXHU1OUNCXHU1MjE5XHU4MUVBXHU1MkE4XHU4REU4XHU1MzQ4XHU1OTFDXHVGRjA5PC9zcGFuPlxuICAgICAgICAgICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJyc2NoZWQtcm93XCI+XG4gICAgICAgICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzc05hbWU9XCJyc2NoZWQtbGFiZWxcIj5cdTUzNTVcdTdBOTdcdTUzRTNcdTYyNjdcdTg4NENcdTZCMjFcdTY1NzA8L3NwYW4+XG4gICAgICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cInJzY2hlZC1pbmxpbmVcIj5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgPGlucHV0XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgY2xhc3NOYW1lPVwicnNjaGVkLWlucHV0XCJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBzdHlsZT17eyB3aWR0aDogOTAgfX1cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICB0eXBlPVwibnVtYmVyXCJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBtaW49ezF9XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgbWF4PXsyMH1cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICB2YWx1ZT17ZHJhZnQuc2NoZWR1bGUucnVuc1BlcldpbmRvd31cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBvbkNoYW5nZT17KGUpID0+XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICBzZXREcmFmdCh7XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIC4uLmRyYWZ0LFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICBzY2hlZHVsZToge1xuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIC4uLihkcmFmdC5zY2hlZHVsZSBhcyBXaW5kb3dTY2hlZHVsZVJ1bGUpLFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIHJ1bnNQZXJXaW5kb3c6IE1hdGgubWF4KDEsIE1hdGgubWluKDIwLCBOdW1iZXIoZS50YXJnZXQudmFsdWUpIHx8IDEpKSxcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgfSxcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIH0pXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgICAgICAgICAgICAvPlxuICAgICAgICAgICAgICAgICAgICAgICAgICA8c3BhbiBzdHlsZT17eyBmb250U2l6ZTogMTIsIG9wYWNpdHk6IDAuNyB9fT5cdTZCMjEgLyBcdTZCQ0ZcdTRFMkFcdTUzMzlcdTkxNERcdTdBOTdcdTUzRTM8L3NwYW4+XG4gICAgICAgICAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cInJzY2hlZC1yb3dcIj5cbiAgICAgICAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzTmFtZT1cInJzY2hlZC1sYWJlbFwiPlx1OTFDRFx1NTkwRFx1NjYxRlx1NjcxRjwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVwicnNjaGVkLWlubGluZVwiPlxuICAgICAgICAgICAgICAgICAgICAgICAgICA8YnV0dG9uXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgdHlwZT1cImJ1dHRvblwiXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgY2xhc3NOYW1lPXtgcnNjaGVkLWNoaXAgJHtkcmFmdC5zY2hlZHVsZS5kYXlzT2ZXZWVrLmxlbmd0aCA9PT0gMCA/ICdzZWxlY3RlZCcgOiAnJ31gfVxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIG9uQ2xpY2s9eygpID0+XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICBzZXREcmFmdCh7XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIC4uLmRyYWZ0LFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICBzY2hlZHVsZTogeyAuLi4oZHJhZnQuc2NoZWR1bGUgYXMgV2luZG93U2NoZWR1bGVSdWxlKSwgZGF5c09mV2VlazogW10gfSxcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIH0pXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgICAgICAgICAgICA+XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgXHU2QkNGXHU1OTI5XG4gICAgICAgICAgICAgICAgICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgICAgICAgICAgICAgICAgICA8YnV0dG9uXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgdHlwZT1cImJ1dHRvblwiXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgY2xhc3NOYW1lPVwicnNjaGVkLWNoaXBcIlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIG9uQ2xpY2s9eygpID0+XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICBzZXREcmFmdCh7XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIC4uLmRyYWZ0LFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICBzY2hlZHVsZTogeyAuLi4oZHJhZnQuc2NoZWR1bGUgYXMgV2luZG93U2NoZWR1bGVSdWxlKSwgZGF5c09mV2VlazogWzEsIDIsIDMsIDQsIDVdIH0sXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICB9KVxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICAgICAgICAgICAgPlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIFx1NURFNVx1NEY1Q1x1NjVFNVxuICAgICAgICAgICAgICAgICAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICAgICAgICAgICAgICAgICAge1dFRUtEQVlfTEFCRUxTLm1hcCgoeyBkYXksIGxhYmVsIH0pID0+IChcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICA8YnV0dG9uXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICBrZXk9e2RheX1cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIHR5cGU9XCJidXR0b25cIlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgY2xhc3NOYW1lPXtgcnNjaGVkLWNoaXAgJHtkcmFmdC5zY2hlZHVsZS5tb2RlID09PSAnd2luZG93JyAmJiBkcmFmdC5zY2hlZHVsZS5kYXlzT2ZXZWVrLmluY2x1ZGVzKGRheSkgPyAnc2VsZWN0ZWQnIDogJyd9YH1cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIG9uQ2xpY2s9eygpID0+XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIHNldERyYWZ0KHtcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAuLi5kcmFmdCxcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICBzY2hlZHVsZToge1xuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgLi4uKGRyYWZ0LnNjaGVkdWxlIGFzIFdpbmRvd1NjaGVkdWxlUnVsZSksXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICBkYXlzT2ZXZWVrOiB0b2dnbGVXZWVrZGF5KChkcmFmdC5zY2hlZHVsZSBhcyBXaW5kb3dTY2hlZHVsZVJ1bGUpLmRheXNPZldlZWssIGRheSksXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgfSxcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgfSlcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICA+XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICB7bGFiZWx9XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgICAgICAgICAgICAgICAgICkpfVxuICAgICAgICAgICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgICAgICAgIDwvPlxuICAgICAgICAgICAgICAgICAgKX1cblxuICAgICAgICAgICAgICAgICAge2RyYWZ0LnNjaGVkdWxlLm1vZGUgPT09ICdpbnRlcnZhbCcgJiYgKFxuICAgICAgICAgICAgICAgICAgICA8PlxuICAgICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVwicnNjaGVkLXJvd1wiPlxuICAgICAgICAgICAgICAgICAgICAgICAgPHNwYW4gY2xhc3NOYW1lPVwicnNjaGVkLWxhYmVsXCI+XHU5NjhGXHU2NzNBXHU5NUY0XHU5Njk0XHU4MzAzXHU1NkY0PC9zcGFuPlxuICAgICAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJyc2NoZWQtaW5saW5lXCI+XG4gICAgICAgICAgICAgICAgICAgICAgICAgIDxpbnB1dFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIGNsYXNzTmFtZT1cInJzY2hlZC1pbnB1dFwiXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgc3R5bGU9e3sgd2lkdGg6IDk1IH19XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgdHlwZT1cIm51bWJlclwiXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgbWluPXsxfVxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIHZhbHVlPXtNYXRoLm1heCgxLCBNYXRoLnJvdW5kKGRyYWZ0LnNjaGVkdWxlLm1pbkludGVydmFsU2VjIC8gdW5pdEZhY3RvcikpfVxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIG9uQ2hhbmdlPXsoZSkgPT4ge1xuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgY29uc3QgbWluU2VjID0gTWF0aC5tYXgoNSwgTWF0aC5yb3VuZCgoTnVtYmVyKGUudGFyZ2V0LnZhbHVlKSB8fCAxKSAqIHVuaXRGYWN0b3IpKTtcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIGNvbnN0IGN1ciA9IGRyYWZ0LnNjaGVkdWxlIGFzIEludGVydmFsU2NoZWR1bGVSdWxlO1xuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgc2V0RHJhZnQoe1xuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAuLi5kcmFmdCxcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgc2NoZWR1bGU6IHtcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAuLi5jdXIsXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgbWluSW50ZXJ2YWxTZWM6IG1pblNlYyxcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICBtYXhJbnRlcnZhbFNlYzogTWF0aC5tYXgobWluU2VjLCBjdXIubWF4SW50ZXJ2YWxTZWMpLFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICB9LFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgfSk7XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgfX1cbiAgICAgICAgICAgICAgICAgICAgICAgICAgLz5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgPHNwYW4+fjwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgPGlucHV0XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgY2xhc3NOYW1lPVwicnNjaGVkLWlucHV0XCJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBzdHlsZT17eyB3aWR0aDogOTUgfX1cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICB0eXBlPVwibnVtYmVyXCJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBtaW49ezF9XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgdmFsdWU9e01hdGgubWF4KDEsIE1hdGgucm91bmQoZHJhZnQuc2NoZWR1bGUubWF4SW50ZXJ2YWxTZWMgLyB1bml0RmFjdG9yKSl9XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgb25DaGFuZ2U9eyhlKSA9PiB7XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICBjb25zdCBjdXIgPSBkcmFmdC5zY2hlZHVsZSBhcyBJbnRlcnZhbFNjaGVkdWxlUnVsZTtcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIGNvbnN0IG1heFNlYyA9IE1hdGgubWF4KGN1ci5taW5JbnRlcnZhbFNlYywgTWF0aC5yb3VuZCgoTnVtYmVyKGUudGFyZ2V0LnZhbHVlKSB8fCAxKSAqIHVuaXRGYWN0b3IpKTtcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIHNldERyYWZ0KHtcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgLi4uZHJhZnQsXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIHNjaGVkdWxlOiB7IC4uLmN1ciwgbWF4SW50ZXJ2YWxTZWM6IG1heFNlYyB9LFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgfSk7XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgfX1cbiAgICAgICAgICAgICAgICAgICAgICAgICAgLz5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgPHNlbGVjdFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIGNsYXNzTmFtZT1cInJzY2hlZC1zZWxlY3RcIlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIHN0eWxlPXt7IHdpZHRoOiA4OCB9fVxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIHZhbHVlPXtpbnRlcnZhbFVuaXR9XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgb25DaGFuZ2U9eyhlKSA9PiBzZXRJbnRlcnZhbFVuaXQoZS50YXJnZXQudmFsdWUgYXMgJ3NlYycgfCAnbWluJyB8ICdob3VyJyl9XG4gICAgICAgICAgICAgICAgICAgICAgICAgID5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICA8b3B0aW9uIHZhbHVlPVwic2VjXCI+XHU3OUQyPC9vcHRpb24+XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgPG9wdGlvbiB2YWx1ZT1cIm1pblwiPlx1NTIwNlx1OTQ5Rjwvb3B0aW9uPlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIDxvcHRpb24gdmFsdWU9XCJob3VyXCI+XHU1QzBGXHU2NUY2PC9vcHRpb24+XG4gICAgICAgICAgICAgICAgICAgICAgICAgIDwvc2VsZWN0PlxuICAgICAgICAgICAgICAgICAgICAgICAgICA8c3BhbiBzdHlsZT17eyBmb250U2l6ZTogMTEsIG9wYWNpdHk6IDAuNyB9fT5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAoe2Zvcm1hdER1cmF0aW9uQ29tcGFjdChkcmFmdC5zY2hlZHVsZS5taW5JbnRlcnZhbFNlYyl9IH4ge2Zvcm1hdER1cmF0aW9uQ29tcGFjdChkcmFmdC5zY2hlZHVsZS5tYXhJbnRlcnZhbFNlYyl9KVxuICAgICAgICAgICAgICAgICAgICAgICAgICA8L3NwYW4+XG4gICAgICAgICAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cInJzY2hlZC1yb3dcIj5cbiAgICAgICAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzTmFtZT1cInJzY2hlZC1sYWJlbFwiPlx1NkQzQlx1OERDM1x1NjVGNlx1NkJCNVx1RkYwOFx1NTNFRlx1OTAwOVx1RkYwOTwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVwicnNjaGVkLWlubGluZVwiPlxuICAgICAgICAgICAgICAgICAgICAgICAgICA8aW5wdXRcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBjbGFzc05hbWU9XCJyc2NoZWQtaW5wdXRcIlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIHN0eWxlPXt7IHdpZHRoOiAxMzAgfX1cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICB0eXBlPVwidGltZVwiXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgdmFsdWU9e2RyYWZ0LnNjaGVkdWxlLmFjdGl2ZVN0YXJ0VGltZSB8fCAnJ31cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBvbkNoYW5nZT17KGUpID0+XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICBzZXREcmFmdCh7XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIC4uLmRyYWZ0LFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICBzY2hlZHVsZToge1xuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIC4uLihkcmFmdC5zY2hlZHVsZSBhcyBJbnRlcnZhbFNjaGVkdWxlUnVsZSksXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgYWN0aXZlU3RhcnRUaW1lOiBlLnRhcmdldC52YWx1ZSB8fCB1bmRlZmluZWQsXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIH0sXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICB9KVxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICAgICAgICAgICAgLz5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgPHNwYW4+XHU4MUYzPC9zcGFuPlxuICAgICAgICAgICAgICAgICAgICAgICAgICA8aW5wdXRcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBjbGFzc05hbWU9XCJyc2NoZWQtaW5wdXRcIlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIHN0eWxlPXt7IHdpZHRoOiAxMzAgfX1cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICB0eXBlPVwidGltZVwiXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgdmFsdWU9e2RyYWZ0LnNjaGVkdWxlLmFjdGl2ZUVuZFRpbWUgfHwgJyd9XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgb25DaGFuZ2U9eyhlKSA9PlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgc2V0RHJhZnQoe1xuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAuLi5kcmFmdCxcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgc2NoZWR1bGU6IHtcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAuLi4oZHJhZnQuc2NoZWR1bGUgYXMgSW50ZXJ2YWxTY2hlZHVsZVJ1bGUpLFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIGFjdGl2ZUVuZFRpbWU6IGUudGFyZ2V0LnZhbHVlIHx8IHVuZGVmaW5lZCxcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgfSxcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIH0pXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgICAgICAgICAgICAvPlxuICAgICAgICAgICAgICAgICAgICAgICAgICA8YnV0dG9uXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgdHlwZT1cImJ1dHRvblwiXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgY2xhc3NOYW1lPVwicnNjaGVkLWJ0blwiXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgb25DbGljaz17KCkgPT5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIHNldERyYWZ0KHtcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgLi4uZHJhZnQsXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIHNjaGVkdWxlOiB7XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgLi4uKGRyYWZ0LnNjaGVkdWxlIGFzIEludGVydmFsU2NoZWR1bGVSdWxlKSxcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICBhY3RpdmVTdGFydFRpbWU6IHVuZGVmaW5lZCxcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICBhY3RpdmVFbmRUaW1lOiB1bmRlZmluZWQsXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIH0sXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICB9KVxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICAgICAgICAgICAgPlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIFx1NTE2OFx1NTkyOVx1OEZEMFx1ODg0Q1xuICAgICAgICAgICAgICAgICAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVwicnNjaGVkLXJvd1wiPlxuICAgICAgICAgICAgICAgICAgICAgICAgPHNwYW4gY2xhc3NOYW1lPVwicnNjaGVkLWxhYmVsXCI+XHU2RDNCXHU4REMzXHU2NjFGXHU2NzFGPC9zcGFuPlxuICAgICAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJyc2NoZWQtaW5saW5lXCI+XG4gICAgICAgICAgICAgICAgICAgICAgICAgIDxidXR0b25cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICB0eXBlPVwiYnV0dG9uXCJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBjbGFzc05hbWU9e2Byc2NoZWQtY2hpcCAke2RyYWZ0LnNjaGVkdWxlLmFjdGl2ZURheXNPZldlZWsubGVuZ3RoID09PSAwID8gJ3NlbGVjdGVkJyA6ICcnfWB9XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgb25DbGljaz17KCkgPT5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIHNldERyYWZ0KHtcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgLi4uZHJhZnQsXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIHNjaGVkdWxlOiB7IC4uLihkcmFmdC5zY2hlZHVsZSBhcyBJbnRlcnZhbFNjaGVkdWxlUnVsZSksIGFjdGl2ZURheXNPZldlZWs6IFtdIH0sXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICB9KVxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICAgICAgICAgICAgPlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIFx1NkJDRlx1NTkyOVxuICAgICAgICAgICAgICAgICAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICAgICAgICAgICAgICAgICAge1dFRUtEQVlfTEFCRUxTLm1hcCgoeyBkYXksIGxhYmVsIH0pID0+IChcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICA8YnV0dG9uXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICBrZXk9e2RheX1cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIHR5cGU9XCJidXR0b25cIlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgY2xhc3NOYW1lPXtgcnNjaGVkLWNoaXAgJHtkcmFmdC5zY2hlZHVsZS5tb2RlID09PSAnaW50ZXJ2YWwnICYmIGRyYWZ0LnNjaGVkdWxlLmFjdGl2ZURheXNPZldlZWsuaW5jbHVkZXMoZGF5KSA/ICdzZWxlY3RlZCcgOiAnJ31gfVxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgb25DbGljaz17KCkgPT5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgc2V0RHJhZnQoe1xuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIC4uLmRyYWZ0LFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIHNjaGVkdWxlOiB7XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAuLi4oZHJhZnQuc2NoZWR1bGUgYXMgSW50ZXJ2YWxTY2hlZHVsZVJ1bGUpLFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgYWN0aXZlRGF5c09mV2VlazogdG9nZ2xlV2Vla2RheShcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgKGRyYWZ0LnNjaGVkdWxlIGFzIEludGVydmFsU2NoZWR1bGVSdWxlKS5hY3RpdmVEYXlzT2ZXZWVrLFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICBkYXksXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICApLFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIH0sXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIH0pXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgPlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAge2xhYmVsfVxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgICAgICAgICAgICAgICAgICApKX1cbiAgICAgICAgICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICAgICAgICA8Lz5cbiAgICAgICAgICAgICAgICAgICl9XG5cbiAgICAgICAgICAgICAgICAgIHtkcmFmdC5zY2hlZHVsZS5tb2RlID09PSAnaml0dGVyJyAmJiAoXG4gICAgICAgICAgICAgICAgICAgIDw+XG4gICAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJyc2NoZWQtcm93XCI+XG4gICAgICAgICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzc05hbWU9XCJyc2NoZWQtbGFiZWxcIj5cdTU3RkFcdTUxQzZcdTY1RjZcdTk1RjQ8L3NwYW4+XG4gICAgICAgICAgICAgICAgICAgICAgICA8aW5wdXRcbiAgICAgICAgICAgICAgICAgICAgICAgICAgY2xhc3NOYW1lPVwicnNjaGVkLWlucHV0XCJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgc3R5bGU9e3sgd2lkdGg6IDE0MCB9fVxuICAgICAgICAgICAgICAgICAgICAgICAgICB0eXBlPVwidGltZVwiXG4gICAgICAgICAgICAgICAgICAgICAgICAgIHZhbHVlPXtkcmFmdC5zY2hlZHVsZS5iYXNlVGltZX1cbiAgICAgICAgICAgICAgICAgICAgICAgICAgb25DaGFuZ2U9eyhlKSA9PlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIHNldERyYWZ0KHtcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIC4uLmRyYWZ0LFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgc2NoZWR1bGU6IHsgLi4uKGRyYWZ0LnNjaGVkdWxlIGFzIEppdHRlclNjaGVkdWxlUnVsZSksIGJhc2VUaW1lOiBlLnRhcmdldC52YWx1ZSB9LFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIH0pXG4gICAgICAgICAgICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICAgICAgICAgIC8+XG4gICAgICAgICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJyc2NoZWQtcm93XCI+XG4gICAgICAgICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzc05hbWU9XCJyc2NoZWQtbGFiZWxcIj5cdTk2OEZcdTY3M0FcdTYyOTZcdTUyQThcdUZGMDhcdTUyMDZcdTk0OUZcdUZGMDk8L3NwYW4+XG4gICAgICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cInJzY2hlZC1pbmxpbmVcIj5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgPGlucHV0XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgY2xhc3NOYW1lPVwicnNjaGVkLWlucHV0XCJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBzdHlsZT17eyB3aWR0aDogMTAwIH19XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgdHlwZT1cIm51bWJlclwiXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgbWluPXstNzIwfVxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIG1heD17NzIwfVxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIHZhbHVlPXtNYXRoLnJvdW5kKGRyYWZ0LnNjaGVkdWxlLm1pbk9mZnNldFNlYyAvIDYwKX1cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBvbkNoYW5nZT17KGUpID0+IHtcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIGNvbnN0IGN1ciA9IGRyYWZ0LnNjaGVkdWxlIGFzIEppdHRlclNjaGVkdWxlUnVsZTtcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIGNvbnN0IG1pbk9mZiA9IE1hdGgucm91bmQoKE51bWJlcihlLnRhcmdldC52YWx1ZSkgfHwgMCkgKiA2MCk7XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICBzZXREcmFmdCh7XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIC4uLmRyYWZ0LFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICBzY2hlZHVsZToge1xuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIC4uLmN1cixcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICBtaW5PZmZzZXRTZWM6IG1pbk9mZixcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICBtYXhPZmZzZXRTZWM6IE1hdGgubWF4KG1pbk9mZiwgY3VyLm1heE9mZnNldFNlYyksXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIH0sXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICB9KTtcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICB9fVxuICAgICAgICAgICAgICAgICAgICAgICAgICAvPlxuICAgICAgICAgICAgICAgICAgICAgICAgICA8c3Bhbj5+PC9zcGFuPlxuICAgICAgICAgICAgICAgICAgICAgICAgICA8aW5wdXRcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBjbGFzc05hbWU9XCJyc2NoZWQtaW5wdXRcIlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIHN0eWxlPXt7IHdpZHRoOiAxMDAgfX1cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICB0eXBlPVwibnVtYmVyXCJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBtaW49ey03MjB9XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgbWF4PXs3MjB9XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgdmFsdWU9e01hdGgucm91bmQoZHJhZnQuc2NoZWR1bGUubWF4T2Zmc2V0U2VjIC8gNjApfVxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIG9uQ2hhbmdlPXsoZSkgPT4ge1xuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgY29uc3QgY3VyID0gZHJhZnQuc2NoZWR1bGUgYXMgSml0dGVyU2NoZWR1bGVSdWxlO1xuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgY29uc3QgbWF4T2ZmID0gTWF0aC5tYXgoY3VyLm1pbk9mZnNldFNlYywgTWF0aC5yb3VuZCgoTnVtYmVyKGUudGFyZ2V0LnZhbHVlKSB8fCAwKSAqIDYwKSk7XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICBzZXREcmFmdCh7XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIC4uLmRyYWZ0LFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICBzY2hlZHVsZTogeyAuLi5jdXIsIG1heE9mZnNldFNlYzogbWF4T2ZmIH0sXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICB9KTtcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICB9fVxuICAgICAgICAgICAgICAgICAgICAgICAgICAvPlxuICAgICAgICAgICAgICAgICAgICAgICAgICA8c3BhbiBzdHlsZT17eyBmb250U2l6ZTogMTEsIG9wYWNpdHk6IDAuNjggfX0+XHVGRjA4XHU2NTJGXHU2MzAxXHU4RDFGXHU2NTcwXHU2M0QwXHU1MjREXHVGRjBDXHU0RjhCXHU1OTgyIC0xMCB+ICszMCBcdTUyMDZcdTk0OUZcdUZGMDk8L3NwYW4+XG4gICAgICAgICAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cInJzY2hlZC1yb3dcIj5cbiAgICAgICAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzTmFtZT1cInJzY2hlZC1sYWJlbFwiPlx1OTFDRFx1NTkwRFx1NjYxRlx1NjcxRjwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVwicnNjaGVkLWlubGluZVwiPlxuICAgICAgICAgICAgICAgICAgICAgICAgICA8YnV0dG9uXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgdHlwZT1cImJ1dHRvblwiXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgY2xhc3NOYW1lPXtgcnNjaGVkLWNoaXAgJHtkcmFmdC5zY2hlZHVsZS5kYXlzT2ZXZWVrLmxlbmd0aCA9PT0gMCA/ICdzZWxlY3RlZCcgOiAnJ31gfVxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIG9uQ2xpY2s9eygpID0+XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICBzZXREcmFmdCh7XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIC4uLmRyYWZ0LFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICBzY2hlZHVsZTogeyAuLi4oZHJhZnQuc2NoZWR1bGUgYXMgSml0dGVyU2NoZWR1bGVSdWxlKSwgZGF5c09mV2VlazogW10gfSxcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIH0pXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgICAgICAgICAgICA+XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgXHU2QkNGXHU1OTI5XG4gICAgICAgICAgICAgICAgICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgICAgICAgICAgICAgICAgICA8YnV0dG9uXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgdHlwZT1cImJ1dHRvblwiXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgY2xhc3NOYW1lPVwicnNjaGVkLWNoaXBcIlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIG9uQ2xpY2s9eygpID0+XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICBzZXREcmFmdCh7XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIC4uLmRyYWZ0LFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICBzY2hlZHVsZTogeyAuLi4oZHJhZnQuc2NoZWR1bGUgYXMgSml0dGVyU2NoZWR1bGVSdWxlKSwgZGF5c09mV2VlazogWzEsIDIsIDMsIDQsIDVdIH0sXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICB9KVxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICAgICAgICAgICAgPlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIFx1NURFNVx1NEY1Q1x1NjVFNVxuICAgICAgICAgICAgICAgICAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICAgICAgICAgICAgICAgICAge1dFRUtEQVlfTEFCRUxTLm1hcCgoeyBkYXksIGxhYmVsIH0pID0+IChcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICA8YnV0dG9uXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICBrZXk9e2RheX1cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIHR5cGU9XCJidXR0b25cIlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgY2xhc3NOYW1lPXtgcnNjaGVkLWNoaXAgJHtkcmFmdC5zY2hlZHVsZS5tb2RlID09PSAnaml0dGVyJyAmJiBkcmFmdC5zY2hlZHVsZS5kYXlzT2ZXZWVrLmluY2x1ZGVzKGRheSkgPyAnc2VsZWN0ZWQnIDogJyd9YH1cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIG9uQ2xpY2s9eygpID0+XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIHNldERyYWZ0KHtcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAuLi5kcmFmdCxcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICBzY2hlZHVsZToge1xuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgLi4uKGRyYWZ0LnNjaGVkdWxlIGFzIEppdHRlclNjaGVkdWxlUnVsZSksXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICBkYXlzT2ZXZWVrOiB0b2dnbGVXZWVrZGF5KChkcmFmdC5zY2hlZHVsZSBhcyBKaXR0ZXJTY2hlZHVsZVJ1bGUpLmRheXNPZldlZWssIGRheSksXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgfSxcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgfSlcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICA+XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICB7bGFiZWx9XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgICAgICAgICAgICAgICAgICkpfVxuICAgICAgICAgICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgICAgICAgIDwvPlxuICAgICAgICAgICAgICAgICAgKX1cblxuICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJyc2NoZWQtcm93XCI+XG4gICAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzTmFtZT1cInJzY2hlZC1sYWJlbFwiPlx1OTY4Rlx1NjczQVx1NjJCRFx1NjgzN1x1OTg4NFx1ODlDODwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgICAgPGRpdiBzdHlsZT17eyBkaXNwbGF5OiAnZmxleCcsIGZsZXhEaXJlY3Rpb246ICdjb2x1bW4nLCBnYXA6IDYgfX0+XG4gICAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJyc2NoZWQtaW5saW5lXCI+XG4gICAgICAgICAgICAgICAgICAgICAgICA8YnV0dG9uXG4gICAgICAgICAgICAgICAgICAgICAgICAgIHR5cGU9XCJidXR0b25cIlxuICAgICAgICAgICAgICAgICAgICAgICAgICBjbGFzc05hbWU9XCJyc2NoZWQtYnRuXCJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgb25DbGljaz17KCkgPT4gdm9pZCBydW5QcmV2aWV3KGRyYWZ0LnNjaGVkdWxlLCBkcmFmdC50aW1lem9uZSl9XG4gICAgICAgICAgICAgICAgICAgICAgICA+XG4gICAgICAgICAgICAgICAgICAgICAgICAgIFx1RDgzQ1x1REZCMiBcdTkxQ0RcdTY1QjBcdTZBMjFcdTYyREZcdTY3MkFcdTY3NjUgNSBcdTZCMjFcdTk2OEZcdTY3M0FcdTg5RTZcdTUzRDFcbiAgICAgICAgICAgICAgICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgICAgICAgICAgICAgICAgPHNwYW4gc3R5bGU9e3sgZm9udFNpemU6IDExLCBvcGFjaXR5OiAwLjcgfX0+XG4gICAgICAgICAgICAgICAgICAgICAgICAgIFx1ODlDNFx1NTIxOVx1RkYxQXtkZXNjcmliZVNjaGVkdWxlUnVsZShkcmFmdC5zY2hlZHVsZSwgJ3poJyl9XG4gICAgICAgICAgICAgICAgICAgICAgICA8L3NwYW4+XG4gICAgICAgICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgICAgICAgICAge3ByZXZpZXdSdW5zLmxlbmd0aCA+IDAgJiYgKFxuICAgICAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJyc2NoZWQtcHJldmlldy1saXN0XCI+XG4gICAgICAgICAgICAgICAgICAgICAgICAgIHtwcmV2aWV3UnVucy5tYXAoKHIsIGkpID0+IChcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICA8ZGl2IGtleT17YCR7ci50aW1lc3RhbXB9LSR7aX1gfT5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICN7aSArIDF9IFx1MDBCNyB7ci5sb2NhbExhYmVsfVxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICAgICAgICAgICAgICApKX1cbiAgICAgICAgICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICAgICAgICAgICl9XG4gICAgICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgICAgICAgICAgIDxociBzdHlsZT17eyBib3JkZXI6IDAsIGJvcmRlclRvcDogJzFweCBzb2xpZCByZ2JhKDEyOCwxMjgsMTI4LDAuMTgpJywgd2lkdGg6ICcxMDAlJyB9fSAvPlxuXG4gICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cInJzY2hlZC1yb3dcIj5cbiAgICAgICAgICAgICAgICAgICAgPHNwYW4gY2xhc3NOYW1lPVwicnNjaGVkLWxhYmVsXCI+XHU2MjY3XHU4ODRDXHU3NkVFXHU2ODA3XHU3QzdCXHU1NzhCPC9zcGFuPlxuICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cInJzY2hlZC1pbmxpbmVcIj5cbiAgICAgICAgICAgICAgICAgICAgICA8YnV0dG9uXG4gICAgICAgICAgICAgICAgICAgICAgICB0eXBlPVwiYnV0dG9uXCJcbiAgICAgICAgICAgICAgICAgICAgICAgIGNsYXNzTmFtZT17YHJzY2hlZC1jaGlwICR7ZHJhZnQudGFyZ2V0LmtpbmQgPT09ICdhZ2VudCcgPyAnc2VsZWN0ZWQnIDogJyd9YH1cbiAgICAgICAgICAgICAgICAgICAgICAgIG9uQ2xpY2s9eygpID0+IHN3aXRjaFRhcmdldEtpbmQoJ2FnZW50Jyl9XG4gICAgICAgICAgICAgICAgICAgICAgPlxuICAgICAgICAgICAgICAgICAgICAgICAgXHVEODNFXHVERDE2IFx1ODlFNlx1NTNEMSBEU0ggQWdlbnRcbiAgICAgICAgICAgICAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICAgICAgICAgICAgICA8YnV0dG9uXG4gICAgICAgICAgICAgICAgICAgICAgICB0eXBlPVwiYnV0dG9uXCJcbiAgICAgICAgICAgICAgICAgICAgICAgIGNsYXNzTmFtZT17YHJzY2hlZC1jaGlwICR7ZHJhZnQudGFyZ2V0LmtpbmQgPT09ICdjb21tYW5kJyA/ICdzZWxlY3RlZCcgOiAnJ31gfVxuICAgICAgICAgICAgICAgICAgICAgICAgb25DbGljaz17KCkgPT4gc3dpdGNoVGFyZ2V0S2luZCgnY29tbWFuZCcpfVxuICAgICAgICAgICAgICAgICAgICAgID5cbiAgICAgICAgICAgICAgICAgICAgICAgIFx1RDgzRFx1RENCQiBcdTYyNjdcdTg4NENcdTY3MkNcdTU3MzBcdTU0N0RcdTRFRTRcbiAgICAgICAgICAgICAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgICAgICAgICAge2RyYWZ0LnRhcmdldC5raW5kID09PSAnYWdlbnQnID8gKFxuICAgICAgICAgICAgICAgICAgICA8PlxuICAgICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVwicnNjaGVkLXJvd1wiPlxuICAgICAgICAgICAgICAgICAgICAgICAgPHNwYW4gY2xhc3NOYW1lPVwicnNjaGVkLWxhYmVsXCI+UHJvbXB0IFx1NjMwN1x1NEVFNCAqPC9zcGFuPlxuICAgICAgICAgICAgICAgICAgICAgICAgPGRpdiBzdHlsZT17eyBkaXNwbGF5OiAnZmxleCcsIGZsZXhEaXJlY3Rpb246ICdjb2x1bW4nLCBnYXA6IDYgfX0+XG4gICAgICAgICAgICAgICAgICAgICAgICAgIDx0ZXh0YXJlYVxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIGNsYXNzTmFtZT1cInJzY2hlZC10ZXh0YXJlYVwiXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgcGxhY2Vob2xkZXI9XCJcdThGOTNcdTUxNjVcdTUyMzBcdThGQkVcdTk2OEZcdTY3M0FcdTY1RjZcdTk1RjRcdTU0MEVcdTUzRDFcdTdFRDkgQWdlbnQgXHU3Njg0XHU2MzA3XHU0RUU0Li4uXCJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICB2YWx1ZT17ZHJhZnQudGFyZ2V0LnByb21wdH1cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBvbkNoYW5nZT17KGUpID0+IHBhdGNoQWdlbnRUYXJnZXQoeyBwcm9tcHQ6IGUudGFyZ2V0LnZhbHVlIH0pfVxuICAgICAgICAgICAgICAgICAgICAgICAgICAvPlxuICAgICAgICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cInJzY2hlZC1pbmxpbmVcIiBzdHlsZT17eyBmb250U2l6ZTogMTEsIG9wYWNpdHk6IDAuNzIgfX0+XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgPHNwYW4+XHU1M0VGXHU3NTI4XHU1M0Q4XHU5MUNGXHVGRjFBPC9zcGFuPlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIHtbJ3t7bm93fX0nLCAne3tkYXRlfX0nLCAne3t0aW1lfX0nLCAne3t0YXNrLm5hbWV9fScsICd7e3J1bkNvdW50fX0nXS5tYXAoKHYpID0+IChcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIDxidXR0b25cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAga2V5PXt2fVxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICB0eXBlPVwiYnV0dG9uXCJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgY2xhc3NOYW1lPVwicnNjaGVkLWNoaXBcIlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICBzdHlsZT17eyBmb250U2l6ZTogMTEsIHBhZGRpbmc6ICcycHggN3B4JyB9fVxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICBvbkNsaWNrPXsoKSA9PlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIHBhdGNoQWdlbnRUYXJnZXQoe1xuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgcHJvbXB0OiBgJHtkcmFmdC50YXJnZXQua2luZCA9PT0gJ2FnZW50JyA/IGRyYWZ0LnRhcmdldC5wcm9tcHQgOiAnJ30ke3Z9YCxcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICB9KVxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICA+XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIHt2fVxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgKSl9XG4gICAgICAgICAgICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgICAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cInJzY2hlZC1yb3dcIj5cbiAgICAgICAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzTmFtZT1cInJzY2hlZC1sYWJlbFwiPlx1NEYxQVx1OEJERFx1NkEyMVx1NUYwRjwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVwicnNjaGVkLWlubGluZVwiPlxuICAgICAgICAgICAgICAgICAgICAgICAgICA8c2VsZWN0XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgY2xhc3NOYW1lPVwicnNjaGVkLXNlbGVjdFwiXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgc3R5bGU9e3sgd2lkdGg6IDIwMCB9fVxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIHZhbHVlPXtkcmFmdC50YXJnZXQuc2Vzc2lvbk1vZGV9XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgb25DaGFuZ2U9eyhlKSA9PlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgcGF0Y2hBZ2VudFRhcmdldCh7XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIHNlc3Npb25Nb2RlOiBlLnRhcmdldC52YWx1ZSA9PT0gJ3JldXNlJyA/ICdyZXVzZScgOiAnbmV3JyxcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIH0pXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgICAgICAgICAgICA+XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgPG9wdGlvbiB2YWx1ZT1cIm5ld1wiPlx1NkJDRlx1NkIyMVx1NjVCMFx1NUVGQVx1NzJFQ1x1N0FDQlx1NEYxQVx1OEJERDwvb3B0aW9uPlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIDxvcHRpb24gdmFsdWU9XCJyZXVzZVwiPlx1NTkwRFx1NzUyOFx1NTZGQVx1NUI5QVx1NEYxQVx1OEJERFx1RkYwOFx1NTNFRlx1ODA1NFx1NTJBOCBJTSBcdTYzQThcdTkwMDFcdUZGMDk8L29wdGlvbj5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgPC9zZWxlY3Q+XG4gICAgICAgICAgICAgICAgICAgICAgICAgIHtkcmFmdC50YXJnZXQuc2Vzc2lvbk1vZGUgPT09ICdyZXVzZScgJiYgKFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIDxpbnB1dFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgY2xhc3NOYW1lPVwicnNjaGVkLWlucHV0XCJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIHN0eWxlPXt7IGZsZXg6IDEsIG1pbldpZHRoOiAyMDAgfX1cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIHBsYWNlaG9sZGVyPVwiXHU1M0VGXHU5MDA5XHVGRjFBXHU1ODZCXHU1MTk5XHU1REYyXHU2NzA5IFNlc3Npb24gSURcdUZGMDhcdTc1NTlcdTdBN0FcdTUyMTlcdTgxRUFcdTUyQThcdTUyMUJcdTVFRkFcdTVFNzZcdTYzMDFcdTRFNDVcdTU5MERcdTc1MjhcdUZGMDlcIlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgdmFsdWU9e2RyYWZ0LnRhcmdldC50YXJnZXRTZXNzaW9uSWQgfHwgJyd9XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICBvbkNoYW5nZT17KGUpID0+IHBhdGNoQWdlbnRUYXJnZXQoeyB0YXJnZXRTZXNzaW9uSWQ6IGUudGFyZ2V0LnZhbHVlIH0pfVxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIC8+XG4gICAgICAgICAgICAgICAgICAgICAgICAgICl9XG4gICAgICAgICAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVwicnNjaGVkLXJvd1wiPlxuICAgICAgICAgICAgICAgICAgICAgICAgPHNwYW4gY2xhc3NOYW1lPVwicnNjaGVkLWxhYmVsXCI+XHU1REU1XHU0RjVDXHU1MzNBXHU3NkVFXHU1RjU1PC9zcGFuPlxuICAgICAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJyc2NoZWQtaW5saW5lXCI+XG4gICAgICAgICAgICAgICAgICAgICAgICAgIHtzdGF0ZSAmJiBzdGF0ZS53b3Jrc3BhY2VzLmxlbmd0aCA+IDAgJiYgKFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIDxzZWxlY3RcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIGNsYXNzTmFtZT1cInJzY2hlZC1zZWxlY3RcIlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgc3R5bGU9e3sgd2lkdGg6IDIyMCB9fVxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgdmFsdWU9e1xuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICBzdGF0ZS53b3Jrc3BhY2VzLnNvbWUoKHcpID0+IHcucGF0aCA9PT0gKGRyYWZ0LnRhcmdldC5raW5kID09PSAnYWdlbnQnID8gZHJhZnQudGFyZ2V0LndvcmtzcGFjZVBhdGggOiAnJykpXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgPyBkcmFmdC50YXJnZXQud29ya3NwYWNlUGF0aFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIDogJydcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIG9uQ2hhbmdlPXsoZSkgPT4ge1xuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICBpZiAoZS50YXJnZXQudmFsdWUpIHtcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICBwYXRjaEFnZW50VGFyZ2V0KHsgd29ya3NwYWNlUGF0aDogZS50YXJnZXQudmFsdWUgfSk7XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIH19XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgPlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgPG9wdGlvbiB2YWx1ZT1cIlwiPlx1OTAwOVx1NjJFOVx1NURGMlx1NjcwOVx1NURFNVx1NEY1Q1x1NTMzQS4uLjwvb3B0aW9uPlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAge3N0YXRlLndvcmtzcGFjZXMubWFwKCh3KSA9PiAoXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIDxvcHRpb24ga2V5PXt3LmlkfSB2YWx1ZT17dy5wYXRofT5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICB7dy50aXRsZSA/IGAke3cudGl0bGV9ICgke3cucGF0aH0pYCA6IHcucGF0aH1cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgPC9vcHRpb24+XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICApKX1cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICA8L3NlbGVjdD5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgKX1cbiAgICAgICAgICAgICAgICAgICAgICAgICAgPGlucHV0XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgY2xhc3NOYW1lPVwicnNjaGVkLWlucHV0XCJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBzdHlsZT17eyBmbGV4OiAxLCBtaW5XaWR0aDogMTgwIH19XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgcGxhY2Vob2xkZXI9XCJcdTc1NTlcdTdBN0FcdTUyMTlcdTRGN0ZcdTc1MjhcdTUxNjhcdTVDNDBcdTlFRDhcdThCQTRcdTVERTVcdTRGNUNcdTUzM0FcIlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIHZhbHVlPXtkcmFmdC50YXJnZXQud29ya3NwYWNlUGF0aCB8fCAnJ31cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBvbkNoYW5nZT17KGUpID0+IHBhdGNoQWdlbnRUYXJnZXQoeyB3b3Jrc3BhY2VQYXRoOiBlLnRhcmdldC52YWx1ZSB9KX1cbiAgICAgICAgICAgICAgICAgICAgICAgICAgLz5cbiAgICAgICAgICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICAgICAgICAgIDwvZGl2PlxuXG4gICAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJyc2NoZWQtcm93XCI+XG4gICAgICAgICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzc05hbWU9XCJyc2NoZWQtbGFiZWxcIj5QcmVzZXQgLyBcdTZBMjFcdTU3OEJcdTg5ODZcdTc2RDY8L3NwYW4+XG4gICAgICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cInJzY2hlZC1pbmxpbmVcIj5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgPHNlbGVjdFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIGNsYXNzTmFtZT1cInJzY2hlZC1zZWxlY3RcIlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIHN0eWxlPXt7IHdpZHRoOiAxODAgfX1cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICB2YWx1ZT17ZHJhZnQudGFyZ2V0LnByZXNldElkIHx8ICcnfVxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIG9uQ2hhbmdlPXsoZSkgPT4gcGF0Y2hBZ2VudFRhcmdldCh7IHByZXNldElkOiBlLnRhcmdldC52YWx1ZSB9KX1cbiAgICAgICAgICAgICAgICAgICAgICAgICAgPlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIDxvcHRpb24gdmFsdWU9XCJcIj5cdTlFRDhcdThCQTQgQWdlbnQgUHJlc2V0PC9vcHRpb24+XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgeyhzdGF0ZT8ucHJlc2V0cyA/PyBbXSkubWFwKChwKSA9PiAoXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICA8b3B0aW9uIGtleT17cC5pZH0gdmFsdWU9e3AuaWR9PlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICB7cC5uYW1lIHx8IHAuaWR9XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICA8L29wdGlvbj5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICApKX1cbiAgICAgICAgICAgICAgICAgICAgICAgICAgPC9zZWxlY3Q+XG4gICAgICAgICAgICAgICAgICAgICAgICAgIDxpbnB1dFxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIGNsYXNzTmFtZT1cInJzY2hlZC1pbnB1dFwiXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgc3R5bGU9e3sgd2lkdGg6IDE1MCB9fVxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIHBsYWNlaG9sZGVyPVwiUHJvdmlkZXJcdUZGMDhcdTUzRUZcdTkwMDlcdUZGMDlcIlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIHZhbHVlPXtkcmFmdC50YXJnZXQucHJvdmlkZXIgfHwgJyd9XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgb25DaGFuZ2U9eyhlKSA9PiBwYXRjaEFnZW50VGFyZ2V0KHsgcHJvdmlkZXI6IGUudGFyZ2V0LnZhbHVlIH0pfVxuICAgICAgICAgICAgICAgICAgICAgICAgICAvPlxuICAgICAgICAgICAgICAgICAgICAgICAgICA8aW5wdXRcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBjbGFzc05hbWU9XCJyc2NoZWQtaW5wdXRcIlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIHN0eWxlPXt7IHdpZHRoOiAxNjAgfX1cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBwbGFjZWhvbGRlcj1cIk1vZGVsXHVGRjA4XHU1M0VGXHU5MDA5XHVGRjA5XCJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICB2YWx1ZT17ZHJhZnQudGFyZ2V0Lm1vZGVsIHx8ICcnfVxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIG9uQ2hhbmdlPXsoZSkgPT4gcGF0Y2hBZ2VudFRhcmdldCh7IG1vZGVsOiBlLnRhcmdldC52YWx1ZSB9KX1cbiAgICAgICAgICAgICAgICAgICAgICAgICAgLz5cbiAgICAgICAgICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICAgICAgICA8Lz5cbiAgICAgICAgICAgICAgICAgICkgOiAoXG4gICAgICAgICAgICAgICAgICAgIDw+XG4gICAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJyc2NoZWQtcm93XCI+XG4gICAgICAgICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzc05hbWU9XCJyc2NoZWQtbGFiZWxcIj5TaGVsbCBcdTU0N0RcdTRFRTQgKjwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgICAgICAgIDx0ZXh0YXJlYVxuICAgICAgICAgICAgICAgICAgICAgICAgICBjbGFzc05hbWU9XCJyc2NoZWQtdGV4dGFyZWFcIlxuICAgICAgICAgICAgICAgICAgICAgICAgICBwbGFjZWhvbGRlcj1cIlx1NEY4Qlx1NTk4Mlx1RkYxQXB5dGhvbiBzY3JpcHRzL3N5bmMucHkgLS1kYXRlIHt7ZGF0ZX19XCJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgdmFsdWU9e2RyYWZ0LnRhcmdldC5jb21tYW5kfVxuICAgICAgICAgICAgICAgICAgICAgICAgICBvbkNoYW5nZT17KGUpID0+IHBhdGNoQ29tbWFuZFRhcmdldCh7IGNvbW1hbmQ6IGUudGFyZ2V0LnZhbHVlIH0pfVxuICAgICAgICAgICAgICAgICAgICAgICAgLz5cbiAgICAgICAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cInJzY2hlZC1yb3dcIj5cbiAgICAgICAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzTmFtZT1cInJzY2hlZC1sYWJlbFwiPlx1NURFNVx1NEY1Q1x1NzZFRVx1NUY1NSAoY3dkKTwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgICAgICAgIDxpbnB1dFxuICAgICAgICAgICAgICAgICAgICAgICAgICBjbGFzc05hbWU9XCJyc2NoZWQtaW5wdXRcIlxuICAgICAgICAgICAgICAgICAgICAgICAgICBwbGFjZWhvbGRlcj1cIlx1NzU1OVx1N0E3QVx1NTIxOVx1NEY3Rlx1NzUyOFx1OUVEOFx1OEJBNFx1NURFNVx1NEY1Q1x1NTMzQVx1NjIxNlx1NUY1M1x1NTI0RFx1OEZEQlx1N0EwQlx1NzZFRVx1NUY1NVwiXG4gICAgICAgICAgICAgICAgICAgICAgICAgIHZhbHVlPXtkcmFmdC50YXJnZXQuY3dkIHx8ICcnfVxuICAgICAgICAgICAgICAgICAgICAgICAgICBvbkNoYW5nZT17KGUpID0+IHBhdGNoQ29tbWFuZFRhcmdldCh7IGN3ZDogZS50YXJnZXQudmFsdWUgfSl9XG4gICAgICAgICAgICAgICAgICAgICAgICAvPlxuICAgICAgICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICAgICAgICA8Lz5cbiAgICAgICAgICAgICAgICAgICl9XG5cbiAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVwicnNjaGVkLXJvd1wiPlxuICAgICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzc05hbWU9XCJyc2NoZWQtbGFiZWxcIj5cdTlBRDhcdTdFQTdcdThCQkVcdTdGNkU8L3NwYW4+XG4gICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVwicnNjaGVkLWlubGluZVwiPlxuICAgICAgICAgICAgICAgICAgICAgIDxzZWxlY3RcbiAgICAgICAgICAgICAgICAgICAgICAgIGNsYXNzTmFtZT1cInJzY2hlZC1zZWxlY3RcIlxuICAgICAgICAgICAgICAgICAgICAgICAgc3R5bGU9e3sgd2lkdGg6IDE3NSB9fVxuICAgICAgICAgICAgICAgICAgICAgICAgdmFsdWU9e2RyYWZ0LnRpbWV6b25lfVxuICAgICAgICAgICAgICAgICAgICAgICAgb25DaGFuZ2U9eyhlKSA9PiBzZXREcmFmdCh7IC4uLmRyYWZ0LCB0aW1lem9uZTogZS50YXJnZXQudmFsdWUgfSl9XG4gICAgICAgICAgICAgICAgICAgICAgPlxuICAgICAgICAgICAgICAgICAgICAgICAgeyFDT01NT05fVElNRVpPTkVTLmluY2x1ZGVzKGRyYWZ0LnRpbWV6b25lKSAmJiAoXG4gICAgICAgICAgICAgICAgICAgICAgICAgIDxvcHRpb24gdmFsdWU9e2RyYWZ0LnRpbWV6b25lfT57ZHJhZnQudGltZXpvbmV9PC9vcHRpb24+XG4gICAgICAgICAgICAgICAgICAgICAgICApfVxuICAgICAgICAgICAgICAgICAgICAgICAge0NPTU1PTl9USU1FWk9ORVMubWFwKCh0eikgPT4gKFxuICAgICAgICAgICAgICAgICAgICAgICAgICA8b3B0aW9uIGtleT17dHp9IHZhbHVlPXt0en0+XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAge3R6fVxuICAgICAgICAgICAgICAgICAgICAgICAgICA8L29wdGlvbj5cbiAgICAgICAgICAgICAgICAgICAgICAgICkpfVxuICAgICAgICAgICAgICAgICAgICAgIDwvc2VsZWN0PlxuICAgICAgICAgICAgICAgICAgICAgIDxzZWxlY3RcbiAgICAgICAgICAgICAgICAgICAgICAgIGNsYXNzTmFtZT1cInJzY2hlZC1zZWxlY3RcIlxuICAgICAgICAgICAgICAgICAgICAgICAgc3R5bGU9e3sgd2lkdGg6IDE3MCB9fVxuICAgICAgICAgICAgICAgICAgICAgICAgdmFsdWU9e2RyYWZ0Lm1pc2ZpcmVQb2xpY3l9XG4gICAgICAgICAgICAgICAgICAgICAgICBvbkNoYW5nZT17KGUpID0+XG4gICAgICAgICAgICAgICAgICAgICAgICAgIHNldERyYWZ0KHsgLi4uZHJhZnQsIG1pc2ZpcmVQb2xpY3k6IGUudGFyZ2V0LnZhbHVlIGFzIE1pc2ZpcmVQb2xpY3kgfSlcbiAgICAgICAgICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICAgICAgICA+XG4gICAgICAgICAgICAgICAgICAgICAgICA8b3B0aW9uIHZhbHVlPVwic2tpcFwiPlx1OTUxOVx1N0E5N1x1N0I1Nlx1NzU2NVx1RkYxQVx1OERGM1x1OEZDN1x1NUU3Nlx1OTFDRFx1NjJCRDwvb3B0aW9uPlxuICAgICAgICAgICAgICAgICAgICAgICAgPG9wdGlvbiB2YWx1ZT1cInJ1bl9vbmNlXCI+XHU5NTE5XHU3QTk3XHU3QjU2XHU3NTY1XHVGRjFBXHU4ODY1XHU4REQxXHU0RTAwXHU2QjIxPC9vcHRpb24+XG4gICAgICAgICAgICAgICAgICAgICAgPC9zZWxlY3Q+XG4gICAgICAgICAgICAgICAgICAgICAgPGlucHV0XG4gICAgICAgICAgICAgICAgICAgICAgICBjbGFzc05hbWU9XCJyc2NoZWQtaW5wdXRcIlxuICAgICAgICAgICAgICAgICAgICAgICAgc3R5bGU9e3sgd2lkdGg6IDExMCB9fVxuICAgICAgICAgICAgICAgICAgICAgICAgdHlwZT1cIm51bWJlclwiXG4gICAgICAgICAgICAgICAgICAgICAgICBtaW49ezV9XG4gICAgICAgICAgICAgICAgICAgICAgICBtYXg9ezcyMDB9XG4gICAgICAgICAgICAgICAgICAgICAgICB0aXRsZT1cIlx1OEQ4NVx1NjVGNlx1NjVGNlx1OTVGNFx1RkYwOFx1NzlEMlx1RkYwOVwiXG4gICAgICAgICAgICAgICAgICAgICAgICB2YWx1ZT17ZHJhZnQudGFyZ2V0LnRpbWVvdXRTZWN9XG4gICAgICAgICAgICAgICAgICAgICAgICBvbkNoYW5nZT17KGUpID0+XG4gICAgICAgICAgICAgICAgICAgICAgICAgIHNldERyYWZ0KHtcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAuLi5kcmFmdCxcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICB0YXJnZXQ6IHsgLi4uZHJhZnQudGFyZ2V0LCB0aW1lb3V0U2VjOiBOdW1iZXIoZS50YXJnZXQudmFsdWUpIHx8IDEyMCB9LFxuICAgICAgICAgICAgICAgICAgICAgICAgICB9KVxuICAgICAgICAgICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgICAgICAgIC8+XG4gICAgICAgICAgICAgICAgICAgICAgPHNwYW4gc3R5bGU9e3sgZm9udFNpemU6IDExLCBvcGFjaXR5OiAwLjcgfX0+XHU3OUQyXHU4RDg1XHU2NUY2PC9zcGFuPlxuICAgICAgICAgICAgICAgICAgICAgIDxpbnB1dFxuICAgICAgICAgICAgICAgICAgICAgICAgY2xhc3NOYW1lPVwicnNjaGVkLWlucHV0XCJcbiAgICAgICAgICAgICAgICAgICAgICAgIHN0eWxlPXt7IHdpZHRoOiAxMDAgfX1cbiAgICAgICAgICAgICAgICAgICAgICAgIHR5cGU9XCJudW1iZXJcIlxuICAgICAgICAgICAgICAgICAgICAgICAgbWluPXswfVxuICAgICAgICAgICAgICAgICAgICAgICAgdGl0bGU9XCJcdTY3MDBcdTU5MjdcdTYyNjdcdTg4NENcdTZCMjFcdTY1NzBcdUZGMDgwPVx1NjVFMFx1OTY1MFx1RkYwOVwiXG4gICAgICAgICAgICAgICAgICAgICAgICB2YWx1ZT17ZHJhZnQubWF4UnVuc31cbiAgICAgICAgICAgICAgICAgICAgICAgIG9uQ2hhbmdlPXsoZSkgPT4gc2V0RHJhZnQoeyAuLi5kcmFmdCwgbWF4UnVuczogTWF0aC5tYXgoMCwgTnVtYmVyKGUudGFyZ2V0LnZhbHVlKSB8fCAwKSB9KX1cbiAgICAgICAgICAgICAgICAgICAgICAvPlxuICAgICAgICAgICAgICAgICAgICAgIDxzcGFuIHN0eWxlPXt7IGZvbnRTaXplOiAxMSwgb3BhY2l0eTogMC43IH19Plx1NkIyMVx1NEUwQVx1OTY1MCgwXHU2NUUwXHU5NjUwKTwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJyc2NoZWQtYWN0aW9uc1wiIHN0eWxlPXt7IGp1c3RpZnlDb250ZW50OiAnZmxleC1lbmQnIH19PlxuICAgICAgICAgICAgICAgICAgICA8YnV0dG9uIGNsYXNzTmFtZT1cInJzY2hlZC1idG5cIiBvbkNsaWNrPXsoKSA9PiBzZXREcmFmdChudWxsKX0+XG4gICAgICAgICAgICAgICAgICAgICAgXHU1M0Q2XHU2RDg4XG4gICAgICAgICAgICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgICAgICAgICAgICA8YnV0dG9uIGNsYXNzTmFtZT1cInJzY2hlZC1idG4gcHJpbWFyeVwiIGRpc2FibGVkPXtzYXZpbmd9IG9uQ2xpY2s9e3NhdmVEcmFmdH0+XG4gICAgICAgICAgICAgICAgICAgICAge3NhdmluZyA/ICdcdTRGRERcdTVCNThcdTRFMkQuLi4nIDogZHJhZnQuZWRpdGluZ0lkID8gJ1x1NEZERFx1NUI1OFx1NEZFRVx1NjUzOScgOiAnXHU1MjFCXHU1RUZBXHU1RTc2XHU1NDJGXHU3NTI4J31cbiAgICAgICAgICAgICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgKX1cblxuICAgICAgICAgICAgICB7IXN0YXRlIHx8IHN0YXRlLnRhc2tzLmxlbmd0aCA9PT0gMCA/IChcbiAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cInJzY2hlZC1jYXJkXCIgc3R5bGU9e3sgYWxpZ25JdGVtczogJ2NlbnRlcicsIHBhZGRpbmc6ICczMnB4IDE2cHgnLCBvcGFjaXR5OiAwLjggfX0+XG4gICAgICAgICAgICAgICAgICA8ZGl2Plx1OEZEOFx1NkNBMVx1NjcwOVx1NEVGQlx1NEY1NVx1OTY4Rlx1NjczQVx1NUI5QVx1NjVGNlx1NEVGQlx1NTJBMVx1MzAwMjwvZGl2PlxuICAgICAgICAgICAgICAgICAgPGRpdiBzdHlsZT17eyBmb250U2l6ZTogMTIsIG9wYWNpdHk6IDAuNzIgfX0+XG4gICAgICAgICAgICAgICAgICAgIFx1NzBCOVx1NTFGQlx1NEUwQVx1NjVCOVx1MzAwQ1x1NjVCMFx1NUVGQVx1OTY4Rlx1NjczQVx1NUI5QVx1NjVGNlx1NEVGQlx1NTJBMVx1MzAwRFx1RkYwQ1x1NjIxNlx1NzZGNFx1NjNBNVx1NTcyOFx1NUJGOVx1OEJERFx1OTFDQ1x1OEJBOSBBZ2VudCBcdThDMDNcdTc1MjggPGNvZGU+cmFuZG9tX3NjaGVkdWxlX2NyZWF0ZTwvY29kZT4gXHU1REU1XHU1MTc3XHU1MjFCXHU1RUZBXHUzMDAyXG4gICAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgKSA6IChcbiAgICAgICAgICAgICAgICBzdGF0ZS50YXNrcy5tYXAoKHRhc2spID0+IHtcbiAgICAgICAgICAgICAgICAgIGNvbnN0IHJ1bm5pbmcgPSBhY3RpdmVUYXNrSWRzLmhhcyh0YXNrLmlkKTtcbiAgICAgICAgICAgICAgICAgIGNvbnN0IHNiID0gc3RhdHVzQmFkZ2UocnVubmluZyA/ICdydW5uaW5nJyA6IHRhc2subGFzdFN0YXR1cyk7XG4gICAgICAgICAgICAgICAgICByZXR1cm4gKFxuICAgICAgICAgICAgICAgICAgICA8ZGl2IGtleT17dGFzay5pZH0gY2xhc3NOYW1lPVwicnNjaGVkLWNhcmRcIiBzdHlsZT17eyBvcGFjaXR5OiB0YXNrLmVuYWJsZWQgPyAxIDogMC42OCB9fT5cbiAgICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cInJzY2hlZC10YXNrLXRvcFwiPlxuICAgICAgICAgICAgICAgICAgICAgICAgPGRpdj5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJyc2NoZWQtYmFkZ2VzXCIgc3R5bGU9e3sgbWFyZ2luQm90dG9tOiA0IH19PlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIDxzdHJvbmcgc3R5bGU9e3sgZm9udFNpemU6IDE0IH19Pnt0YXNrLm5hbWV9PC9zdHJvbmc+XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgPHNwYW4gY2xhc3NOYW1lPVwicnNjaGVkLWJhZGdlIGJyYW5kXCI+e21vZGVMYWJlbCh0YXNrLnNjaGVkdWxlLm1vZGUpfTwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzc05hbWU9XCJyc2NoZWQtYmFkZ2VcIj5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIHt0YXNrLnRhcmdldC5raW5kID09PSAnYWdlbnQnID8gJ1x1RDgzRVx1REQxNiBEU0ggQWdlbnQnIDogJ1x1RDgzRFx1RENCQiBcdTY3MkNcdTU3MzBcdTU0N0RcdTRFRTQnfVxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIDwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzc05hbWU9e2Byc2NoZWQtYmFkZ2UgJHtzYi5jbHN9YH0+e3NiLnRleHR9PC9zcGFuPlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIHshdGFzay5lbmFibGVkICYmIDxzcGFuIGNsYXNzTmFtZT1cInJzY2hlZC1iYWRnZSB3YXJuXCI+XHU1REYyXHU1MDVDXHU3NTI4PC9zcGFuPn1cbiAgICAgICAgICAgICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgICAgICAgICAgICAgIDxkaXYgc3R5bGU9e3sgZm9udFNpemU6IDEyLCBvcGFjaXR5OiAwLjgyIH19PlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIHtkZXNjcmliZVNjaGVkdWxlUnVsZSh0YXNrLnNjaGVkdWxlLCAnemgnKX0gXHUwMEI3IFx1NjVGNlx1NTMzQSB7dGFzay50aW1lem9uZX1cbiAgICAgICAgICAgICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgICAgICAgICAgICAgIHt0YXNrLmRlc2NyaXB0aW9uICYmIChcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICA8ZGl2IHN0eWxlPXt7IGZvbnRTaXplOiAxMiwgb3BhY2l0eTogMC42NSwgbWFyZ2luVG9wOiAyIH19Pnt0YXNrLmRlc2NyaXB0aW9ufTwvZGl2PlxuICAgICAgICAgICAgICAgICAgICAgICAgICApfVxuICAgICAgICAgICAgICAgICAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVwicnNjaGVkLWFjdGlvbnNcIj5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgPGJ1dHRvbiBjbGFzc05hbWU9XCJyc2NoZWQtYnRuXCIgb25DbGljaz17KCkgPT4gdm9pZCB0b2dnbGVUYXNrKHRhc2spfT5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICB7dGFzay5lbmFibGVkID8gJ1x1NTA1Q1x1NzUyOCcgOiAnXHU1NDJGXHU3NTI4J31cbiAgICAgICAgICAgICAgICAgICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgICAgICAgICAgICAgICAgIDxidXR0b25cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBjbGFzc05hbWU9XCJyc2NoZWQtYnRuXCJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBkaXNhYmxlZD17IXRhc2suZW5hYmxlZH1cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICB0aXRsZT1cIlx1OTFDRFx1NjVCMFx1OTY4Rlx1NjczQVx1NjJCRFx1NTNENlx1NEUwQlx1NkIyMVx1ODlFNlx1NTNEMVx1NjVGNlx1OTVGNFwiXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgb25DbGljaz17KCkgPT4gdm9pZCByZXJvbGxUYXNrKHRhc2spfVxuICAgICAgICAgICAgICAgICAgICAgICAgICA+XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgXHVEODNDXHVERkIyIFx1OTFDRFx1NjJCRFx1NjVGNlx1OTVGNFxuICAgICAgICAgICAgICAgICAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgPGJ1dHRvblxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIGNsYXNzTmFtZT1cInJzY2hlZC1idG4gcHJpbWFyeVwiXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgZGlzYWJsZWQ9e3J1bm5pbmd9XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgb25DbGljaz17KCkgPT4gdm9pZCBydW5Ob3codGFzayl9XG4gICAgICAgICAgICAgICAgICAgICAgICAgID5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICB7cnVubmluZyA/ICdcdThGRDBcdTg4NENcdTRFMkQuLi4nIDogJ1x1MjVCNiBcdTdBQ0JcdTUzNzNcdThGRDBcdTg4NEMnfVxuICAgICAgICAgICAgICAgICAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgPGJ1dHRvbiBjbGFzc05hbWU9XCJyc2NoZWQtYnRuXCIgb25DbGljaz17KCkgPT4gb3BlbkVkaXRFZGl0b3IodGFzayl9PlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIFx1N0YxNlx1OEY5MVxuICAgICAgICAgICAgICAgICAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgPGJ1dHRvbiBjbGFzc05hbWU9XCJyc2NoZWQtYnRuIGRhbmdlclwiIG9uQ2xpY2s9eygpID0+IHZvaWQgZGVsZXRlVGFzayh0YXNrKX0+XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgXHU1MjIwXHU5NjY0XG4gICAgICAgICAgICAgICAgICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgICAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cInJzY2hlZC1tZXRhLWxpbmVcIj5cbiAgICAgICAgICAgICAgICAgICAgICAgIDxzcGFuPlxuICAgICAgICAgICAgICAgICAgICAgICAgICBcdTIzRjAgXHU0RTBCXHU2QjIxXHU5NjhGXHU2NzNBXHU4OUU2XHU1M0QxXHVGRjFBXG4gICAgICAgICAgICAgICAgICAgICAgICAgIDxzdHJvbmc+XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAge3Rhc2suZW5hYmxlZCA/IGZvcm1hdERhdGVUaW1lKHRhc2submV4dFJ1bkF0LCB0YXNrLnRpbWV6b25lKSA6ICdcdTVERjJcdTUwNUNcdTc1MjgnfVxuICAgICAgICAgICAgICAgICAgICAgICAgICA8L3N0cm9uZz5cbiAgICAgICAgICAgICAgICAgICAgICAgICAge3Rhc2suZW5hYmxlZCAmJiB0YXNrLm5leHRSdW5BdCA/IGAgKCR7Zm9ybWF0Q291bnRkb3duKHRhc2submV4dFJ1bkF0LCBub3dNcyl9KWAgOiAnJ31cbiAgICAgICAgICAgICAgICAgICAgICAgIDwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgICAgICAgIDxzcGFuPlxuICAgICAgICAgICAgICAgICAgICAgICAgICBcdTVERjJcdTYyNjdcdTg4NENcdUZGMUF7dGFzay5ydW5Db3VudH1cbiAgICAgICAgICAgICAgICAgICAgICAgICAge3Rhc2subWF4UnVucyA/IGAgLyAke3Rhc2subWF4UnVuc31gIDogJyd9IFx1NkIyMVxuICAgICAgICAgICAgICAgICAgICAgICAgPC9zcGFuPlxuICAgICAgICAgICAgICAgICAgICAgICAge3Rhc2subGFzdFJ1bkF0ICYmIChcbiAgICAgICAgICAgICAgICAgICAgICAgICAgPHNwYW4+XHU0RTBBXHU2QjIxXHU2MjY3XHU4ODRDXHVGRjFBe2Zvcm1hdERhdGVUaW1lKHRhc2subGFzdFJ1bkF0LCB0YXNrLnRpbWV6b25lKX08L3NwYW4+XG4gICAgICAgICAgICAgICAgICAgICAgICApfVxuICAgICAgICAgICAgICAgICAgICAgIDwvZGl2PlxuXG4gICAgICAgICAgICAgICAgICAgICAgPGRpdiBzdHlsZT17eyBmb250U2l6ZTogMTIsIG9wYWNpdHk6IDAuNzQsIHdvcmRCcmVhazogJ2JyZWFrLXdvcmQnIH19PlxuICAgICAgICAgICAgICAgICAgICAgICAge3Rhc2sudGFyZ2V0LmtpbmQgPT09ICdhZ2VudCdcbiAgICAgICAgICAgICAgICAgICAgICAgICAgPyBgUHJvbXB0OiAke3Rhc2sudGFyZ2V0LnByb21wdC5zbGljZSgwLCAxNDApfSR7dGFzay50YXJnZXQucHJvbXB0Lmxlbmd0aCA+IDE0MCA/ICdcdTIwMjYnIDogJyd9YFxuICAgICAgICAgICAgICAgICAgICAgICAgICA6IGBDb21tYW5kOiAke3Rhc2sudGFyZ2V0LmNvbW1hbmR9YH1cbiAgICAgICAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgICAgICAgICB7dGFzay5sYXN0RXJyb3IgJiYgKFxuICAgICAgICAgICAgICAgICAgICAgICAgPGRpdiBzdHlsZT17eyBmb250U2l6ZTogMTIsIGNvbG9yOiAnI2VmNDQ0NCcgfX0+XHU2NzAwXHU4RkQxXHU5NTE5XHU4QkVGXHVGRjFBe3Rhc2subGFzdEVycm9yfTwvZGl2PlxuICAgICAgICAgICAgICAgICAgICAgICl9XG4gICAgICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICAgICAgKTtcbiAgICAgICAgICAgICAgICB9KVxuICAgICAgICAgICAgICApfVxuICAgICAgICAgICAgPC8+XG4gICAgICAgICAgKX1cblxuICAgICAgICAgIHt0YWIgPT09ICdoaXN0b3J5JyAmJiAoXG4gICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cInJzY2hlZC1jYXJkXCI+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVwicnNjaGVkLXRhc2stdG9wXCI+XG4gICAgICAgICAgICAgICAgPHN0cm9uZz5cdTYyNjdcdTg4NENcdThCQjBcdTVGNTVcdUZGMDhcdTY3MDBcdThGRDEge3N0YXRlPy5oaXN0b3J5Lmxlbmd0aCA/PyAwfSBcdTY3NjFcdUZGMDk8L3N0cm9uZz5cbiAgICAgICAgICAgICAgICA8YnV0dG9uIGNsYXNzTmFtZT1cInJzY2hlZC1idG4gZGFuZ2VyXCIgb25DbGljaz17KCkgPT4gdm9pZCBjbGVhckhpc3RvcnkoKX0+XG4gICAgICAgICAgICAgICAgICBcdTZFMDVcdTdBN0FcdTUzODZcdTUzRjJcbiAgICAgICAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgIHshc3RhdGUgfHwgc3RhdGUuaGlzdG9yeS5sZW5ndGggPT09IDAgPyAoXG4gICAgICAgICAgICAgICAgPGRpdiBzdHlsZT17eyBvcGFjaXR5OiAwLjY1IH19Plx1NjY4Mlx1NjVFMFx1NjI2N1x1ODg0Q1x1OEJCMFx1NUY1NVx1MzAwMjwvZGl2PlxuICAgICAgICAgICAgICApIDogKFxuICAgICAgICAgICAgICAgIHN0YXRlLmhpc3RvcnkubWFwKChyZWM6IFRhc2tSdW5SZWNvcmQpID0+IHtcbiAgICAgICAgICAgICAgICAgIGNvbnN0IHNiID0gc3RhdHVzQmFkZ2UocmVjLnN0YXR1cyk7XG4gICAgICAgICAgICAgICAgICBjb25zdCBleHBhbmRlZCA9IGV4cGFuZGVkUnVuSWQgPT09IHJlYy5pZDtcbiAgICAgICAgICAgICAgICAgIHJldHVybiAoXG4gICAgICAgICAgICAgICAgICAgIDxkaXZcbiAgICAgICAgICAgICAgICAgICAgICBrZXk9e3JlYy5pZH1cbiAgICAgICAgICAgICAgICAgICAgICBzdHlsZT17e1xuICAgICAgICAgICAgICAgICAgICAgICAgYm9yZGVyOiAnMXB4IHNvbGlkIHJnYmEoMTI4LDEyOCwxMjgsMC4yKScsXG4gICAgICAgICAgICAgICAgICAgICAgICBib3JkZXJSYWRpdXM6IDgsXG4gICAgICAgICAgICAgICAgICAgICAgICBwYWRkaW5nOiAnMTBweCAxMnB4JyxcbiAgICAgICAgICAgICAgICAgICAgICAgIGRpc3BsYXk6ICdmbGV4JyxcbiAgICAgICAgICAgICAgICAgICAgICAgIGZsZXhEaXJlY3Rpb246ICdjb2x1bW4nLFxuICAgICAgICAgICAgICAgICAgICAgICAgZ2FwOiA2LFxuICAgICAgICAgICAgICAgICAgICAgIH19XG4gICAgICAgICAgICAgICAgICAgID5cbiAgICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cInJzY2hlZC10YXNrLXRvcFwiPlxuICAgICAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJyc2NoZWQtYmFkZ2VzXCI+XG4gICAgICAgICAgICAgICAgICAgICAgICAgIDxzdHJvbmc+e3JlYy50YXNrTmFtZX08L3N0cm9uZz5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgPHNwYW4gY2xhc3NOYW1lPXtgcnNjaGVkLWJhZGdlICR7c2IuY2xzfWB9PntzYi50ZXh0fTwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgPHNwYW4gY2xhc3NOYW1lPVwicnNjaGVkLWJhZGdlXCI+XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAge3JlYy50cmlnZ2VyID09PSAnbWFudWFsJ1xuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgPyAnXHU2MjRCXHU1MkE4XHU4OUU2XHU1M0QxJ1xuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgOiByZWMudHJpZ2dlciA9PT0gJ21pc2ZpcmUnXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgID8gJ1x1OTUxOVx1N0E5N1x1ODg2NVx1OEREMSdcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgOiAnXHU5NjhGXHU2NzNBXHU1QjlBXHU2NUY2J31cbiAgICAgICAgICAgICAgICAgICAgICAgICAgPC9zcGFuPlxuICAgICAgICAgICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzc05hbWU9XCJyc2NoZWQtYmFkZ2VcIj5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICB7cmVjLnRhcmdldEtpbmQgPT09ICdhZ2VudCcgPyAnQWdlbnQnIDogJ1NoZWxsJ31cbiAgICAgICAgICAgICAgICAgICAgICAgICAgPC9zcGFuPlxuICAgICAgICAgICAgICAgICAgICAgICAgICB7dHlwZW9mIHJlYy5kdXJhdGlvbk1zID09PSAnbnVtYmVyJyAmJiAoXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgPHNwYW4gc3R5bGU9e3sgZm9udFNpemU6IDExLCBvcGFjaXR5OiAwLjcgfX0+eyhyZWMuZHVyYXRpb25NcyAvIDEwMDApLnRvRml4ZWQoMSl9czwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgKX1cbiAgICAgICAgICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJyc2NoZWQtYWN0aW9uc1wiPlxuICAgICAgICAgICAgICAgICAgICAgICAgICB7cmVjLnN0YXR1cyA9PT0gJ3J1bm5pbmcnICYmIChcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICA8YnV0dG9uIGNsYXNzTmFtZT1cInJzY2hlZC1idG4gZGFuZ2VyXCIgb25DbGljaz17KCkgPT4gdm9pZCBjYW5jZWxSdW4ocmVjLmlkKX0+XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICBcdTRFMkRcdTZCNjJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgKX1cbiAgICAgICAgICAgICAgICAgICAgICAgICAgeyhyZWMub3V0cHV0UHJldmlldyB8fCByZWMuZXJyb3IpICYmIChcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICA8YnV0dG9uXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICBjbGFzc05hbWU9XCJyc2NoZWQtYnRuXCJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIG9uQ2xpY2s9eygpID0+IHNldEV4cGFuZGVkUnVuSWQoZXhwYW5kZWQgPyBudWxsIDogcmVjLmlkKX1cbiAgICAgICAgICAgICAgICAgICAgICAgICAgICA+XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICB7ZXhwYW5kZWQgPyAnXHU2NTM2XHU4RDc3XHU4QkU2XHU2MEM1JyA6ICdcdTY3RTVcdTc3MEJcdThGOTNcdTUxRkEnfVxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgICAgICAgICAgICAgICAgICApfVxuICAgICAgICAgICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgICAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cInJzY2hlZC1tZXRhLWxpbmVcIj5cbiAgICAgICAgICAgICAgICAgICAgICAgIDxzcGFuPlx1NUYwMFx1NTlDQlx1RkYxQXtmb3JtYXREYXRlVGltZShyZWMuc3RhcnRlZEF0KX08L3NwYW4+XG4gICAgICAgICAgICAgICAgICAgICAgICB7cmVjLnNjaGVkdWxlZEF0ICYmIDxzcGFuPlx1OEJBMVx1NTIxMlx1RkYxQXtmb3JtYXREYXRlVGltZShyZWMuc2NoZWR1bGVkQXQpfTwvc3Bhbj59XG4gICAgICAgICAgICAgICAgICAgICAgICB7cmVjLnNlc3Npb25JZCAmJiAoXG4gICAgICAgICAgICAgICAgICAgICAgICAgIDxzcGFuPlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIFNlc3Npb246IDxjb2RlPntyZWMuc2Vzc2lvbklkfTwvY29kZT5cbiAgICAgICAgICAgICAgICAgICAgICAgICAgPC9zcGFuPlxuICAgICAgICAgICAgICAgICAgICAgICAgKX1cbiAgICAgICAgICAgICAgICAgICAgICAgIHtyZWMuZXhpdENvZGUgIT09IHVuZGVmaW5lZCAmJiByZWMuZXhpdENvZGUgIT09IG51bGwgJiYgKFxuICAgICAgICAgICAgICAgICAgICAgICAgICA8c3Bhbj5FeGl0OiB7cmVjLmV4aXRDb2RlfTwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgICAgICAgICl9XG4gICAgICAgICAgICAgICAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgICAgICAgICAgICAgICB7ZXhwYW5kZWQgJiYgKFxuICAgICAgICAgICAgICAgICAgICAgICAgPD5cbiAgICAgICAgICAgICAgICAgICAgICAgICAge3JlYy5lcnJvciAmJiA8ZGl2IGNsYXNzTmFtZT1cInJzY2hlZC1lcnJcIj57cmVjLmVycm9yfTwvZGl2Pn1cbiAgICAgICAgICAgICAgICAgICAgICAgICAge3JlYy5vdXRwdXRQcmV2aWV3ICYmIDxwcmUgY2xhc3NOYW1lPVwicnNjaGVkLXByZVwiPntyZWMub3V0cHV0UHJldmlld308L3ByZT59XG4gICAgICAgICAgICAgICAgICAgICAgICA8Lz5cbiAgICAgICAgICAgICAgICAgICAgICApfVxuICAgICAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgICAgICk7XG4gICAgICAgICAgICAgICAgfSlcbiAgICAgICAgICAgICAgKX1cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICl9XG5cbiAgICAgICAgICB7dGFiID09PSAnc2V0dGluZ3MnICYmIGRyYWZ0R2xvYmFsICYmIChcbiAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVwicnNjaGVkLWNhcmRcIj5cbiAgICAgICAgICAgICAgPHN0cm9uZz5cdTUxNjhcdTVDNDBcdThDMDNcdTVFQTZcdTkxNERcdTdGNkU8L3N0cm9uZz5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzc05hbWU9XCJyc2NoZWQtcm93XCI+XG4gICAgICAgICAgICAgICAgPHNwYW4gY2xhc3NOYW1lPVwicnNjaGVkLWxhYmVsXCI+XHU1MTY4XHU1QzQwXHU2NjgyXHU1MDVDXHU1RjAwXHU1MTczPC9zcGFuPlxuICAgICAgICAgICAgICAgIDxsYWJlbCBjbGFzc05hbWU9XCJyc2NoZWQtaW5saW5lXCIgc3R5bGU9e3sgY3Vyc29yOiAncG9pbnRlcicgfX0+XG4gICAgICAgICAgICAgICAgICA8aW5wdXRcbiAgICAgICAgICAgICAgICAgICAgdHlwZT1cImNoZWNrYm94XCJcbiAgICAgICAgICAgICAgICAgICAgY2hlY2tlZD17ZHJhZnRHbG9iYWwucGF1c2VkfVxuICAgICAgICAgICAgICAgICAgICBvbkNoYW5nZT17KGUpID0+IHNldERyYWZ0R2xvYmFsKHsgLi4uZHJhZnRHbG9iYWwsIHBhdXNlZDogZS50YXJnZXQuY2hlY2tlZCB9KX1cbiAgICAgICAgICAgICAgICAgIC8+XG4gICAgICAgICAgICAgICAgICA8c3Bhbj5cdTY2ODJcdTUwNUNcdTYyNDBcdTY3MDlcdTgxRUFcdTUyQThcdTg5RTZcdTUzRDFcdUZGMDhcdTYyNEJcdTUyQThcdTIwMUNcdTdBQ0JcdTUzNzNcdThGRDBcdTg4NENcdTIwMURcdTRFQ0RcdTUzRUZcdTc1MjhcdUZGMDk8L3NwYW4+XG4gICAgICAgICAgICAgICAgPC9sYWJlbD5cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVwicnNjaGVkLXJvd1wiPlxuICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzTmFtZT1cInJzY2hlZC1sYWJlbFwiPlx1OUVEOFx1OEJBNFx1NjVGNlx1NTMzQTwvc3Bhbj5cbiAgICAgICAgICAgICAgICA8aW5wdXRcbiAgICAgICAgICAgICAgICAgIGNsYXNzTmFtZT1cInJzY2hlZC1pbnB1dFwiXG4gICAgICAgICAgICAgICAgICB2YWx1ZT17ZHJhZnRHbG9iYWwuZGVmYXVsdFRpbWV6b25lfVxuICAgICAgICAgICAgICAgICAgb25DaGFuZ2U9eyhlKSA9PiBzZXREcmFmdEdsb2JhbCh7IC4uLmRyYWZ0R2xvYmFsLCBkZWZhdWx0VGltZXpvbmU6IGUudGFyZ2V0LnZhbHVlIH0pfVxuICAgICAgICAgICAgICAgIC8+XG4gICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cInJzY2hlZC1yb3dcIj5cbiAgICAgICAgICAgICAgICA8c3BhbiBjbGFzc05hbWU9XCJyc2NoZWQtbGFiZWxcIj5cdTlFRDhcdThCQTRcdTVERTVcdTRGNUNcdTUzM0FcdThERUZcdTVGODQ8L3NwYW4+XG4gICAgICAgICAgICAgICAgPGlucHV0XG4gICAgICAgICAgICAgICAgICBjbGFzc05hbWU9XCJyc2NoZWQtaW5wdXRcIlxuICAgICAgICAgICAgICAgICAgcGxhY2Vob2xkZXI9XCJcdTc1NTlcdTdBN0FcdTUyMTlcdTRGMThcdTUxNDhcdTRGN0ZcdTc1MjggRFNIIFx1N0IyQ1x1NEUwMFx1NEUyQVx1NURFNVx1NEY1Q1x1NTMzQVwiXG4gICAgICAgICAgICAgICAgICB2YWx1ZT17ZHJhZnRHbG9iYWwuZGVmYXVsdFdvcmtzcGFjZX1cbiAgICAgICAgICAgICAgICAgIG9uQ2hhbmdlPXsoZSkgPT4gc2V0RHJhZnRHbG9iYWwoeyAuLi5kcmFmdEdsb2JhbCwgZGVmYXVsdFdvcmtzcGFjZTogZS50YXJnZXQudmFsdWUgfSl9XG4gICAgICAgICAgICAgICAgLz5cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVwicnNjaGVkLXJvd1wiPlxuICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzTmFtZT1cInJzY2hlZC1sYWJlbFwiPlx1OUVEOFx1OEJBNCBBZ2VudCBQcmVzZXQ8L3NwYW4+XG4gICAgICAgICAgICAgICAgPHNlbGVjdFxuICAgICAgICAgICAgICAgICAgY2xhc3NOYW1lPVwicnNjaGVkLXNlbGVjdFwiXG4gICAgICAgICAgICAgICAgICB2YWx1ZT17ZHJhZnRHbG9iYWwuZGVmYXVsdFByZXNldH1cbiAgICAgICAgICAgICAgICAgIG9uQ2hhbmdlPXsoZSkgPT4gc2V0RHJhZnRHbG9iYWwoeyAuLi5kcmFmdEdsb2JhbCwgZGVmYXVsdFByZXNldDogZS50YXJnZXQudmFsdWUgfSl9XG4gICAgICAgICAgICAgICAgPlxuICAgICAgICAgICAgICAgICAgPG9wdGlvbiB2YWx1ZT1cIlwiPlx1OERERlx1OTY4RiBEU0ggXHU5RUQ4XHU4QkE0PC9vcHRpb24+XG4gICAgICAgICAgICAgICAgICB7KHN0YXRlPy5wcmVzZXRzID8/IFtdKS5tYXAoKHApID0+IChcbiAgICAgICAgICAgICAgICAgICAgPG9wdGlvbiBrZXk9e3AuaWR9IHZhbHVlPXtwLmlkfT5cbiAgICAgICAgICAgICAgICAgICAgICB7cC5uYW1lIHx8IHAuaWR9XG4gICAgICAgICAgICAgICAgICAgIDwvb3B0aW9uPlxuICAgICAgICAgICAgICAgICAgKSl9XG4gICAgICAgICAgICAgICAgPC9zZWxlY3Q+XG4gICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cInJzY2hlZC1yb3dcIj5cbiAgICAgICAgICAgICAgICA8c3BhbiBjbGFzc05hbWU9XCJyc2NoZWQtbGFiZWxcIj5cdTY3MDBcdTU5MjdcdTVFNzZcdTUzRDFcdTYyNjdcdTg4NENcdTY1NzA8L3NwYW4+XG4gICAgICAgICAgICAgICAgPGlucHV0XG4gICAgICAgICAgICAgICAgICBjbGFzc05hbWU9XCJyc2NoZWQtaW5wdXRcIlxuICAgICAgICAgICAgICAgICAgdHlwZT1cIm51bWJlclwiXG4gICAgICAgICAgICAgICAgICBtaW49ezF9XG4gICAgICAgICAgICAgICAgICBtYXg9ezIwfVxuICAgICAgICAgICAgICAgICAgdmFsdWU9e2RyYWZ0R2xvYmFsLm1heENvbmN1cnJlbnRSdW5zfVxuICAgICAgICAgICAgICAgICAgb25DaGFuZ2U9eyhlKSA9PlxuICAgICAgICAgICAgICAgICAgICBzZXREcmFmdEdsb2JhbCh7IC4uLmRyYWZ0R2xvYmFsLCBtYXhDb25jdXJyZW50UnVuczogTnVtYmVyKGUudGFyZ2V0LnZhbHVlKSB8fCAzIH0pXG4gICAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgLz5cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3NOYW1lPVwicnNjaGVkLXJvd1wiPlxuICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzTmFtZT1cInJzY2hlZC1sYWJlbFwiPlx1NTM4Nlx1NTNGMlx1OEJCMFx1NUY1NVx1NEZERFx1NzU1OVx1Njc2MVx1NjU3MDwvc3Bhbj5cbiAgICAgICAgICAgICAgICA8aW5wdXRcbiAgICAgICAgICAgICAgICAgIGNsYXNzTmFtZT1cInJzY2hlZC1pbnB1dFwiXG4gICAgICAgICAgICAgICAgICB0eXBlPVwibnVtYmVyXCJcbiAgICAgICAgICAgICAgICAgIG1pbj17MjB9XG4gICAgICAgICAgICAgICAgICBtYXg9ezIwMDB9XG4gICAgICAgICAgICAgICAgICB2YWx1ZT17ZHJhZnRHbG9iYWwubWF4SGlzdG9yeUVudHJpZXN9XG4gICAgICAgICAgICAgICAgICBvbkNoYW5nZT17KGUpID0+XG4gICAgICAgICAgICAgICAgICAgIHNldERyYWZ0R2xvYmFsKHsgLi4uZHJhZnRHbG9iYWwsIG1heEhpc3RvcnlFbnRyaWVzOiBOdW1iZXIoZS50YXJnZXQudmFsdWUpIHx8IDIwMCB9KVxuICAgICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIC8+XG4gICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cInJzY2hlZC1hY3Rpb25zXCI+XG4gICAgICAgICAgICAgICAgPGJ1dHRvbiBjbGFzc05hbWU9XCJyc2NoZWQtYnRuIHByaW1hcnlcIiBkaXNhYmxlZD17c2F2aW5nfSBvbkNsaWNrPXtzYXZlR2xvYmFsU2V0dGluZ3N9PlxuICAgICAgICAgICAgICAgICAgXHU0RkREXHU1QjU4XHU1MTY4XHU1QzQwXHU4QkJFXHU3RjZFXG4gICAgICAgICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgKX1cblxuICAgICAgICAgIHt0YWIgPT09ICdsb2dzJyAmJiAoXG4gICAgICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cInJzY2hlZC1jYXJkXCI+XG4gICAgICAgICAgICAgIDxzdHJvbmc+XHU1QjlFXHU2NUY2XHU4RkQwXHU4ODRDXHU2NUU1XHU1RkQ3XHVGRjA4XHU2QkNGIDQgXHU3OUQyXHU4MUVBXHU1MkE4XHU1MjM3XHU2NUIwXHVGRjA5PC9zdHJvbmc+XG4gICAgICAgICAgICAgIHshc3RhdGUgfHwgc3RhdGUubG9ncy5sZW5ndGggPT09IDAgPyAoXG4gICAgICAgICAgICAgICAgPGRpdiBzdHlsZT17eyBvcGFjaXR5OiAwLjY1IH19Plx1NjY4Mlx1NjVFMFx1NjVFNVx1NUZEN1x1MzAwMjwvZGl2PlxuICAgICAgICAgICAgICApIDogKFxuICAgICAgICAgICAgICAgIDxkaXZcbiAgICAgICAgICAgICAgICAgIHN0eWxlPXt7XG4gICAgICAgICAgICAgICAgICAgIGRpc3BsYXk6ICdmbGV4JyxcbiAgICAgICAgICAgICAgICAgICAgZmxleERpcmVjdGlvbjogJ2NvbHVtbicsXG4gICAgICAgICAgICAgICAgICAgIGdhcDogNixcbiAgICAgICAgICAgICAgICAgICAgbWF4SGVpZ2h0OiA0ODAsXG4gICAgICAgICAgICAgICAgICAgIG92ZXJmbG93WTogJ2F1dG8nLFxuICAgICAgICAgICAgICAgICAgICBmb250RmFtaWx5OiAndWktbW9ub3NwYWNlLCBTRk1vbm8tUmVndWxhciwgTWVubG8sIENvbnNvbGFzLCBtb25vc3BhY2UnLFxuICAgICAgICAgICAgICAgICAgICBmb250U2l6ZTogMTIsXG4gICAgICAgICAgICAgICAgICB9fVxuICAgICAgICAgICAgICAgID5cbiAgICAgICAgICAgICAgICAgIHtzdGF0ZS5sb2dzLm1hcCgoZW50cnksIGlkeCkgPT4gKFxuICAgICAgICAgICAgICAgICAgICA8ZGl2XG4gICAgICAgICAgICAgICAgICAgICAga2V5PXtgJHtlbnRyeS50aW1lfS0ke2lkeH1gfVxuICAgICAgICAgICAgICAgICAgICAgIHN0eWxlPXt7XG4gICAgICAgICAgICAgICAgICAgICAgICBwYWRkaW5nOiAnNnB4IDhweCcsXG4gICAgICAgICAgICAgICAgICAgICAgICBib3JkZXJSYWRpdXM6IDYsXG4gICAgICAgICAgICAgICAgICAgICAgICBiYWNrZ3JvdW5kOlxuICAgICAgICAgICAgICAgICAgICAgICAgICBlbnRyeS5sZXZlbCA9PT0gJ2Vycm9yJ1xuICAgICAgICAgICAgICAgICAgICAgICAgICAgID8gJ3JnYmEoMjM5LDY4LDY4LDAuMTIpJ1xuICAgICAgICAgICAgICAgICAgICAgICAgICAgIDogZW50cnkubGV2ZWwgPT09ICd3YXJuJ1xuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgPyAncmdiYSgyNDUsMTU4LDExLDAuMTIpJ1xuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgOiAncmdiYSgxMjgsMTI4LDEyOCwwLjA4KScsXG4gICAgICAgICAgICAgICAgICAgICAgICBjb2xvcjogZW50cnkubGV2ZWwgPT09ICdlcnJvcicgPyAnI2VmNDQ0NCcgOiAnaW5oZXJpdCcsXG4gICAgICAgICAgICAgICAgICAgICAgICB3b3JkQnJlYWs6ICdicmVhay13b3JkJyxcbiAgICAgICAgICAgICAgICAgICAgICB9fVxuICAgICAgICAgICAgICAgICAgICA+XG4gICAgICAgICAgICAgICAgICAgICAgW3tuZXcgRGF0ZShlbnRyeS50aW1lKS50b0xvY2FsZVRpbWVTdHJpbmcoKX1dIFt7ZW50cnkuc2NvcGV9XSB7ZW50cnkubWVzc2FnZX1cbiAgICAgICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgICAgICApKX1cbiAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgKX1cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICl9XG4gICAgICAgIDwvPlxuICAgICAgKX1cbiAgICA8L2Rpdj5cbiAgKTtcblxuICBpZiAoZnVsbFBhZ2UpIHtcbiAgICByZXR1cm4gKFxuICAgICAgPGRpdiBjbGFzc05hbWU9XCJyc2NoZWQtcGFnZVwiPlxuICAgICAgICA8ZGl2IGNsYXNzTmFtZT1cInJzY2hlZC1wYWdlLWlubmVyXCI+e2NvbnRlbnR9PC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICApO1xuICB9XG4gIHJldHVybiBjb250ZW50O1xufVxuXG5leHBvcnQgY29uc3QgaW5qZWN0ID0gWydzbG90cycsICdsb2NhbGUnLCAnY29ubmVjdGlvbiddO1xuXG5leHBvcnQgZnVuY3Rpb24gYXBwbHkoY3R4OiBhbnkpOiB2b2lkIHtcbiAgY3R4LmVmZmVjdCgoKSA9PiBjdHgubG9jYWxlLnJlZ2lzdGVyKE5TLCB7IHpoLCBlbiB9KSwgJ2RzaC1yYW5kb20tc2NoZWR1bGU6IGRpY3Rpb25hcmllcycpO1xuICBjb25zdCB0ID0gY3R4LmxvY2FsZS5iaW5kKE5TKTtcbiAgY29uc3QgY29ubmVjdGlvbiA9IHR5cGVvZiBjdHguZ2V0ID09PSAnZnVuY3Rpb24nID8gY3R4LmdldCgnY29ubmVjdGlvbicpIDogY3R4LmNvbm5lY3Rpb247XG5cbiAgLy8gMS4gUHJpbWFyeSBlbnRyeTogTGVmdCBzaWRlYmFyIHBhbmVsICsgZnVsbC13aWR0aCBtYWluIHBhZ2VcbiAgY3R4LnNsb3RzLmluamVjdCgnbWFpbicsICgpID0+XG4gICAgY3R4LnNsb3RzLnJlZ2lzdGVyKFxuICAgICAge1xuICAgICAgICBuYW1lOiAnbWFpbicsXG4gICAgICAgIGtleTogUEFORUxfSUQsXG4gICAgICAgIGxvY2FsZTogTlMsXG4gICAgICAgIGluamVjdDogKCkgPT4gKHsgY29ubmVjdGlvbiwgZnVsbFBhZ2U6IHRydWUgfSksXG4gICAgICB9LFxuICAgICAgUmFuZG9tU2NoZWR1bGVQYW5lbCxcbiAgICApLFxuICApO1xuXG4gIGN0eC5zbG90cy5pbmplY3QoJ3NpZGViYXIucGFuZWxsaXN0JywgKCkgPT5cbiAgICBjdHguc2xvdHMucmVnaXN0ZXIoXG4gICAgICB7XG4gICAgICAgIG5hbWU6ICdzaWRlYmFyLnBhbmVsbGlzdCcsXG4gICAgICAgIGlkOiBQQU5FTF9JRCxcbiAgICAgICAgb3JkZXI6IDYsXG4gICAgICAgIGxhYmVsOiAoKSA9PiB0KCduYXYnKSxcbiAgICAgICAgbG9jYWxlOiBOUyxcbiAgICAgIH0sXG4gICAgICBSYW5kb21TY2hlZHVsZUljb24sXG4gICAgKSxcbiAgKTtcblxuICAvLyAyLiBTZWNvbmRhcnkgZW50cnk6IFNldHRpbmdzIC0+IFJhbmRvbSBTY2hlZHVsZXJcbiAgY3R4LnNsb3RzLmluamVjdCgnc2V0dGluZ3Muc2VjdGlvbicsICgpID0+XG4gICAgY3R4LnNsb3RzLnJlZ2lzdGVyKFxuICAgICAge1xuICAgICAgICBuYW1lOiAnc2V0dGluZ3Muc2VjdGlvbicsXG4gICAgICAgIGlkOiBQQU5FTF9JRCxcbiAgICAgICAgb3JkZXI6IDYyLFxuICAgICAgICBsYWJlbDogKCkgPT4gdCgnbmF2JyksXG4gICAgICAgIGxvY2FsZTogTlMsXG4gICAgICAgIGluamVjdDogKCkgPT4gKHsgY29ubmVjdGlvbiwgZnVsbFBhZ2U6IGZhbHNlIH0pLFxuICAgICAgfSxcbiAgICAgIFJhbmRvbVNjaGVkdWxlUGFuZWwsXG4gICAgKSxcbiAgKTtcbn1cbiIsICJpbXBvcnQgdHlwZSB7XG4gIEFnZW50VGFza1RhcmdldCxcbiAgQ29tbWFuZFRhc2tUYXJnZXQsXG4gIEludGVydmFsU2NoZWR1bGVSdWxlLFxuICBKaXR0ZXJTY2hlZHVsZVJ1bGUsXG4gIFJhbmRvbVNjaGVkdWxlR2xvYmFsQ29uZmlnLFxuICBTY2hlZHVsZVJ1bGUsXG4gIFRhc2tUYXJnZXQsXG4gIFdlZWtkYXksXG4gIFdpbmRvd1NjaGVkdWxlUnVsZSxcbn0gZnJvbSAnLi90eXBlcy5qcyc7XG5cbmV4cG9ydCBmdW5jdGlvbiBkZXRlY3RMb2NhbFRpbWV6b25lKCk6IHN0cmluZyB7XG4gIHRyeSB7XG4gICAgcmV0dXJuIEludGwuRGF0ZVRpbWVGb3JtYXQoKS5yZXNvbHZlZE9wdGlvbnMoKS50aW1lWm9uZSB8fCAnVVRDJztcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuICdVVEMnO1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVEZWZhdWx0R2xvYmFsQ29uZmlnKCk6IFJhbmRvbVNjaGVkdWxlR2xvYmFsQ29uZmlnIHtcbiAgcmV0dXJuIHtcbiAgICBwYXVzZWQ6IGZhbHNlLFxuICAgIGRlZmF1bHRUaW1lem9uZTogZGV0ZWN0TG9jYWxUaW1lem9uZSgpLFxuICAgIGRlZmF1bHRXb3Jrc3BhY2U6ICcnLFxuICAgIGRlZmF1bHRQcmVzZXQ6ICcnLFxuICAgIG1heENvbmN1cnJlbnRSdW5zOiAzLFxuICAgIG1heEhpc3RvcnlFbnRyaWVzOiAyMDAsXG4gICAgYWRtaW5Ub2tlbjogJycsXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBtZXJnZUdsb2JhbENvbmZpZyhcbiAgcmF3PzogUGFydGlhbDxSYW5kb21TY2hlZHVsZUdsb2JhbENvbmZpZz4gfCBudWxsLFxuKTogUmFuZG9tU2NoZWR1bGVHbG9iYWxDb25maWcge1xuICBjb25zdCBiYXNlID0gY3JlYXRlRGVmYXVsdEdsb2JhbENvbmZpZygpO1xuICBpZiAoIXJhdyB8fCB0eXBlb2YgcmF3ICE9PSAnb2JqZWN0JykgcmV0dXJuIGJhc2U7XG4gIHJldHVybiB7XG4gICAgcGF1c2VkOiB0eXBlb2YgcmF3LnBhdXNlZCA9PT0gJ2Jvb2xlYW4nID8gcmF3LnBhdXNlZCA6IGJhc2UucGF1c2VkLFxuICAgIGRlZmF1bHRUaW1lem9uZTpcbiAgICAgIHR5cGVvZiByYXcuZGVmYXVsdFRpbWV6b25lID09PSAnc3RyaW5nJyAmJiByYXcuZGVmYXVsdFRpbWV6b25lLnRyaW0oKVxuICAgICAgICA/IHJhdy5kZWZhdWx0VGltZXpvbmUudHJpbSgpXG4gICAgICAgIDogYmFzZS5kZWZhdWx0VGltZXpvbmUsXG4gICAgZGVmYXVsdFdvcmtzcGFjZTpcbiAgICAgIHR5cGVvZiByYXcuZGVmYXVsdFdvcmtzcGFjZSA9PT0gJ3N0cmluZycgPyByYXcuZGVmYXVsdFdvcmtzcGFjZS50cmltKCkgOiBiYXNlLmRlZmF1bHRXb3Jrc3BhY2UsXG4gICAgZGVmYXVsdFByZXNldDpcbiAgICAgIHR5cGVvZiByYXcuZGVmYXVsdFByZXNldCA9PT0gJ3N0cmluZycgPyByYXcuZGVmYXVsdFByZXNldC50cmltKCkgOiBiYXNlLmRlZmF1bHRQcmVzZXQsXG4gICAgbWF4Q29uY3VycmVudFJ1bnM6IGNsYW1wSW50KHJhdy5tYXhDb25jdXJyZW50UnVucywgMSwgMjAsIGJhc2UubWF4Q29uY3VycmVudFJ1bnMpLFxuICAgIG1heEhpc3RvcnlFbnRyaWVzOiBjbGFtcEludChyYXcubWF4SGlzdG9yeUVudHJpZXMsIDIwLCAyMDAwLCBiYXNlLm1heEhpc3RvcnlFbnRyaWVzKSxcbiAgICBhZG1pblRva2VuOiB0eXBlb2YgcmF3LmFkbWluVG9rZW4gPT09ICdzdHJpbmcnID8gcmF3LmFkbWluVG9rZW4gOiBiYXNlLmFkbWluVG9rZW4sXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVEZWZhdWx0V2luZG93UnVsZSgpOiBXaW5kb3dTY2hlZHVsZVJ1bGUge1xuICByZXR1cm4ge1xuICAgIG1vZGU6ICd3aW5kb3cnLFxuICAgIHN0YXJ0VGltZTogJzA5OjAwJyxcbiAgICBlbmRUaW1lOiAnMTE6MzAnLFxuICAgIGRheXNPZldlZWs6IFsxLCAyLCAzLCA0LCA1XSxcbiAgICBydW5zUGVyV2luZG93OiAxLFxuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlRGVmYXVsdEludGVydmFsUnVsZSgpOiBJbnRlcnZhbFNjaGVkdWxlUnVsZSB7XG4gIHJldHVybiB7XG4gICAgbW9kZTogJ2ludGVydmFsJyxcbiAgICBtaW5JbnRlcnZhbFNlYzogMTgwMCwgLy8gMzAgbWluXG4gICAgbWF4SW50ZXJ2YWxTZWM6IDcyMDAsIC8vIDEyMCBtaW5cbiAgICBhY3RpdmVEYXlzT2ZXZWVrOiBbXSxcbiAgICBhY3RpdmVTdGFydFRpbWU6ICcwODowMCcsXG4gICAgYWN0aXZlRW5kVGltZTogJzIzOjAwJyxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZURlZmF1bHRKaXR0ZXJSdWxlKCk6IEppdHRlclNjaGVkdWxlUnVsZSB7XG4gIHJldHVybiB7XG4gICAgbW9kZTogJ2ppdHRlcicsXG4gICAgYmFzZVRpbWU6ICcwOTowMCcsXG4gICAgZGF5c09mV2VlazogWzEsIDIsIDMsIDQsIDVdLFxuICAgIG1pbk9mZnNldFNlYzogMCxcbiAgICBtYXhPZmZzZXRTZWM6IDE4MDAsIC8vICswIH4gKzMwIG1pblxuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlRGVmYXVsdEFnZW50VGFyZ2V0KGRlZmF1bHRXb3Jrc3BhY2UgPSAnJywgZGVmYXVsdFByZXNldCA9ICcnKTogQWdlbnRUYXNrVGFyZ2V0IHtcbiAgcmV0dXJuIHtcbiAgICBraW5kOiAnYWdlbnQnLFxuICAgIHByb21wdDogJ1x1OEJGN1x1NjhDMFx1NjdFNVx1NEVDQVx1NjVFNVx1NUY4NVx1NTI5RVx1NTQ4Q1x1NURFNVx1NEY1Q1x1NTMzQVx1NjcwMFx1NjVCMFx1NTNEOFx1NjZGNFx1RkYwQ1x1N0VEOVx1NjIxMVx1NEUwMFx1NEVGRFx1N0I4MFx1NjYwRVx1NjQ1OFx1ODk4MVx1MzAwMicsXG4gICAgc2Vzc2lvbk1vZGU6ICduZXcnLFxuICAgIHRhcmdldFNlc3Npb25JZDogJycsXG4gICAgd29ya3NwYWNlUGF0aDogZGVmYXVsdFdvcmtzcGFjZSxcbiAgICBwcmVzZXRJZDogZGVmYXVsdFByZXNldCxcbiAgICBwcm92aWRlcjogJycsXG4gICAgbW9kZWw6ICcnLFxuICAgIHRpbWVvdXRTZWM6IDMwMCxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZURlZmF1bHRDb21tYW5kVGFyZ2V0KGRlZmF1bHRXb3Jrc3BhY2UgPSAnJyk6IENvbW1hbmRUYXNrVGFyZ2V0IHtcbiAgcmV0dXJuIHtcbiAgICBraW5kOiAnY29tbWFuZCcsXG4gICAgY29tbWFuZDogJycsXG4gICAgY3dkOiBkZWZhdWx0V29ya3NwYWNlLFxuICAgIHRpbWVvdXRTZWM6IDEyMCxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNsYW1wSW50KHZhbHVlOiB1bmtub3duLCBtaW46IG51bWJlciwgbWF4OiBudW1iZXIsIGZhbGxiYWNrOiBudW1iZXIpOiBudW1iZXIge1xuICBjb25zdCBudW0gPSBOdW1iZXIodmFsdWUpO1xuICBpZiAoIU51bWJlci5pc0Zpbml0ZShudW0pKSByZXR1cm4gZmFsbGJhY2s7XG4gIHJldHVybiBNYXRoLm1pbihtYXgsIE1hdGgubWF4KG1pbiwgTWF0aC5yb3VuZChudW0pKSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBub3JtYWxpemVXZWVrZGF5cyhkYXlzOiB1bmtub3duKTogV2Vla2RheVtdIHtcbiAgaWYgKCFBcnJheS5pc0FycmF5KGRheXMpKSByZXR1cm4gW107XG4gIGNvbnN0IHNldCA9IG5ldyBTZXQ8V2Vla2RheT4oKTtcbiAgZm9yIChjb25zdCBkIG9mIGRheXMpIHtcbiAgICBjb25zdCBuID0gTnVtYmVyKGQpO1xuICAgIGlmIChOdW1iZXIuaXNJbnRlZ2VyKG4pICYmIG4gPj0gMCAmJiBuIDw9IDYpIHtcbiAgICAgIHNldC5hZGQobiBhcyBXZWVrZGF5KTtcbiAgICB9XG4gIH1cbiAgcmV0dXJuIFsuLi5zZXRdLnNvcnQoKGEsIGIpID0+IGEgLSBiKTtcbn1cblxuY29uc3QgV0VFS0RBWV9aSCA9IFsnXHU1NDY4XHU2NUU1JywgJ1x1NTQ2OFx1NEUwMCcsICdcdTU0NjhcdTRFOEMnLCAnXHU1NDY4XHU0RTA5JywgJ1x1NTQ2OFx1NTZEQicsICdcdTU0NjhcdTRFOTQnLCAnXHU1NDY4XHU1MTZEJ10gYXMgY29uc3Q7XG5jb25zdCBXRUVLREFZX0VOID0gWydTdW4nLCAnTW9uJywgJ1R1ZScsICdXZWQnLCAnVGh1JywgJ0ZyaScsICdTYXQnXSBhcyBjb25zdDtcblxuZXhwb3J0IGZ1bmN0aW9uIGZvcm1hdFdlZWtkYXlzKGRheXM6IFdlZWtkYXlbXSwgbGFuZzogJ3poJyB8ICdlbicgPSAnemgnKTogc3RyaW5nIHtcbiAgY29uc3Qgc29ydGVkID0gbm9ybWFsaXplV2Vla2RheXMoZGF5cyk7XG4gIGlmIChzb3J0ZWQubGVuZ3RoID09PSAwIHx8IHNvcnRlZC5sZW5ndGggPT09IDcpIHtcbiAgICByZXR1cm4gbGFuZyA9PT0gJ3poJyA/ICdcdTZCQ0ZcdTU5MjknIDogJ0V2ZXJ5IGRheSc7XG4gIH1cbiAgaWYgKHNvcnRlZC5sZW5ndGggPT09IDUgJiYgc29ydGVkLmpvaW4oJywnKSA9PT0gJzEsMiwzLDQsNScpIHtcbiAgICByZXR1cm4gbGFuZyA9PT0gJ3poJyA/ICdcdTVERTVcdTRGNUNcdTY1RTUnIDogJ1dlZWtkYXlzJztcbiAgfVxuICBpZiAoc29ydGVkLmxlbmd0aCA9PT0gMiAmJiBzb3J0ZWQuam9pbignLCcpID09PSAnMCw2Jykge1xuICAgIHJldHVybiBsYW5nID09PSAnemgnID8gJ1x1NTQ2OFx1NjcyQicgOiAnV2Vla2VuZHMnO1xuICB9XG4gIGNvbnN0IGxhYmVscyA9IGxhbmcgPT09ICd6aCcgPyBXRUVLREFZX1pIIDogV0VFS0RBWV9FTjtcbiAgcmV0dXJuIHNvcnRlZC5tYXAoKGQpID0+IGxhYmVsc1tkXSkuam9pbignXHUzMDAxJyk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBmb3JtYXREdXJhdGlvbkNvbXBhY3Qoc2Vjb25kczogbnVtYmVyLCBsYW5nOiAnemgnIHwgJ2VuJyA9ICd6aCcpOiBzdHJpbmcge1xuICBjb25zdCBhYnMgPSBNYXRoLmFicyhNYXRoLnJvdW5kKHNlY29uZHMpKTtcbiAgY29uc3Qgc2lnbiA9IHNlY29uZHMgPCAwID8gJy0nIDogJyc7XG4gIGlmIChhYnMgPT09IDApIHJldHVybiBsYW5nID09PSAnemgnID8gJzBcdTc5RDInIDogJzBzJztcbiAgaWYgKGFicyAlIDM2MDAgPT09IDApIHtcbiAgICBjb25zdCBoID0gYWJzIC8gMzYwMDtcbiAgICByZXR1cm4gbGFuZyA9PT0gJ3poJyA/IGAke3NpZ259JHtofVx1NUMwRlx1NjVGNmAgOiBgJHtzaWdufSR7aH1oYDtcbiAgfVxuICBpZiAoYWJzICUgNjAgPT09IDApIHtcbiAgICBjb25zdCBtID0gYWJzIC8gNjA7XG4gICAgcmV0dXJuIGxhbmcgPT09ICd6aCcgPyBgJHtzaWdufSR7bX1cdTUyMDZcdTk0OUZgIDogYCR7c2lnbn0ke219bWA7XG4gIH1cbiAgaWYgKGFicyA+PSAzNjAwKSB7XG4gICAgY29uc3QgaCA9IE1hdGguZmxvb3IoYWJzIC8gMzYwMCk7XG4gICAgY29uc3QgbSA9IE1hdGguZmxvb3IoKGFicyAlIDM2MDApIC8gNjApO1xuICAgIHJldHVybiBsYW5nID09PSAnemgnID8gYCR7c2lnbn0ke2h9XHU1QzBGXHU2NUY2JHttfVx1NTIwNmAgOiBgJHtzaWdufSR7aH1oJHttfW1gO1xuICB9XG4gIGlmIChhYnMgPj0gNjApIHtcbiAgICBjb25zdCBtID0gTWF0aC5mbG9vcihhYnMgLyA2MCk7XG4gICAgY29uc3QgcyA9IGFicyAlIDYwO1xuICAgIHJldHVybiBsYW5nID09PSAnemgnID8gYCR7c2lnbn0ke219XHU1MjA2JHtzfVx1NzlEMmAgOiBgJHtzaWdufSR7bX1tJHtzfXNgO1xuICB9XG4gIHJldHVybiBsYW5nID09PSAnemgnID8gYCR7c2lnbn0ke2Fic31cdTc5RDJgIDogYCR7c2lnbn0ke2Fic31zYDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGRlc2NyaWJlU2NoZWR1bGVSdWxlKHJ1bGU6IFNjaGVkdWxlUnVsZSwgbGFuZzogJ3poJyB8ICdlbicgPSAnemgnKTogc3RyaW5nIHtcbiAgaWYgKHJ1bGUubW9kZSA9PT0gJ3dpbmRvdycpIHtcbiAgICBjb25zdCBkYXlzID0gZm9ybWF0V2Vla2RheXMocnVsZS5kYXlzT2ZXZWVrLCBsYW5nKTtcbiAgICBjb25zdCBjcm9zcyA9IHJ1bGUuZW5kVGltZSA8IHJ1bGUuc3RhcnRUaW1lID8gKGxhbmcgPT09ICd6aCcgPyAnXHVGRjA4XHU4REU4XHU2NUU1XHVGRjA5JyA6ICcgKG5leHQgZGF5KScpIDogJyc7XG4gICAgY29uc3QgY291bnQgPVxuICAgICAgcnVsZS5ydW5zUGVyV2luZG93ID4gMVxuICAgICAgICA/IGxhbmcgPT09ICd6aCdcbiAgICAgICAgICA/IGBcdUZGMENcdTZCQ0ZcdTdBOTdcdTk2OEZcdTY3M0EgJHtydWxlLnJ1bnNQZXJXaW5kb3d9IFx1NkIyMWBcbiAgICAgICAgICA6IGAsICR7cnVsZS5ydW5zUGVyV2luZG93fXgvd2luZG93YFxuICAgICAgICA6ICcnO1xuICAgIHJldHVybiBsYW5nID09PSAnemgnXG4gICAgICA/IGAke2RheXN9ICR7cnVsZS5zdGFydFRpbWV9IH4gJHtydWxlLmVuZFRpbWV9JHtjcm9zc30gXHU5NjhGXHU2NzNBXHU4OUU2XHU1M0QxJHtjb3VudH1gXG4gICAgICA6IGAke2RheXN9IHJhbmRvbSBpbiAke3J1bGUuc3RhcnRUaW1lfS0ke3J1bGUuZW5kVGltZX0ke2Nyb3NzfSR7Y291bnR9YDtcbiAgfVxuXG4gIGlmIChydWxlLm1vZGUgPT09ICdpbnRlcnZhbCcpIHtcbiAgICBjb25zdCBtaW5TdHIgPSBmb3JtYXREdXJhdGlvbkNvbXBhY3QocnVsZS5taW5JbnRlcnZhbFNlYywgbGFuZyk7XG4gICAgY29uc3QgbWF4U3RyID0gZm9ybWF0RHVyYXRpb25Db21wYWN0KHJ1bGUubWF4SW50ZXJ2YWxTZWMsIGxhbmcpO1xuICAgIGNvbnN0IGJhc2UgPVxuICAgICAgbGFuZyA9PT0gJ3poJ1xuICAgICAgICA/IGBcdTZCQ0ZcdTk2OTQgJHttaW5TdHJ9IH4gJHttYXhTdHJ9IFx1OTY4Rlx1NjczQVx1NUZBQVx1NzNBRmBcbiAgICAgICAgOiBgRXZlcnkgJHttaW5TdHJ9XHUyMDEzJHttYXhTdHJ9IHJhbmRvbWx5YDtcbiAgICBjb25zdCBwYXJ0czogc3RyaW5nW10gPSBbYmFzZV07XG4gICAgaWYgKHJ1bGUuYWN0aXZlRGF5c09mV2Vlay5sZW5ndGggPiAwICYmIHJ1bGUuYWN0aXZlRGF5c09mV2Vlay5sZW5ndGggPCA3KSB7XG4gICAgICBwYXJ0cy5wdXNoKGZvcm1hdFdlZWtkYXlzKHJ1bGUuYWN0aXZlRGF5c09mV2VlaywgbGFuZykpO1xuICAgIH1cbiAgICBpZiAocnVsZS5hY3RpdmVTdGFydFRpbWUgJiYgcnVsZS5hY3RpdmVFbmRUaW1lKSB7XG4gICAgICBwYXJ0cy5wdXNoKFxuICAgICAgICBsYW5nID09PSAnemgnXG4gICAgICAgICAgPyBgXHU0RUM1ICR7cnVsZS5hY3RpdmVTdGFydFRpbWV9fiR7cnVsZS5hY3RpdmVFbmRUaW1lfWBcbiAgICAgICAgICA6IGBhY3RpdmUgJHtydWxlLmFjdGl2ZVN0YXJ0VGltZX0tJHtydWxlLmFjdGl2ZUVuZFRpbWV9YCxcbiAgICAgICk7XG4gICAgfVxuICAgIHJldHVybiBwYXJ0cy5qb2luKCcgXHUwMEI3ICcpO1xuICB9XG5cbiAgLy8gaml0dGVyXG4gIGNvbnN0IGRheXMgPSBmb3JtYXRXZWVrZGF5cyhydWxlLmRheXNPZldlZWssIGxhbmcpO1xuICBjb25zdCBtaW5PZmYgPSBmb3JtYXRTaWduZWRPZmZzZXQocnVsZS5taW5PZmZzZXRTZWMsIGxhbmcpO1xuICBjb25zdCBtYXhPZmYgPSBmb3JtYXRTaWduZWRPZmZzZXQocnVsZS5tYXhPZmZzZXRTZWMsIGxhbmcpO1xuICByZXR1cm4gbGFuZyA9PT0gJ3poJ1xuICAgID8gYCR7ZGF5c30gJHtydWxlLmJhc2VUaW1lfSBcdTU3RkFcdTUxQzZcdUZGMDhcdTYyOTZcdTUyQTggJHttaW5PZmZ9IH4gJHttYXhPZmZ9XHVGRjA5YFxuICAgIDogYCR7ZGF5c30gYXQgJHtydWxlLmJhc2VUaW1lfSAoaml0dGVyICR7bWluT2ZmfSB0byAke21heE9mZn0pYDtcbn1cblxuZnVuY3Rpb24gZm9ybWF0U2lnbmVkT2Zmc2V0KHNlYzogbnVtYmVyLCBsYW5nOiAnemgnIHwgJ2VuJyk6IHN0cmluZyB7XG4gIGlmIChzZWMgPT09IDApIHJldHVybiAnMCc7XG4gIGNvbnN0IHByZWZpeCA9IHNlYyA+IDAgPyAnKycgOiAnJztcbiAgcmV0dXJuIGAke3ByZWZpeH0ke2Zvcm1hdER1cmF0aW9uQ29tcGFjdChzZWMsIGxhbmcpfWA7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBzYW5pdGl6ZVRhcmdldChyYXc6IFRhc2tUYXJnZXQpOiBUYXNrVGFyZ2V0IHtcbiAgaWYgKHJhdy5raW5kID09PSAnY29tbWFuZCcpIHtcbiAgICByZXR1cm4ge1xuICAgICAga2luZDogJ2NvbW1hbmQnLFxuICAgICAgY29tbWFuZDogU3RyaW5nKHJhdy5jb21tYW5kID8/ICcnKS50cmltKCksXG4gICAgICBjd2Q6IHJhdy5jd2Q/LnRyaW0oKSB8fCB1bmRlZmluZWQsXG4gICAgICB0aW1lb3V0U2VjOiBjbGFtcEludChyYXcudGltZW91dFNlYywgNSwgMzYwMCwgMTIwKSxcbiAgICAgIGVudjogcmF3LmVudiAmJiB0eXBlb2YgcmF3LmVudiA9PT0gJ29iamVjdCcgPyB7IC4uLnJhdy5lbnYgfSA6IHVuZGVmaW5lZCxcbiAgICB9O1xuICB9XG4gIHJldHVybiB7XG4gICAga2luZDogJ2FnZW50JyxcbiAgICBwcm9tcHQ6IFN0cmluZyhyYXcucHJvbXB0ID8/ICcnKS50cmltKCksXG4gICAgc2Vzc2lvbk1vZGU6IHJhdy5zZXNzaW9uTW9kZSA9PT0gJ3JldXNlJyA/ICdyZXVzZScgOiAnbmV3JyxcbiAgICB0YXJnZXRTZXNzaW9uSWQ6IHJhdy50YXJnZXRTZXNzaW9uSWQ/LnRyaW0oKSB8fCB1bmRlZmluZWQsXG4gICAgd29ya3NwYWNlUGF0aDogcmF3LndvcmtzcGFjZVBhdGg/LnRyaW0oKSB8fCB1bmRlZmluZWQsXG4gICAgcHJlc2V0SWQ6IHJhdy5wcmVzZXRJZD8udHJpbSgpIHx8IHVuZGVmaW5lZCxcbiAgICBwcm92aWRlcjogcmF3LnByb3ZpZGVyPy50cmltKCkgfHwgdW5kZWZpbmVkLFxuICAgIG1vZGVsOiByYXcubW9kZWw/LnRyaW0oKSB8fCB1bmRlZmluZWQsXG4gICAgdGltZW91dFNlYzogY2xhbXBJbnQocmF3LnRpbWVvdXRTZWMsIDE1LCA3MjAwLCAzMDApLFxuICB9O1xufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxtQkFBaUU7OztBQ1kxRCxTQUFTLHNCQUE4QjtBQUM1QyxNQUFJO0FBQ0YsV0FBTyxLQUFLLGVBQWUsRUFBRSxnQkFBZ0IsRUFBRSxZQUFZO0FBQUEsRUFDN0QsUUFBUTtBQUNOLFdBQU87QUFBQSxFQUNUO0FBQ0Y7QUFtQ08sU0FBUywwQkFBOEM7QUFDNUQsU0FBTztBQUFBLElBQ0wsTUFBTTtBQUFBLElBQ04sV0FBVztBQUFBLElBQ1gsU0FBUztBQUFBLElBQ1QsWUFBWSxDQUFDLEdBQUcsR0FBRyxHQUFHLEdBQUcsQ0FBQztBQUFBLElBQzFCLGVBQWU7QUFBQSxFQUNqQjtBQUNGO0FBRU8sU0FBUyw0QkFBa0Q7QUFDaEUsU0FBTztBQUFBLElBQ0wsTUFBTTtBQUFBLElBQ04sZ0JBQWdCO0FBQUE7QUFBQSxJQUNoQixnQkFBZ0I7QUFBQTtBQUFBLElBQ2hCLGtCQUFrQixDQUFDO0FBQUEsSUFDbkIsaUJBQWlCO0FBQUEsSUFDakIsZUFBZTtBQUFBLEVBQ2pCO0FBQ0Y7QUFFTyxTQUFTLDBCQUE4QztBQUM1RCxTQUFPO0FBQUEsSUFDTCxNQUFNO0FBQUEsSUFDTixVQUFVO0FBQUEsSUFDVixZQUFZLENBQUMsR0FBRyxHQUFHLEdBQUcsR0FBRyxDQUFDO0FBQUEsSUFDMUIsY0FBYztBQUFBLElBQ2QsY0FBYztBQUFBO0FBQUEsRUFDaEI7QUFDRjtBQUVPLFNBQVMseUJBQXlCLG1CQUFtQixJQUFJLGdCQUFnQixJQUFxQjtBQUNuRyxTQUFPO0FBQUEsSUFDTCxNQUFNO0FBQUEsSUFDTixRQUFRO0FBQUEsSUFDUixhQUFhO0FBQUEsSUFDYixpQkFBaUI7QUFBQSxJQUNqQixlQUFlO0FBQUEsSUFDZixVQUFVO0FBQUEsSUFDVixVQUFVO0FBQUEsSUFDVixPQUFPO0FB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O0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQ0Y7QUFFQSxJQUFNLFNBQVM7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFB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

    return module.exports;
  }
});
