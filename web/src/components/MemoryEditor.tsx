import { useState, useEffect } from 'react';
import type { Bot } from '../types';

interface MemoryEditorProps {
  bot: Bot;
  onUpdateMemory: (id: string, memory: Bot['memory']) => Promise<void>;
  onClearMemory: (id: string) => Promise<void>;
}

export function MemoryEditor(props: MemoryEditorProps) {
  const [isExpanded, setIsExpanded] = useState(true); // Default to expanded
  const [memoryJson, setMemoryJson] = useState(JSON.stringify(props.bot.memory, null, 2));
  const [isEditing, setIsEditing] = useState(false);
  const [viewMode, setViewMode] = useState<'json' | 'structured'>('structured');

  // Update memory JSON when bot prop changes - watch for actual changes
  useEffect(() => {
    if (!isEditing) {
      const newMemoryJson = JSON.stringify(props.bot.memory, null, 2);
      if (newMemoryJson !== memoryJson) {
        setMemoryJson(newMemoryJson);
      }
    }
  }, [
    props.bot.memory.conversationHistory?.length,
    props.bot.memory.feelings?.length,
    props.bot.memory.events?.length,
    props.bot.memory.relationships?.length,
    props.bot.config.id,
    isEditing
  ]);

  const handleSave = async () => {
    try {
      const memory = JSON.parse(memoryJson);
      await props.onUpdateMemory(props.bot.config.id, memory);
      setIsEditing(false);
    } catch (error) {
      alert('Invalid JSON format');
    }
  };

  const handleClear = async () => {
    if (confirm('Are you sure you want to clear all memory for this bot?')) {
      await props.onClearMemory(props.bot.config.id);
      setMemoryJson(JSON.stringify({
        facts: [],
        analysisLog: [],
        conversationHistory: [],
        feelings: [],
        events: [],
      }, null, 2));
    }
  };

  const memory = props.bot.memory;
  const conversationCount = memory.conversationHistory?.length || 0;
  const feelingsCount = memory.feelings?.length || 0;
  const eventsCount = memory.events?.length || 0;
  const factsCount = memory.facts?.length || 0;

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <label className="block text-sm font-semibold text-gray-300">Memory</label>
        <div className="flex gap-2">
          <button
            onClick={() => setViewMode(viewMode === 'json' ? 'structured' : 'json')}
            className="text-xs text-gray-400 hover:text-gray-300 px-2.5 py-1.5 rounded-lg hover:bg-white/10 transition-all border border-white/5"
            title={viewMode === 'json' ? 'Switch to structured view' : 'Switch to JSON view'}
          >
            {viewMode === 'json' ? '📋' : '{}'}
          </button>
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-xs text-gray-400 hover:text-gray-300 px-2.5 py-1.5 rounded-lg hover:bg-white/10 transition-all border border-white/5"
          >
            {isExpanded ? '▼' : '▶'}
          </button>
        </div>
      </div>

      {/* Memory Stats - Always visible */}
      <div className="mb-4 p-3 bg-gradient-to-r from-purple-500/10 to-blue-500/10 rounded-xl border border-white/5">
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="text-lg">💬</span>
            <span className="text-gray-300 font-medium">{conversationCount}</span>
            <span className="text-gray-500">messages</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-lg">❤️</span>
            <span className="text-gray-300 font-medium">{feelingsCount}</span>
            <span className="text-gray-500">feelings</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-lg">📅</span>
            <span className="text-gray-300 font-medium">{eventsCount}</span>
            <span className="text-gray-500">events</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-lg">💡</span>
            <span className="text-gray-300 font-medium">{factsCount}</span>
            <span className="text-gray-500">facts</span>
          </div>
        </div>
      </div>

      {isExpanded && (
        <div className="space-y-2">
          {viewMode === 'structured' ? (
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {/* Conversation History */}
              <div>
                <div className="text-xs font-semibold text-gray-300 mb-2 flex items-center gap-2">
                  <span>💬</span>
                  <span>Conversation History ({conversationCount})</span>
                </div>
                <div className="bg-white/5 rounded-xl p-3 max-h-32 overflow-y-auto border border-white/5">
                  {conversationCount === 0 ? (
                    <div className="text-xs text-gray-500 text-center py-2">No conversation history</div>
                  ) : (
                    <div className="space-y-2 text-xs">
                      {memory.conversationHistory?.slice(-10).map((entry, idx) => (
                        <div key={idx} className="border-b border-white/5 pb-2 last:border-0">
                          <div className="flex gap-2 mb-1">
                            <span className="font-semibold text-purple-400">{entry.sender}:</span>
                            <span className="text-gray-300 leading-relaxed">{entry.message.substring(0, 100)}{entry.message.length > 100 ? '...' : ''}</span>
                          </div>
                          <div className="text-gray-500 text-xs mt-1">
                            {new Date(entry.timestamp).toLocaleString()}
                          </div>
                        </div>
                      ))}
                      {conversationCount > 10 && (
                        <div className="text-xs text-gray-500 pt-2 text-center italic">
                          ... and {conversationCount - 10} more messages
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Feelings */}
              <div>
                <div className="text-xs font-semibold text-gray-300 mb-2 flex items-center gap-2">
                  <span>❤️</span>
                  <span>Feelings ({feelingsCount})</span>
                </div>
                <div className="bg-white/5 rounded-xl p-3 max-h-32 overflow-y-auto border border-white/5">
                  {feelingsCount === 0 ? (
                    <div className="text-xs text-gray-500 text-center py-2">No feelings recorded</div>
                  ) : (
                    <div className="space-y-2 text-xs">
                      {memory.feelings?.slice(-5).map((feeling, idx) => (
                        <div key={idx} className="border-b border-white/5 pb-2 last:border-0">
                          <div className="flex gap-2 items-center mb-1">
                            <span className="font-semibold text-red-400">{feeling.feeling}</span>
                            <span className="text-gray-500 px-1.5 py-0.5 bg-white/5 rounded text-xs">({feeling.intensity})</span>
                            <span className="text-gray-400 text-xs">by {feeling.causedBy}</span>
                          </div>
                          <div className="text-gray-300 mt-1 leading-relaxed">{feeling.reason}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Events */}
              <div>
                <div className="text-xs font-semibold text-gray-300 mb-2 flex items-center gap-2">
                  <span>📅</span>
                  <span>Events ({eventsCount})</span>
                </div>
                <div className="bg-white/5 rounded-xl p-3 max-h-32 overflow-y-auto border border-white/5">
                  {eventsCount === 0 ? (
                    <div className="text-xs text-gray-500 text-center py-2">No events recorded</div>
                  ) : (
                    <div className="space-y-2 text-xs">
                      {memory.events?.slice(-5).map((event, idx) => (
                        <div key={idx} className="border-b border-white/5 pb-2 last:border-0">
                          <div className="font-semibold text-blue-400 mb-1">{event.event}</div>
                          <div className="text-gray-300 mt-1 leading-relaxed">{event.description}</div>
                          <div className="text-gray-500 text-xs mt-1.5">
                            Participants: <span className="text-gray-400">{event.participants.join(', ')}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Full JSON View Button */}
              <button
                onClick={() => setViewMode('json')}
                className="w-full px-4 py-2.5 bg-white/5 hover:bg-white/10 rounded-xl text-sm transition-all text-center font-medium border border-white/10 hover-lift"
              >
                View Full JSON
              </button>
            </div>
          ) : (
            <textarea
              value={memoryJson}
              onChange={e => setMemoryJson(e.target.value)}
              readOnly={!isEditing}
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/30 font-mono text-xs text-gray-100 placeholder:text-gray-500 transition-all"
              rows={12}
            />
          )}

          <div className="flex gap-2 pt-2">
            {viewMode === 'json' && (
              <>
                {!isEditing ? (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-xl text-sm transition-all font-medium hover-lift border border-white/10"
                  >
                    Edit
                  </button>
                ) : (
                  <>
                    <button
                      onClick={handleSave}
                      className="px-4 py-2 bg-green-500/20 hover:bg-green-500/30 text-green-400 rounded-xl text-sm transition-all font-medium hover-lift border border-green-500/20"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => {
                        setIsEditing(false);
                        setMemoryJson(JSON.stringify(props.bot.memory, null, 2));
                      }}
                      className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-xl text-sm transition-all font-medium hover-lift border border-white/10"
                    >
                      Cancel
                    </button>
                  </>
                )}
              </>
            )}
            <button
              onClick={handleClear}
              className="px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-xl text-sm transition-all font-medium hover-lift border border-red-500/20"
            >
              Clear Memory
            </button>
            {viewMode === 'structured' && (
              <button
                onClick={() => setViewMode('json')}
                className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-xl text-sm transition-all font-medium hover-lift border border-white/10"
              >
                View JSON
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

