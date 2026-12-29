import type {
  AgentTaskTarget,
  CommandTaskTarget,
  IntervalScheduleRule,
  JitterScheduleRule,
  RandomScheduleGlobalConfig,
  ScheduleRule,
  TaskTarget,
  Weekday,
  WindowScheduleRule,
} from './types.js';

export function detectLocalTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
}

export function createDefaultGlobalConfig(): RandomScheduleGlobalConfig {
  return {
    paused: false,
    defaultTimezone: detectLocalTimezone(),
    defaultWorkspace: '',
    defaultPreset: '',
    maxConcurrentRuns: 3,
    maxHistoryEntries: 200,
    adminToken: '',
  };
}

export function mergeGlobalConfig(
  raw?: Partial<RandomScheduleGlobalConfig> | null,
): RandomScheduleGlobalConfig {
  const base = createDefaultGlobalConfig();
  if (!raw || typeof raw !== 'object') return base;
  return {
    paused: typeof raw.paused === 'boolean' ? raw.paused : base.paused,
    defaultTimezone:
      typeof raw.defaultTimezone === 'string' && raw.defaultTimezone.trim()
        ? raw.defaultTimezone.trim()
        : base.defaultTimezone,
    defaultWorkspace:
      typeof raw.defaultWorkspace === 'string' ? raw.defaultWorkspace.trim() : base.defaultWorkspace,
    defaultPreset:
      typeof raw.defaultPreset === 'string' ? raw.defaultPreset.trim() : base.defaultPreset,
    maxConcurrentRuns: clampInt(raw.maxConcurrentRuns, 1, 20, base.maxConcurrentRuns),
    maxHistoryEntries: clampInt(raw.maxHistoryEntries, 20, 2000, base.maxHistoryEntries),
    adminToken: typeof raw.adminToken === 'string' ? raw.adminToken : base.adminToken,
  };
}

export function createDefaultWindowRule(): WindowScheduleRule {
  return {
    mode: 'window',
    startTime: '09:00',
    endTime: '11:30',
    daysOfWeek: [1, 2, 3, 4, 5],
    runsPerWindow: 1,
  };
}

export function createDefaultIntervalRule(): IntervalScheduleRule {
  return {
    mode: 'interval',
    minIntervalSec: 1800, // 30 min
    maxIntervalSec: 7200, // 120 min
    activeDaysOfWeek: [],
    activeStartTime: '08:00',
    activeEndTime: '23:00',
  };
}

export function createDefaultJitterRule(): JitterScheduleRule {
  return {
    mode: 'jitter',
    baseTime: '09:00',
    daysOfWeek: [1, 2, 3, 4, 5],
    minOffsetSec: 0,
    maxOffsetSec: 1800, // +0 ~ +30 min
  };
}

export function createDefaultAgentTarget(defaultWorkspace = '', defaultPreset = ''): AgentTaskTarget {
  return {
    kind: 'agent',
    prompt: '请检查今日待办和工作区最新变更，给我一份简明摘要。',
    sessionMode: 'new',
    targetSessionId: '',
    workspacePath: defaultWorkspace,
    presetId: defaultPreset,
    provider: '',
    model: '',
    timeoutSec: 300,
  };
}

export function createDefaultCommandTarget(defaultWorkspace = ''): CommandTaskTarget {
  return {
    kind: 'command',
    command: '',
    cwd: defaultWorkspace,
    timeoutSec: 120,
  };
}

export function clampInt(value: unknown, min: number, max: number, fallback: number): number {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, Math.round(num)));
}

export function normalizeWeekdays(days: unknown): Weekday[] {
  if (!Array.isArray(days)) return [];
  const set = new Set<Weekday>();
  for (const d of days) {
    const n = Number(d);
    if (Number.isInteger(n) && n >= 0 && n <= 6) {
      set.add(n as Weekday);
    }
  }
  return [...set].sort((a, b) => a - b);
}

const WEEKDAY_ZH = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'] as const;
const WEEKDAY_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

export function formatWeekdays(days: Weekday[], lang: 'zh' | 'en' = 'zh'): string {
  const sorted = normalizeWeekdays(days);
  if (sorted.length === 0 || sorted.length === 7) {
    return lang === 'zh' ? '每天' : 'Every day';
  }
  if (sorted.length === 5 && sorted.join(',') === '1,2,3,4,5') {
    return lang === 'zh' ? '工作日' : 'Weekdays';
  }
  if (sorted.length === 2 && sorted.join(',') === '0,6') {
    return lang === 'zh' ? '周末' : 'Weekends';
  }
  const labels = lang === 'zh' ? WEEKDAY_ZH : WEEKDAY_EN;
  return sorted.map((d) => labels[d]).join('、');
}

export function formatDurationCompact(seconds: number, lang: 'zh' | 'en' = 'zh'): string {
  const abs = Math.abs(Math.round(seconds));
  const sign = seconds < 0 ? '-' : '';
  if (abs === 0) return lang === 'zh' ? '0秒' : '0s';
  if (abs % 3600 === 0) {
    const h = abs / 3600;
    return lang === 'zh' ? `${sign}${h}小时` : `${sign}${h}h`;
  }
  if (abs % 60 === 0) {
    const m = abs / 60;
    return lang === 'zh' ? `${sign}${m}分钟` : `${sign}${m}m`;
  }
  if (abs >= 3600) {
    const h = Math.floor(abs / 3600);
    const m = Math.floor((abs % 3600) / 60);
    return lang === 'zh' ? `${sign}${h}小时${m}分` : `${sign}${h}h${m}m`;
  }
  if (abs >= 60) {
    const m = Math.floor(abs / 60);
    const s = abs % 60;
    return lang === 'zh' ? `${sign}${m}分${s}秒` : `${sign}${m}m${s}s`;
  }
  return lang === 'zh' ? `${sign}${abs}秒` : `${sign}${abs}s`;
}

export function describeScheduleRule(rule: ScheduleRule, lang: 'zh' | 'en' = 'zh'): string {
  if (rule.mode === 'window') {
    const days = formatWeekdays(rule.daysOfWeek, lang);
    const cross = rule.endTime < rule.startTime ? (lang === 'zh' ? '（跨日）' : ' (next day)') : '';
    const count =
      rule.runsPerWindow > 1
        ? lang === 'zh'
          ? `，每窗随机 ${rule.runsPerWindow} 次`
          : `, ${rule.runsPerWindow}x/window`
        : '';
    return lang === 'zh'
      ? `${days} ${rule.startTime} ~ ${rule.endTime}${cross} 随机触发${count}`
      : `${days} random in ${rule.startTime}-${rule.endTime}${cross}${count}`;
  }

  if (rule.mode === 'interval') {
    const minStr = formatDurationCompact(rule.minIntervalSec, lang);
    const maxStr = formatDurationCompact(rule.maxIntervalSec, lang);
    const base =
      lang === 'zh'
        ? `每隔 ${minStr} ~ ${maxStr} 随机循环`
        : `Every ${minStr}–${maxStr} randomly`;
    const parts: string[] = [base];
    if (rule.activeDaysOfWeek.length > 0 && rule.activeDaysOfWeek.length < 7) {
      parts.push(formatWeekdays(rule.activeDaysOfWeek, lang));
    }
    if (rule.activeStartTime && rule.activeEndTime) {
      parts.push(
        lang === 'zh'
          ? `仅 ${rule.activeStartTime}~${rule.activeEndTime}`
          : `active ${rule.activeStartTime}-${rule.activeEndTime}`,
      );
    }
    return parts.join(' · ');
  }

  // jitter
  const days = formatWeekdays(rule.daysOfWeek, lang);
  const minOff = formatSignedOffset(rule.minOffsetSec, lang);
  const maxOff = formatSignedOffset(rule.maxOffsetSec, lang);
  return lang === 'zh'
    ? `${days} ${rule.baseTime} 基准（抖动 ${minOff} ~ ${maxOff}）`
    : `${days} at ${rule.baseTime} (jitter ${minOff} to ${maxOff})`;
}

function formatSignedOffset(sec: number, lang: 'zh' | 'en'): string {
  if (sec === 0) return '0';
  const prefix = sec > 0 ? '+' : '';
  return `${prefix}${formatDurationCompact(sec, lang)}`;
}

export function sanitizeTarget(raw: TaskTarget): TaskTarget {
  if (raw.kind === 'command') {
    return {
      kind: 'command',
      command: String(raw.command ?? '').trim(),
      cwd: raw.cwd?.trim() || undefined,
      timeoutSec: clampInt(raw.timeoutSec, 5, 3600, 120),
      env: raw.env && typeof raw.env === 'object' ? { ...raw.env } : undefined,
    };
  }
  return {
    kind: 'agent',
    prompt: String(raw.prompt ?? '').trim(),
    sessionMode: raw.sessionMode === 'reuse' ? 'reuse' : 'new',
    targetSessionId: raw.targetSessionId?.trim() || undefined,
    workspacePath: raw.workspacePath?.trim() || undefined,
    presetId: raw.presetId?.trim() || undefined,
    provider: raw.provider?.trim() || undefined,
    model: raw.model?.trim() || undefined,
    timeoutSec: clampInt(raw.timeoutSec, 15, 7200, 300),
  };
}
