import { useEffect, useState } from 'react';

interface DebugState {
  debugMode: boolean;
  state: {
    isRunning: boolean;
    activeLLMCall: string | null;
    queueSize: number;
    queue: Array<{
      botId: string;
      priority: number;
      reason: string;
      waitTime: number;
    }>;
    botStatuses: Array<{
      botId: string;
      status: string;
      cooldownRemaining: number;
      messageCount: number;
    }>;
    globalCooldownRemaining: number;
    shortTermMemorySizes: Array<{
      botId: string;
      messageCount: number;
    }>;
  } | null;
  log: string[];
}

interface DebugPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export function DebugPanel({ isOpen, onClose }: DebugPanelProps) {
  const [debugState, setDebugState] = useState<DebugState | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(true);

  useEffect(() => {
    if (!isOpen) return;

    const fetchDebugState = async () => {
      try {
        const response = await fetch('/api/orchestrator/debug');
        if (response.ok) {
          const data = await response.json();
          setDebugState(data);
        }
      } catch (error) {
        console.error('Error fetching debug state:', error);
      }
    };

    fetchDebugState();

    if (autoRefresh) {
      const interval = setInterval(fetchDebugState, 1000); // Refresh every second
      return () => clearInterval(interval);
    }
  }, [isOpen, autoRefresh]);

  const enableDebug = async () => {
    try {
      await fetch('/api/orchestrator/debug/enable', { method: 'POST' });
      setTimeout(() => {
        const fetchDebugState = async () => {
          const response = await fetch('/api/orchestrator/debug');
          if (response.ok) {
            const data = await response.json();
            setDebugState(data);
          }
        };
        fetchDebugState();
      }, 500);
    } catch (error) {
      console.error('Error enabling debug mode:', error);
    }
  };

  const disableDebug = async () => {
    try {
      await fetch('/api/orchestrator/debug/disable', { method: 'POST' });
      setTimeout(() => {
        const fetchDebugState = async () => {
          const response = await fetch('/api/orchestrator/debug');
          if (response.ok) {
            const data = await response.json();
            setDebugState(data);
          }
        };
        fetchDebugState();
      }, 500);
    } catch (error) {
      console.error('Error disabling debug mode:', error);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50" onClick={onClose}>
      <div
        className="glass-panel border rounded-2xl p-6 max-w-4xl w-full max-h-[90vh] overflow-y-auto"
        style={{ borderColor: 'var(--color-border)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold" style={{ color: 'var(--color-text-primary)' }}>
            🐛 Debug Panel
          </h2>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg hover:bg-opacity-20"
            style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)' }}
          >
            ✕
          </button>
        </div>

        <div className="space-y-4">
          {/* Debug Mode Toggle */}
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium" style={{ color: 'var(--color-text-primary)' }}>
              Debug Mode:
            </span>
            {debugState?.debugMode ? (
              <button
                onClick={disableDebug}
                className="px-4 py-2 rounded-lg text-sm font-medium"
                style={{ backgroundColor: '#EF4444', color: 'white' }}
              >
                Disable
              </button>
            ) : (
              <button
                onClick={enableDebug}
                className="px-4 py-2 rounded-lg text-sm font-medium"
                style={{ backgroundColor: '#10B981', color: 'white' }}
              >
                Enable
              </button>
            )}
            <label className="flex items-center gap-2 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
              <input
                type="checkbox"
                checked={autoRefresh}
                onChange={(e) => setAutoRefresh(e.target.checked)}
              />
              Auto-refresh (1s)
            </label>
          </div>

          {debugState?.state && (
            <>
              {/* Orchestrator State */}
              <div className="glass-panel border rounded-xl p-4" style={{ borderColor: 'var(--color-border)' }}>
                <h3 className="text-lg font-bold mb-3" style={{ color: 'var(--color-text-primary)' }}>
                  Orchestrator State
                </h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span style={{ color: 'var(--color-text-secondary)' }}>Running:</span>
                    <span className="ml-2 font-bold" style={{ color: debugState.state.isRunning ? '#10B981' : '#EF4444' }}>
                      {debugState.state.isRunning ? 'Yes' : 'No'}
                    </span>
                  </div>
                  <div>
                    <span style={{ color: 'var(--color-text-secondary)' }}>Active LLM Call:</span>
                    <span className="ml-2 font-bold" style={{ color: 'var(--color-text-primary)' }}>
                      {debugState.state.activeLLMCall || 'None'}
                    </span>
                  </div>
                  <div>
                    <span style={{ color: 'var(--color-text-secondary)' }}>Queue Size:</span>
                    <span className="ml-2 font-bold" style={{ color: 'var(--color-text-primary)' }}>
                      {debugState.state.queueSize}
                    </span>
                  </div>
                  <div>
                    <span style={{ color: 'var(--color-text-secondary)' }}>Global Cooldown:</span>
                    <span className="ml-2 font-bold" style={{ color: 'var(--color-text-primary)' }}>
                      {Math.max(0, Math.floor(debugState.state.globalCooldownRemaining / 1000))}s
                    </span>
                  </div>
                </div>
              </div>

              {/* Turn Queue */}
              {debugState.state.queueSize > 0 && (
                <div className="glass-panel border rounded-xl p-4" style={{ borderColor: 'var(--color-border)' }}>
                  <h3 className="text-lg font-bold mb-3" style={{ color: 'var(--color-text-primary)' }}>
                    Turn Queue ({debugState.state.queueSize})
                  </h3>
                  <div className="space-y-2">
                    {debugState.state.queue.map((entry, idx) => (
                      <div
                        key={idx}
                        className="p-2 rounded text-xs"
                        style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)' }}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                            {entry.botId}
                          </span>
                          <span style={{ color: 'var(--color-text-secondary)' }}>
                            Priority: {entry.priority} | Wait: {Math.floor(entry.waitTime / 1000)}s
                          </span>
                        </div>
                        <div className="text-xs mt-1" style={{ color: 'var(--color-text-muted)' }}>
                          {entry.reason}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Bot Statuses */}
              {debugState.state.botStatuses.length > 0 && (
                <div className="glass-panel border rounded-xl p-4" style={{ borderColor: 'var(--color-border)' }}>
                  <h3 className="text-lg font-bold mb-3" style={{ color: 'var(--color-text-primary)' }}>
                    Bot Statuses
                  </h3>
                  <div className="space-y-2">
                    {debugState.state.botStatuses.map((botStatus, idx) => (
                      <div
                        key={idx}
                        className="p-2 rounded text-xs"
                        style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)' }}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                            {botStatus.botId}
                          </span>
                          <span
                            className="px-2 py-1 rounded-full text-xs font-medium"
                            style={{
                              backgroundColor:
                                botStatus.status === 'idle'
                                  ? '#10B98120'
                                  : botStatus.status === 'thinking'
                                  ? '#F59E0B20'
                                  : botStatus.status === 'cooldown'
                                  ? '#6B728020'
                                  : '#3B82F620',
                              color:
                                botStatus.status === 'idle'
                                  ? '#10B981'
                                  : botStatus.status === 'thinking'
                                  ? '#F59E0B'
                                  : botStatus.status === 'cooldown'
                                  ? '#6B7280'
                                  : '#3B82F6',
                            }}
                          >
                            {botStatus.status}
                          </span>
                        </div>
                        <div className="flex items-center gap-4 mt-1 text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                          <span>Messages: {botStatus.messageCount}</span>
                          {botStatus.cooldownRemaining > 0 && (
                            <span>Cooldown: {Math.floor(botStatus.cooldownRemaining / 1000)}s</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Debug Log */}
              {debugState.log.length > 0 && (
                <div className="glass-panel border rounded-xl p-4" style={{ borderColor: 'var(--color-border)' }}>
                  <h3 className="text-lg font-bold mb-3" style={{ color: 'var(--color-text-primary)' }}>
                    Debug Log ({debugState.log.length})
                  </h3>
                  <div
                    className="space-y-1 max-h-64 overflow-y-auto font-mono text-xs"
                    style={{ color: 'var(--color-text-secondary)' }}
                  >
                    {debugState.log.map((logEntry, idx) => (
                      <div key={idx} className="p-1 rounded" style={{ backgroundColor: 'rgba(255, 255, 255, 0.03)' }}>
                        {logEntry}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {!debugState?.state && (
            <div className="text-center py-8" style={{ color: 'var(--color-text-secondary)' }}>
              Debug mode not available. Enable debug mode to see detailed information.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}




