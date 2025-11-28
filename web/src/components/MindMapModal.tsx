import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { MindMap } from './MindMap';
import type { Bot } from '../types';

interface MindMapModalProps {
  bot: Bot;
  isOpen: boolean;
  onClose: () => void;
  allBots?: Bot[];
}

export function MindMapModal(props: MindMapModalProps) {
  const { bot: initialBot, isOpen, onClose, allBots = [] } = props;
  
  // Filter to only enabled bots
  const enabledBots = allBots.filter(bot => bot.config.enabled !== false);
  
  // Find the initial bot - if it's disabled, use the first enabled bot instead
  const getInitialBot = (): Bot => {
    // If initial bot is enabled, use it
    if (initialBot.config.enabled !== false) {
      return initialBot;
    }
    // Otherwise, use the first enabled bot
    if (enabledBots.length > 0) {
      return enabledBots[0];
    }
    // Fallback to initial bot if no enabled bots (shouldn't happen)
    return initialBot;
  };
  
  const [selectedBot, setSelectedBot] = useState<Bot>(getInitialBot());
  const [userManuallySelected, setUserManuallySelected] = useState(false);

  // Only update selected bot when modal first opens, not when initialBot changes later
  // This prevents auto-switching when user has manually selected a different bot
  useEffect(() => {
    if (isOpen && !userManuallySelected) {
      const newInitialBot = getInitialBot();
      // Only update if the bot actually changed (not just a re-render)
      if (newInitialBot.config.id !== selectedBot.config.id) {
        setSelectedBot(newInitialBot);
      }
    }
  }, [isOpen]); // Only depend on isOpen, not initialBot

  // Reset manual selection flag when modal closes
  useEffect(() => {
    if (!isOpen) {
      setUserManuallySelected(false);
    }
  }, [isOpen]);

  // Ensure selected bot is still enabled - if not, switch to first enabled bot
  // Use the selected bot if it's enabled, otherwise fall back to first enabled bot
  const currentSelectedBot = enabledBots.find(b => b.config.id === selectedBot.config.id) || enabledBots[0] || selectedBot;
  
  // Only auto-switch if user hasn't manually selected and the selected bot is disabled
  useEffect(() => {
    if (isOpen && !userManuallySelected && enabledBots.length > 0) {
      const enabledSelectedBot = enabledBots.find(b => b.config.id === selectedBot.config.id);
      if (!enabledSelectedBot && currentSelectedBot.config.id !== selectedBot.config.id) {
        // Selected bot is disabled, switch to an enabled one
        setSelectedBot(currentSelectedBot);
      }
    }
  }, [isOpen, enabledBots, selectedBot.config.id, userManuallySelected]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      // Add ESC key handler
      const handleEsc = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          onClose();
        }
      };
      window.addEventListener('keydown', handleEsc);
      return () => {
        document.body.style.overflow = 'unset';
        window.removeEventListener('keydown', handleEsc);
      };
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const hasMultipleEnabledBots = enabledBots.length > 1;

  // Use portal to render outside of any parent container constraints
  const modalContent = (
    <div
      style={{ 
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        width: '100vw',
        height: '100vh',
        backgroundColor: 'rgba(0, 0, 0, 0.95)',
        backdropFilter: 'blur(8px)',
        zIndex: 9999,
      }}
      onClick={onClose}
    >
      <div
        className="glass-panel border-2"
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          width: '100%',
          height: '100%',
          overflow: 'hidden',
          backgroundColor: 'var(--color-bg-surface)',
          borderColor: selectedBot.config.color,
          boxShadow: `0 0 60px ${selectedBot.config.color}50, inset 0 0 100px ${selectedBot.config.color}10`,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header - Fixed at top */}
        <div
          className="absolute top-0 left-0 right-0 z-10 p-4 border-b flex items-center justify-between"
          style={{
            borderColor: 'var(--color-border)',
            background: `linear-gradient(135deg, ${selectedBot.config.color}25, ${selectedBot.config.color}10)`,
            backdropFilter: 'blur(10px)',
          }}
        >
          <div className="flex items-center gap-4">
            <div
              className="w-6 h-6 rounded-full shadow-lg"
              style={{
                backgroundColor: selectedBot.config.color,
                boxShadow: `0 0 20px ${selectedBot.config.color}60`,
              }}
            />
            <div>
              <h2 className="text-2xl font-bold" style={{ color: 'var(--color-text-primary)' }}>
                {selectedBot.config.name}'s Mind Map
              </h2>
              <p className="text-sm mt-1" style={{ color: 'var(--color-text-secondary)' }}>
                Internal state visualization
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-3 rounded-xl transition-all hover-lift"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              color: 'var(--color-text-primary)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.2)';
              e.currentTarget.style.transform = 'scale(1.1)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
              e.currentTarget.style.transform = 'scale(1)';
            }}
            title="Close (ESC)"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Bot Selector Sidebar - Left side (only enabled bots) */}
        {hasMultipleEnabledBots && (
          <div
            className="absolute left-0 top-20 bottom-0 w-64 border-r overflow-y-auto z-20"
            style={{
              borderColor: 'var(--color-border)',
              backgroundColor: 'rgba(0, 0, 0, 0.3)',
              backdropFilter: 'blur(10px)',
            }}
          >
            <div className="p-4">
              <div className="text-xs font-semibold uppercase tracking-wide mb-3" style={{ color: 'var(--color-text-secondary)' }}>
                Select Bot
              </div>
              <div className="space-y-2">
                {enabledBots.map((bot) => {
                  const isSelected = bot.config.id === selectedBot.config.id;
                  return (
                    <button
                      key={bot.config.id}
                      onClick={() => {
                        setSelectedBot(bot);
                        setUserManuallySelected(true); // Mark that user manually selected a bot
                      }}
                      className="w-full text-left p-3 rounded-lg transition-all"
                      style={{
                        backgroundColor: isSelected 
                          ? `${bot.config.color}30` 
                          : 'rgba(255, 255, 255, 0.05)',
                        border: `2px solid ${isSelected ? bot.config.color : 'transparent'}`,
                        boxShadow: isSelected ? `0 0 15px ${bot.config.color}40` : 'none',
                      }}
                      onMouseEnter={(e) => {
                        if (!isSelected) {
                          e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!isSelected) {
                          e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)';
                        }
                      }}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
                          style={{
                            backgroundColor: bot.config.color,
                            boxShadow: `0 0 15px ${bot.config.color}60`,
                            color: '#FFFFFF',
                          }}
                        >
                          {bot.config.name[0].toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div 
                            className="font-semibold truncate"
                            style={{ 
                              color: isSelected ? 'var(--color-text-primary)' : 'var(--color-text-secondary)',
                            }}
                          >
                            {bot.config.name}
                          </div>
                          <div 
                            className="text-xs truncate"
                            style={{ color: 'var(--color-text-muted)' }}
                          >
                            {bot.config.model}
                          </div>
                        </div>
                        {isSelected && (
                          <div
                            className="w-2 h-2 rounded-full flex-shrink-0"
                            style={{
                              backgroundColor: bot.config.color,
                              boxShadow: `0 0 8px ${bot.config.color}`,
                            }}
                          />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Mind Map Content - Full screen with header offset, adjusted for sidebar */}
        <div 
          className="absolute inset-0 pt-20 overflow-auto"
          style={{
            left: hasMultipleEnabledBots ? '256px' : '0', // Offset for sidebar if it exists
          }}
        >
          <MindMap bot={currentSelectedBot} allBots={allBots} />
        </div>
      </div>
    </div>
  );

  // Render using portal at document body level
  return createPortal(modalContent, document.body);
}
