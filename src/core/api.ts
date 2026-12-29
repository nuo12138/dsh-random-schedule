import type { IncomingMessage, ServerResponse } from 'node:http';
import type { DshContext } from '../shared/types.js';
import type { RandomSchedulerEngine } from './engine.js';
import { dispatchRandomScheduleRpc } from './rpc.js';
import { getOptionalService, readHttpBody, safeStringEqual } from './utils.js';

function sendJson(res: ServerResponse, status: number, body: unknown): void {
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
  });
  res.end(JSON.stringify(body));
}

/**
 * Mounts `/api/random-schedule/*` REST fallback routes onto DSH's `ctx.webServer` / `ctx.httpServer`.
 */
export function registerSchedulerHttpRoutes(params: {
  ctx: DshContext;
  prefix: string;
  engine: RandomSchedulerEngine;
  ensureReady: () => Promise<void>;
}): () => void {
  const { ctx, engine, ensureReady } = params;
  const prefix = params.prefix.replace(/\/+$/, '') || '/api/random-schedule';
  const httpServer =
    getOptionalService<NonNullable<DshContext['webServer']>>(ctx, 'webServer') ??
    getOptionalService<NonNullable<DshContext['httpServer']>>(ctx, 'httpServer');

  if (!httpServer) {
    return () => {};
  }

  const checkAdminAuth = (req: IncomingMessage): boolean => {
    const adminToken = engine.store.getConfig().adminToken.trim();
    if (adminToken) {
      const auth = String(req.headers.authorization ?? '');
      const token = auth.startsWith('Bearer ')
        ? auth.slice(7).trim()
        : String(req.headers['x-random-schedule-token'] ?? '');
      if (!token || !safeStringEqual(token, adminToken)) return false;
    }
    if (String(req.headers['sec-fetch-site'] ?? '') === 'cross-site') return false;
    return true;
  };

  return httpServer.register({
    kind: 'prefix',
    path: prefix,
    auth: 'required',
    handler: async (req, res) => {
      await ensureReady();
      if (!checkAdminAuth(req)) {
        sendJson(res, 403, { ok: false, error: 'Forbidden' });
        return;
      }

      const url = new URL(req.url ?? '/', 'http://127.0.0.1');
      const subPath = url.pathname.slice(prefix.length) || '/';
      const method = (req.method ?? 'GET').toUpperCase();

      const parseBody = async (): Promise<Record<string, unknown>> => {
        if (method === 'GET' || method === 'HEAD') return {};
        const raw = await readHttpBody(req);
        if (!raw.length) return {};
        return JSON.parse(raw.toString('utf8')) as Record<string, unknown>;
      };

      try {
        // Unified RPC endpoint over REST fallback: POST /api/random-schedule/rpc
        if (method === 'POST' && subPath === '/rpc') {
          const body = await parseBody();
          const result = await dispatchRandomScheduleRpc({
            ctx,
            engine,
            ensureReady,
            endpoint: String(body.endpoint ?? ''),
            payload: body.payload,
          });
          sendJson(res, result.ok ? 200 : 400, result);
          return;
        }

        if (method === 'GET' && subPath === '/state') {
          const result = await dispatchRandomScheduleRpc({
            ctx,
            engine,
            ensureReady,
            endpoint: 'state',
            payload: {},
          });
          sendJson(res, result.ok ? 200 : 500, result);
          return;
        }

        if (method === 'POST' && subPath === '/tasks') {
          const body = await parseBody();
          const result = await dispatchRandomScheduleRpc({
            ctx,
            engine,
            ensureReady,
            endpoint: 'task.create',
            payload: body,
          });
          sendJson(res, result.ok ? 200 : 400, result);
          return;
        }

        const taskMatch = subPath.match(/^\/tasks\/([^/]+)(?:\/(run|reroll|toggle))?$/);
        if (taskMatch) {
          const id = decodeURIComponent(taskMatch[1]);
          const action = taskMatch[2];
          if (!action && method === 'PATCH') {
            const body = await parseBody();
            const result = await dispatchRandomScheduleRpc({
              ctx,
              engine,
              ensureReady,
              endpoint: 'task.update',
              payload: { id, patch: body },
            });
            sendJson(res, result.ok ? 200 : 400, result);
            return;
          }
          if (!action && method === 'DELETE') {
            const result = await dispatchRandomScheduleRpc({
              ctx,
              engine,
              ensureReady,
              endpoint: 'task.delete',
              payload: { id },
            });
            sendJson(res, result.ok ? 200 : 400, result);
            return;
          }
          if (action === 'run' && method === 'POST') {
            const result = await dispatchRandomScheduleRpc({
              ctx,
              engine,
              ensureReady,
              endpoint: 'task.run',
              payload: { id },
            });
            sendJson(res, result.ok ? 200 : 400, result);
            return;
          }
          if (action === 'reroll' && method === 'POST') {
            const result = await dispatchRandomScheduleRpc({
              ctx,
              engine,
              ensureReady,
              endpoint: 'task.reroll',
              payload: { id },
            });
            sendJson(res, result.ok ? 200 : 400, result);
            return;
          }
          if (action === 'toggle' && method === 'POST') {
            const body = await parseBody();
            const result = await dispatchRandomScheduleRpc({
              ctx,
              engine,
              ensureReady,
              endpoint: 'task.toggle',
              payload: { id, enabled: body.enabled },
            });
            sendJson(res, result.ok ? 200 : 400, result);
            return;
          }
        }

        if (method === 'POST' && subPath === '/preview') {
          const body = await parseBody();
          const result = await dispatchRandomScheduleRpc({
            ctx,
            engine,
            ensureReady,
            endpoint: 'schedule.preview',
            payload: body,
          });
          sendJson(res, result.ok ? 200 : 400, result);
          return;
        }

        if (method === 'PATCH' && subPath === '/config') {
          const body = await parseBody();
          const result = await dispatchRandomScheduleRpc({
            ctx,
            engine,
            ensureReady,
            endpoint: 'config.update',
            payload: body,
          });
          sendJson(res, result.ok ? 200 : 400, result);
          return;
        }

        sendJson(res, 404, { ok: false, error: `Not found: ${method} ${subPath}` });
      } catch (err) {
        sendJson(res, 400, {
          ok: false,
          error: { code: 'bad-request', message: err instanceof Error ? err.message : String(err) },
        });
      }
    },
  });
}
