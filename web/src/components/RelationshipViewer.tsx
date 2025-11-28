import { useUser } from '../hooks/useUser';
import type { Bot } from '../types';

interface RelationshipViewerProps {
  bot: Bot;
  bots: Bot[];
}

export function RelationshipViewer(props: RelationshipViewerProps) {
  const { userName } = useUser();
  // Use bot.memory.relationships directly instead of local state to ensure live updates
  const relationships = props.bot.memory?.relationships || [];

  const getRelationshipColor = (score: number): string => {
    if (score >= 80) return 'text-green-400';
    if (score >= 60) return 'text-green-300';
    if (score >= 40) return 'text-yellow-400';
    if (score >= 20) return 'text-orange-400';
    return 'text-red-400';
  };

  const getRelationshipLabel = (score: number): string => {
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Good';
    if (score >= 40) return 'Neutral';
    if (score >= 20) return 'Strained';
    return 'Hostile';
  };

  const getScoreBarColor = (score: number): string => {
    if (score >= 80) return 'bg-green-500';
    if (score >= 60) return 'bg-green-400';
    if (score >= 40) return 'bg-yellow-500';
    if (score >= 20) return 'bg-orange-500';
    return 'bg-red-500';
  };

  // Get all participants (other bots + user)
  const allParticipants = [
    ...props.bots.filter(b => b.config.id !== props.bot.config.id).map(b => ({
      id: b.config.id,
      name: b.config.name,
      type: 'bot' as const,
    })),
    { id: 'user', name: userName || 'User', type: 'user' as const },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <label className="block text-sm font-semibold text-gray-300">Relationships</label>
      </div>

      {relationships.length === 0 && allParticipants.length === 0 ? (
        <div className="text-xs text-gray-500 p-4 bg-white/5 rounded-xl border border-white/5 text-center">
          No relationships yet. Relationships develop as conversations happen.
        </div>
      ) : (
        <div className="space-y-3">
          {allParticipants.map(participant => {
            const relationship = relationships.find(r => r.participantId === participant.id);
            const score = relationship?.score ?? 50; // Default to neutral if no relationship yet

            return (
              <div key={participant.id} className="bg-white/5 rounded-xl p-4 border border-white/5 hover:bg-white/8 transition-all hover-lift">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-3 h-3 rounded-full shadow-lg ${
                        participant.type === 'bot'
                          ? 'bg-purple-400'
                          : 'bg-blue-400'
                      }`}
                      style={{
                        boxShadow: participant.type === 'bot'
                          ? '0 0 10px rgba(168, 85, 247, 0.5)'
                          : '0 0 10px rgba(59, 130, 246, 0.5)',
                      }}
                    />
                    <span className="text-sm font-semibold text-gray-200">{participant.name}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className={`text-xs font-bold ${getRelationshipColor(score)}`}>
                      {score}/100
                    </span>
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-lg ${getRelationshipColor(score)} bg-white/5`}>
                      {getRelationshipLabel(score)}
                    </span>
                  </div>
                </div>

                {/* Score bar */}
                <div className="w-full h-2.5 bg-white/10 rounded-full overflow-hidden mb-3 shadow-inner">
                  <div
                    className={`h-full ${getScoreBarColor(score)} transition-all duration-500 rounded-full`}
                    style={{ width: `${score}%` }}
                  />
                </div>

                {/* Relationship notes */}
                {relationship && relationship.notes.length > 0 && (
                  <div className="text-xs text-gray-400 space-y-2 mt-3 pt-3 border-t border-white/5">
                    <div className="font-semibold text-gray-300 mb-2">Recent interactions:</div>
                    {relationship.notes.slice(-3).map((note, idx) => (
                      <div key={idx} className="pl-3 border-l-2 border-white/10 text-gray-400 leading-relaxed">
                        {note}
                      </div>
                    ))}
                  </div>
                )}

                {!relationship && (
                  <div className="text-xs text-gray-500 italic text-center py-2">
                    No interactions yet - relationship starts at neutral (50/100)
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

