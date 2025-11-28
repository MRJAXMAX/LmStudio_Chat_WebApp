import { useEffect, useRef, useState } from 'react';
import type { Bot } from '../types';

interface MindMapV2Props {
  bot: Bot;
  allBots?: Bot[];
}

export function MindMapV2(props: MindMapV2Props) {
  const { bot } = props;
  const containerRef = useRef<HTMLDivElement>(null);
  const [lastUpdate, setLastUpdate] = useState(Date.now());
  const [activeTab, setActiveTab] = useState<'overview' | 'personality' | 'emotions' | 'relationships' | 'goals' | 'conversational-goals' | 'memories' | 'timeline'>('overview');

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

  const formatTimeUntil = (expiresAt: string): string => {
    const expires = new Date(expiresAt);
    const now = Date.now();
    const diffMs = expires.getTime() - now;
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 0) return 'Expired';
    if (diffMins < 60) return `${diffMins}m left`;
    const diffHours = Math.floor(diffMins / 60);
    return `${diffHours}h ${diffMins % 60}m left`;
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
    if (feelingLower.includes('anxious')) return '😰';
    if (feelingLower.includes('curious') || feelingLower.includes('interested')) return '🤔';
    return '😐';
  };

  const getGoalTypeIcon = (type: string): string => {
    switch (type) {
      case 'mention': return '💬';
      case 'share_personal': return '💝';
      case 'ask_question': return '❓';
      case 'follow_up': return '↩️';
      case 'topic': return '📌';
      default: return '🎯';
    }
  };

  const getGoalTypeLabel = (type: string): string => {
    switch (type) {
      case 'mention': return 'Mention';
      case 'share_personal': return 'Share Personal';
      case 'ask_question': return 'Ask Question';
      case 'follow_up': return 'Follow Up';
      case 'topic': return 'Topic';
      default: return 'Goal';
    }
  };

  const getGoalStatusColor = (status: string): string => {
    switch (status) {
      case 'pending': return '#8B5CF6';
      case 'mentioned': return '#10B981';
      case 'completed': return '#3B82F6';
      case 'expired': return '#6B7280';
      case 'cancelled': return '#EF4444';
      default: return '#6B7280';
    }
  };

  // Calculate stats
  const totalInteractions = memory.conversationHistory?.length || 0;
  const totalFeelings = memory.feelings?.length || 0;
  const activeGoalsCount = memory.goals?.filter(g => g.status === 'active').length || 0;
  const pendingConversationalGoals = memory.conversationalGoals?.filter(g => g.status === 'pending').length || 0;
  const relationshipsCount = memory.relationships?.length || 0;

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
                  {bot.config.name}'s Mind Map V2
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
              <div className="grid grid-cols-5 gap-4 text-center">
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
                    {relationshipsCount}
                  </div>
                  <div className="text-xs" style={{ color: 'var(--color-text-muted)' }}>Relationships</div>
                </div>
                <div>
                  <div className="text-xl font-bold" style={{ color: bot.config.color }}>
                    {activeGoalsCount}
                  </div>
                  <div className="text-xs" style={{ color: 'var(--color-text-muted)' }}>Active Goals</div>
                </div>
                <div>
                  <div className="text-xl font-bold" style={{ color: bot.config.color }}>
                    {pendingConversationalGoals}
                  </div>
                  <div className="text-xs" style={{ color: 'var(--color-text-muted)' }}>Conversational</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-2 border-b overflow-x-auto" style={{ borderColor: 'var(--color-border)' }}>
          {[
            { id: 'overview', label: 'Overview', icon: '📊' },
            { id: 'personality', label: 'Personality', icon: '🧠' },
            { id: 'emotions', label: 'Emotions', icon: '💭' },
            { id: 'relationships', label: 'Relationships', icon: '🤝' },
            { id: 'goals', label: 'Goals', icon: '🎯' },
            { id: 'conversational-goals', label: 'Conversational Goals', icon: '💬' },
            { id: 'memories', label: 'Memories', icon: '💾' },
            { id: 'timeline', label: 'Timeline', icon: '📅' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className="px-4 py-3 font-medium text-sm transition-all relative whitespace-nowrap"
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

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Quick Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Personality Summary */}
              <div className="glass-panel border rounded-xl p-4" style={{ borderColor: 'var(--color-border)' }}>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-xl">🧠</span>
                  <h3 className="font-semibold" style={{ color: 'var(--color-text-primary)' }}>Personality</h3>
                </div>
                {memory.personality && memory.personality.length > 0 ? (
                  <div className="space-y-2">
                    {memory.personality.slice(0, 3).map((trait, idx) => (
                      <div key={idx} className="flex items-center justify-between text-sm">
                        <span style={{ color: 'var(--color-text-secondary)' }}>{trait.name}</span>
                        <span className="font-bold" style={{ color: bot.config.color }}>
                          {(trait.value * 100).toFixed(0)}%
                        </span>
                      </div>
                    ))}
                    {memory.personality.length > 3 && (
                      <div className="text-xs text-center pt-2" style={{ color: 'var(--color-text-muted)' }}>
                        +{memory.personality.length - 3} more traits
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-xs text-center py-4" style={{ color: 'var(--color-text-secondary)' }}>
                    Developing...
                  </div>
                )}
              </div>

              {/* Current Emotional State */}
              <div className="glass-panel border rounded-xl p-4" style={{ borderColor: 'var(--color-border)' }}>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-xl">💭</span>
                  <h3 className="font-semibold" style={{ color: 'var(--color-text-primary)' }}>Current Emotions</h3>
                </div>
                {memory.feelings && memory.feelings.length > 0 ? (
                  <div className="space-y-2">
                    {memory.feelings.slice(-3).reverse().map((feeling, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-sm">
                        <span className="text-lg">{getFeelingEmoji(feeling.feeling)}</span>
                        <span style={{ color: 'var(--color-text-primary)' }}>{feeling.feeling}</span>
                        <span className="text-xs ml-auto capitalize" style={{ color: 'var(--color-text-muted)' }}>
                          {feeling.intensity}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-xs text-center py-4" style={{ color: 'var(--color-text-secondary)' }}>
                    Neutral
                  </div>
                )}
              </div>

              {/* Active Goals */}
              <div className="glass-panel border rounded-xl p-4" style={{ borderColor: 'var(--color-border)' }}>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-xl">🎯</span>
                  <h3 className="font-semibold" style={{ color: 'var(--color-text-primary)' }}>Active Goals</h3>
                </div>
                {activeGoalsCount > 0 ? (
                  <div className="text-2xl font-bold text-center" style={{ color: bot.config.color }}>
                    {activeGoalsCount}
                  </div>
                ) : (
                  <div className="text-xs text-center py-4" style={{ color: 'var(--color-text-secondary)' }}>
                    None active
                  </div>
                )}
              </div>

              {/* Conversational Goals */}
              <div className="glass-panel border rounded-xl p-4" style={{ borderColor: 'var(--color-border)' }}>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-xl">💬</span>
                  <h3 className="font-semibold" style={{ color: 'var(--color-text-primary)' }}>Conversational Goals</h3>
                </div>
                {pendingConversationalGoals > 0 ? (
                  <div className="text-2xl font-bold text-center" style={{ color: bot.config.color }}>
                    {pendingConversationalGoals}
                  </div>
                ) : (
                  <div className="text-xs text-center py-4" style={{ color: 'var(--color-text-secondary)' }}>
                    None pending
                  </div>
                )}
              </div>

              {/* Relationships */}
              <div className="glass-panel border rounded-xl p-4" style={{ borderColor: 'var(--color-border)' }}>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-xl">🤝</span>
                  <h3 className="font-semibold" style={{ color: 'var(--color-text-primary)' }}>Relationships</h3>
                </div>
                {relationshipsCount > 0 ? (
                  <div className="text-2xl font-bold text-center" style={{ color: bot.config.color }}>
                    {relationshipsCount}
                  </div>
                ) : (
                  <div className="text-xs text-center py-4" style={{ color: 'var(--color-text-secondary)' }}>
                    None yet
                  </div>
                )}
              </div>

              {/* Memory Stats */}
              <div className="glass-panel border rounded-xl p-4" style={{ borderColor: 'var(--color-border)' }}>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-xl">💾</span>
                  <h3 className="font-semibold" style={{ color: 'var(--color-text-primary)' }}>Memories</h3>
                </div>
                <div className="space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span style={{ color: 'var(--color-text-secondary)' }}>Short-term:</span>
                    <span style={{ color: 'var(--color-text-primary)' }}>{memory.shortTermMemory?.length || 0}</span>
                  </div>
                  <div className="flex justify-between">
                    <span style={{ color: 'var(--color-text-secondary)' }}>Long-term:</span>
                    <span style={{ color: 'var(--color-text-primary)' }}>{memory.longTermMemory?.length || 0}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Personality Tab */}
        {activeTab === 'personality' && (
          <div className="space-y-6">
            <div className="glass-panel border rounded-xl p-6" style={{ borderColor: 'var(--color-border)' }}>
              <div className="flex items-center gap-3 mb-6">
                <span className="text-2xl">🧠</span>
                <h3 className="text-lg font-bold" style={{ color: 'var(--color-text-primary)' }}>
                  Core Personality Traits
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
          </div>
        )}

        {/* Emotions Tab */}
        {activeTab === 'emotions' && (
          <div className="space-y-6">
            <div className="glass-panel border rounded-xl p-6" style={{ borderColor: 'var(--color-border)' }}>
              <div className="flex items-center gap-3 mb-6">
                <span className="text-2xl">💭</span>
                <h3 className="text-lg font-bold" style={{ color: 'var(--color-text-primary)' }}>
                  Emotional State History
                </h3>
              </div>
              {memory.feelings && memory.feelings.length > 0 ? (
                <div className="space-y-3">
                  {memory.feelings.slice(-10).reverse().map((feeling, idx) => {
                    const intensityColor = feeling.intensity === 'high' ? '#EF4444' : feeling.intensity === 'medium' ? '#F59E0B' : '#84CC16';
                    return (
                      <div
                        key={idx}
                        className="p-4 rounded-lg flex items-start gap-3"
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
                          <div className="text-xs mb-1" style={{ color: 'var(--color-text-secondary)' }}>
                            {feeling.reason}
                          </div>
                          <div className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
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

        {/* Goals Tab */}
        {activeTab === 'goals' && (
          <div className="space-y-6">
            <div className="glass-panel border rounded-xl p-6" style={{ borderColor: 'var(--color-border)' }}>
              <div className="flex items-center gap-3 mb-6">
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
                        className="p-4 rounded-lg"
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
          </div>
        )}

        {/* Conversational Goals Tab */}
        {activeTab === 'conversational-goals' && (
          <div className="space-y-6">
            <div className="glass-panel border rounded-xl p-6" style={{ borderColor: 'var(--color-border)' }}>
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">💬</span>
                  <h3 className="text-lg font-bold" style={{ color: 'var(--color-text-primary)' }}>
                    Conversational Goals
                  </h3>
                </div>
                <div className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
                  Things {bot.config.name} wants to mention/share in conversation
                </div>
              </div>
              
              {memory.conversationalGoals && memory.conversationalGoals.length > 0 ? (
                <div className="space-y-4">
                  {/* Pending Goals */}
                  {memory.conversationalGoals.filter(g => g.status === 'pending').length > 0 && (
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wide mb-3" style={{ color: 'var(--color-text-secondary)' }}>
                        Pending ({memory.conversationalGoals.filter(g => g.status === 'pending').length})
                      </div>
                      <div className="space-y-3">
                        {memory.conversationalGoals
                          .filter(g => g.status === 'pending')
                          .sort((a, b) => {
                            // Sort by urgency first, then priority
                            if (b.urgency !== a.urgency) return b.urgency - a.urgency;
                            return b.priority - a.priority;
                          })
                          .map((goal) => {
                            const statusColor = getGoalStatusColor(goal.status);
                            const urgencyColor = goal.urgency >= 0.7 ? '#EF4444' : goal.urgency >= 0.4 ? '#F59E0B' : '#84CC16';
                            return (
                              <div
                                key={goal.id}
                                className="p-4 rounded-lg"
                                style={{
                                  backgroundColor: `${statusColor}15`,
                                  borderLeft: `4px solid ${statusColor}`,
                                }}
                              >
                                <div className="flex items-start justify-between mb-2">
                                  <div className="flex items-start gap-3 flex-1">
                                    <span className="text-2xl">{getGoalTypeIcon(goal.type)}</span>
                                    <div className="flex-1 min-w-0">
                                      <div className="flex items-center gap-2 mb-1">
                                        <span className="text-xs font-semibold px-2 py-0.5 rounded" style={{
                                          backgroundColor: `${statusColor}30`,
                                          color: statusColor,
                                        }}>
                                          {getGoalTypeLabel(goal.type)}
                                        </span>
                                        {goal.targetParticipantName && (
                                          <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                                            → {goal.targetParticipantName}
                                          </span>
                                        )}
                                      </div>
                                      <div className="text-sm font-semibold mb-1" style={{ color: 'var(--color-text-primary)' }}>
                                        {goal.description}
                                      </div>
                                      <div className="text-xs mb-2" style={{ color: 'var(--color-text-secondary)' }}>
                                        {goal.context}
                                      </div>
                                    </div>
                                  </div>
                                </div>
                                
                                <div className="flex items-center justify-between mt-3">
                                  <div className="flex items-center gap-4 text-xs">
                                    <div className="flex items-center gap-1">
                                      <span style={{ color: 'var(--color-text-secondary)' }}>Priority:</span>
                                      <span className="font-bold" style={{ color: statusColor }}>
                                        {goal.priority}/10
                                      </span>
                                    </div>
                                    <div className="flex items-center gap-1">
                                      <span style={{ color: 'var(--color-text-secondary)' }}>Urgency:</span>
                                      <span className="font-bold" style={{ color: urgencyColor }}>
                                        {(goal.urgency * 100).toFixed(0)}%
                                      </span>
                                    </div>
                                    {goal.expiresAt && (
                                      <div className="flex items-center gap-1">
                                        <span style={{ color: 'var(--color-text-secondary)' }}>⏰</span>
                                        <span style={{ color: 'var(--color-text-muted)' }}>
                                          {formatTimeUntil(goal.expiresAt)}
                                        </span>
                                      </div>
                                    )}
                                  </div>
                                  <div className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                                    {formatDate(goal.createdAt)}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                      </div>
                    </div>
                  )}

                  {/* Mentioned/Completed Goals */}
                  {memory.conversationalGoals.filter(g => g.status === 'mentioned' || g.status === 'completed').length > 0 && (
                    <div className="mt-6">
                      <div className="text-xs font-semibold uppercase tracking-wide mb-3" style={{ color: 'var(--color-text-secondary)' }}>
                        Recently Mentioned/Completed ({memory.conversationalGoals.filter(g => g.status === 'mentioned' || g.status === 'completed').length})
                      </div>
                      <div className="space-y-2">
                        {memory.conversationalGoals
                          .filter(g => g.status === 'mentioned' || g.status === 'completed')
                          .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
                          .slice(0, 5)
                          .map((goal) => {
                            const statusColor = getGoalStatusColor(goal.status);
                            return (
                              <div
                                key={goal.id}
                                className="p-3 rounded-lg opacity-75"
                                style={{
                                  backgroundColor: `${statusColor}10`,
                                  borderLeft: `3px solid ${statusColor}`,
                                }}
                              >
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-2 flex-1 min-w-0">
                                    <span className="text-lg">{getGoalTypeIcon(goal.type)}</span>
                                    <span className="text-xs truncate" style={{ color: 'var(--color-text-secondary)' }}>
                                      {goal.description}
                                    </span>
                                  </div>
                                  {goal.mentionedAt && (
                                    <span className="text-xs ml-2" style={{ color: 'var(--color-text-muted)' }}>
                                      {formatDate(goal.mentionedAt)}
                                    </span>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                      </div>
                    </div>
                  )}

                  {/* Expired Goals */}
                  {memory.conversationalGoals.filter(g => g.status === 'expired').length > 0 && (
                    <div className="mt-6">
                      <div className="text-xs font-semibold uppercase tracking-wide mb-3" style={{ color: 'var(--color-text-secondary)' }}>
                        Expired ({memory.conversationalGoals.filter(g => g.status === 'expired').length})
                      </div>
                      <div className="space-y-2">
                        {memory.conversationalGoals
                          .filter(g => g.status === 'expired')
                          .slice(0, 3)
                          .map((goal) => (
                            <div
                              key={goal.id}
                              className="p-2 rounded text-xs opacity-50"
                              style={{ color: 'var(--color-text-muted)' }}
                            >
                              {getGoalTypeIcon(goal.type)} {goal.description}
                            </div>
                          ))}
                      </div>
                    </div>
                  )}

                  {memory.conversationalGoals.filter(g => g.status === 'pending').length === 0 &&
                   memory.conversationalGoals.filter(g => g.status === 'mentioned' || g.status === 'completed').length === 0 && (
                    <div className="text-sm text-center py-8" style={{ color: 'var(--color-text-secondary)' }}>
                      No conversational goals. Goals will be created based on interactions and context.
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-sm text-center py-8" style={{ color: 'var(--color-text-secondary)' }}>
                  No conversational goals yet. These are created when {bot.config.name} wants to mention something, share personal info, or follow up on topics.
                </div>
              )}
            </div>
          </div>
        )}

        {/* Memories Tab */}
        {activeTab === 'memories' && (
          <div className="space-y-6">
            <div className="glass-panel border rounded-xl p-6" style={{ borderColor: 'var(--color-border)' }}>
              <div className="flex items-center gap-3 mb-6">
                <span className="text-2xl">💾</span>
                <h3 className="text-lg font-bold" style={{ color: 'var(--color-text-primary)' }}>
                  Memory System
                </h3>
              </div>
              <div className="space-y-6">
                {/* Short-term memories */}
                {memory.shortTermMemory && memory.shortTermMemory.length > 0 && (
                  <div>
                    <div className="text-xs font-semibold mb-3 uppercase tracking-wide flex items-center justify-between">
                      <span style={{ color: 'var(--color-text-secondary)' }}>Short-term Memory ({memory.shortTermMemory.length})</span>
                      <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>Last 20 items</span>
                    </div>
                    <div className="space-y-2">
                      {memory.shortTermMemory.slice(-10).reverse().map((mem, idx) => (
                        <div
                          key={idx}
                          className="p-3 rounded-lg text-sm"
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
                  </div>
                )}
                
                {/* Long-term memories */}
                {memory.longTermMemory && memory.longTermMemory.length > 0 && (
                  <div>
                    <div className="text-xs font-semibold mb-3 uppercase tracking-wide flex items-center justify-between">
                      <span style={{ color: 'var(--color-text-secondary)' }}>Long-term Memory ({memory.longTermMemory.length})</span>
                      <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>Significant events</span>
                    </div>
                    <div className="space-y-2">
                      {memory.longTermMemory.slice(-10).reverse().map((mem, idx) => (
                        <div
                          key={idx}
                          className="p-3 rounded-lg text-sm"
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
                  </div>
                )}
                
                {(!memory.shortTermMemory || memory.shortTermMemory.length === 0) && 
                 (!memory.longTermMemory || memory.longTermMemory.length === 0) && (
                  <div className="text-sm text-center py-8" style={{ color: 'var(--color-text-secondary)' }}>
                    No memories recorded yet.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Timeline Tab */}
        {activeTab === 'timeline' && (
          <div className="space-y-6">
            {memory.events && memory.events.length > 0 ? (
              <div className="glass-panel border rounded-xl p-6" style={{ borderColor: 'var(--color-border)' }}>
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
                    {memory.events.slice(-15).reverse().map((event, idx) => {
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

