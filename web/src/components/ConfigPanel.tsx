import { useState, useEffect } from 'react';
import { MemoryEditor } from './MemoryEditor';
import { RelationshipViewer } from './RelationshipViewer';
import { MindMapModal } from './MindMapModal';
import { ColorPicker } from './ColorPicker';
import { useBots } from '../hooks/useBots';
import type { Bot } from '../types';

interface ConfigPanelProps {
  bot: Bot;
  onUpdateBot: (id: string, updates: Partial<Bot['config']>) => Promise<Bot>;
  onDeleteBot: (id: string) => Promise<void>;
  onClose?: () => void;
  allBots?: Bot[];
}

export function ConfigPanel(props: ConfigPanelProps) {
  const { models, refreshModels, updateBotMemory, clearBotMemory, refreshBots } = useBots();
  const [name, setName] = useState(props.bot.config.name);
  const [model, setModel] = useState(props.bot.config.model);
  const [systemPrompt, setSystemPrompt] = useState(props.bot.config.systemPrompt);
  const [saving, setSaving] = useState(false);
  const [isMindMapOpen, setIsMindMapOpen] = useState(false);
  const [isColorPickerOpen, setIsColorPickerOpen] = useState(false);
  const [lastSavedTimestamp, setLastSavedTimestamp] = useState<string | null>(null);
  const [isLocalChange, setIsLocalChange] = useState(false);

  useEffect(() => {
    refreshModels();
  }, []);

  // Track previous bot ID to detect bot changes
  const [previousBotId, setPreviousBotId] = useState(props.bot.config.id);

  // Update form fields when bot prop changes, but only if:
  // 1. Not currently saving
  // 2. The update is from server (newer timestamp) or it's a different bot
  // 3. Not a local change that we just made
  useEffect(() => {
    // Don't sync if we're saving or if this is a local change
    if (saving || isLocalChange) {
      return;
    }

    // Check if bot ID changed (different bot selected)
    const botIdChanged = props.bot.config.id !== previousBotId;
    if (botIdChanged) {
      setPreviousBotId(props.bot.config.id);
      // Always sync when bot changes
      setName(props.bot.config.name);
      setModel(props.bot.config.model);
      setSystemPrompt(props.bot.config.systemPrompt);
      setLastSavedTimestamp(null); // Reset timestamp for new bot
      return;
    }

    // Check if this is a newer update from the server
    const serverTimestamp = new Date(props.bot.config.updatedAt).getTime();
    const lastSaved = lastSavedTimestamp ? new Date(lastSavedTimestamp).getTime() : 0;
    const timeDiff = serverTimestamp - lastSaved;
    
    // Only sync if:
    // - Server timestamp is newer than our last save
    // - OR we haven't saved yet (lastSavedTimestamp is null)
    // - OR server update is significantly newer (>1 second), indicating a real update from elsewhere
    const shouldSync = 
      lastSavedTimestamp === null || 
      serverTimestamp > lastSaved || 
      (isLocalChange && timeDiff > 1000); // If local change but server has much newer data, it's a real update

    if (shouldSync) {
      setName(props.bot.config.name);
      setModel(props.bot.config.model);
      setSystemPrompt(props.bot.config.systemPrompt);
      // Clear local change flag if server update is significantly newer
      if (isLocalChange && timeDiff > 1000) {
        setIsLocalChange(false);
        setLastSavedTimestamp(props.bot.config.updatedAt);
      }
    }
  }, [props.bot.config.name, props.bot.config.model, props.bot.config.systemPrompt, props.bot.config.id, props.bot.config.updatedAt, saving, isLocalChange, lastSavedTimestamp, previousBotId]);

  // Periodically refresh bot data to get updated memory (only when config panel is open)
  // BUT: Skip refresh if we're currently saving to prevent race conditions
  useEffect(() => {
    if (saving) {
      return; // Don't refresh while saving
    }

    const interval = setInterval(() => {
      if (!saving) {
        refreshBots();
      }
    }, 4000); // Refresh every 4 seconds when config panel is open (reduced frequency)

    return () => clearInterval(interval);
  }, [refreshBots, saving]);

  const handleSave = async () => {
    setSaving(true);
    setIsLocalChange(true); // Mark as local change to prevent sync during save
    
    try {
      const updatedBot = await props.onUpdateBot(props.bot.config.id, {
        name,
        model,
        systemPrompt,
      });
      
      // Update our local state to match what we just saved
      setName(updatedBot.config.name);
      setModel(updatedBot.config.model);
      setSystemPrompt(updatedBot.config.systemPrompt);
      
      // Record the timestamp of this save
      setLastSavedTimestamp(updatedBot.config.updatedAt);
      
      // Force a refresh after save to ensure we have the latest data
      // Wait a bit to ensure server has persisted the changes
      setTimeout(async () => {
        await refreshBots();
        setIsLocalChange(false);
      }, 300);
    } catch (error) {
      console.error('Error updating bot:', error);
      setIsLocalChange(false); // Reset on error
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (confirm(`Are you sure you want to delete ${props.bot.config.name}?`)) {
      await props.onDeleteBot(props.bot.config.id);
    }
  };

  const hasChanges = 
    name !== props.bot.config.name ||
    model !== props.bot.config.model ||
    systemPrompt !== props.bot.config.systemPrompt;

  return (
    <div className="w-full glass-panel border-l flex flex-col h-full" style={{ 
      borderColor: 'var(--color-border)',
      backgroundColor: 'var(--color-bg-surface)'
    }}>
      <div className="p-5 border-b flex items-center justify-between" style={{
        borderColor: 'var(--color-border)',
        background: 'linear-gradient(to right, rgba(0, 0, 0, 0.15), transparent)'
      }}>
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-3">
            <div
              className="w-4 h-4 rounded-full shadow-lg"
              style={{ 
                backgroundColor: props.bot.config.color,
                boxShadow: `0 0 15px ${props.bot.config.color}50`,
              }}
            />
            <h2 className="text-lg font-bold" style={{ color: 'var(--color-text-primary)' }}>Bot Configuration</h2>
          </div>
          <div
            className="w-full h-1.5 rounded-full shadow-inner"
            style={{ backgroundColor: `${props.bot.config.color}30` }}
          />
        </div>
        {props.onClose && (
          <button
            onClick={props.onClose}
            className="p-2 rounded-xl transition-all ml-2 group hover-lift"
            style={{
              backgroundColor: 'transparent',
              color: 'var(--color-text-secondary)'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.05)';
              e.currentTarget.style.color = 'var(--color-text-primary)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
              e.currentTarget.style.color = 'var(--color-text-secondary)';
            }}
            title="Close"
          >
            <svg className="w-5 h-5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-5">
        <div>
          <label className="block text-sm font-semibold mb-2.5" style={{ color: 'var(--color-text-primary)' }}>Name</label>
          <input
            type="text"
            value={name}
            onChange={e => {
              setName(e.target.value);
              setIsLocalChange(true);
            }}
            className="w-full px-4 py-2.5 rounded-xl focus:outline-none focus:ring-2 transition-all"
            style={{
              backgroundColor: 'rgba(0, 0, 0, 0.02)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-text-primary)'
            }}
            onFocus={(e) => {
              e.currentTarget.style.borderColor = 'var(--color-accent-primary)';
              e.currentTarget.style.boxShadow = '0 0 0 2px var(--color-accent-primary)';
            }}
            onBlur={(e) => {
              e.currentTarget.style.borderColor = 'var(--color-border)';
              e.currentTarget.style.boxShadow = 'none';
            }}
          />
        </div>

        <div>
          <label className="block text-sm font-semibold mb-2.5" style={{ color: 'var(--color-text-primary)' }}>Model</label>
          <select
            value={model}
            onChange={e => {
              setModel(e.target.value);
              setIsLocalChange(true); // Mark as local change to prevent periodic refresh from overwriting
            }}
            className="w-full px-4 py-2.5 rounded-xl focus:outline-none focus:ring-2 transition-all"
            style={{
              backgroundColor: 'rgba(0, 0, 0, 0.02)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-text-primary)'
            }}
            onFocus={(e) => {
              e.currentTarget.style.borderColor = 'var(--color-accent-primary)';
              e.currentTarget.style.boxShadow = '0 0 0 2px var(--color-accent-primary)';
            }}
            onBlur={(e) => {
              e.currentTarget.style.borderColor = 'var(--color-border)';
              e.currentTarget.style.boxShadow = 'none';
            }}
          >
            {models.map(m => (
              <option key={m.id} value={m.id} className="bg-slate-900">
                {m.id}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold mb-2.5" style={{ color: 'var(--color-text-primary)' }}>System Prompt</label>
          <textarea
            value={systemPrompt}
            onChange={e => {
              setSystemPrompt(e.target.value);
              setIsLocalChange(true);
            }}
            className="w-full px-4 py-3 rounded-xl focus:outline-none focus:ring-2 font-mono text-sm transition-all resize-none"
            style={{
              backgroundColor: 'rgba(0, 0, 0, 0.02)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-text-primary)'
            }}
            placeholder="Enter system prompt..."
            onFocus={(e) => {
              e.currentTarget.style.borderColor = 'var(--color-accent-primary)';
              e.currentTarget.style.boxShadow = '0 0 0 2px var(--color-accent-primary)';
            }}
            onBlur={(e) => {
              e.currentTarget.style.borderColor = 'var(--color-border)';
              e.currentTarget.style.boxShadow = 'none';
            }}
            rows={8}
          />
        </div>

        <div>
          <label className="block text-sm font-semibold mb-2.5" style={{ color: 'var(--color-text-primary)' }}>Color</label>
          <div className="flex gap-2.5 flex-wrap">
            {['#8B5CF6', '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#EC4899', '#06B6D4', '#84CC16'].map(color => (
              <button
                key={color}
                onClick={() => props.onUpdateBot(props.bot.config.id, { color })}
                className={`w-10 h-10 rounded-xl border-2 transition-all hover-lift ${
                  props.bot.config.color === color 
                    ? 'border-white scale-110 shadow-lg' 
                    : 'border-white/20 hover:border-white/40'
                }`}
                style={{ 
                  backgroundColor: color,
                  boxShadow: props.bot.config.color === color ? `0 0 20px ${color}50` : 'none',
                }}
                title={color}
              />
            ))}
            {/* Custom Color Picker Button */}
            <button
              onClick={() => setIsColorPickerOpen(true)}
              className={`w-10 h-10 rounded-xl border-2 transition-all hover-lift flex items-center justify-center relative ${
                !['#8B5CF6', '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#EC4899', '#06B6D4', '#84CC16'].includes(props.bot.config.color)
                  ? 'border-white scale-110 shadow-lg' 
                  : 'border-white/20 hover:border-white/40'
              }`}
              style={{ 
                background: !['#8B5CF6', '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#EC4899', '#06B6D4', '#84CC16'].includes(props.bot.config.color)
                  ? props.bot.config.color
                  : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                boxShadow: !['#8B5CF6', '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#EC4899', '#06B6D4', '#84CC16'].includes(props.bot.config.color)
                  ? `0 0 20px ${props.bot.config.color}50` 
                  : 'none',
              }}
              title="Custom Color (RGB Picker)"
            >
              {!['#8B5CF6', '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#EC4899', '#06B6D4', '#84CC16'].includes(props.bot.config.color) ? (
                <div className="w-full h-full rounded-xl" style={{ backgroundColor: props.bot.config.color }} />
              ) : (
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
                </svg>
              )}
            </button>
          </div>
        </div>

        <div>
          <MemoryEditor
            bot={props.bot}
            onUpdateMemory={updateBotMemory}
            onClearMemory={clearBotMemory}
          />
        </div>

        <div>
          <RelationshipViewer bot={props.bot} bots={props.allBots || []} />
        </div>
      </div>

      <div className="p-5 border-t space-y-3" style={{
        borderColor: 'var(--color-border)',
        background: 'linear-gradient(to top, rgba(0, 0, 0, 0.1), transparent)'
      }}>
        <button
          onClick={handleSave}
          disabled={saving || !hasChanges}
          className={`w-full px-4 py-3 rounded-xl transition-all font-medium hover-lift border ${
            hasChanges
              ? 'bg-gradient-to-r from-purple-500/30 to-blue-500/30 hover:from-purple-500/40 hover:to-blue-500/40 text-purple-200 border-purple-500/30 shadow-lg'
              : 'cursor-not-allowed'
            }
            style={{
              backgroundColor: hasChanges 
                ? 'var(--color-accent-primary)' 
                : 'rgba(0, 0, 0, 0.02)',
              borderColor: hasChanges 
                ? 'var(--color-accent-primary)' 
                : 'var(--color-border)',
              color: hasChanges 
                ? '#FFFFFF' 
                : 'var(--color-text-muted)',
              opacity: hasChanges ? 1 : 0.5
          } disabled:opacity-50 disabled:hover-lift-none`}
        >
          {saving ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              Saving...
            </span>
          ) : hasChanges ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Save Changes
            </span>
          ) : (
            'No Changes'
          )}
        </button>
        <button
          onClick={() => setIsMindMapOpen(true)}
          className="w-full px-4 py-3 rounded-xl transition-all font-medium hover-lift border shadow-lg"
          style={{
            background: `linear-gradient(135deg, ${props.bot.config.color}30, ${props.bot.config.color}20)`,
            borderColor: `${props.bot.config.color}50`,
            color: props.bot.config.color,
            boxShadow: `0 0 20px ${props.bot.config.color}30`,
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.boxShadow = `0 0 30px ${props.bot.config.color}50`;
            e.currentTarget.style.transform = 'translateY(-2px)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.boxShadow = `0 0 20px ${props.bot.config.color}30`;
            e.currentTarget.style.transform = 'translateY(0)';
          }}
        >
          <span className="flex items-center justify-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
            </svg>
            View Mind Map
          </span>
        </button>
        <button
          onClick={handleDelete}
          className="w-full px-4 py-3 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-xl transition-all font-medium hover-lift border border-red-500/20 shadow-lg"
        >
          <span className="flex items-center justify-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
            Delete Bot
          </span>
        </button>
      </div>

      {/* Mind Map Modal */}
      <MindMapModal
        bot={props.bot}
        isOpen={isMindMapOpen}
        onClose={() => setIsMindMapOpen(false)}
        allBots={props.allBots}
      />

      {/* Color Picker Modal */}
      {isColorPickerOpen && (
        <ColorPicker
          currentColor={props.bot.config.color}
          onColorChange={(color) => {
            props.onUpdateBot(props.bot.config.id, { color });
            setIsColorPickerOpen(false);
          }}
          onClose={() => setIsColorPickerOpen(false)}
        />
      )}
    </div>
  );
}

