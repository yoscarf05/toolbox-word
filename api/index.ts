import { createApp } from '../server/app';

// Vercel Serverless Function entry point
const app = createApp();

export default function handler(req: any, res: any) {
  // If Vercel URL rewrite altered the path, restore the true requested path
  const matchedPath = req.headers['x-matched-path'] || req.headers['x-vercel-matched-path'];
  if (matchedPath && typeof matchedPath === 'string' && matchedPath.startsWith('/api')) {
    req.url = matchedPath;
  }
  return app(req, res);
}
