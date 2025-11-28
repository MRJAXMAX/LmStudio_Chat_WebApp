import { useEffect, useRef, useState } from 'react';
import type { Bot } from '../types';

interface MindMapProps {
  bot: Bot;
  allBots?: Bot[];
}

export function MindMap(props: MindMapProps) {
  const { bot } = props;
  const containerRef = useRef<HTMLDivElement>(null);
  const [lastUpdate, setLastUpdate] = useState(Date.now());
  const [activeTab, setActiveTab] = useState<'overview' | 'evolution' | 'relationships'>('overview');

  // Auto-refresh every 2 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setLastUpdate(Date.now());
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const memory = bot.memory;

  // Helper functions
  const formatDate = (timestamp: string): string => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  const getRelationshipStatus = (score: number): { label: string; color: string; emoji: string } => {
    if (score >= 80) return { label: 'Excellent', color: '#10B981', emoji: '💚' };
    if (score >= 60) return { label: 'Good', color: '#84CC16', emoji: '💛' };
    if (score >= 40) return { label: 'Neutral', color: '#F59E0B', emoji: '💛' };
    if (score >= 20) return { label: 'Strained', color: '#F97316', emoji: '🧡' };
    return { label: 'Poor', color: '#EF4444', emoji: '❤️' };
  };

  const getFeelingEmoji = (feeling: string): string => {
    const feelingLower = feeling.toLowerCase();
    if (feelingLower.includes('happy') || feelingLower.includes('joy')) return '😊';
    if (feelingLower.includes('angry') || feelingLower.includes('mad')) return '😠';
    if (feelingLower.includes('sad') || feelingLower.includes('depressed')) return '😢';
    if (feelingLower.includes('excited')) return '🤩';
    if (feelingLower.includes('fear') || feelingLower.includes('scared')) return '😨';
    if (feelingLower.includes('love')) return '❤️';
    if (feelingLower.includes('confused')) return '😕';
    return '😐';
  };

  // Calculate evolution metrics
  const totalInteractions = memory.conversationHistory?.length || 0;
  const totalFeelings = memory.feelings?.length || 0;
  const activeGoalsCount = memory.goals?.filter(g => g.status === 'active').length || 0;

  return (
    <div
      ref={containerRef}
      className="w-full h-full overflow-y-auto"
      style={{
        backgroundColor: 'transparent',
      }}
    >
      <div className="max-w-7xl mx-auto p-6 space-y-6">
        {/* Header with Bot Identity */}
        <div className="glass-panel border rounded-2xl p-6" style={{ borderColor: bot.config.color }}>
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold shadow-lg"
                style={{
                  backgroundColor: bot.config.color,
                  boxShadow: `0 0 30px ${bot.config.color}60`,
                  color: '#FFFFFF',
                }}
              >
                {bot.config.name[0].toUpperCase()}
              </div>
              <div>
                <h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--color-text-primary)' }}>
                  {bot.config.name}
                </h1>
                <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
                  {bot.config.model}
                </p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs font-medium mb-1" style={{ color: 'var(--color-text-secondary)' }}>
                Evolution Stats
              </div>
              <div className="grid grid-cols-4 gap-4 text-center">
                <div>
                  <div className="text-xl font-bold" style={{ color: bot.config.color }}>
                    {totalInteractions}
                  </div>
                  <div className="text-xs" style={{ color: 'var(--color-text-muted)' }}>Interactions</div>
                </div>
                <div>
                  <div className="text-xl font-bold" style={{ color: bot.config.color }}>
                    {totalFeelings}
                  </div>
                  <div className="text-xs" style={{ color: 'var(--color-text-muted)' }}>Emotions</div>
                </div>
                <div>
                  <div className="text-xl font-bold" style={{ color: bot.config.color }}>
                    {memory.relationships?.length || 0}
                  </div>
                  <div className="text-xs" style={{ color: 'var(--color-text-muted)' }}>Relationships</div>
                </div>
                <div>
                  <div className="text-xl font-bold" style={{ color: bot.config.color }}>
                    {activeGoalsCount}
                  </div>
                  <div className="text-xs" style={{ color: 'var(--color-text-muted)' }}>Active Goals</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-2 border-b" style={{ borderColor: 'var(--color-border)' }}>
          {[
            { id: 'overview', label: 'Current State', icon: '📊' },
            { id: 'evolution', label: 'Evolution Timeline', icon: '📈' },
            { id: 'relationships', label: 'Relationships', icon: '🤝' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className="px-6 py-3 font-medium text-sm transition-all relative"
              style={{
                color: activeTab === tab.id ? 'var(--color-text-primary)' : 'var(--color-text-secondary)',
              }}
            >
              <span className="mr-2">{tab.icon}</span>
              {tab.label}
              {activeTab === tab.id && (
                <div
                  className="absolute bottom-0 left-0 right-0 h-0.5"
                  style={{
                    backgroundColor: bot.config.color,
                    boxShadow: `0 0 10px ${bot.config.color}`,
                  }}
                />
              )}
            </button>
          ))}
        </div>

        {/* Overview Tab - Current State */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Personality & Current Emotions */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Personality Traits */}
              <div className="glass-panel border rounded-xl p-5" style={{ borderColor: 'var(--color-border)' }}>
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-2xl">🧠</span>
                  <h3 className="text-lg font-bold" style={{ color: 'var(--color-text-primary)' }}>
                    Core Personality
                  </h3>
                </div>
                {memory.personality && memory.personality.length > 0 ? (
                  <div className="space-y-4">
                    {memory.personality.map((trait, idx) => (
                      <div key={idx}>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-semibold capitalize" style={{ color: 'var(--color-text-primary)' }}>
                            {trait.name}
                          </span>
                          <span className="text-xs font-bold px-2 py-1 rounded-full" style={{
                            backgroundColor: `${bot.config.color}20`,
                            color: bot.config.color,
                          }}>
                            {(trait.value * 100).toFixed(0)}%
                          </span>
                        </div>
                        <div className="w-full h-3 rounded-full overflow-hidden" style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)' }}>
                          <div
                            className="h-full transition-all duration-500 rounded-full"
                            style={{
                              width: `${trait.value * 100}%`,
                              backgroundColor: bot.config.color,
                              boxShadow: `0 0 10px ${bot.config.color}60`,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-sm text-center py-8" style={{ color: 'var(--color-text-secondary)' }}>
                    Personality traits will develop as {bot.config.name} interacts with others.
                  </div>
                )}
              </div>

              {/* Current Emotional State */}
              <div className="glass-panel border rounded-xl p-5" style={{ borderColor: 'var(--color-border)' }}>
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-2xl">💭</span>
                  <h3 className="text-lg font-bold" style={{ color: 'var(--color-text-primary)' }}>
                    Current Emotional State
                  </h3>
                </div>
                {memory.feelings && memory.feelings.length > 0 ? (
                  <div className="space-y-3">
                    {memory.feelings.slice(-5).reverse().map((feeling, idx) => {
                      const intensityColor = feeling.intensity === 'high' ? '#EF4444' : feeling.intensity === 'medium' ? '#F59E0B' : '#84CC16';
                      return (
                        <div
                          key={idx}
                          className="p-3 rounded-lg flex items-start gap-3"
                          style={{
                            backgroundColor: 'rgba(255, 255, 255, 0.03)',
                            borderLeft: `4px solid ${intensityColor}`,
                          }}
                        >
                          <span className="text-2xl">{getFeelingEmoji(feeling.feeling)}</span>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-sm font-semibold capitalize" style={{ color: 'var(--color-text-primary)' }}>
                                {feeling.feeling}
                              </span>
                              <span className="text-xs px-2 py-0.5 rounded-full capitalize" style={{
                                backgroundColor: `${intensityColor}20`,
                                color: intensityColor,
                              }}>
                                {feeling.intensity}
                              </span>
                            </div>
                            <div className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                              {feeling.reason}
                            </div>
                            <div className="text-xs mt-1" style={{ color: 'var(--color-text-muted)' }}>
                              {formatDate(feeling.timestamp)} • From: {feeling.causedBy}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-sm text-center py-8" style={{ color: 'var(--color-text-secondary)' }}>
                    No recent emotional experiences recorded.
                  </div>
                )}
              </div>
            </div>

            {/* Active Goals & Recent Memories */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Active Goals */}
              <div className="glass-panel border rounded-xl p-5" style={{ borderColor: 'var(--color-border)' }}>
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-2xl">🎯</span>
                  <h3 className="text-lg font-bold" style={{ color: 'var(--color-text-primary)' }}>
                    Active Goals
                  </h3>
                </div>
                {memory.goals && memory.goals.filter(g => g.status === 'active').length > 0 ? (
                  <div className="space-y-3">
                    {memory.goals
                      .filter(g => g.status === 'active')
                      .sort((a, b) => b.priority - a.priority)
                      .map((goal, idx) => (
                        <div
                          key={idx}
                          className="p-3 rounded-lg"
                          style={{
                            backgroundColor: 'rgba(139, 92, 246, 0.1)',
                            borderLeft: `4px solid #8B5CF6`,
                          }}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                              {goal.description}
                            </span>
                            <span className="text-xs font-bold px-2 py-1 rounded-full" style={{
                              backgroundColor: '#8B5CF640',
                              color: '#8B5CF6',
                            }}>
                              Priority {goal.priority}/10
                            </span>
                          </div>
                          <div className="w-full h-2 rounded-full overflow-hidden mb-2" style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)' }}>
                            <div
                              className="h-full rounded-full transition-all duration-500"
                              style={{
                                width: `${(goal.priority / 10) * 100}%`,
                                backgroundColor: '#8B5CF6',
                                boxShadow: '0 0 8px #8B5CF6',
                              }}
                            />
                          </div>
                          <div className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                            Created {formatDate(goal.createdAt)}
                          </div>
                        </div>
                      ))}
                  </div>
                ) : (
                  <div className="text-sm text-center py-8" style={{ color: 'var(--color-text-secondary)' }}>
                    No active goals. Goals will emerge from interactions.
                  </div>
                )}
              </div>

              {/* Recent Memories */}
              <div className="glass-panel border rounded-xl p-5" style={{ borderColor: 'var(--color-border)' }}>
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-2xl">💾</span>
                  <h3 className="text-lg font-bold" style={{ color: 'var(--color-text-primary)' }}>
                    Recent Memories
                  </h3>
                </div>
                <div className="space-y-3">
                  {/* Short-term memories */}
                  {memory.shortTermMemory && memory.shortTermMemory.length > 0 ? (
                    <div>
                      <div className="text-xs font-semibold mb-2 uppercase tracking-wide" style={{ color: 'var(--color-text-secondary)' }}>
                        Short-term
                      </div>
                      {memory.shortTermMemory.slice(-3).reverse().map((mem, idx) => (
                        <div
                          key={idx}
                          className="p-3 rounded-lg mb-2 text-sm"
                          style={{
                            backgroundColor: 'rgba(6, 182, 212, 0.1)',
                            borderLeft: '4px solid #06B6D4',
                            color: 'var(--color-text-primary)',
                          }}
                        >
                          {mem}
                        </div>
                      ))}
                    </div>
                  ) : null}
                  
                  {/* Long-term memories */}
                  {memory.longTermMemory && memory.longTermMemory.length > 0 ? (
                    <div>
                      <div className="text-xs font-semibold mb-2 uppercase tracking-wide" style={{ color: 'var(--color-text-secondary)' }}>
                        Long-term (Significant)
                      </div>
                      {memory.longTermMemory.slice(-2).reverse().map((mem, idx) => (
                        <div
                          key={idx}
                          className="p-3 rounded-lg mb-2 text-sm"
                          style={{
                            backgroundColor: 'rgba(8, 145, 178, 0.1)',
                            borderLeft: '4px solid #0891B2',
                            color: 'var(--color-text-primary)',
                          }}
                        >
                          {mem}
                        </div>
                      ))}
                    </div>
                  ) : null}
                  
                  {(!memory.shortTermMemory || memory.shortTermMemory.length === 0) && 
                   (!memory.longTermMemory || memory.longTermMemory.length === 0) && (
                    <div className="text-sm text-center py-8" style={{ color: 'var(--color-text-secondary)' }}>
                      No memories recorded yet.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Evolution Timeline Tab */}
        {activeTab === 'evolution' && (
          <div className="space-y-6">
            {/* Timeline of Events */}
            {memory.events && memory.events.length > 0 ? (
              <div className="glass-panel border rounded-xl p-5" style={{ borderColor: 'var(--color-border)' }}>
                <div className="flex items-center gap-3 mb-6">
                  <span className="text-2xl">📅</span>
                  <h3 className="text-lg font-bold" style={{ color: 'var(--color-text-primary)' }}>
                    Evolution Timeline
                  </h3>
                </div>
                <div className="relative">
                  {/* Timeline line */}
                  <div
                    className="absolute left-8 top-0 bottom-0 w-0.5"
                    style={{ backgroundColor: bot.config.color, opacity: 0.3 }}
                  />
                  
                  <div className="space-y-6">
                    {memory.events.slice(-10).reverse().map((event, idx) => {
                      const significanceColor = event.significance === 'high' ? '#EF4444' : event.significance === 'medium' ? '#F59E0B' : '#84CC16';
                      return (
                        <div key={idx} className="relative flex items-start gap-4">
                          {/* Timeline dot */}
                          <div
                            className="w-4 h-4 rounded-full flex-shrink-0 z-10"
                            style={{
                              backgroundColor: significanceColor,
                              boxShadow: `0 0 10px ${significanceColor}`,
                              marginTop: '2px',
                            }}
                          />
                          
                          {/* Event content */}
                          <div className="flex-1 pb-6">
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center gap-2">
                                <span className="text-lg">
                                  {event.significance === 'high' ? '🔥' : event.significance === 'medium' ? '⭐' : '📌'}
                                </span>
                                <span className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                                  {event.event}
                                </span>
                              </div>
                              <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                                {formatDate(event.timestamp)}
                              </span>
                            </div>
                            <div className="text-sm mb-2" style={{ color: 'var(--color-text-secondary)' }}>
                              {event.description}
                            </div>
                            {event.participants && event.participants.length > 0 && (
                              <div className="text-xs flex items-center gap-2" style={{ color: 'var(--color-text-muted)' }}>
                                <span>Participants:</span>
                                {event.participants.map((p, pIdx) => (
                                  <span key={pIdx} className="px-2 py-0.5 rounded-full" style={{
                                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                                  }}>
                                    {p}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              <div className="glass-panel border rounded-xl p-12 text-center" style={{ borderColor: 'var(--color-border)' }}>
                <span className="text-4xl mb-4 block">📅</span>
                <div className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
                  No significant events recorded yet. Events will appear as {bot.config.name} interacts with others.
                </div>
              </div>
            )}

            {/* Conversation History Summary */}
            {memory.conversationHistory && memory.conversationHistory.length > 0 && (
              <div className="glass-panel border rounded-xl p-5" style={{ borderColor: 'var(--color-border)' }}>
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-2xl">💬</span>
                  <h3 className="text-lg font-bold" style={{ color: 'var(--color-text-primary)' }}>
                    Conversation History
                  </h3>
                  <span className="text-sm ml-auto" style={{ color: 'var(--color-text-secondary)' }}>
                    {memory.conversationHistory.length} messages
                  </span>
                </div>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {memory.conversationHistory.slice(-10).reverse().map((msg, idx) => (
                    <div
                      key={idx}
                      className="p-2 rounded text-xs"
                      style={{
                        backgroundColor: 'rgba(255, 255, 255, 0.03)',
                        color: 'var(--color-text-secondary)',
                      }}
                    >
                      <span className="font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                        {msg.sender}:
                      </span>{' '}
                      {msg.message.substring(0, 100)}{msg.message.length > 100 ? '...' : ''}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Relationships Tab */}
        {activeTab === 'relationships' && (
          <div className="space-y-6">
            {memory.relationships && memory.relationships.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {memory.relationships.map((rel, idx) => {
                  const status = getRelationshipStatus(rel.score);
                  return (
                    <div
                      key={idx}
                      className="glass-panel border rounded-xl p-5"
                      style={{
                        borderColor: status.color,
                        borderWidth: '2px',
                      }}
                    >
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div
                            className="w-12 h-12 rounded-full flex items-center justify-center text-lg font-bold"
                            style={{
                              backgroundColor: `${status.color}20`,
                              color: status.color,
                            }}
                          >
                            {rel.participantName[0].toUpperCase()}
                          </div>
                          <div>
                            <div className="text-lg font-bold" style={{ color: 'var(--color-text-primary)' }}>
                              {rel.participantName}
                            </div>
                            <div className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                              Relationship Status
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl mb-1">{status.emoji}</div>
                          <div className="text-xs font-semibold" style={{ color: status.color }}>
                            {status.label}
                          </div>
                        </div>
                      </div>
                      
                      <div className="mb-4">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                            Relationship Score
                          </span>
                          <span className="text-sm font-bold" style={{ color: status.color }}>
                            {rel.score}/100
                          </span>
                        </div>
                        <div className="w-full h-3 rounded-full overflow-hidden" style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)' }}>
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{
                              width: `${rel.score}%`,
                              backgroundColor: status.color,
                              boxShadow: `0 0 10px ${status.color}60`,
                            }}
                          />
                        </div>
                      </div>

                      {rel.notes && rel.notes.length > 0 && (
                        <div className="mb-3">
                          <div className="text-xs font-semibold mb-2" style={{ color: 'var(--color-text-secondary)' }}>
                            Recent Notes:
                          </div>
                          <div className="space-y-1">
                            {rel.notes.slice(-3).map((note, noteIdx) => (
                              <div
                                key={noteIdx}
                                className="text-xs p-2 rounded"
                                style={{
                                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                                  color: 'var(--color-text-secondary)',
                                }}
                              >
                                • {note}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                        Last updated: {formatDate(rel.lastUpdated)}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="glass-panel border rounded-xl p-12 text-center" style={{ borderColor: 'var(--color-border)' }}>
                <span className="text-4xl mb-4 block">🤝</span>
                <div className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
                  No relationships established yet. Relationships will develop through interactions.
                </div>
              </div>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="text-center text-xs py-4" style={{ color: 'var(--color-text-muted)' }}>
          Last updated: {new Date(lastUpdate).toLocaleTimeString()} • Auto-refreshes every 2 seconds
        </div>
      </div>
    </div>
  );
}
