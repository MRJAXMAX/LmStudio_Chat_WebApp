import express from 'express';
import { createServer } from 'http';
import { WebSocketServer } from 'ws';
import cors from 'cors';
import { setupRoutes } from './routes/index.js';
import { setupWebSocket } from './websocket/index.js';
import { initializeBots } from './bots/manager.js';
import { logger, LogCategory } from './utils/logger.js';

async function startServer() {
  try {
    logger.info(LogCategory.SERVER, 'Initializing server...');
    
    const app = express();
    const server = createServer(app);
    const wss = new WebSocketServer({ server });

    app.use(cors());
    app.use(express.json());

    // Initialize bots directory
    logger.info(LogCategory.BOT, 'Initializing bots directory...');
    try {
      await initializeBots();
      logger.info(LogCategory.BOT, 'Bots directory initialized successfully');
    } catch (error: any) {
      logger.warn(LogCategory.BOT, 'Error initializing bots directory (may already exist)', error, { errorMessage: error.message });
      // Continue anyway - directory might already exist
    }

    // Setup routes
    logger.info(LogCategory.SERVER, 'Setting up routes...');
    try {
      setupRoutes(app);
      logger.info(LogCategory.SERVER, 'Routes setup complete');
    } catch (error: any) {
      logger.critical(LogCategory.SERVER, 'Failed to setup routes', error, { stack: error.stack });
      throw error; // This is critical, so throw
    }

    // Setup WebSocket
    logger.info(LogCategory.WEBSOCKET, 'Setting up WebSocket...');
    try {
      setupWebSocket(wss);
      logger.info(LogCategory.WEBSOCKET, 'WebSocket setup complete');
    } catch (error: any) {
      logger.critical(LogCategory.WEBSOCKET, 'Failed to setup WebSocket', error, { stack: error.stack });
      // Don't continue - WebSocket is critical for the app
      throw error;
    }

    // Add a catch-all error handler for unhandled routes (must be after routes)
    app.use((req: express.Request, res: express.Response) => {
      res.status(404).json({ error: 'Route not found' });
    });

    // Global error handler middleware (must be last)
    app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
      logger.error(LogCategory.SERVER, 'Unhandled request error', err, {
        method: req.method,
        path: req.path,
        query: req.query,
        body: req.body,
      });
      res.status(500).json({ 
        error: err.message || 'Internal server error',
        details: process.env.NODE_ENV === 'development' ? err.stack : undefined
      });
    });

    const PORT = process.env.PORT || 3001;
    server.listen(PORT, () => {
      logger.info(LogCategory.SERVER, `Server running on http://localhost:${PORT}`);
      logger.info(LogCategory.WEBSOCKET, `WebSocket available on ws://localhost:${PORT}`);
      try {
        const addr = server.address();
        if (addr && typeof addr === 'object') {
          logger.debug(LogCategory.SERVER, `Server listening on ${addr.address}:${addr.port}`);
        }
      } catch (e: any) {
        logger.warn(LogCategory.SERVER, 'Could not get server address', e);
      }
    });

    // Error handling
    server.on('error', (error: any) => {
      logger.error(LogCategory.SERVER, 'Server error', error, { code: error.code });
      if (error.code === 'EADDRINUSE') {
        logger.critical(LogCategory.SERVER, `Port ${PORT} is already in use. Please stop the other process or use a different port.`, error);
      }
    });

    process.on('unhandledRejection', (reason, promise) => {
      const error = reason instanceof Error ? reason : new Error(String(reason));
      logger.critical(LogCategory.SERVER, 'Unhandled Promise Rejection', error, {
        promise: promise.toString(),
        reason: String(reason),
      });
    });

    process.on('uncaughtException', (error) => {
      logger.critical(LogCategory.SERVER, 'Uncaught Exception - Server will exit', error);
      process.exit(1);
    });

  } catch (error: any) {
    logger.critical(LogCategory.SERVER, 'Failed to start server', error);
    process.exit(1);
  }
}

startServer();

