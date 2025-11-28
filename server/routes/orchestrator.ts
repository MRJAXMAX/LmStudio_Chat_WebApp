import { Router } from 'express';
import { orchestrator } from '../websocket/index.js';
import { getAllBots, clearBotMemory } from '../bots/manager.js';
import { checkLMStudioStatus, cancelModelRequests } from '../api/lmstudio.js';
import { logger, LogCategory } from '../utils/logger.js';

export const orchestratorRoutes = Router();

orchestratorRoutes.post('/start', async (req, res) => {
  try {
    logger.info(LogCategory.API, 'Orchestrator start requested');
    
    // Check if LM Studio server is available
    const lmStudioStatus = await checkLMStudioStatus();
    
    let currentState;
    try {
      currentState = (orchestrator as any).getState();
    } catch (e: any) {
      logger.warn(LogCategory.ORCHESTRATOR, 'Could not get orchestrator state', e);
      currentState = { isRunning: false, currentBotIndex: 0, bots: [], delayMin: 500, delayMax: 1500 };
    }
    
    if (!lmStudioStatus.available) {
      logger.warn(LogCategory.ORCHESTRATOR, 'Cannot start orchestrator - LM Studio not available', undefined, {
        lmStudioError: lmStudioStatus.error,
      });
      return res.status(400).json({ 
        success: false, 
        error: 'LM Studio server is not available. Please:\n1. Start LM Studio\n2. Enable the server in Settings > Server\n3. Load at least one model\n4. Then try again.',
        state: currentState
      });
    }

    // Start the orchestrator
    await orchestrator.start();
    logger.info(LogCategory.ORCHESTRATOR, 'Orchestrator started successfully');
    
    try {
      currentState = (orchestrator as any).getState();
    } catch (e: any) {
      logger.warn(LogCategory.ORCHESTRATOR, 'Could not get orchestrator state after start', e);
      currentState = { isRunning: true, currentBotIndex: 0, bots: [], delayMin: 500, delayMax: 1500 };
    }
    
    res.json({ 
      success: true, 
      state: currentState,
      message: 'Orchestrator started'
    });
  } catch (error: any) {
    logger.error(LogCategory.ORCHESTRATOR, 'Failed to start orchestrator', error, {
      stack: error.stack,
    });
    let currentState;
    try {
      currentState = (orchestrator as any).getState();
    } catch (e: any) {
      logger.warn(LogCategory.ORCHESTRATOR, 'Could not get orchestrator state in error handler', e);
      currentState = { isRunning: false, currentBotIndex: 0, bots: [], delayMin: 500, delayMax: 1500 };
    }
    res.status(500).json({ 
      success: false, 
      error: error.message || 'Failed to start orchestrator',
      state: currentState
    });
  }
});

orchestratorRoutes.post('/stop', async (req, res) => {
  try {
    logger.info(LogCategory.API, 'Orchestrator stop requested');
    
    // Stop the orchestrator (this stops our bot orchestration)
    orchestrator.stop();
    
    // CRITICAL: Cancel all pending requests to allow models to be unloaded
    // This ensures LM Studio can unload models immediately
    try {
      const { clearRequestQueue } = await import('../api/lmstudio.js');
      clearRequestQueue();
      logger.info(LogCategory.ORCHESTRATOR, 'All pending requests cancelled');
    } catch (error: any) {
      logger.warn(LogCategory.ORCHESTRATOR, 'Error clearing request queue', error);
    }
    
    logger.info(LogCategory.ORCHESTRATOR, 'Orchestrator stopped successfully');
    
    let currentState;
    try {
      currentState = (orchestrator as any).getState();
    } catch (e: any) {
      logger.warn(LogCategory.ORCHESTRATOR, 'Could not get orchestrator state after stop', e);
      currentState = { isRunning: false, currentBotIndex: 0, bots: [], delayMin: 500, delayMax: 1500 };
    }
    
    res.json({ 
      success: true, 
      state: currentState,
      message: 'Orchestrator stopped'
    });
  } catch (error: any) {
    logger.error(LogCategory.ORCHESTRATOR, 'Failed to stop orchestrator', error, {
      stack: error.stack,
    });
    let currentState;
    try {
      currentState = (orchestrator as any).getState();
    } catch (e: any) {
      logger.warn(LogCategory.ORCHESTRATOR, 'Could not get orchestrator state in error handler', e);
      currentState = { isRunning: false, currentBotIndex: 0, bots: [], delayMin: 500, delayMax: 1500 };
    }
    res.status(500).json({ 
      success: false, 
      error: error.message || 'Failed to stop orchestrator',
      state: currentState
    });
  }
});

orchestratorRoutes.get('/state', async (req, res) => {
  try {
    // Safely get orchestrator state
    let state;
    try {
      state = (orchestrator as any).getState();
    } catch (stateError: any) {
      logger.error(LogCategory.ORCHESTRATOR, 'Error getting orchestrator state', stateError);
      // Return default state if getState fails
      state = {
        isRunning: false,
        currentBotIndex: 0,
        bots: [],
        delayMin: 500,
        delayMax: 1500,
      };
    }
    
    // Check LM Studio server status
    let lmStudioStatus: { available: boolean; error?: string } = { available: false };
    try {
      lmStudioStatus = await checkLMStudioStatus();
    } catch (error: any) {
      logger.error(LogCategory.LM_STUDIO, 'Error checking LM Studio status', error);
      lmStudioStatus.error = error.message || 'Failed to check LM Studio status';
    }
    
    res.json({ 
      ...state, 
      lmStudioAvailable: lmStudioStatus.available,
      lmStudioError: lmStudioStatus.error
    });
  } catch (error: any) {
    logger.error(LogCategory.API, 'Error in /state endpoint', error, {
      stack: error.stack,
    });
    // Last resort - return minimal state
    res.status(500).json({ 
      error: 'Failed to get orchestrator state',
      message: error.message || 'Unknown error',
      isRunning: false,
      lmStudioAvailable: false
    });
  }
});

orchestratorRoutes.post('/reset', async (req, res) => {
  try {
    logger.info(LogCategory.API, 'Orchestrator reset requested');
    
    // Clear conversation history
    try {
      (orchestrator as any).clearConversationHistory();
      logger.debug(LogCategory.ORCHESTRATOR, 'Conversation history cleared');
    } catch (e: any) {
      logger.warn(LogCategory.ORCHESTRATOR, 'Could not clear conversation history', e);
    }
    
    // Clear all bot memories
    const bots = await getAllBots();
    logger.debug(LogCategory.MEMORY, `Clearing memories for ${bots.length} bots`);
    for (const bot of bots) {
      try {
        await clearBotMemory(bot.config.id);
      } catch (e: any) {
        logger.error(LogCategory.MEMORY, `Failed to clear memory for bot ${bot.config.id}`, e);
      }
    }
    
    logger.info(LogCategory.API, 'Orchestrator reset completed successfully');
    res.json({ success: true, message: 'Chat log and all bot memories cleared' });
  } catch (error: any) {
    logger.error(LogCategory.API, 'Error resetting orchestrator', error, {
      stack: error.stack,
    });
    res.status(500).json({ error: error.message || 'Failed to reset' });
  }
});

orchestratorRoutes.post('/clear-typing', async (req, res) => {
  try {
    logger.info(LogCategory.API, 'Clear typing indicators requested');
    
    // Clear all typing indicators
    try {
      (orchestrator as any).clearAllTypingIndicators();
      logger.info(LogCategory.ORCHESTRATOR, 'All typing indicators cleared');
      res.json({ success: true, message: 'All typing indicators cleared' });
    } catch (e: any) {
      logger.error(LogCategory.ORCHESTRATOR, 'Error clearing typing indicators', e);
      res.status(500).json({ error: e.message || 'Failed to clear typing indicators' });
    }
  } catch (error: any) {
    logger.error(LogCategory.API, 'Error in /clear-typing endpoint', error);
    res.status(500).json({ error: error.message || 'Failed to clear typing indicators' });
  }
});

// Debug endpoints
orchestratorRoutes.get('/debug', async (req, res) => {
  try {
    const debugMode = (orchestrator as any).getDebugState?.() || null;
    const debugLog = (orchestrator as any).getDebugLog?.() || [];
    
    res.json({
      debugMode: debugMode !== null,
      state: debugMode,
      log: debugLog.slice(-50), // Last 50 log entries
    });
  } catch (error: any) {
    logger.error(LogCategory.API, 'Error getting debug state', error);
    res.status(500).json({ error: error.message || 'Failed to get debug state' });
  }
});

orchestratorRoutes.post('/debug/enable', async (req, res) => {
  try {
    if ((orchestrator as any).setDebugMode) {
      (orchestrator as any).setDebugMode(true);
      res.json({ success: true, message: 'Debug mode enabled' });
    } else {
      res.status(501).json({ error: 'Debug mode not available in this orchestrator version' });
    }
  } catch (error: any) {
    logger.error(LogCategory.API, 'Error enabling debug mode', error);
    res.status(500).json({ error: error.message || 'Failed to enable debug mode' });
  }
});

orchestratorRoutes.post('/debug/disable', async (req, res) => {
  try {
    if ((orchestrator as any).setDebugMode) {
      (orchestrator as any).setDebugMode(false);
      res.json({ success: true, message: 'Debug mode disabled' });
    } else {
      res.status(501).json({ error: 'Debug mode not available in this orchestrator version' });
    }
  } catch (error: any) {
    logger.error(LogCategory.API, 'Error disabling debug mode', error);
    res.status(500).json({ error: error.message || 'Failed to disable debug mode' });
  }
});

// Cancel requests for a specific model (allows unloading models)
orchestratorRoutes.post('/cancel-model/:modelName', async (req, res) => {
  try {
    const modelName = decodeURIComponent(req.params.modelName);
    logger.info(LogCategory.API, `Cancelling requests for model: ${modelName}`);
    
    cancelModelRequests(modelName);
    
    res.json({ 
      success: true, 
      message: `Cancelled all pending requests for model: ${modelName}` 
    });
  } catch (error: any) {
    logger.error(LogCategory.API, 'Error cancelling model requests', error);
    res.status(500).json({ error: error.message || 'Failed to cancel model requests' });
  }
});

// Gamification stats endpoint
orchestratorRoutes.get('/stats', async (req, res) => {
  try {
    const bots = await getAllBots();
    const enabledBots = bots.filter(b => b.config.enabled !== false);
    
    const stats = {
      totalBots: enabledBots.length,
      totalMessages: (orchestrator as any).getConversationHistory?.()?.length || 0,
      botStats: enabledBots.map(bot => ({
        id: bot.config.id,
        name: bot.config.name,
        messageCount: bot.memory.conversationHistory?.length || 0,
        relationshipCount: bot.memory.relationships?.length || 0,
        feelingCount: bot.memory.feelings?.length || 0,
        eventCount: bot.memory.events?.length || 0,
        activeGoals: bot.memory.goals?.filter(g => g.status === 'active').length || 0,
      })),
      orchestratorState: (orchestrator as any).getState?.() || null,
    };
    
    res.json(stats);
  } catch (error: any) {
    logger.error(LogCategory.API, 'Error getting stats', error);
    res.status(500).json({ error: error.message || 'Failed to get stats' });
  }
});

