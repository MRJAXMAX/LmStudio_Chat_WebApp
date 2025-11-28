import { WebSocketServer, WebSocket } from 'ws';
import { Orchestrator } from '../orchestrator/engine.js';
import type { Message } from '../bots/types.js';
import type { OrchestratorEvent } from '../orchestrator/types.js';
import { logger, LogCategory } from '../utils/logger.js';
import { v4 as uuidv4 } from 'uuid';

export const orchestrator = new Orchestrator();
const clients = new Set<WebSocket>();

export function setupWebSocket(wss: WebSocketServer): void {
  logger.info(LogCategory.WEBSOCKET, 'Setting up WebSocket event handlers...');
  
  orchestrator.onEvent((event: OrchestratorEvent) => {
    try {
      // Auto-filter suppressed error messages
      if (event.type === 'message' && event.message) {
        const suppressedMessage = "I'm having trouble with the language model right now. Please try again in a moment.";
        if (event.message.content.toLowerCase().trim() === suppressedMessage.toLowerCase().trim()) {
          logger.debug(LogCategory.WEBSOCKET, 'Filtering suppressed error message from WebSocket broadcast');
          return; // Don't broadcast this message
        }
      }
      broadcast(JSON.stringify(event));
    } catch (error: any) {
      logger.error(LogCategory.WEBSOCKET, 'Error broadcasting orchestrator event', error, { eventType: event.type });
    }
  });

  wss.on('connection', (ws: WebSocket, req) => {
    const clientAddress = req.socket.remoteAddress || 'unknown';
    logger.info(LogCategory.WEBSOCKET, 'New WebSocket connection', { clientAddress });
    clients.add(ws);
    logger.debug(LogCategory.WEBSOCKET, `Total WebSocket clients: ${clients.size}`);

    // Send current state (safely)
    try {
      const state = (orchestrator as any).getState();
      ws.send(JSON.stringify({
        type: 'state',
        state: state,
      }));
      logger.debug(LogCategory.WEBSOCKET, 'Sent initial state to WebSocket client', { clientAddress });
    } catch (error: any) {
      logger.error(LogCategory.WEBSOCKET, 'Error getting orchestrator state for WebSocket', error, { clientAddress });
      // Send default state if getState fails
      try {
        ws.send(JSON.stringify({
          type: 'state',
          state: {
            isRunning: false,
            currentBotIndex: 0,
            bots: [],
            delayMin: 500,
            delayMax: 1500,
          },
        }));
        logger.debug(LogCategory.WEBSOCKET, 'Sent default state to WebSocket client', { clientAddress });
      } catch (sendError: any) {
        logger.error(LogCategory.WEBSOCKET, 'Error sending default state', sendError, { clientAddress });
      }
    }

    // Send conversation history
    try {
      const history = (orchestrator as any).getConversationHistory();
      if (Array.isArray(history)) {
        let sentCount = 0;
        history.forEach((msg: any) => {
          try {
            ws.send(JSON.stringify({
              type: 'message',
              message: msg,
            }));
            sentCount++;
          } catch (sendError: any) {
            logger.error(LogCategory.WEBSOCKET, 'Error sending history message', sendError, { clientAddress, messageId: msg.id });
          }
        });
        logger.debug(LogCategory.WEBSOCKET, `Sent ${sentCount}/${history.length} conversation history messages`, { clientAddress });
      }
    } catch (error: any) {
      logger.error(LogCategory.WEBSOCKET, 'Error getting conversation history for WebSocket', error, { clientAddress });
    }

    ws.on('message', async (data: Buffer) => {
      try {
        const message = JSON.parse(data.toString());
        
        if (message.type === 'user_message') {
          const userMessage: Message = {
            id: `msg-${uuidv4()}`,
            sender: message.sender || 'User',
            senderId: 'user',
            content: message.content,
            timestamp: new Date().toISOString(),
            type: 'user',
          };

          logger.debug(LogCategory.WEBSOCKET, 'Received user message via WebSocket', {
            clientAddress,
            sender: userMessage.sender,
            messageLength: userMessage.content.length,
          });

          await orchestrator.addUserMessage(userMessage);
        } else {
          logger.warn(LogCategory.WEBSOCKET, 'Unknown WebSocket message type', undefined, {
            clientAddress,
            messageType: message.type,
          });
        }
      } catch (error: any) {
        logger.error(LogCategory.WEBSOCKET, 'WebSocket message processing error', error, { clientAddress });
      }
    });

    ws.on('close', (code, reason) => {
      logger.info(LogCategory.WEBSOCKET, 'WebSocket connection closed', {
        clientAddress,
        code,
        reason: reason.toString(),
      });
      clients.delete(ws);
      logger.debug(LogCategory.WEBSOCKET, `Remaining WebSocket clients: ${clients.size}`);
    });

    ws.on('error', (error) => {
      logger.error(LogCategory.WEBSOCKET, 'WebSocket client error', error, { clientAddress });
      clients.delete(ws);
    });

    ws.on('open', () => {
      logger.debug(LogCategory.WEBSOCKET, 'WebSocket connection opened', { clientAddress });
    });
  });

  wss.on('error', (error) => {
    logger.error(LogCategory.WEBSOCKET, 'WebSocket server error', error);
  });

  wss.on('listening', () => {
    logger.info(LogCategory.WEBSOCKET, 'WebSocket server is listening for connections');
  });

  logger.info(LogCategory.WEBSOCKET, 'WebSocket setup complete');
}

function broadcast(data: string): void {
  clients.forEach(client => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(data);
    }
  });
}

