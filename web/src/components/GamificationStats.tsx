import { useEffect, useState } from 'react';
import type { Bot } from '../types';

interface BotStats {
  id: string;
  name: string;
  messageCount: number;
  relationshipCount: number;
  feelingCount: number;
  eventCount: number;
  activeGoals: number;
}

interface StatsData {
  totalBots: number;
  totalMessages: number;
  botStats: BotStats[];
  orchestratorState: {
    isRunning: boolean;
    bots: string[];
  } | null;
}

interface GamificationStatsProps {
  bots: Bot[];
}

export function GamificationStats({ bots }: GamificationStatsProps) {
  const [stats, setStats] = useState<StatsData | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch('/api/orchestrator/stats');
        if (response.ok) {
          const data = await response.json();
          setStats(data);
        }
      } catch (error) {
        console.error('Error fetching stats:', error);
      }
    };

    fetchStats();
    const interval = setInterval(fetchStats, 5000); // Refresh every 5 seconds
    return () => clearInterval(interval);
  }, []);

  if (!stats) return null;

  // Calculate leaderboard
  const leaderboard = [...stats.botStats]
    .sort((a, b) => {
      // Sort by total activity (messages + relationships + events)
      const scoreA = a.messageCount + a.relationshipCount + a.eventCount;
      const scoreB = b.messageCount + b.relationshipCount + b.eventCount;
      return scoreB - scoreA;
    })
    .slice(0, 5);

  // Calculate achievements
  const calculateLevel = (messageCount: number): number => {
    return Math.floor(messageCount / 10) + 1;
  };

  const calculateExperience = (messageCount: number): number => {
    return messageCount % 10;
  };

  return (
    <>
      {/* Stats Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-4 right-4 px-4 py-3 rounded-full shadow-lg hover:scale-105 transition-transform"
        style={{
          backgroundColor: 'var(--color-accent-primary)',
          color: 'white',
          zIndex: 40,
        }}
        title="View Stats & Leaderboard"
      >
        <span className="text-xl">📊</span>
      </button>

      {/* Stats Panel */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50"
          onClick={() => setIsOpen(false)}
        >
          <div
            className="glass-panel border rounded-2xl p-6 max-w-3xl w-full max-h-[90vh] overflow-y-auto"
            style={{ borderColor: 'var(--color-border)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold" style={{ color: 'var(--color-text-primary)' }}>
                🏆 Stats & Leaderboard
              </h2>
              <button
                onClick={() => setIsOpen(false)}
                className="px-4 py-2 rounded-lg hover:bg-opacity-20"
                style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)' }}
              >
                ✕
              </button>
            </div>

            <div className="space-y-6">
              {/* Overall Stats */}
              <div className="grid grid-cols-3 gap-4">
                <div className="glass-panel border rounded-xl p-4 text-center" style={{ borderColor: 'var(--color-border)' }}>
                  <div className="text-3xl font-bold mb-1" style={{ color: 'var(--color-accent-primary)' }}>
                    {stats.totalBots}
                  </div>
                  <div className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
                    Active Bots
                  </div>
                </div>
                <div className="glass-panel border rounded-xl p-4 text-center" style={{ borderColor: 'var(--color-border)' }}>
                  <div className="text-3xl font-bold mb-1" style={{ color: 'var(--color-accent-primary)' }}>
                    {stats.totalMessages}
                  </div>
                  <div className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
                    Total Messages
                  </div>
                </div>
                <div className="glass-panel border rounded-xl p-4 text-center" style={{ borderColor: 'var(--color-border)' }}>
                  <div className="text-3xl font-bold mb-1" style={{ color: stats.orchestratorState?.isRunning ? '#10B981' : '#EF4444' }}>
                    {stats.orchestratorState?.isRunning ? '▶' : '⏸'}
                  </div>
                  <div className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
                    Status
                  </div>
                </div>
              </div>

              {/* Leaderboard */}
              <div className="glass-panel border rounded-xl p-4" style={{ borderColor: 'var(--color-border)' }}>
                <h3 className="text-lg font-bold mb-4" style={{ color: 'var(--color-text-primary)' }}>
                  🥇 Top Performers
                </h3>
                <div className="space-y-2">
                  {leaderboard.map((bot, idx) => {
                    const botData = bots.find(b => b.config.id === bot.id);
                    const level = calculateLevel(bot.messageCount);
                    const exp = calculateExperience(bot.messageCount);
                    const totalScore = bot.messageCount + bot.relationshipCount + bot.eventCount;

                    return (
                      <div
                        key={bot.id}
                        className="p-3 rounded-lg flex items-center gap-4"
                        style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)' }}
                      >
                        <div
                          className="w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold flex-shrink-0"
                          style={{
                            backgroundColor: botData?.config.color || '#8B5CF6',
                            color: 'white',
                          }}
                        >
                          {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : idx + 1}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                              {bot.name}
                            </span>
                            <span className="text-sm font-bold" style={{ color: 'var(--color-accent-primary)' }}>
                              Level {level} ({exp}/10 XP)
                            </span>
                          </div>
                          <div className="flex items-center gap-4 text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                            <span>💬 {bot.messageCount} msgs</span>
                            <span>🤝 {bot.relationshipCount} rels</span>
                            <span>⭐ {bot.eventCount} events</span>
                            <span className="ml-auto font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                              Score: {totalScore}
                            </span>
                          </div>
                          {/* XP Bar */}
                          <div className="mt-2 w-full h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)' }}>
                            <div
                              className="h-full rounded-full transition-all duration-300"
                              style={{
                                width: `${(exp / 10) * 100}%`,
                                backgroundColor: botData?.config.color || '#8B5CF6',
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Individual Bot Stats */}
              <div className="glass-panel border rounded-xl p-4" style={{ borderColor: 'var(--color-border)' }}>
                <h3 className="text-lg font-bold mb-4" style={{ color: 'var(--color-text-primary)' }}>
                  📈 All Bot Stats
                </h3>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {stats.botStats.map((bot) => {
                    const botData = bots.find(b => b.config.id === bot.id);
                    const level = calculateLevel(bot.messageCount);

                    return (
                      <div
                        key={bot.id}
                        className="p-2 rounded text-sm"
                        style={{ backgroundColor: 'rgba(255, 255, 255, 0.03)' }}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div
                              className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold"
                              style={{
                                backgroundColor: botData?.config.color || '#8B5CF6',
                                color: 'white',
                              }}
                            >
                              {bot.name[0]}
                            </div>
                            <span className="font-medium" style={{ color: 'var(--color-text-primary)' }}>
                              {bot.name}
                            </span>
                          </div>
                          <div className="flex items-center gap-3 text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                            <span>Lv.{level}</span>
                            <span>💬 {bot.messageCount}</span>
                            <span>🎯 {bot.activeGoals}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}




