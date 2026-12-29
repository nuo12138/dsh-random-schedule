import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { mergeGlobalConfig } from '../shared/defaults.js';
import type {
  RandomScheduleGlobalConfig,
  RandomScheduleTask,
  TaskRunRecord,
} from '../shared/types.js';

export interface PersistedSchedulerState {
  version: 1;
  config: RandomScheduleGlobalConfig;
  tasks: RandomScheduleTask[];
  history: TaskRunRecord[];
}

/** Resolve default $DSH_HOME/storages/random-schedule directory. */
export function resolveSchedulerDataDir(customDir?: string): string {
  if (customDir && customDir.trim()) {
    return resolve(customDir.trim());
  }
  const dshHome = process.env.DSH_HOME?.trim()
    ? resolve(process.env.DSH_HOME.trim())
    : join(homedir(), '.dsh');
  return join(dshHome, 'storages', 'random-schedule');
}

export class SchedulerStore {
  readonly dataDir: string;
  readonly stateFile: string;
  private state: PersistedSchedulerState;
  private writeQueue: Promise<void> = Promise.resolve();

  constructor(dataDir?: string) {
    this.dataDir = resolveSchedulerDataDir(dataDir);
    this.stateFile = join(this.dataDir, 'state.json');
    this.state = {
      version: 1,
      config: mergeGlobalConfig(null),
      tasks: [],
      history: [],
    };
  }

  async load(): Promise<PersistedSchedulerState> {
    await mkdir(this.dataDir, { recursive: true });
    try {
      const raw = await readFile(this.stateFile, 'utf8');
      const parsed = JSON.parse(raw) as Partial<PersistedSchedulerState>;
      this.state = {
        version: 1,
        config: mergeGlobalConfig(parsed.config),
        tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
        history: Array.isArray(parsed.history) ? parsed.history : [],
      };
      // Any run left in "running" state from a previous crash/restart should be marked cancelled
      let dirty = false;
      for (const rec of this.state.history) {
        if (rec.status === 'running') {
          rec.status = 'cancelled';
          rec.finishedAt = rec.finishedAt ?? Date.now();
          rec.durationMs = rec.finishedAt - rec.startedAt;
          rec.error = rec.error || '宿主重启，上次未完成的任务已标记中止';
          dirty = true;
        }
      }
      if (dirty) await this.save();
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      if (code !== 'ENOENT') {
        throw err;
      }
      await this.save();
    }
    return this.state;
  }

  getConfig(): RandomScheduleGlobalConfig {
    return structuredClone(this.state.config);
  }

  async updateConfig(patch: Partial<RandomScheduleGlobalConfig>): Promise<RandomScheduleGlobalConfig> {
    this.state.config = mergeGlobalConfig({ ...this.state.config, ...patch });
    this.trimHistory();
    await this.save();
    return this.getConfig();
  }

  listTasks(): RandomScheduleTask[] {
    return this.state.tasks.map((t) => structuredClone(t));
  }

  getTask(id: string): RandomScheduleTask | undefined {
    const found = this.state.tasks.find((t) => t.id === id);
    return found ? structuredClone(found) : undefined;
  }

  async upsertTask(task: RandomScheduleTask): Promise<RandomScheduleTask> {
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

  async deleteTask(id: string): Promise<boolean> {
    const idx = this.state.tasks.findIndex((t) => t.id === id);
    if (idx < 0) return false;
    this.state.tasks.splice(idx, 1);
    await this.save();
    return true;
  }

  listHistory(taskId?: string, limit?: number): TaskRunRecord[] {
    let items = this.state.history;
    if (taskId) {
      items = items.filter((r) => r.taskId === taskId);
    }
    const max = limit && limit > 0 ? limit : items.length;
    return items.slice(0, max).map((r) => structuredClone(r));
  }

  async recordRun(record: TaskRunRecord): Promise<void> {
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

  async clearHistory(taskId?: string): Promise<number> {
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

  private trimHistory(): void {
    const max = this.state.config.maxHistoryEntries;
    if (this.state.history.length > max) {
      this.state.history.length = max;
    }
  }

  private async save(): Promise<void> {
    const payload = JSON.stringify(this.state, null, 2) + '\n';
    this.writeQueue = this.writeQueue.then(async () => {
      await mkdir(dirname(this.stateFile), { recursive: true });
      const tmp = `${this.stateFile}.${process.pid}.${Date.now()}.tmp`;
      await writeFile(tmp, payload, { encoding: 'utf8', mode: 0o600 });
      await rename(tmp, this.stateFile);
    });
    return this.writeQueue;
  }
}
