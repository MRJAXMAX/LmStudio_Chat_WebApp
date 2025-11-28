import type { Express } from 'express';
import { botRoutes } from './bots.js';
import { modelRoutes } from './models.js';
import { orchestratorRoutes } from './orchestrator.js';
import { logRoutes } from './logs.js';

export function setupRoutes(app: Express): void {
  app.use('/api/bots', botRoutes);
  app.use('/api/models', modelRoutes);
  app.use('/api/orchestrator', orchestratorRoutes);
  app.use('/api/logs', logRoutes);
}

