import { useEffect, useState } from 'react';
import { DebugPanel } from '../DebugPanel';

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

export function DebugSettings() {
  const [debugState, setDebugState] = useState<DebugState | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [showFullPanel, setShowFullPanel] = useState(false);

  useEffect(() => {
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
      const interval = setInterval(fetchDebugState, 2000); // Refresh every 2 seconds
      return () => clearInterval(interval);
    }
  }, [autoRefresh]);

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

  return (
    <div className="p-6 space-y-6">
      <div>
        <h3 className="text-lg font-bold mb-2" style={{ color: 'var(--color-text-primary)' }}>
          Debug Mode
        </h3>
        <p className="text-sm mb-4" style={{ color: 'var(--color-text-secondary)' }}>
          Enable debug mode to monitor orchestrator state, queue, and bot statuses in real-time.
        </p>
      </div>

      {/* Debug Mode Toggle */}
      <div className="glass-panel border rounded-xl p-4" style={{ borderColor: 'var(--color-border)' }}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="font-semibold mb-1" style={{ color: 'var(--color-text-primary)' }}>
              Debug Mode Status
            </div>
            <div className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
              {debugState?.debugMode ? 'Enabled' : 'Disabled'}
            </div>
          </div>
          {debugState?.debugMode ? (
            <button
              onClick={disableDebug}
              className="px-4 py-2 rounded-lg text-sm font-medium transition-colors"
              style={{ backgroundColor: '#EF4444', color: 'white' }}
              onMouseEnter={(e) => e.currentTarget.style.opacity = '0.9'}
              onMouseLeave={(e) => e.currentTarget.style.opacity = '1'}
            >
              Disable
            </button>
          ) : (
            <button
              onClick={enableDebug}
              className="px-4 py-2 rounded-lg text-sm font-medium transition-colors"
              style={{ backgroundColor: '#10B981', color: 'white' }}
              onMouseEnter={(e) => e.currentTarget.style.opacity = '0.9'}
              onMouseLeave={(e) => e.currentTarget.style.opacity = '1'}
            >
              Enable
            </button>
          )}
        </div>

        <label className="flex items-center gap-2 text-sm cursor-pointer" style={{ color: 'var(--color-text-secondary)' }}>
          <input
            type="checkbox"
            checked={autoRefresh}
            onChange={(e) => setAutoRefresh(e.target.checked)}
            className="cursor-pointer"
          />
          Auto-refresh debug state (every 2 seconds)
        </label>
      </div>

      {/* Quick Stats */}
      {debugState?.state && (
        <div className="glass-panel border rounded-xl p-4" style={{ borderColor: 'var(--color-border)' }}>
          <div className="flex items-center justify-between mb-4">
            <h4 className="font-semibold" style={{ color: 'var(--color-text-primary)' }}>
              Quick Stats
            </h4>
            <button
              onClick={() => setShowFullPanel(true)}
              className="px-3 py-1.5 rounded-lg text-xs font-medium transition-colors"
              style={{ 
                backgroundColor: 'var(--color-accent-primary)', 
                color: 'white' 
              }}
              onMouseEnter={(e) => e.currentTarget.style.opacity = '0.9'}
              onMouseLeave={(e) => e.currentTarget.style.opacity = '1'}
            >
              View Full Panel
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span style={{ color: 'var(--color-text-secondary)' }}>Status:</span>
              <span className="ml-2 font-semibold" style={{ color: debugState.state.isRunning ? '#10B981' : '#EF4444' }}>
                {debugState.state.isRunning ? 'Running' : 'Stopped'}
              </span>
            </div>
            <div>
              <span style={{ color: 'var(--color-text-secondary)' }}>Queue Size:</span>
              <span className="ml-2 font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                {debugState.state.queueSize}
              </span>
            </div>
            <div>
              <span style={{ color: 'var(--color-text-secondary)' }}>Active LLM:</span>
              <span className="ml-2 font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                {debugState.state.activeLLMCall || 'None'}
              </span>
            </div>
            <div>
              <span style={{ color: 'var(--color-text-secondary)' }}>Global Cooldown:</span>
              <span className="ml-2 font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                {Math.max(0, Math.floor(debugState.state.globalCooldownRemaining / 1000))}s
              </span>
            </div>
          </div>

          {/* Bot Statuses Summary */}
          {debugState.state.botStatuses.length > 0 && (
            <div className="mt-4 pt-4 border-t" style={{ borderColor: 'var(--color-border)' }}>
              <div className="text-xs font-semibold mb-2" style={{ color: 'var(--color-text-secondary)' }}>
                Bot Statuses ({debugState.state.botStatuses.length})
              </div>
              <div className="space-y-1">
                {debugState.state.botStatuses.slice(0, 3).map((botStatus, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between text-xs p-2 rounded"
                    style={{ backgroundColor: 'rgba(255, 255, 255, 0.03)' }}
                  >
                    <span className="font-medium" style={{ color: 'var(--color-text-primary)' }}>
                      {botStatus.botId}
                    </span>
                    <span
                      className="px-2 py-0.5 rounded-full text-xs"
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
                ))}
                {debugState.state.botStatuses.length > 3 && (
                  <div className="text-xs text-center pt-1" style={{ color: 'var(--color-text-muted)' }}>
                    +{debugState.state.botStatuses.length - 3} more
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {!debugState?.state && (
        <div className="text-center py-8 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
          Enable debug mode to see detailed information.
        </div>
      )}

      {/* Full Debug Panel Modal */}
      {showFullPanel && (
        <DebugPanel isOpen={showFullPanel} onClose={() => setShowFullPanel(false)} />
      )}
    </div>
  );
}

