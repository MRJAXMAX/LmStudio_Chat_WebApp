import { useState, useEffect, useRef } from 'react';
import { Layout } from './components/Layout';
import { useWebSocket } from './hooks/useWebSocket';
import { useBots } from './hooks/useBots';
import { useUser } from './hooks/useUser';

function App() {
  const { bots, selectedBot, selectBot, createBot, updateBot, deleteBot, refreshBots } = useBots();
  const { messages, sendMessage, typingBots, isConnected, clearMessages, deleteMessage, orchestratorState } = useWebSocket();
  const { userName } = useUser();
  const [orchestratorRunning, setOrchestratorRunning] = useState(false);
  const [lmStudioServerAvailable, setLmStudioServerAvailable] = useState(false);
  const lastMessageCountRef = useRef(0);

  // Sync orchestrator state from WebSocket
  useEffect(() => {
    if (orchestratorState) {
      setOrchestratorRunning(orchestratorState.isRunning);
    }
  }, [orchestratorState]);

  // Update document title with user name
  useEffect(() => {
    const displayName = userName || 'User';
    document.title = `(${displayName}) Chatroom`;
  }, [userName]);

  useEffect(() => {
    refreshBots();
    
    // Fetch initial orchestrator state including LM Studio process status
    const fetchOrchestratorState = async () => {
      try {
        const response = await fetch('/api/orchestrator/state');
        if (!response.ok) {
          console.error('Failed to fetch orchestrator state:', response.status, response.statusText);
          return;
        }
        
        const text = await response.text();
        if (!text) {
          console.error('Empty response from orchestrator state endpoint');
          return;
        }
        
        try {
          const data = JSON.parse(text);
          setOrchestratorRunning(data.isRunning || false);
          setLmStudioServerAvailable(data.lmStudioAvailable || false);
        } catch (parseError) {
          console.error('Error parsing orchestrator state JSON:', parseError);
          console.error('Response text:', text);
        }
      } catch (error) {
        console.error('Error fetching orchestrator state:', error);
      }
    };
    
    fetchOrchestratorState();
    
    // Periodically check orchestrator state to update button text
    const interval = setInterval(fetchOrchestratorState, 5000); // Check every 5 seconds
    
    return () => clearInterval(interval);
  }, []);

  // Refresh bot data when new messages arrive (to update memory)
  useEffect(() => {
    if (messages.length > lastMessageCountRef.current) {
      // New message arrived, refresh bots to get updated memory
      const timer = setTimeout(() => {
        refreshBots();
      }, 1500); // Wait 1.5 seconds after message to allow backend to save memory
      lastMessageCountRef.current = messages.length;
      return () => clearTimeout(timer);
    }
  }, [messages.length, refreshBots]);

  // Periodic refresh of bot data to keep memory updated (less frequent to reduce load)
  useEffect(() => {
    const interval = setInterval(() => {
      refreshBots();
    }, 8000); // Refresh every 8 seconds (reduced from 5 to reduce API calls)

    return () => clearInterval(interval);
  }, [refreshBots]);

  const handleSendMessage = (content: string) => {
    if (content.trim()) {
      sendMessage(content);
    }
  };

  return (
    <Layout
      bots={bots}
      selectedBot={selectedBot}
      onSelectBot={selectBot}
      onCreateBot={createBot}
      onUpdateBot={updateBot}
      onDeleteBot={deleteBot}
      onToggleBot={async (botId, enabled) => {
        await updateBot(botId, { enabled });
        refreshBots(); // Refresh to update UI
      }}
      messages={messages}
      onSendMessage={handleSendMessage}
      onDeleteMessage={deleteMessage}
      typingBots={typingBots}
      orchestratorRunning={orchestratorRunning}
      lmStudioServerAvailable={lmStudioServerAvailable}
      onReset={clearMessages}
      onToggleOrchestrator={async () => {
        try {
          if (orchestratorRunning) {
            try {
              const response = await fetch('/api/orchestrator/stop', { method: 'POST' });
              if (response.ok) {
                const text = await response.text();
                if (text) {
                  try {
                    const data = JSON.parse(text);
                    if (data.success) {
                      setOrchestratorRunning(false);
                      // Update LM Studio server status after stopping
                      try {
                        const stateResponse = await fetch('/api/orchestrator/state');
                        if (stateResponse.ok) {
                          const stateText = await stateResponse.text();
                          if (stateText) {
                            const stateData = JSON.parse(stateText);
                            setLmStudioServerAvailable(stateData.lmStudioAvailable || false);
                          }
                        }
                      } catch (stateError) {
                        console.warn('Failed to fetch updated state:', stateError);
                      }
                    }
                  } catch (parseError) {
                    console.error('Error parsing stop response:', parseError);
                  }
                }
              }
            } catch (stopError) {
              console.error('Error stopping orchestrator:', stopError);
            }
          } else {
            // Starting orchestrator
            setOrchestratorRunning(true); // Optimistic update
            
            try {
              const response = await fetch('/api/orchestrator/start', { method: 'POST' });
              
              if (!response.ok) {
                const errorText = await response.text();
                let errorData;
                try {
                  errorData = JSON.parse(errorText);
                } catch {
                  errorData = { error: errorText || `Server error: ${response.status} ${response.statusText}` };
                }
                
                setOrchestratorRunning(false);
                const errorMsg = errorData.error || 'Failed to start orchestrator.';
                console.error('Failed to start orchestrator:', errorMsg);
                alert(errorMsg + '\n\nPlease ensure:\n1. LM Studio is installed\n2. The server is enabled in LM Studio (Settings > Server)\n3. At least one model is loaded');
                return;
              }
              
              const text = await response.text();
              if (!text) {
                setOrchestratorRunning(false);
                alert('Empty response from server. Please check server logs.');
                return;
              }
              
              let data;
              try {
                data = JSON.parse(text);
              } catch (parseError) {
                setOrchestratorRunning(false);
                console.error('Error parsing response:', parseError, 'Response:', text);
                alert('Invalid response from server. Please check server logs.');
                return;
              }
              
              if (data.success) {
                setOrchestratorRunning(true);
                // Update LM Studio server status after starting
                try {
                  const stateResponse = await fetch('/api/orchestrator/state');
                  if (stateResponse.ok) {
                    const stateText = await stateResponse.text();
                    if (stateText) {
                      const stateData = JSON.parse(stateText);
                      setLmStudioServerAvailable(stateData.lmStudioAvailable || false);
                    }
                  }
                } catch (stateError) {
                  console.warn('Failed to fetch updated state:', stateError);
                }
                
                if (data.message) {
                  // Orchestrator started successfully
                }
              } else {
                setOrchestratorRunning(false); // Revert on failure
                const errorMsg = data.error || 'Failed to start orchestrator.';
                console.error('Failed to start orchestrator:', errorMsg);
                // Show error in a more readable format (preserve line breaks)
                const formattedError = errorMsg.replace(/\n/g, '\n');
                alert(formattedError);
              }
            } catch (fetchError: any) {
              setOrchestratorRunning(false); // Revert on error
              console.error('Error starting orchestrator:', fetchError);
              alert('Failed to start orchestrator: ' + (fetchError.message || 'Network error. Please check the console for details.'));
            }
          }
        } catch (error: any) {
          console.error('Error toggling orchestrator:', error);
          setOrchestratorRunning(false); // Ensure state is correct
          alert('Failed to toggle orchestrator. Please try again.');
        }
      }}
      isConnected={isConnected}
    />
  );
}

export default App;

