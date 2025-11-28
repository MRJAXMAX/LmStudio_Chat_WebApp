import { Router } from 'express';
import { logger, LogCategory } from '../utils/logger.js';

export const logRoutes = Router();

// Get recent error logs
logRoutes.get('/errors', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit as string) || 100;
    const errors = await logger.readErrorLogs(limit);
    res.json({ errors, count: errors.length });
  } catch (error: any) {
    logger.error(LogCategory.API, 'Error fetching error logs', error);
    res.status(500).json({ error: error.message || 'Failed to fetch error logs' });
  }
});

// Get error statistics
logRoutes.get('/stats', async (req, res) => {
  try {
    const stats = logger.getErrorStats();
    res.json(stats);
  } catch (error: any) {
    logger.error(LogCategory.API, 'Error fetching log statistics', error);
    res.status(500).json({ error: error.message || 'Failed to fetch log statistics' });
  }
});

// Get error analysis for debugging
logRoutes.get('/analysis', async (req, res) => {
  try {
    const analysis = await logger.getErrorAnalysis();
    res.json(analysis);
  } catch (error: any) {
    logger.error(LogCategory.API, 'Error generating error analysis', error);
    res.status(500).json({ error: error.message || 'Failed to generate error analysis' });
  }
});

// Get all recent logs (in-memory)
logRoutes.get('/recent', async (req, res) => {
  try {
    const level = req.query.level ? parseInt(req.query.level as string) : undefined;
    const category = req.query.category as string | undefined;
    const limit = parseInt(req.query.limit as string) || 100;
    
    const logs = logger.getLogs(level, category as any, limit);
    res.json({ logs, count: logs.length });
  } catch (error: any) {
    logger.error(LogCategory.API, 'Error fetching recent logs', error);
    res.status(500).json({ error: error.message || 'Failed to fetch recent logs' });
  }
});






