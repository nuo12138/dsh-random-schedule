import { randomUUID } from 'node:crypto';
import { clampInt, sanitizeTarget } from '../shared/defaults.js';
import type {
  DshContext,
  RandomScheduleGlobalConfig,
  RandomScheduleTask,
  RunTrigger,
  SchedulerLogEntry,
  SchedulerStateSnapshot,
  TaskInput,
  TaskRunRecord,
} from '../shared/types.js';
import { executeTaskTarget, type ExecutionOutcome } from './executor.js';
import {
  computeNextRun,
  cryptoRandomFloat,
  normalizeAndValidateRule,
  previewUpcomingRuns,
  resolveTimezone,
  type RandomFloatFn,
} from './scheduler-math.js';
import type { SchedulerStore } from './store.js';
import { getOptionalService, getWorkspaceService } from './utils.js';

export type TaskExecutorFn = typeof executeTaskTarget;

interface ActiveRunEntry {
  record: TaskRunRecord;
  controller: AbortController;
}

const MAX_SLEEP_SLICE_MS = 30_000;
const MISFIRE_GRACE_MS = 90_000;

export class RandomSchedulerEngine {
  private readonly activeRuns = new Map<string, ActiveRunEntry>(); // key = runId
  private readonly activeByTask = new Map<string, string>(); // key = taskId -> runId
  private readonly logs: SchedulerLogEntry[] = [];
  private timer: ReturnType<typeof setTimeout> | null = null;
  private started = false;
  private tickInFlight = false;
  private readonly now: () => number;
  private readonly rng: RandomFloatFn;
  private readonly executor: TaskExecutorFn;

  constructor(
    private readonly ctx: DshContext,
    readonly store: SchedulerStore,
    options?: {
      now?: () => number;
      rng?: RandomFloatFn;
      executor?: TaskExecutorFn;
    },
  ) {
    this.now = options?.now ?? (() => Date.now());
    this.rng = options?.rng ?? cryptoRandomFloat;
    this.executor = options?.executor ?? executeTaskTarget;
  }

  recordLog(level: 'info' | 'warn' | 'error', scope: string, message: string): void {
    this.logs.push({ time: this.now(), level, scope, message });
    if (this.logs.length > 150) {
      this.logs.splice(0, this.logs.length - 150);
    }
    if (level === 'error') this.ctx.logger.error(`[dsh-random-schedule:${scope}] ${message}`);
    else if (level === 'warn') this.ctx.logger.warn(`[dsh-random-schedule:${scope}] ${message}`);
    else this.ctx.logger.info(`[dsh-random-schedule:${scope}] ${message}`);
  }

  getLogs(): SchedulerLogEntry[] {
    return [...this.logs].reverse();
  }

  getActiveRuns(): TaskRunRecord[] {
    return [...this.activeRuns.values()].map((e) => structuredClone(e.record));
  }

  async start(): Promise<void> {
    if (this.started) return;
    this.started = true;
    await this.reconcileSchedulesOnStartup();
    this.armTimer();
    this.recordLog('info', 'engine', `调度引擎已启动，已加载 ${this.store.listTasks().length} 个任务`);
  }

  async stop(): Promise<void> {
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
    this.recordLog('info', 'engine', '调度引擎已停止');
  }

  private async reconcileSchedulesOnStartup(): Promise<void> {
    const nowMs = this.now();
    const tasks = this.store.listTasks();
    for (const task of tasks) {
      if (!task.enabled) continue;
      if (task.maxRuns && task.maxRuns > 0 && task.runCount >= task.maxRuns) {
        task.enabled = false;
        task.nextRunAt = undefined;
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

  private armTimer(): void {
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
    let earliest: number | undefined;
    for (const task of this.store.listTasks()) {
      if (!task.enabled || !task.nextRunAt) continue;
      if (this.activeByTask.has(task.id)) continue;
      if (earliest === undefined || task.nextRunAt < earliest) {
        earliest = task.nextRunAt;
      }
    }

    const delayMs =
      earliest === undefined
        ? MAX_SLEEP_SLICE_MS
        : Math.min(MAX_SLEEP_SLICE_MS, Math.max(250, earliest - nowMs));

    this.timer = setTimeout(() => {
      void this.tick();
    }, delayMs);
    this.timer.unref?.();
  }

  /** Inspect due tasks and dispatch them (respecting concurrency & misfire policies). */
  async tick(): Promise<void> {
    if (!this.started || this.tickInFlight) return;
    this.tickInFlight = true;
    try {
      const config = this.store.getConfig();
      if (config.paused) return;

      const nowMs = this.now();
      const tasks = this.store
        .listTasks()
        .filter((t) => t.enabled && typeof t.nextRunAt === 'number' && t.nextRunAt <= nowMs)
        .sort((a, b) => (a.nextRunAt ?? 0) - (b.nextRunAt ?? 0));

      for (const task of tasks) {
        if (this.activeByTask.has(task.id)) continue;

        const scheduledAt = task.nextRunAt!;
        const isMisfire = nowMs - scheduledAt > MISFIRE_GRACE_MS;

        if (isMisfire && task.misfirePolicy === 'skip') {
          const next = computeNextRun(task, nowMs, this.rng);
          task.nextRunAt = next.nextRunAt;
          task.nextOccurrenceKey = next.occurrenceKey;
          task.updatedAt = nowMs;
          await this.store.upsertTask(task);
          this.recordLog(
            'warn',
            task.id,
            `任务「${task.name}」错过计划时间 (${new Date(scheduledAt).toLocaleString()})，按策略跳过并重抽至 ${new Date(next.nextRunAt).toLocaleString()}`,
          );
          continue;
        }

        if (this.activeRuns.size >= config.maxConcurrentRuns) {
          this.recordLog(
            'warn',
            'engine',
            `并发数已达上限 (${config.maxConcurrentRuns})，任务「${task.name}」等待空位`,
          );
          break;
        }

        // Advance occurrence state BEFORE starting execution so restarts/re-ticks never double-fire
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
          task.nextRunAt = undefined;
          task.nextOccurrenceKey = undefined;
        } else {
          const next = computeNextRun(task, nowMs, this.rng);
          task.nextRunAt = next.nextRunAt;
          task.nextOccurrenceKey = next.occurrenceKey;
        }
        task.updatedAt = nowMs;
        await this.store.upsertTask(task);

        this.launchRun(task, isMisfire ? 'misfire' : 'scheduled', scheduledAt);
      }
    } catch (err) {
      this.recordLog('error', 'engine', `调度 tick 异常: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      this.tickInFlight = false;
      this.armTimer();
    }
  }

  private launchRun(task: RandomScheduleTask, trigger: RunTrigger, scheduledAt?: number): TaskRunRecord {
    const runId = `run-${randomUUID().slice(0, 12)}`;
    const startedAt = this.now();
    const record: TaskRunRecord = {
      id: runId,
      taskId: task.id,
      taskName: task.name,
      trigger,
      scheduledAt,
      startedAt,
      status: 'running',
      targetKind: task.target.kind,
    };
    const controller = new AbortController();
    this.activeRuns.set(runId, { record, controller });
    this.activeByTask.set(task.id, runId);

    this.recordLog(
      'info',
      task.id,
      `开始执行任务「${task.name}」(${trigger}, target=${task.target.kind}${task.nextRunAt ? `, 下次随机时间=${new Date(task.nextRunAt).toLocaleString()}` : ''})`,
    );

    void this.store.recordRun(record).catch(() => {});

    void this.executeAndFinalize(task, record, controller.signal);
    return structuredClone(record);
  }

  private async executeAndFinalize(
    snapshotTask: RandomScheduleTask,
    record: TaskRunRecord,
    signal: AbortSignal,
  ): Promise<void> {
    let outcome: ExecutionOutcome;
    try {
      outcome = await this.executor({
        ctx: this.ctx,
        globalConfig: this.store.getConfig(),
        task: snapshotTask,
        scheduledAt: record.scheduledAt,
        signal,
        onLog: (level, msg) => this.recordLog(level, snapshotTask.id, msg),
      });
    } catch (err) {
      outcome = {
        status: 'error',
        error: err instanceof Error ? err.message : String(err),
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
      this.recordLog('error', 'store', `写入运行历史失败: ${String(err)}`);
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
        latest.nextRunAt = undefined;
        latest.nextOccurrenceKey = undefined;
        this.recordLog('info', latest.id, `任务「${latest.name}」已达到最大执行次数 (${latest.maxRuns})，自动停用`);
      }
      latest.updatedAt = finishedAt;
      await this.store.upsertTask(latest).catch(() => {});
    }

    if (outcome.status === 'success') {
      this.recordLog(
        'info',
        snapshotTask.id,
        `任务「${snapshotTask.name}」执行成功 (${record.durationMs}ms${outcome.sessionId ? `, session=${outcome.sessionId}` : ''})`,
      );
    } else {
      this.recordLog(
        'error',
        snapshotTask.id,
        `任务「${snapshotTask.name}」执行结束 (${outcome.status}): ${outcome.error || '未知错误'}`,
      );
    }

    this.armTimer();
  }

  // ── Public CRUD & Actions ──────────────────────────────────────────────────

  async createTask(input: TaskInput): Promise<RandomScheduleTask> {
    const name = String(input.name ?? '').trim();
    if (!name) throw new Error('任务名称不能为空');

    const schedule = normalizeAndValidateRule(input.schedule);
    const target = sanitizeTarget(input.target);
    if (target.kind === 'agent' && !target.prompt) {
      throw new Error('Agent 任务的 Prompt 不能为空');
    }
    if (target.kind === 'command' && !target.command) {
      throw new Error('本地命令任务的命令不能为空');
    }

    const nowMs = this.now();
    const globalCfg = this.store.getConfig();
    const timezone = resolveTimezone(input.timezone || globalCfg.defaultTimezone);
    const enabled = input.enabled !== false;
    const maxRuns = input.maxRuns && input.maxRuns > 0 ? clampInt(input.maxRuns, 1, 100_000, 0) : undefined;

    const task: RandomScheduleTask = {
      id: `task-${randomUUID().slice(0, 8)}`,
      name,
      description: input.description?.trim() || undefined,
      enabled,
      timezone,
      schedule,
      target,
      misfirePolicy: input.misfirePolicy === 'run_once' ? 'run_once' : 'skip',
      maxRuns,
      runCount: 0,
      createdAt: nowMs,
      updatedAt: nowMs,
    };

    if (enabled) {
      const next = computeNextRun(task, nowMs, this.rng);
      task.nextRunAt = next.nextRunAt;
      task.nextOccurrenceKey = next.occurrenceKey;
    }

    const saved = await this.store.upsertTask(task);
    this.recordLog(
      'info',
      saved.id,
      `创建随机定时任务「${saved.name}」${saved.nextRunAt ? `，首次随机触发：${new Date(saved.nextRunAt).toLocaleString()}` : ''}`,
    );
    this.armTimer();
    return saved;
  }

  async updateTask(id: string, patch: Partial<TaskInput> & { reroll?: boolean }): Promise<RandomScheduleTask> {
    const existing = this.store.getTask(id);
    if (!existing) throw new Error(`找不到任务：${id}`);

    const nowMs = this.now();
    const nextSchedule = patch.schedule ? normalizeAndValidateRule(patch.schedule) : existing.schedule;
    const nextTarget = patch.target ? sanitizeTarget(patch.target) : existing.target;
    if (nextTarget.kind === 'agent' && !nextTarget.prompt) {
      throw new Error('Agent 任务的 Prompt 不能为空');
    }
    if (nextTarget.kind === 'command' && !nextTarget.command) {
      throw new Error('本地命令任务的命令不能为空');
    }

    const scheduleChanged =
      Boolean(patch.schedule) ||
      Boolean(patch.timezone && patch.timezone !== existing.timezone) ||
      Boolean(patch.reroll);

    const updated: RandomScheduleTask = {
      ...existing,
      name: patch.name !== undefined ? String(patch.name).trim() || existing.name : existing.name,
      description:
        patch.description !== undefined ? patch.description.trim() || undefined : existing.description,
      enabled: patch.enabled !== undefined ? Boolean(patch.enabled) : existing.enabled,
      timezone: patch.timezone ? resolveTimezone(patch.timezone) : existing.timezone,
      schedule: nextSchedule,
      target: nextTarget,
      misfirePolicy:
        patch.misfirePolicy !== undefined
          ? patch.misfirePolicy === 'run_once'
            ? 'run_once'
            : 'skip'
          : existing.misfirePolicy,
      maxRuns:
        patch.maxRuns !== undefined
          ? patch.maxRuns && patch.maxRuns > 0
            ? clampInt(patch.maxRuns, 1, 100_000, 0)
            : undefined
          : existing.maxRuns,
      updatedAt: nowMs,
    };

    if (scheduleChanged) {
      // Clear window lock when schedule rule is actively edited or rerolled
      updated.lastWindowKey = undefined;
      updated.lastWindowRunCount = undefined;
    }

    if (!updated.enabled) {
      updated.nextRunAt = undefined;
      updated.nextOccurrenceKey = undefined;
    } else if (scheduleChanged || !updated.nextRunAt || updated.nextRunAt <= nowMs) {
      const next = computeNextRun(updated, nowMs, this.rng);
      updated.nextRunAt = next.nextRunAt;
      updated.nextOccurrenceKey = next.occurrenceKey;
    }

    const saved = await this.store.upsertTask(updated);
    this.recordLog(
      'info',
      saved.id,
      `更新任务「${saved.name}」${saved.enabled && saved.nextRunAt ? `，下次随机触发：${new Date(saved.nextRunAt).toLocaleString()}` : '（已停用）'}`,
    );
    this.armTimer();
    return saved;
  }

  async deleteTask(id: string): Promise<boolean> {
    const activeRunId = this.activeByTask.get(id);
    if (activeRunId) {
      this.cancelRun(activeRunId);
    }
    const existing = this.store.getTask(id);
    const deleted = await this.store.deleteTask(id);
    if (deleted && existing) {
      this.recordLog('info', id, `已删除任务「${existing.name}」`);
      this.armTimer();
    }
    return deleted;
  }

  async toggleTask(id: string, enabled: boolean): Promise<RandomScheduleTask> {
    return this.updateTask(id, { enabled });
  }

  async rerollTask(id: string): Promise<RandomScheduleTask> {
    const existing = this.store.getTask(id);
    if (!existing) throw new Error(`找不到任务：${id}`);
    const nowMs = this.now();
    const next = computeNextRun(existing, nowMs, this.rng);
    existing.nextRunAt = next.nextRunAt;
    existing.nextOccurrenceKey = next.occurrenceKey;
    existing.updatedAt = nowMs;
    const saved = await this.store.upsertTask(existing);
    this.recordLog(
      'info',
      saved.id,
      `已重抽任务「${saved.name}」下次随机触发时间：${new Date(next.nextRunAt).toLocaleString()}`,
    );
    this.armTimer();
    return saved;
  }

  async runTaskNow(id: string): Promise<TaskRunRecord> {
    const task = this.store.getTask(id);
    if (!task) throw new Error(`找不到任务：${id}`);
    if (this.activeByTask.has(id)) {
      throw new Error(`任务「${task.name}」正在运行中，请稍候`);
    }
    return this.launchRun(task, 'manual', this.now());
  }

  cancelRun(runId: string): boolean {
    const entry = this.activeRuns.get(runId);
    if (!entry) return false;
    entry.controller.abort();
    this.recordLog('warn', entry.record.taskId, `已发送取消信号给运行实例 ${runId}`);
    return true;
  }

  async updateGlobalConfig(patch: Partial<RandomScheduleGlobalConfig>): Promise<RandomScheduleGlobalConfig> {
    const updated = await this.store.updateConfig(patch);
    this.recordLog('info', 'config', `已更新全局配置 (paused=${updated.paused}, maxConcurrent=${updated.maxConcurrentRuns})`);
    this.armTimer();
    return updated;
  }

  previewRule(schedule: RandomScheduleTask['schedule'], timezone?: string, count = 5) {
    const tz = resolveTimezone(timezone || this.store.getConfig().defaultTimezone);
    return previewUpcomingRuns(schedule, tz, count, this.now(), this.rng);
  }

  async getStateSnapshot(): Promise<SchedulerStateSnapshot> {
    const agentPresetsSvc = getOptionalService<NonNullable<DshContext['agentPresets']>>(
      this.ctx,
      'agentPresets',
    );
    const workspaceSvc = getWorkspaceService(this.ctx);
    const defaultModelSvc = getOptionalService<NonNullable<DshContext['agentDefaultModel']>>(
      this.ctx,
      'agentDefaultModel',
    );

    const presets = (await agentPresetsSvc?.list().catch(() => [])) ?? [];
    const workspaces =
      workspaceSvc?.list().map((w) => ({ id: w.id, path: w.path, title: w.title })) ?? [];
    const defaultModel = defaultModelSvc?.currentSelection();

    return {
      config: this.store.getConfig(),
      tasks: this.store.listTasks(),
      activeRuns: this.getActiveRuns(),
      history: this.store.listHistory(undefined, 100),
      logs: this.getLogs(),
      workspaces,
      presets,
      defaultModel,
      serverNow: this.now(),
    };
  }
}
