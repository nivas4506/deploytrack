import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import path from 'node:path';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { errors, HttpError } from './middleware/http.js';
import { authRouter } from './routes/auth.js';
import { projectsRouter } from './routes/projects.js';
import { deploymentsRouter } from './routes/deployments.js';
import { dashboardRouter } from './routes/dashboard.js';
export function createApp({ jwtSecret, clientOrigin = 'http://localhost:5173' }) {
  if (!jwtSecret || jwtSecret.length < 32) throw new Error('JWT_SECRET must contain at least 32 characters.');
  const app = express();
  app.locals.jwtSecret = jwtSecret;
  app.use(helmet({ contentSecurityPolicy: { directives: { 'style-src': ["'self'", "'unsafe-inline'"] } } }));
  app.use(cors({ origin: clientOrigin }));
  app.use(express.json({ limit: '64kb' }));
  app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
  app.use('/api/auth', authRouter);
  app.use('/api/projects', projectsRouter);
  app.use('/api/deployments', deploymentsRouter);
  app.use('/api/dashboard', dashboardRouter);
  app.use('/api', () => { throw new HttpError(404, 'API endpoint not found.'); });
  const dist = fileURLToPath(new URL('../../client/dist/', import.meta.url));
  if (existsSync(path.join(dist, 'index.html'))) {
    app.use(express.static(dist));
    app.get('/{*splat}', (req, res) => res.sendFile(path.join(dist, 'index.html')));
  }
  app.use(() => { throw new HttpError(404, 'Not found.'); });
  app.use(errors);
  return app;
}
