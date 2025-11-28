import { useState, useEffect, useCallback, useRef } from 'react';
import { useUser } from './useUser';
import type { Message } from '../types';

export function useWebSocket() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [typingBots, setTypingBots] = useState<Set<string>>(new Set());
  const [isConnected, setIsConnected] = useState(false);
  const [orchestratorState, setOrchestratorState] = useState<{ isRunning: boolean } | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const { userName } = useUser();

  useEffect(() => {
    let reconnectTimeout: NodeJS.Timeout | null = null;
    let connectionTimeout: NodeJS.Timeout | null = null;
    let shouldReconnect = true;

    const connect = () => {
      try {
        const wsUrl = 'ws://localhost:3001';
        const ws = new WebSocket(wsUrl);
        
        // Set a connection timeout
        connectionTimeout = setTimeout(() => {
          if (ws.readyState === WebSocket.CONNECTING) {
            ws.close();
            // Don't log as error - server might just be starting up
            setIsConnected(false);
          }
        }, 10000); // Increased to 10 seconds to allow server startup time

        ws.onopen = () => {
          if (connectionTimeout) {
            clearTimeout(connectionTimeout);
            connectionTimeout = null;
          }
          setIsConnected(true);
          if (reconnectTimeout) {
            clearTimeout(reconnectTimeout);
            reconnectTimeout = null;
          }
        };

        ws.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);

            if (data.type === 'message') {
              setMessages(prev => {
                // Prevent duplicate messages by checking if message ID already exists
                const messageExists = prev.some(msg => msg.id === data.message.id);
                if (messageExists) {
                  return prev; // Return previous state if message already exists
                }
                return [...prev, data.message];
              });
            } else if (data.type === 'typing') {
              setTypingBots(prev => {
                const next = new Set(prev);
                if (data.isTyping) {
                  next.add(data.botId);
                } else {
                  next.delete(data.botId);
                }
                return next;
              });
            } else if (data.type === 'state') {
              // Handle orchestrator state updates
              if (data.state) {
                setOrchestratorState(data.state);
              }
            }
          } catch (error) {
            console.error('Error parsing WebSocket message:', error);
          }
        };

        ws.onerror = (error) => {
          if (connectionTimeout) {
            clearTimeout(connectionTimeout);
            connectionTimeout = null;
          }
          // Only log errors if connection was actually attempted
          if (ws.readyState === WebSocket.CONNECTING || ws.readyState === WebSocket.OPEN) {
            console.error('WebSocket error:', error);
          }
          setIsConnected(false);
        };

        ws.onclose = (event) => {
          if (connectionTimeout) {
            clearTimeout(connectionTimeout);
            connectionTimeout = null;
          }
          setIsConnected(false);
          
          // 1006 is a normal close code when connection fails before establishment
          // Don't log it as an error, just reconnect silently
          if (event.code === 1006) {
            // Connection closed before establishment - this is normal during server restarts
            // Silently reconnect
          } else if (event.code !== 1000) {
            // Only log unexpected close codes
            console.warn('WebSocket disconnected:', event.code, event.reason || 'No reason provided');
          }
          
          // Reconnect if not a normal closure and should reconnect
          if (shouldReconnect && event.code !== 1000) {
            reconnectTimeout = setTimeout(() => {
              connect();
            }, 2000); // Reduced from 3000ms for faster reconnection
          } else if (shouldReconnect && event.code === 1006) {
            // Also reconnect on 1006 (connection failed before establishment)
            reconnectTimeout = setTimeout(() => {
              connect();
            }, 2000);
          }
        };

        wsRef.current = ws;
      } catch (error) {
        console.error('Error creating WebSocket:', error);
        setIsConnected(false);
        if (shouldReconnect) {
          reconnectTimeout = setTimeout(() => {
            if (shouldReconnect) {
              connect();
            }
          }, 3000);
        }
      }
    };

    connect();

    return () => {
      shouldReconnect = false;
      if (reconnectTimeout) {
        clearTimeout(reconnectTimeout);
      }
      if (connectionTimeout) {
        clearTimeout(connectionTimeout);
      }
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, []);

  const sendMessage = useCallback((content: string) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: 'user_message',
        sender: userName,
        content,
      }));
    }
  }, [userName]);

  const clearMessages = useCallback(() => {
    setMessages([]);
  }, []);

  const deleteMessage = useCallback((messageId: string) => {
    setMessages(prev => prev.filter(msg => msg.id !== messageId));
  }, []);

  return {
    messages,
    sendMessage,
    typingBots,
    isConnected,
    clearMessages,
    deleteMessage,
    orchestratorState,
  };
}

