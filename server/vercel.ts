import type { IncomingMessage, ServerResponse } from 'http';
import { createApp } from './app';

let cachedApp: ReturnType<typeof createApp> | null = null;
let appInitError: Error | null = null;

function getApp() {
  if (cachedApp) return cachedApp;
  try {
    cachedApp = createApp();
    appInitError = null;
    return cachedApp;
  } catch (err: any) {
    appInitError = err instanceof Error ? err : new Error(String(err));
    console.error('[VERCEL-HANDLER] Failed to initialize Express app:', err);
    return null;
  }
}

function restoreApiUrl(req: any) {
  const rawUrl = typeof req.url === 'string' && req.url.length > 0 ? req.url : '/';
  const queryIndex = rawUrl.indexOf('?');
  const currentPath = queryIndex >= 0 ? rawUrl.slice(0, queryIndex) : rawUrl;
  const currentQuery = queryIndex >= 0 ? rawUrl.slice(queryIndex) : '';

  // Only restore from proxy headers if Vercel rewrote the path to /api/index or stripped it
  if (
    currentPath === '/api/index' ||
    currentPath === '/api/index.cjs' ||
    currentPath === '/api/index.ts' ||
    currentPath === '/' ||
    currentPath === ''
  ) {
    const candidates = [
      req.headers?.['x-vercel-original-url'],
      req.headers?.['x-original-url'],
      req.headers?.['x-forwarded-uri'],
      req.headers?.['x-matched-path'],
      req.headers?.['x-vercel-matched-path']
    ];

    for (const candidate of candidates) {
      if (
        typeof candidate === 'string' &&
        candidate.startsWith('/api') &&
        !candidate.startsWith('/api/index')
      ) {
        req.url = candidate.includes('?') ? candidate : `${candidate}${currentQuery}`;
        return;
      }
    }
  }
}

function normalizePreParsedBody(req: any) {
  // Vercel Node runtime may pre-parse req.body and consume the request stream.
  // Mark req._body so express.json() does not stall or overwrite it.
  if (req.body !== undefined && req._body === undefined) {
    if (typeof req.body === 'string' && req.headers?.['content-type']?.includes('application/json')) {
      try {
        req.body = req.body.trim() ? JSON.parse(req.body) : {};
      } catch {
        // Leave as-is for Express error/route handling
      }
    }
    if (req.readableEnded) {
      req._body = true;
    }
  }
}

export default async function handler(req: IncomingMessage & any, res: ServerResponse & any): Promise<void> {
  try {
    restoreApiUrl(req);
    normalizePreParsedBody(req);

    const app = getApp();
    if (!app) {
      if (!res.headersSent) {
        res.statusCode = 500;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(
          JSON.stringify({
            error: 'AppInitError',
            message: appInitError?.message || 'Error al inicializar el servidor API.'
          })
        );
      }
      return;
    }

    await new Promise<void>((resolve) => {
      let settled = false;
      const done = () => {
        if (settled) return;
        settled = true;
        res.removeListener('finish', done);
        res.removeListener('close', done);
        res.removeListener('error', done);
        resolve();
      };

      res.on('finish', done);
      res.on('close', done);
      res.on('error', done);

      try {
        app(req, res, (err?: any) => {
          if (err) {
            console.error('[VERCEL-HANDLER] Unhandled Express error:', err);
          }
          if (!res.headersSent) {
            res.statusCode = err?.status && err.status >= 400 && err.status < 600 ? err.status : 500;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.end(
              JSON.stringify({
                error: err?.name || 'InternalServerError',
                message: err?.message || 'Error interno en el servidor.'
              })
            );
          }
          done();
        });
      } catch (invokeErr: any) {
        console.error('[VERCEL-HANDLER] Synchronous invocation error:', invokeErr);
        if (!res.headersSent) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(
            JSON.stringify({
              error: 'InvocationError',
              message: invokeErr?.message || 'Error ejecutando la petición en el servidor.'
            })
          );
        }
        done();
      }
    });
  } catch (fatalErr: any) {
    console.error('[VERCEL-HANDLER] Fatal handler error:', fatalErr);
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(
        JSON.stringify({
          error: 'FatalServerError',
          message: fatalErr?.message || 'Error inesperado en el servidor.'
        })
      );
    }
  }
}
