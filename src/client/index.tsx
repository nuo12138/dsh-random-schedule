import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  createDefaultAgentTarget,
  createDefaultCommandTarget,
  createDefaultIntervalRule,
  createDefaultJitterRule,
  createDefaultWindowRule,
  describeScheduleRule,
  detectLocalTimezone,
  formatDurationCompact,
} from '../shared/defaults.js';
import type {
  AgentTaskTarget,
  CommandTaskTarget,
  IntervalScheduleRule,
  JitterScheduleRule,
  MisfirePolicy,
  RandomScheduleGlobalConfig,
  RandomScheduleTask,
  RunStatus,
  ScheduleMode,
  ScheduleRule,
  SchedulerStateSnapshot,
  TaskInput,
  TaskRunRecord,
  TaskTarget,
  Weekday,
  WindowScheduleRule,
} from '../shared/types.js';

const NS = 'dsh-random-schedule';
const PANEL_ID = 'random-schedule';
const STYLE_ID = 'dsh-random-schedule/ui.css';

const zh = {
  nav: '随机定时',
  title: '随机定时任务调度器 (dsh-random-schedule)',
  subtitle: '支持时段窗口随机、随机间隔循环、基准时间抖动；自动触发 DSH Agent 或本地命令',
};

const en = {
  nav: 'Random Cron',
  title: 'Random Scheduler (dsh-random-schedule)',
  subtitle: 'Run DSH Agent prompts or shell commands at randomized times (window, interval, jitter)',
};

const WEEKDAY_LABELS: Array<{ day: Weekday; label: string }> = [
  { day: 1, label: '周一' },
  { day: 2, label: '周二' },
  { day: 3, label: '周三' },
  { day: 4, label: '周四' },
  { day: 5, label: '周五' },
  { day: 6, label: '周六' },
  { day: 0, label: '周日' },
];

const COMMON_TIMEZONES = [
  'Asia/Shanghai',
  'Asia/Tokyo',
  'Asia/Singapore',
  'Asia/Hong_Kong',
  'UTC',
  'America/New_York',
  'America/Los_Angeles',
  'Europe/London',
  'Europe/Berlin',
];

const STYLES = `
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

function injectStyles(): void {
  if (typeof document === 'undefined') return;
  if (document.querySelector(`style[data-plugin-css="${STYLE_ID}"]`)) return;
  const tag = document.createElement('style');
  tag.dataset.plugin = NS;
  tag.dataset.pluginCss = STYLE_ID;
  tag.textContent = STYLES;
  document.head.appendChild(tag);
}

interface ClientConnectionLike {
  rpc?: {
    call(
      channel: string,
      endpoint: string,
      payload: unknown,
    ): Promise<{ ok: true; value: unknown } | { ok: false; error: { message?: string } }>;
  };
}

/**
 * Triple-transport host caller compatible with DSH Desktop (Electron) & Web:
 * 1) POST /api/random-schedule.rpc (DSH Connection Fetch)
 * 2) connection.rpc.call('/random-schedule', ...) (DSH Connection RPC)
 * 3) POST /api/random-schedule/rpc (Direct HTTP fallback)
 */
async function callHost<T>(
  connection: ClientConnectionLike | undefined,
  endpoint: string,
  payload: Record<string, unknown> = {},
): Promise<T> {
  const errors: string[] = [];

  try {
    const res = await fetch('/api/random-schedule.rpc', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ endpoint, payload }),
    });
    if (res.status !== 404 && res.status !== 405) {
      const json = (await res.json()) as { ok?: boolean; value?: T; error?: { message?: string } };
      if (!res.ok || !json.ok) {
        throw new Error(json.error?.message || `HTTP ${res.status}`);
      }
      return json.value as T;
    }
    errors.push(`fetch(/api/random-schedule.rpc): HTTP ${res.status}`);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (!msg.includes('HTTP 404') && !msg.includes('HTTP 405')) {
      throw err;
    }
    errors.push(msg);
  }

  if (connection?.rpc?.call) {
    try {
      const res = await connection.rpc.call('/random-schedule', endpoint, payload);
      if (res && res.ok) return res.value as T;
      const errMsg = res && !res.ok ? res.error?.message || 'RPC error' : 'Invalid RPC response';
      throw new Error(errMsg);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (!msg.includes('HTTP 404') && !msg.includes('HTTP 405') && !msg.includes('transport failure')) {
        throw err;
      }
      errors.push(msg);
    }
  }

  const fallbackRes = await fetch('/api/random-schedule/rpc', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ endpoint, payload }),
  });
  const fallbackJson = (await fallbackRes.json()) as {
    ok?: boolean;
    value?: T;
    error?: { message?: string };
  };
  if (!fallbackRes.ok || !fallbackJson.ok) {
    throw new Error(fallbackJson.error?.message || errors.join('; ') || `HTTP ${fallbackRes.status}`);
  }
  return fallbackJson.value as T;
}

function formatDateTime(ts?: number, timezone?: string): string {
  if (!ts) return '—';
  try {
    return new Intl.DateTimeFormat('zh-CN', {
      timeZone: timezone || undefined,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23',
    }).format(new Date(ts));
  } catch {
    return new Date(ts).toLocaleString();
  }
}

function formatCountdown(targetMs: number | undefined, nowMs: number): string {
  if (!targetMs) return '未排程';
  const diffSec = Math.round((targetMs - nowMs) / 1000);
  if (diffSec <= 0) return '即将触发...';
  const days = Math.floor(diffSec / 86400);
  const hours = Math.floor((diffSec % 86400) / 3600);
  const mins = Math.floor((diffSec % 3600) / 60);
  const secs = diffSec % 60;
  if (days > 0) return `${days}天 ${hours}小时 ${mins}分后`;
  if (hours > 0) return `${hours}小时 ${mins}分 ${secs}秒后`;
  if (mins > 0) return `${mins}分 ${secs}秒后`;
  return `${secs}秒后`;
}

function statusBadge(status?: RunStatus): { text: string; cls: string } {
  switch (status) {
    case 'running':
      return { text: '运行中', cls: 'brand' };
    case 'success':
      return { text: '成功', cls: 'ok' };
    case 'timeout':
      return { text: '超时', cls: 'warn' };
    case 'cancelled':
      return { text: '已取消', cls: 'warn' };
    case 'error':
      return { text: '失败', cls: 'err' };
    default:
      return { text: '待执行', cls: '' };
  }
}

function modeLabel(mode: ScheduleMode): string {
  if (mode === 'window') return '时段窗口随机';
  if (mode === 'interval') return '随机间隔循环';
  return '基准时间+抖动';
}

interface EditorDraft {
  editingId?: string;
  name: string;
  description: string;
  enabled: boolean;
  timezone: string;
  misfirePolicy: MisfirePolicy;
  maxRuns: number;
  schedule: ScheduleRule;
  target: TaskTarget;
}

function createBlankDraft(config?: RandomScheduleGlobalConfig): EditorDraft {
  return {
    name: '',
    description: '',
    enabled: true,
    timezone: config?.defaultTimezone || detectLocalTimezone(),
    misfirePolicy: 'skip',
    maxRuns: 0,
    schedule: createDefaultWindowRule(),
    target: createDefaultAgentTarget(config?.defaultWorkspace || '', config?.defaultPreset || ''),
  };
}

function taskToDraft(task: RandomScheduleTask): EditorDraft {
  return {
    editingId: task.id,
    name: task.name,
    description: task.description || '',
    enabled: task.enabled,
    timezone: task.timezone,
    misfirePolicy: task.misfirePolicy,
    maxRuns: task.maxRuns || 0,
    schedule: structuredClone(task.schedule),
    target: structuredClone(task.target),
  };
}

function RandomScheduleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <polyline points="12 7 12 12 15.5 14" />
      <path d="M18.5 3.5l2 2-2 2" />
      <path d="M5.5 3.5l-2 2 2 2" />
    </svg>
  );
}

interface PanelProps {
  connection?: ClientConnectionLike;
  fullPage?: boolean;
}

function RandomSchedulePanel({ connection, fullPage }: PanelProps) {
  injectStyles();

  const [state, setState] = useState<SchedulerStateSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [tab, setTab] = useState<'tasks' | 'history' | 'settings' | 'logs'>('tasks');
  const [draft, setDraft] = useState<EditorDraft | null>(null);
  const [previewRuns, setPreviewRuns] = useState<
    Array<{ timestamp: number; iso: string; localLabel: string }>
  >([]);
  const [draftGlobal, setDraftGlobal] = useState<RandomScheduleGlobalConfig | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [expandedRunId, setExpandedRunId] = useState<string | null>(null);
  const [intervalUnit, setIntervalUnit] = useState<'sec' | 'min' | 'hour'>('min');

  const refresh = useCallback(async () => {
    try {
      const snap = await callHost<SchedulerStateSnapshot>(connection, 'state');
      setState(snap);
      setDraftGlobal((prev) => prev ?? snap.config);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }, [connection]);

  useEffect(() => {
    void refresh();
    const poll = setInterval(() => {
      void refresh();
    }, 4000);
    return () => clearInterval(poll);
  }, [refresh]);

  useEffect(() => {
    const ticker = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(ticker);
  }, []);

  const flashNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => {
      setNotice((curr) => (curr === msg ? null : curr));
    }, 3500);
  };

  const openCreateEditor = () => {
    const nextDraft = createBlankDraft(state?.config);
    setDraft(nextDraft);
    setIntervalUnit('min');
    setPreviewRuns([]);
    void runPreview(nextDraft.schedule, nextDraft.timezone);
  };

  const openEditEditor = (task: RandomScheduleTask) => {
    const nextDraft = taskToDraft(task);
    setDraft(nextDraft);
    if (task.schedule.mode === 'interval') {
      if (task.schedule.minIntervalSec % 3600 === 0 && task.schedule.maxIntervalSec % 3600 === 0) {
        setIntervalUnit('hour');
      } else if (task.schedule.minIntervalSec % 60 === 0 && task.schedule.maxIntervalSec % 60 === 0) {
        setIntervalUnit('min');
      } else {
        setIntervalUnit('sec');
      }
    }
    setPreviewRuns([]);
    void runPreview(nextDraft.schedule, nextDraft.timezone);
  };

  const runPreview = async (schedule: ScheduleRule, timezone: string) => {
    try {
      const res = await callHost<{
        runs: Array<{ timestamp: number; iso: string; localLabel: string }>;
      }>(connection, 'schedule.preview', { schedule, timezone, count: 5 });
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
      const input: TaskInput = {
        name: draft.name.trim(),
        description: draft.description.trim() || undefined,
        enabled: draft.enabled,
        timezone: draft.timezone.trim() || detectLocalTimezone(),
        schedule: draft.schedule,
        target: draft.target,
        misfirePolicy: draft.misfirePolicy,
        maxRuns: draft.maxRuns > 0 ? draft.maxRuns : undefined,
      };
      if (draft.editingId) {
        await callHost(connection, 'task.update', { id: draft.editingId, patch: input });
        flashNotice(`已更新任务「${input.name}」`);
      } else {
        await callHost(connection, 'task.create', input as unknown as Record<string, unknown>);
        flashNotice(`已创建随机定时任务「${input.name}」`);
      }
      setDraft(null);
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setSaving(false);
    }
  };

  const toggleTask = async (task: RandomScheduleTask) => {
    try {
      await callHost(connection, 'task.toggle', { id: task.id, enabled: !task.enabled });
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  };

  const rerollTask = async (task: RandomScheduleTask) => {
    try {
      const updated = await callHost<RandomScheduleTask>(connection, 'task.reroll', { id: task.id });
      flashNotice(`已重抽「${task.name}」下次时间：${formatDateTime(updated.nextRunAt, updated.timezone)}`);
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  };

  const runNow = async (task: RandomScheduleTask) => {
    try {
      await callHost(connection, 'task.run', { id: task.id });
      flashNotice(`已立即触发「${task.name}」`);
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  };

  const deleteTask = async (task: RandomScheduleTask) => {
    if (typeof window !== 'undefined' && !window.confirm(`确定删除任务「${task.name}」吗？`)) {
      return;
    }
    try {
      await callHost(connection, 'task.delete', { id: task.id });
      flashNotice(`已删除任务「${task.name}」`);
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  };

  const cancelRun = async (runId: string) => {
    try {
      await callHost(connection, 'run.cancel', { runId });
      flashNotice('已发送取消信号');
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  };

  const clearHistory = async () => {
    try {
      await callHost(connection, 'history.clear', {});
      flashNotice('已清空执行历史');
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  };

  const toggleGlobalPause = async () => {
    if (!state) return;
    try {
      const updated = await callHost<RandomScheduleGlobalConfig>(connection, 'config.update', {
        paused: !state.config.paused,
      });
      setDraftGlobal(updated);
      flashNotice(updated.paused ? '已全局暂停所有定时调度' : '已恢复全局定时调度');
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
      const updated = await callHost<RandomScheduleGlobalConfig>(
        connection,
        'config.update',
        draftGlobal as unknown as Record<string, unknown>,
      );
      setDraftGlobal(updated);
      flashNotice('已保存全局设置');
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setSaving(false);
    }
  };

  const stats = useMemo(() => {
    const tasks = state?.tasks ?? [];
    const enabled = tasks.filter((t) => t.enabled).length;
    const running = state?.activeRuns?.length ?? 0;
    const totalRuns = tasks.reduce((sum, t) => sum + (t.runCount || 0), 0);
    return { total: tasks.length, enabled, running, totalRuns };
  }, [state]);

  const activeTaskIds = useMemo(() => {
    return new Set((state?.activeRuns ?? []).map((r) => r.taskId));
  }, [state]);

  const switchScheduleMode = (mode: ScheduleMode) => {
    if (!draft) return;
    const nextRule: ScheduleRule =
      mode === 'window'
        ? createDefaultWindowRule()
        : mode === 'interval'
          ? createDefaultIntervalRule()
          : createDefaultJitterRule();
    setDraft({ ...draft, schedule: nextRule });
    void runPreview(nextRule, draft.timezone);
  };

  const switchTargetKind = (kind: 'agent' | 'command') => {
    if (!draft) return;
    const nextTarget: TaskTarget =
      kind === 'agent'
        ? createDefaultAgentTarget(state?.config.defaultWorkspace, state?.config.defaultPreset)
        : createDefaultCommandTarget(state?.config.defaultWorkspace);
    setDraft({ ...draft, target: nextTarget });
  };

  const patchAgentTarget = (patch: Partial<AgentTaskTarget>) => {
    if (!draft || draft.target.kind !== 'agent') return;
    setDraft({ ...draft, target: { ...draft.target, ...patch, kind: 'agent' } });
  };

  const patchCommandTarget = (patch: Partial<CommandTaskTarget>) => {
    if (!draft || draft.target.kind !== 'command') return;
    setDraft({ ...draft, target: { ...draft.target, ...patch, kind: 'command' } });
  };

  const toggleWeekday = (current: Weekday[], day: Weekday): Weekday[] => {
    if (current.includes(day)) return current.filter((d) => d !== day);
    return [...current, day].sort((a, b) => a - b);
  };

  const unitFactor = intervalUnit === 'hour' ? 3600 : intervalUnit === 'min' ? 60 : 1;

  const content = (
    <div className="rsched-root">
      <div className="rsched-header">
        <div>
          <h2 className="rsched-title">{zh.title}</h2>
          <p className="rsched-sub">{zh.subtitle}</p>
        </div>
        <div className="rsched-tabs">
          <button
            className={`rsched-tab ${tab === 'tasks' ? 'active' : ''}`}
            onClick={() => setTab('tasks')}
          >
            定时任务 ({stats.total})
          </button>
          <button
            className={`rsched-tab ${tab === 'history' ? 'active' : ''}`}
            onClick={() => setTab('history')}
          >
            执行历史 ({state?.history.length ?? 0})
          </button>
          <button
            className={`rsched-tab ${tab === 'settings' ? 'active' : ''}`}
            onClick={() => setTab('settings')}
          >
            全局设置
          </button>
          <button
            className={`rsched-tab ${tab === 'logs' ? 'active' : ''}`}
            onClick={() => setTab('logs')}
          >
            运行日志
          </button>
        </div>
      </div>

      {error && <div className="rsched-err">⚠️ {error}</div>}
      {notice && <div className="rsched-hint">✅ {notice}</div>}

      {loading && !state ? (
        <div className="rsched-card">正在连接 dsh-random-schedule 宿主服务...</div>
      ) : (
        <>
          <div className="rsched-stats">
            <div className="rsched-stat">
              <div className="rsched-stat-label">调度器状态</div>
              <div className="rsched-stat-num" style={{ color: state?.config.paused ? '#d97706' : '#16a34a' }}>
                {state?.config.paused ? '已全局暂停' : '运行中'}
              </div>
            </div>
            <div className="rsched-stat">
              <div className="rsched-stat-label">已启用 / 总任务</div>
              <div className="rsched-stat-num">
                {stats.enabled} / {stats.total}
              </div>
            </div>
            <div className="rsched-stat">
              <div className="rsched-stat-label">当前执行中</div>
              <div className="rsched-stat-num">{stats.running}</div>
            </div>
            <div className="rsched-stat">
              <div className="rsched-stat-label">累计触发次数</div>
              <div className="rsched-stat-num">{stats.totalRuns}</div>
            </div>
          </div>

          {tab === 'tasks' && (
            <>
              <div className="rsched-inline" style={{ justifyContent: 'space-between' }}>
                <div className="rsched-actions">
                  <button className="rsched-btn primary" onClick={openCreateEditor}>
                    + 新建随机定时任务
                  </button>
                  <button className="rsched-btn" onClick={toggleGlobalPause}>
                    {state?.config.paused ? '▶ 恢复全局调度' : '⏸ 全局暂停'}
                  </button>
                </div>
                <button className="rsched-btn" onClick={() => void refresh()}>
                  刷新状态
                </button>
              </div>

              {draft && (
                <div className="rsched-card" style={{ borderColor: 'var(--dsw-alias-brand-primary, #4f6ef7)' }}>
                  <div className="rsched-task-top">
                    <strong>{draft.editingId ? '编辑随机定时任务' : '新建随机定时任务'}</strong>
                    <button className="rsched-btn" onClick={() => setDraft(null)}>
                      取消
                    </button>
                  </div>

                  <div className="rsched-row">
                    <span className="rsched-label">任务名称 *</span>
                    <input
                      className="rsched-input"
                      placeholder="例如：每日上午随机巡检 / 定时随机打卡提醒"
                      value={draft.name}
                      onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                    />
                  </div>

                  <div className="rsched-row">
                    <span className="rsched-label">备注说明</span>
                    <input
                      className="rsched-input"
                      placeholder="可选说明"
                      value={draft.description}
                      onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                    />
                  </div>

                  <div className="rsched-row">
                    <span className="rsched-label">随机调度模式</span>
                    <div className="rsched-inline">
                      {(['window', 'interval', 'jitter'] as ScheduleMode[]).map((m) => (
                        <button
                          key={m}
                          type="button"
                          className={`rsched-chip ${draft.schedule.mode === m ? 'selected' : ''}`}
                          onClick={() => switchScheduleMode(m)}
                        >
                          {modeLabel(m)}
                        </button>
                      ))}
                    </div>
                  </div>

                  {draft.schedule.mode === 'window' && (
                    <>
                      <div className="rsched-row">
                        <span className="rsched-label">随机时间窗口</span>
                        <div className="rsched-inline">
                          <input
                            className="rsched-input"
                            style={{ width: 130 }}
                            type="time"
                            value={draft.schedule.startTime}
                            onChange={(e) =>
                              setDraft({
                                ...draft,
                                schedule: { ...(draft.schedule as WindowScheduleRule), startTime: e.target.value },
                              })
                            }
                          />
                          <span>至</span>
                          <input
                            className="rsched-input"
                            style={{ width: 130 }}
                            type="time"
                            value={draft.schedule.endTime}
                            onChange={(e) =>
                              setDraft({
                                ...draft,
                                schedule: { ...(draft.schedule as WindowScheduleRule), endTime: e.target.value },
                              })
                            }
                          />
                          <span style={{ fontSize: 11, opacity: 0.68 }}>（结束早于开始则自动跨午夜）</span>
                        </div>
                      </div>
                      <div className="rsched-row">
                        <span className="rsched-label">单窗口执行次数</span>
                        <div className="rsched-inline">
                          <input
                            className="rsched-input"
                            style={{ width: 90 }}
                            type="number"
                            min={1}
                            max={20}
                            value={draft.schedule.runsPerWindow}
                            onChange={(e) =>
                              setDraft({
                                ...draft,
                                schedule: {
                                  ...(draft.schedule as WindowScheduleRule),
                                  runsPerWindow: Math.max(1, Math.min(20, Number(e.target.value) || 1)),
                                },
                              })
                            }
                          />
                          <span style={{ fontSize: 12, opacity: 0.7 }}>次 / 每个匹配窗口</span>
                        </div>
                      </div>
                      <div className="rsched-row">
                        <span className="rsched-label">重复星期</span>
                        <div className="rsched-inline">
                          <button
                            type="button"
                            className={`rsched-chip ${draft.schedule.daysOfWeek.length === 0 ? 'selected' : ''}`}
                            onClick={() =>
                              setDraft({
                                ...draft,
                                schedule: { ...(draft.schedule as WindowScheduleRule), daysOfWeek: [] },
                              })
                            }
                          >
                            每天
                          </button>
                          <button
                            type="button"
                            className="rsched-chip"
                            onClick={() =>
                              setDraft({
                                ...draft,
                                schedule: { ...(draft.schedule as WindowScheduleRule), daysOfWeek: [1, 2, 3, 4, 5] },
                              })
                            }
                          >
                            工作日
                          </button>
                          {WEEKDAY_LABELS.map(({ day, label }) => (
                            <button
                              key={day}
                              type="button"
                              className={`rsched-chip ${draft.schedule.mode === 'window' && draft.schedule.daysOfWeek.includes(day) ? 'selected' : ''}`}
                              onClick={() =>
                                setDraft({
                                  ...draft,
                                  schedule: {
                                    ...(draft.schedule as WindowScheduleRule),
                                    daysOfWeek: toggleWeekday((draft.schedule as WindowScheduleRule).daysOfWeek, day),
                                  },
                                })
                              }
                            >
                              {label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </>
                  )}

                  {draft.schedule.mode === 'interval' && (
                    <>
                      <div className="rsched-row">
                        <span className="rsched-label">随机间隔范围</span>
                        <div className="rsched-inline">
                          <input
                            className="rsched-input"
                            style={{ width: 95 }}
                            type="number"
                            min={1}
                            value={Math.max(1, Math.round(draft.schedule.minIntervalSec / unitFactor))}
                            onChange={(e) => {
                              const minSec = Math.max(5, Math.round((Number(e.target.value) || 1) * unitFactor));
                              const cur = draft.schedule as IntervalScheduleRule;
                              setDraft({
                                ...draft,
                                schedule: {
                                  ...cur,
                                  minIntervalSec: minSec,
                                  maxIntervalSec: Math.max(minSec, cur.maxIntervalSec),
                                },
                              });
                            }}
                          />
                          <span>~</span>
                          <input
                            className="rsched-input"
                            style={{ width: 95 }}
                            type="number"
                            min={1}
                            value={Math.max(1, Math.round(draft.schedule.maxIntervalSec / unitFactor))}
                            onChange={(e) => {
                              const cur = draft.schedule as IntervalScheduleRule;
                              const maxSec = Math.max(cur.minIntervalSec, Math.round((Number(e.target.value) || 1) * unitFactor));
                              setDraft({
                                ...draft,
                                schedule: { ...cur, maxIntervalSec: maxSec },
                              });
                            }}
                          />
                          <select
                            className="rsched-select"
                            style={{ width: 88 }}
                            value={intervalUnit}
                            onChange={(e) => setIntervalUnit(e.target.value as 'sec' | 'min' | 'hour')}
                          >
                            <option value="sec">秒</option>
                            <option value="min">分钟</option>
                            <option value="hour">小时</option>
                          </select>
                          <span style={{ fontSize: 11, opacity: 0.7 }}>
                            ({formatDurationCompact(draft.schedule.minIntervalSec)} ~ {formatDurationCompact(draft.schedule.maxIntervalSec)})
                          </span>
                        </div>
                      </div>
                      <div className="rsched-row">
                        <span className="rsched-label">活跃时段（可选）</span>
                        <div className="rsched-inline">
                          <input
                            className="rsched-input"
                            style={{ width: 130 }}
                            type="time"
                            value={draft.schedule.activeStartTime || ''}
                            onChange={(e) =>
                              setDraft({
                                ...draft,
                                schedule: {
                                  ...(draft.schedule as IntervalScheduleRule),
                                  activeStartTime: e.target.value || undefined,
                                },
                              })
                            }
                          />
                          <span>至</span>
                          <input
                            className="rsched-input"
                            style={{ width: 130 }}
                            type="time"
                            value={draft.schedule.activeEndTime || ''}
                            onChange={(e) =>
                              setDraft({
                                ...draft,
                                schedule: {
                                  ...(draft.schedule as IntervalScheduleRule),
                                  activeEndTime: e.target.value || undefined,
                                },
                              })
                            }
                          />
                          <button
                            type="button"
                            className="rsched-btn"
                            onClick={() =>
                              setDraft({
                                ...draft,
                                schedule: {
                                  ...(draft.schedule as IntervalScheduleRule),
                                  activeStartTime: undefined,
                                  activeEndTime: undefined,
                                },
                              })
                            }
                          >
                            全天运行
                          </button>
                        </div>
                      </div>
                      <div className="rsched-row">
                        <span className="rsched-label">活跃星期</span>
                        <div className="rsched-inline">
                          <button
                            type="button"
                            className={`rsched-chip ${draft.schedule.activeDaysOfWeek.length === 0 ? 'selected' : ''}`}
                            onClick={() =>
                              setDraft({
                                ...draft,
                                schedule: { ...(draft.schedule as IntervalScheduleRule), activeDaysOfWeek: [] },
                              })
                            }
                          >
                            每天
                          </button>
                          {WEEKDAY_LABELS.map(({ day, label }) => (
                            <button
                              key={day}
                              type="button"
                              className={`rsched-chip ${draft.schedule.mode === 'interval' && draft.schedule.activeDaysOfWeek.includes(day) ? 'selected' : ''}`}
                              onClick={() =>
                                setDraft({
                                  ...draft,
                                  schedule: {
                                    ...(draft.schedule as IntervalScheduleRule),
                                    activeDaysOfWeek: toggleWeekday(
                                      (draft.schedule as IntervalScheduleRule).activeDaysOfWeek,
                                      day,
                                    ),
                                  },
                                })
                              }
                            >
                              {label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </>
                  )}

                  {draft.schedule.mode === 'jitter' && (
                    <>
                      <div className="rsched-row">
                        <span className="rsched-label">基准时间</span>
                        <input
                          className="rsched-input"
                          style={{ width: 140 }}
                          type="time"
                          value={draft.schedule.baseTime}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              schedule: { ...(draft.schedule as JitterScheduleRule), baseTime: e.target.value },
                            })
                          }
                        />
                      </div>
                      <div className="rsched-row">
                        <span className="rsched-label">随机抖动（分钟）</span>
                        <div className="rsched-inline">
                          <input
                            className="rsched-input"
                            style={{ width: 100 }}
                            type="number"
                            min={-720}
                            max={720}
                            value={Math.round(draft.schedule.minOffsetSec / 60)}
                            onChange={(e) => {
                              const cur = draft.schedule as JitterScheduleRule;
                              const minOff = Math.round((Number(e.target.value) || 0) * 60);
                              setDraft({
                                ...draft,
                                schedule: {
                                  ...cur,
                                  minOffsetSec: minOff,
                                  maxOffsetSec: Math.max(minOff, cur.maxOffsetSec),
                                },
                              });
                            }}
                          />
                          <span>~</span>
                          <input
                            className="rsched-input"
                            style={{ width: 100 }}
                            type="number"
                            min={-720}
                            max={720}
                            value={Math.round(draft.schedule.maxOffsetSec / 60)}
                            onChange={(e) => {
                              const cur = draft.schedule as JitterScheduleRule;
                              const maxOff = Math.max(cur.minOffsetSec, Math.round((Number(e.target.value) || 0) * 60));
                              setDraft({
                                ...draft,
                                schedule: { ...cur, maxOffsetSec: maxOff },
                              });
                            }}
                          />
                          <span style={{ fontSize: 11, opacity: 0.68 }}>（支持负数提前，例如 -10 ~ +30 分钟）</span>
                        </div>
                      </div>
                      <div className="rsched-row">
                        <span className="rsched-label">重复星期</span>
                        <div className="rsched-inline">
                          <button
                            type="button"
                            className={`rsched-chip ${draft.schedule.daysOfWeek.length === 0 ? 'selected' : ''}`}
                            onClick={() =>
                              setDraft({
                                ...draft,
                                schedule: { ...(draft.schedule as JitterScheduleRule), daysOfWeek: [] },
                              })
                            }
                          >
                            每天
                          </button>
                          <button
                            type="button"
                            className="rsched-chip"
                            onClick={() =>
                              setDraft({
                                ...draft,
                                schedule: { ...(draft.schedule as JitterScheduleRule), daysOfWeek: [1, 2, 3, 4, 5] },
                              })
                            }
                          >
                            工作日
                          </button>
                          {WEEKDAY_LABELS.map(({ day, label }) => (
                            <button
                              key={day}
                              type="button"
                              className={`rsched-chip ${draft.schedule.mode === 'jitter' && draft.schedule.daysOfWeek.includes(day) ? 'selected' : ''}`}
                              onClick={() =>
                                setDraft({
                                  ...draft,
                                  schedule: {
                                    ...(draft.schedule as JitterScheduleRule),
                                    daysOfWeek: toggleWeekday((draft.schedule as JitterScheduleRule).daysOfWeek, day),
                                  },
                                })
                              }
                            >
                              {label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </>
                  )}

                  <div className="rsched-row">
                    <span className="rsched-label">随机抽样预览</span>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <div className="rsched-inline">
                        <button
                          type="button"
                          className="rsched-btn"
                          onClick={() => void runPreview(draft.schedule, draft.timezone)}
                        >
                          🎲 重新模拟未来 5 次随机触发
                        </button>
                        <span style={{ fontSize: 11, opacity: 0.7 }}>
                          规则：{describeScheduleRule(draft.schedule, 'zh')}
                        </span>
                      </div>
                      {previewRuns.length > 0 && (
                        <div className="rsched-preview-list">
                          {previewRuns.map((r, i) => (
                            <div key={`${r.timestamp}-${i}`}>
                              #{i + 1} · {r.localLabel}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <hr style={{ border: 0, borderTop: '1px solid rgba(128,128,128,0.18)', width: '100%' }} />

                  <div className="rsched-row">
                    <span className="rsched-label">执行目标类型</span>
                    <div className="rsched-inline">
                      <button
                        type="button"
                        className={`rsched-chip ${draft.target.kind === 'agent' ? 'selected' : ''}`}
                        onClick={() => switchTargetKind('agent')}
                      >
                        🤖 触发 DSH Agent
                      </button>
                      <button
                        type="button"
                        className={`rsched-chip ${draft.target.kind === 'command' ? 'selected' : ''}`}
                        onClick={() => switchTargetKind('command')}
                      >
                        💻 执行本地命令
                      </button>
                    </div>
                  </div>

                  {draft.target.kind === 'agent' ? (
                    <>
                      <div className="rsched-row">
                        <span className="rsched-label">Prompt 指令 *</span>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                          <textarea
                            className="rsched-textarea"
                            placeholder="输入到达随机时间后发给 Agent 的指令..."
                            value={draft.target.prompt}
                            onChange={(e) => patchAgentTarget({ prompt: e.target.value })}
                          />
                          <div className="rsched-inline" style={{ fontSize: 11, opacity: 0.72 }}>
                            <span>可用变量：</span>
                            {['{{now}}', '{{date}}', '{{time}}', '{{task.name}}', '{{runCount}}'].map((v) => (
                              <button
                                key={v}
                                type="button"
                                className="rsched-chip"
                                style={{ fontSize: 11, padding: '2px 7px' }}
                                onClick={() =>
                                  patchAgentTarget({
                                    prompt: `${draft.target.kind === 'agent' ? draft.target.prompt : ''}${v}`,
                                  })
                                }
                              >
                                {v}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="rsched-row">
                        <span className="rsched-label">会话模式</span>
                        <div className="rsched-inline">
                          <select
                            className="rsched-select"
                            style={{ width: 200 }}
                            value={draft.target.sessionMode}
                            onChange={(e) =>
                              patchAgentTarget({
                                sessionMode: e.target.value === 'reuse' ? 'reuse' : 'new',
                              })
                            }
                          >
                            <option value="new">每次新建独立会话</option>
                            <option value="reuse">复用固定会话（可联动 IM 推送）</option>
                          </select>
                          {draft.target.sessionMode === 'reuse' && (
                            <input
                              className="rsched-input"
                              style={{ flex: 1, minWidth: 200 }}
                              placeholder="可选：填写已有 Session ID（留空则自动创建并持久复用）"
                              value={draft.target.targetSessionId || ''}
                              onChange={(e) => patchAgentTarget({ targetSessionId: e.target.value })}
                            />
                          )}
                        </div>
                      </div>

                      <div className="rsched-row">
                        <span className="rsched-label">工作区目录</span>
                        <div className="rsched-inline">
                          {state && state.workspaces.length > 0 && (
                            <select
                              className="rsched-select"
                              style={{ width: 220 }}
                              value={
                                state.workspaces.some((w) => w.path === (draft.target.kind === 'agent' ? draft.target.workspacePath : ''))
                                  ? draft.target.workspacePath
                                  : ''
                              }
                              onChange={(e) => {
                                if (e.target.value) {
                                  patchAgentTarget({ workspacePath: e.target.value });
                                }
                              }}
                            >
                              <option value="">选择已有工作区...</option>
                              {state.workspaces.map((w) => (
                                <option key={w.id} value={w.path}>
                                  {w.title ? `${w.title} (${w.path})` : w.path}
                                </option>
                              ))}
                            </select>
                          )}
                          <input
                            className="rsched-input"
                            style={{ flex: 1, minWidth: 180 }}
                            placeholder="留空则使用全局默认工作区"
                            value={draft.target.workspacePath || ''}
                            onChange={(e) => patchAgentTarget({ workspacePath: e.target.value })}
                          />
                        </div>
                      </div>

                      <div className="rsched-row">
                        <span className="rsched-label">Preset / 模型覆盖</span>
                        <div className="rsched-inline">
                          <select
                            className="rsched-select"
                            style={{ width: 180 }}
                            value={draft.target.presetId || ''}
                            onChange={(e) => patchAgentTarget({ presetId: e.target.value })}
                          >
                            <option value="">默认 Agent Preset</option>
                            {(state?.presets ?? []).map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.name || p.id}
                              </option>
                            ))}
                          </select>
                          <input
                            className="rsched-input"
                            style={{ width: 150 }}
                            placeholder="Provider（可选）"
                            value={draft.target.provider || ''}
                            onChange={(e) => patchAgentTarget({ provider: e.target.value })}
                          />
                          <input
                            className="rsched-input"
                            style={{ width: 160 }}
                            placeholder="Model（可选）"
                            value={draft.target.model || ''}
                            onChange={(e) => patchAgentTarget({ model: e.target.value })}
                          />
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="rsched-row">
                        <span className="rsched-label">Shell 命令 *</span>
                        <textarea
                          className="rsched-textarea"
                          placeholder="例如：python scripts/sync.py --date {{date}}"
                          value={draft.target.command}
                          onChange={(e) => patchCommandTarget({ command: e.target.value })}
                        />
                      </div>
                      <div className="rsched-row">
                        <span className="rsched-label">工作目录 (cwd)</span>
                        <input
                          className="rsched-input"
                          placeholder="留空则使用默认工作区或当前进程目录"
                          value={draft.target.cwd || ''}
                          onChange={(e) => patchCommandTarget({ cwd: e.target.value })}
                        />
                      </div>
                    </>
                  )}

                  <div className="rsched-row">
                    <span className="rsched-label">高级设置</span>
                    <div className="rsched-inline">
                      <select
                        className="rsched-select"
                        style={{ width: 175 }}
                        value={draft.timezone}
                        onChange={(e) => setDraft({ ...draft, timezone: e.target.value })}
                      >
                        {!COMMON_TIMEZONES.includes(draft.timezone) && (
                          <option value={draft.timezone}>{draft.timezone}</option>
                        )}
                        {COMMON_TIMEZONES.map((tz) => (
                          <option key={tz} value={tz}>
                            {tz}
                          </option>
                        ))}
                      </select>
                      <select
                        className="rsched-select"
                        style={{ width: 170 }}
                        value={draft.misfirePolicy}
                        onChange={(e) =>
                          setDraft({ ...draft, misfirePolicy: e.target.value as MisfirePolicy })
                        }
                      >
                        <option value="skip">错窗策略：跳过并重抽</option>
                        <option value="run_once">错窗策略：补跑一次</option>
                      </select>
                      <input
                        className="rsched-input"
                        style={{ width: 110 }}
                        type="number"
                        min={5}
                        max={7200}
                        title="超时时间（秒）"
                        value={draft.target.timeoutSec}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            target: { ...draft.target, timeoutSec: Number(e.target.value) || 120 },
                          })
                        }
                      />
                      <span style={{ fontSize: 11, opacity: 0.7 }}>秒超时</span>
                      <input
                        className="rsched-input"
                        style={{ width: 100 }}
                        type="number"
                        min={0}
                        title="最大执行次数（0=无限）"
                        value={draft.maxRuns}
                        onChange={(e) => setDraft({ ...draft, maxRuns: Math.max(0, Number(e.target.value) || 0) })}
                      />
                      <span style={{ fontSize: 11, opacity: 0.7 }}>次上限(0无限)</span>
                    </div>
                  </div>

                  <div className="rsched-actions" style={{ justifyContent: 'flex-end' }}>
                    <button className="rsched-btn" onClick={() => setDraft(null)}>
                      取消
                    </button>
                    <button className="rsched-btn primary" disabled={saving} onClick={saveDraft}>
                      {saving ? '保存中...' : draft.editingId ? '保存修改' : '创建并启用'}
                    </button>
                  </div>
                </div>
              )}

              {!state || state.tasks.length === 0 ? (
                <div className="rsched-card" style={{ alignItems: 'center', padding: '32px 16px', opacity: 0.8 }}>
                  <div>还没有任何随机定时任务。</div>
                  <div style={{ fontSize: 12, opacity: 0.72 }}>
                    点击上方「新建随机定时任务」，或直接在对话里让 Agent 调用 <code>random_schedule_create</code> 工具创建。
                  </div>
                </div>
              ) : (
                state.tasks.map((task) => {
                  const running = activeTaskIds.has(task.id);
                  const sb = statusBadge(running ? 'running' : task.lastStatus);
                  return (
                    <div key={task.id} className="rsched-card" style={{ opacity: task.enabled ? 1 : 0.68 }}>
                      <div className="rsched-task-top">
                        <div>
                          <div className="rsched-badges" style={{ marginBottom: 4 }}>
                            <strong style={{ fontSize: 14 }}>{task.name}</strong>
                            <span className="rsched-badge brand">{modeLabel(task.schedule.mode)}</span>
                            <span className="rsched-badge">
                              {task.target.kind === 'agent' ? '🤖 DSH Agent' : '💻 本地命令'}
                            </span>
                            <span className={`rsched-badge ${sb.cls}`}>{sb.text}</span>
                            {!task.enabled && <span className="rsched-badge warn">已停用</span>}
                          </div>
                          <div style={{ fontSize: 12, opacity: 0.82 }}>
                            {describeScheduleRule(task.schedule, 'zh')} · 时区 {task.timezone}
                          </div>
                          {task.description && (
                            <div style={{ fontSize: 12, opacity: 0.65, marginTop: 2 }}>{task.description}</div>
                          )}
                        </div>

                        <div className="rsched-actions">
                          <button className="rsched-btn" onClick={() => void toggleTask(task)}>
                            {task.enabled ? '停用' : '启用'}
                          </button>
                          <button
                            className="rsched-btn"
                            disabled={!task.enabled}
                            title="重新随机抽取下次触发时间"
                            onClick={() => void rerollTask(task)}
                          >
                            🎲 重抽时间
                          </button>
                          <button
                            className="rsched-btn primary"
                            disabled={running}
                            onClick={() => void runNow(task)}
                          >
                            {running ? '运行中...' : '▶ 立即运行'}
                          </button>
                          <button className="rsched-btn" onClick={() => openEditEditor(task)}>
                            编辑
                          </button>
                          <button className="rsched-btn danger" onClick={() => void deleteTask(task)}>
                            删除
                          </button>
                        </div>
                      </div>

                      <div className="rsched-meta-line">
                        <span>
                          ⏰ 下次随机触发：
                          <strong>
                            {task.enabled ? formatDateTime(task.nextRunAt, task.timezone) : '已停用'}
                          </strong>
                          {task.enabled && task.nextRunAt ? ` (${formatCountdown(task.nextRunAt, nowMs)})` : ''}
                        </span>
                        <span>
                          已执行：{task.runCount}
                          {task.maxRuns ? ` / ${task.maxRuns}` : ''} 次
                        </span>
                        {task.lastRunAt && (
                          <span>上次执行：{formatDateTime(task.lastRunAt, task.timezone)}</span>
                        )}
                      </div>

                      <div style={{ fontSize: 12, opacity: 0.74, wordBreak: 'break-word' }}>
                        {task.target.kind === 'agent'
                          ? `Prompt: ${task.target.prompt.slice(0, 140)}${task.target.prompt.length > 140 ? '…' : ''}`
                          : `Command: ${task.target.command}`}
                      </div>
                      {task.lastError && (
                        <div style={{ fontSize: 12, color: '#ef4444' }}>最近错误：{task.lastError}</div>
                      )}
                    </div>
                  );
                })
              )}
            </>
          )}

          {tab === 'history' && (
            <div className="rsched-card">
              <div className="rsched-task-top">
                <strong>执行记录（最近 {state?.history.length ?? 0} 条）</strong>
                <button className="rsched-btn danger" onClick={() => void clearHistory()}>
                  清空历史
                </button>
              </div>
              {!state || state.history.length === 0 ? (
                <div style={{ opacity: 0.65 }}>暂无执行记录。</div>
              ) : (
                state.history.map((rec: TaskRunRecord) => {
                  const sb = statusBadge(rec.status);
                  const expanded = expandedRunId === rec.id;
                  return (
                    <div
                      key={rec.id}
                      style={{
                        border: '1px solid rgba(128,128,128,0.2)',
                        borderRadius: 8,
                        padding: '10px 12px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 6,
                      }}
                    >
                      <div className="rsched-task-top">
                        <div className="rsched-badges">
                          <strong>{rec.taskName}</strong>
                          <span className={`rsched-badge ${sb.cls}`}>{sb.text}</span>
                          <span className="rsched-badge">
                            {rec.trigger === 'manual'
                              ? '手动触发'
                              : rec.trigger === 'misfire'
                                ? '错窗补跑'
                                : '随机定时'}
                          </span>
                          <span className="rsched-badge">
                            {rec.targetKind === 'agent' ? 'Agent' : 'Shell'}
                          </span>
                          {typeof rec.durationMs === 'number' && (
                            <span style={{ fontSize: 11, opacity: 0.7 }}>{(rec.durationMs / 1000).toFixed(1)}s</span>
                          )}
                        </div>
                        <div className="rsched-actions">
                          {rec.status === 'running' && (
                            <button className="rsched-btn danger" onClick={() => void cancelRun(rec.id)}>
                              中止
                            </button>
                          )}
                          {(rec.outputPreview || rec.error) && (
                            <button
                              className="rsched-btn"
                              onClick={() => setExpandedRunId(expanded ? null : rec.id)}
                            >
                              {expanded ? '收起详情' : '查看输出'}
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="rsched-meta-line">
                        <span>开始：{formatDateTime(rec.startedAt)}</span>
                        {rec.scheduledAt && <span>计划：{formatDateTime(rec.scheduledAt)}</span>}
                        {rec.sessionId && (
                          <span>
                            Session: <code>{rec.sessionId}</code>
                          </span>
                        )}
                        {rec.exitCode !== undefined && rec.exitCode !== null && (
                          <span>Exit: {rec.exitCode}</span>
                        )}
                      </div>

                      {expanded && (
                        <>
                          {rec.error && <div className="rsched-err">{rec.error}</div>}
                          {rec.outputPreview && <pre className="rsched-pre">{rec.outputPreview}</pre>}
                        </>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}

          {tab === 'settings' && draftGlobal && (
            <div className="rsched-card">
              <strong>全局调度配置</strong>
              <div className="rsched-row">
                <span className="rsched-label">全局暂停开关</span>
                <label className="rsched-inline" style={{ cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={draftGlobal.paused}
                    onChange={(e) => setDraftGlobal({ ...draftGlobal, paused: e.target.checked })}
                  />
                  <span>暂停所有自动触发（手动“立即运行”仍可用）</span>
                </label>
              </div>
              <div className="rsched-row">
                <span className="rsched-label">默认时区</span>
                <input
                  className="rsched-input"
                  value={draftGlobal.defaultTimezone}
                  onChange={(e) => setDraftGlobal({ ...draftGlobal, defaultTimezone: e.target.value })}
                />
              </div>
              <div className="rsched-row">
                <span className="rsched-label">默认工作区路径</span>
                <input
                  className="rsched-input"
                  placeholder="留空则优先使用 DSH 第一个工作区"
                  value={draftGlobal.defaultWorkspace}
                  onChange={(e) => setDraftGlobal({ ...draftGlobal, defaultWorkspace: e.target.value })}
                />
              </div>
              <div className="rsched-row">
                <span className="rsched-label">默认 Agent Preset</span>
                <select
                  className="rsched-select"
                  value={draftGlobal.defaultPreset}
                  onChange={(e) => setDraftGlobal({ ...draftGlobal, defaultPreset: e.target.value })}
                >
                  <option value="">跟随 DSH 默认</option>
                  {(state?.presets ?? []).map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name || p.id}
                    </option>
                  ))}
                </select>
              </div>
              <div className="rsched-row">
                <span className="rsched-label">最大并发执行数</span>
                <input
                  className="rsched-input"
                  type="number"
                  min={1}
                  max={20}
                  value={draftGlobal.maxConcurrentRuns}
                  onChange={(e) =>
                    setDraftGlobal({ ...draftGlobal, maxConcurrentRuns: Number(e.target.value) || 3 })
                  }
                />
              </div>
              <div className="rsched-row">
                <span className="rsched-label">历史记录保留条数</span>
                <input
                  className="rsched-input"
                  type="number"
                  min={20}
                  max={2000}
                  value={draftGlobal.maxHistoryEntries}
                  onChange={(e) =>
                    setDraftGlobal({ ...draftGlobal, maxHistoryEntries: Number(e.target.value) || 200 })
                  }
                />
              </div>
              <div className="rsched-actions">
                <button className="rsched-btn primary" disabled={saving} onClick={saveGlobalSettings}>
                  保存全局设置
                </button>
              </div>
            </div>
          )}

          {tab === 'logs' && (
            <div className="rsched-card">
              <strong>实时运行日志（每 4 秒自动刷新）</strong>
              {!state || state.logs.length === 0 ? (
                <div style={{ opacity: 0.65 }}>暂无日志。</div>
              ) : (
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 6,
                    maxHeight: 480,
                    overflowY: 'auto',
                    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
                    fontSize: 12,
                  }}
                >
                  {state.logs.map((entry, idx) => (
                    <div
                      key={`${entry.time}-${idx}`}
                      style={{
                        padding: '6px 8px',
                        borderRadius: 6,
                        background:
                          entry.level === 'error'
                            ? 'rgba(239,68,68,0.12)'
                            : entry.level === 'warn'
                              ? 'rgba(245,158,11,0.12)'
                              : 'rgba(128,128,128,0.08)',
                        color: entry.level === 'error' ? '#ef4444' : 'inherit',
                        wordBreak: 'break-word',
                      }}
                    >
                      [{new Date(entry.time).toLocaleTimeString()}] [{entry.scope}] {entry.message}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );

  if (fullPage) {
    return (
      <div className="rsched-page">
        <div className="rsched-page-inner">{content}</div>
      </div>
    );
  }
  return content;
}

export const inject = ['slots', 'locale', 'connection'];

export function apply(ctx: any): void {
  ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'dsh-random-schedule: dictionaries');
  const t = ctx.locale.bind(NS);
  const connection = typeof ctx.get === 'function' ? ctx.get('connection') : ctx.connection;

  // 1. Primary entry: Left sidebar panel + full-width main page
  ctx.slots.inject('main', () =>
    ctx.slots.register(
      {
        name: 'main',
        key: PANEL_ID,
        locale: NS,
        inject: () => ({ connection, fullPage: true }),
      },
      RandomSchedulePanel,
    ),
  );

  ctx.slots.inject('sidebar.panellist', () =>
    ctx.slots.register(
      {
        name: 'sidebar.panellist',
        id: PANEL_ID,
        order: 6,
        label: () => t('nav'),
        locale: NS,
      },
      RandomScheduleIcon,
    ),
  );

  // 2. Secondary entry: Settings -> Random Scheduler
  ctx.slots.inject('settings.section', () =>
    ctx.slots.register(
      {
        name: 'settings.section',
        id: PANEL_ID,
        order: 62,
        label: () => t('nav'),
        locale: NS,
        inject: () => ({ connection, fullPage: false }),
      },
      RandomSchedulePanel,
    ),
  );
}
