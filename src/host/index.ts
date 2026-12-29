import type { DshContext } from '../shared/types.js';
import { registerSchedulerHttpRoutes } from '../core/api.js';
import { RandomSchedulerEngine } from '../core/engine.js';
import { dispatchRandomScheduleRpc, type RandomScheduleRpcResult } from '../core/rpc.js';
import { SchedulerStore } from '../core/store.js';
import { installAgentToolsBridge } from '../core/tools.js';
import { getOptionalService } from '../core/utils.js';

export const name = 'dsh-random-schedule';

export interface PluginConfig {
  /** HTTP REST API fallback prefix (default: /api/random-schedule) */
  apiPrefix?: string;
  /** Custom storage directory override (default: $DSH_HOME/storages/random-schedule) */
  dataDir?: string;
  /** Automatically start scheduler loop on plugin mount (default: true) */
  autoStart?: boolean;
  /** Register AI-callable schedule management tools on DSH agents (default: true) */
  registerAgentTools?: boolean;
}

export const inject: string[] = [];

interface DshHostConnection {
  rpc?: {
    handle?(
      channel: string,
      handler: (
        endpoint: string,
        payload: unknown,
        signal: AbortSignal,
      ) => Promise<RandomScheduleRpcResult>,
      options: { authority: 'trusted-host' | 'loopback' },
    ): (() => Promise<void> | void) | void;
  };
  fetch?: {
    register?(route: {
      path: string;
      methods?: string[];
      requestBody?: 'buffered' | 'stream';
      fetch: (request: Request) => Promise<Response>;
    }): (() => void) | void;
  };
}

/**
 * Runtime controller exposed for programmatic inspection and testing.
 */
export class RandomScheduleRuntime {
  readonly store: SchedulerStore;
  readonly engine: RandomSchedulerEngine;
  private started = false;
  private startPromise: Promise<void> | null = null;
  private toolsDisposer: (() => void) | null = null;

  constructor(
    private readonly ctx: DshContext,
    private readonly config: PluginConfig = {},
  ) {
    this.store = new SchedulerStore(config.dataDir);
    this.engine = new RandomSchedulerEngine(ctx, this.store);
  }

  async ensureLoaded(): Promise<void> {
    if (this.started) return;
    if (!this.startPromise) {
      this.startPromise = this.start();
    }
    return this.startPromise;
  }

  async start(): Promise<void> {
    if (this.started) return;
    await this.store.load();

    if (this.config.registerAgentTools !== false && !this.toolsDisposer) {
      this.toolsDisposer = installAgentToolsBridge({
        ctx: this.ctx,
        engine: this.engine,
        ensureReady: () => this.ensureLoaded(),
      });
    }

    if (this.config.autoStart !== false) {
      await this.engine.start();
    }
    this.started = true;
    this.ctx.logger.info(
      `[dsh-random-schedule] Ready (dataDir=${this.store.dataDir}, apiPrefix=${this.config.apiPrefix || '/api/random-schedule'}).`,
    );
  }

  handleRpc(endpoint: string, payload: unknown): Promise<RandomScheduleRpcResult> {
    return dispatchRandomScheduleRpc({
      ctx: this.ctx,
      engine: this.engine,
      ensureReady: () => this.ensureLoaded(),
      endpoint,
      payload,
    });
  }

  mountConnectionRpc(connCtx: DshContext): () => void {
    const conn = getOptionalService<DshHostConnection>(connCtx, 'connection');
    if (!conn) return () => {};

    const disposers: Array<() => void> = [];

    // 1. Official DSH Connection RPC channel `/random-schedule` (Web & Electron Desktop)
    if (typeof conn.rpc?.handle === 'function') {
      try {
        const dispose = conn.rpc.handle(
          '/random-schedule',
          async (endpoint, payload) => this.handleRpc(endpoint, payload),
          { authority: 'trusted-host' },
        );
        if (typeof dispose === 'function') {
          disposers.push(() => {
            void Promise.resolve(dispose()).catch(() => {});
          });
        }
        this.ctx.logger.info('[dsh-random-schedule] Mounted Connection RPC channel /random-schedule');
      } catch (err) {
        this.ctx.logger.warn('[dsh-random-schedule] Failed to mount Connection RPC:', err);
      }
    }

    // 2. DSH 0.2.2+ Connection Fetch route `/api/random-schedule.rpc` (Desktop & Web)
    if (typeof conn.fetch?.register === 'function') {
      try {
        const dispose = conn.fetch.register({
          path: '/api/random-schedule.rpc',
          methods: ['POST'],
          requestBody: 'buffered',
          fetch: async (request: Request) => {
            try {
              const body = (await request.json()) as { endpoint?: string; payload?: unknown };
              const res = await this.handleRpc(String(body.endpoint || ''), body.payload);
              return Response.json(res);
            } catch (err) {
              return Response.json(
                { ok: false, error: { code: 'bad-request', message: String(err), details: {} } },
                { status: 400 },
              );
            }
          },
        });
        if (typeof dispose === 'function') disposers.push(dispose);
        this.ctx.logger.info('[dsh-random-schedule] Mounted Connection Fetch route /api/random-schedule.rpc');
      } catch (err) {
        this.ctx.logger.warn('[dsh-random-schedule] Failed to mount Connection Fetch route:', err);
      }
    }

    return () => {
      for (const d of disposers) {
        try {
          d();
        } catch {
          // ignore
        }
      }
    };
  }

  mountHttpRoutes(httpCtx: DshContext): () => void {
    return registerSchedulerHttpRoutes({
      ctx: httpCtx,
      prefix: this.config.apiPrefix || '/api/random-schedule',
      engine: this.engine,
      ensureReady: () => this.ensureLoaded(),
    });
  }

  async dispose(): Promise<void> {
    if (this.toolsDisposer) {
      this.toolsDisposer();
      this.toolsDisposer = null;
    }
    await this.engine.stop();
    this.started = false;
    this.startPromise = null;
    this.ctx.logger.info('[dsh-random-schedule] Stopped.');
  }
}

/**
 * DeepSeek Harness Cordis plugin entry point.
 */
export function apply(ctx: DshContext, config: PluginConfig = {}): void {
  const runtime = new RandomScheduleRuntime(ctx, config);
  let connectionMounted = false;
  let httpRoutesMounted = false;

  ctx.effect(() => {
    void runtime.ensureLoaded().catch((err) => {
      ctx.logger.error('[dsh-random-schedule] Initialization failed:', err);
    });
    return () => {
      void runtime.dispose();
    };
  }, 'dsh-random-schedule: runtime');

  if (typeof ctx.inject === 'function') {
    const mountWebConnection = (webConnCtx: DshContext, label: string) => {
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

    const mountWebHttpRoutes = (httpCtx: DshContext, label: string) => {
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

    // Newer DSH Web mode: `connection.rpc.handle` reads `owner.webServer`
    ctx.inject(['connection', 'webServer'], (webConnCtx) => mountWebConnection(webConnCtx, 'webServer'));

    // DSH 0.2.2-rc.5 Web mode: `connection.rpc.handle` reads `owner.httpServer`
    ctx.inject(['connection', 'httpServer'], (webConnCtx) => mountWebConnection(webConnCtx, 'httpServer'));

    // Desktop / non-webserver mode
    ctx.inject(['connection'], (connCtx) => {
      if (connectionMounted) return;
      if (connCtx.get?.('webServer') !== undefined || connCtx.get?.('httpServer') !== undefined) return;
      mountWebConnection(connCtx, 'desktop');
    });

    // Direct webServer/httpServer REST fallback
    ctx.inject(['webServer'], (httpCtx) => mountWebHttpRoutes(httpCtx, 'webServer'));
    ctx.inject(['httpServer'], (httpCtx) => mountWebHttpRoutes(httpCtx, 'httpServer'));
  } else if (getOptionalService(ctx, 'webServer') || getOptionalService(ctx, 'httpServer')) {
    ctx.effect(() => runtime.mountHttpRoutes(ctx), 'dsh-random-schedule: http routes');
  }
}

export * from '../shared/types.js';
export * from '../shared/defaults.js';
export * from '../core/scheduler-math.js';
export { SchedulerStore } from '../core/store.js';
export { RandomSchedulerEngine } from '../core/engine.js';
export { executeTaskTarget, executeAgentTarget, executeCommandTarget } from '../core/executor.js';
export { createSchedulerToolSpecs, installAgentToolsBridge } from '../core/tools.js';
export default { name, inject, apply };
