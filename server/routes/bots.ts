import { Router } from 'express';
import {
  getAllBots,
  getBot,
  createBot,
  updateBot,
  deleteBot,
  clearBotMemory,
  updateBotMemory,
} from '../bots/manager.js';
import { logger, LogCategory } from '../utils/logger.js';

export const botRoutes = Router();

botRoutes.get('/', async (req, res) => {
  try {
    const bots = await getAllBots();
    logger.debug(LogCategory.API, `Fetched ${bots.length} bots`);
    res.json(bots);
  } catch (error: any) {
    logger.error(LogCategory.API, 'Error fetching all bots', error, {
      endpoint: 'GET /api/bots',
    });
    // Return empty array instead of error to prevent frontend crashes
    res.json([]);
  }
});

botRoutes.get('/:id', async (req, res) => {
  try {
    const bot = await getBot(req.params.id);
    if (!bot) {
      return res.status(404).json({ error: 'Bot not found' });
    }
    res.json(bot);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

botRoutes.post('/', async (req, res) => {
  try {
    const { name, model, systemPrompt } = req.body;
    if (!name || !model || !systemPrompt) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    const bot = await createBot(name, model, systemPrompt);
    res.json(bot);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

botRoutes.put('/:id', async (req, res) => {
  try {
    const { name, model, systemPrompt, color, enabled } = req.body;
    const updates: any = {};
    if (name !== undefined) updates.name = name;
    if (model !== undefined) updates.model = model;
    if (systemPrompt !== undefined) updates.systemPrompt = systemPrompt;
    if (color !== undefined) updates.color = color;
    if (enabled !== undefined) updates.enabled = enabled;

    const bot = await updateBot(req.params.id, updates);
    if (!bot) {
      return res.status(404).json({ error: 'Bot not found' });
    }
    res.json(bot);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

botRoutes.delete('/:id', async (req, res) => {
  try {
    const deleted = await deleteBot(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Bot not found' });
    }
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

botRoutes.get('/:id/memory', async (req, res) => {
  try {
    const bot = await getBot(req.params.id);
    if (!bot) {
      return res.status(404).json({ error: 'Bot not found' });
    }
    res.json(bot.memory);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

botRoutes.put('/:id/memory', async (req, res) => {
  try {
    const { memory } = req.body;
    await updateBotMemory(req.params.id, memory);
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

botRoutes.post('/:id/memory/clear', async (req, res) => {
  try {
    await clearBotMemory(req.params.id);
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

botRoutes.get('/:id/memory/feelings', async (req, res) => {
  try {
    const bot = await getBot(req.params.id);
    if (!bot) {
      return res.status(404).json({ error: 'Bot not found' });
    }
    res.json(bot.memory.feelings || []);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

botRoutes.get('/:id/memory/events', async (req, res) => {
  try {
    const bot = await getBot(req.params.id);
    if (!bot) {
      return res.status(404).json({ error: 'Bot not found' });
    }
    res.json(bot.memory.events || []);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

