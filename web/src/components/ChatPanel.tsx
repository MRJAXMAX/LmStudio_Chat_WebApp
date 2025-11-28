import { useState, useRef, useEffect } from 'react';
import { MessageList } from './MessageList';
import { MessageInput } from './MessageInput';
import { useUser } from '../hooks/useUser';
import { useSettings } from '../contexts/SettingsContext';
import axios from 'axios';
import type { Message, Bot } from '../types';

interface ChatPanelProps {
  messages: Message[];
  onSendMessage: (content: string) => void;
  onDeleteMessage?: (messageId: string) => void;
  typingBots: Set<string>;
  bots: Bot[];
  onReset?: () => void;
  selectedBot?: Bot | null;
  onOpenSettings?: () => void;
}

export function ChatPanel(props: ChatPanelProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [resetting, setResetting] = useState(false);
  const [userTyping, setUserTyping] = useState(false);
  const { userName } = useUser();
  const { settings } = useSettings();

  // Auto-scroll to bottom when new messages arrive (only if auto-scroll is enabled)
  useEffect(() => {
    if (settings.autoScroll !== 'never' && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [props.messages, settings.autoScroll]);

  const handleReset = async () => {
    if (!confirm('Are you sure you want to reset? This will clear all chat messages and delete all bot memories. This cannot be undone.')) {
      return;
    }

    setResetting(true);
    try {
      await axios.post('/api/orchestrator/reset');
      // Clear messages in the UI
      if (props.onReset) {
        props.onReset();
      }
      // Show success message
      alert('Chat and memories have been reset successfully!');
      // Reload the page to fully reset the state
      window.location.reload();
    } catch (error) {
      console.error('Error resetting:', error);
      alert('Failed to reset. Please try again.');
    } finally {
      setResetting(false);
    }
  };

  // Calculate number of active (enabled) bots
  const activeBotsCount = props.bots.filter(bot => bot.config.enabled !== false).length;

  return (
    <div className="flex-1 flex flex-col glass-panel" style={{ backgroundColor: 'var(--color-bg-secondary)' }}>
      <div className="border-b p-3 flex items-center justify-between gap-3" style={{
        borderColor: 'var(--color-border)',
        background: 'linear-gradient(to right, rgba(0, 0, 0, 0.1), transparent)'
      }}>
        {/* Active Bots Count - Top Left */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg" style={{ backgroundColor: 'rgba(0, 0, 0, 0.1)' }}>
          <span className="text-2xl font-bold text-white" style={{ textShadow: '0 0 10px rgba(255, 255, 255, 0.5)' }}>
            {activeBotsCount}
          </span>
          <span className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--color-text-secondary)' }}>
            Active Bots
          </span>
        </div>
        
        <div className="flex-1 flex justify-center">
          <button
            onClick={handleReset}
            disabled={resetting}
            className="px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed font-medium text-sm flex items-center gap-2 hover-lift border border-red-500/20"
            title="Reset: Clear chat log and all bot memories"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            {resetting ? 'Resetting...' : 'Reset Chat & Memories'}
          </button>
        </div>
        {props.onOpenSettings && (
          <button
            onClick={props.onOpenSettings}
            className="p-2 rounded-xl border transition-all hover-lift"
            style={{
              backgroundColor: 'rgba(0, 0, 0, 0.05)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-text-secondary)'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.1)';
              e.currentTarget.style.borderColor = 'var(--color-accent-primary)';
              e.currentTarget.style.color = 'var(--color-text-primary)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.05)';
              e.currentTarget.style.borderColor = 'var(--color-border)';
              e.currentTarget.style.color = 'var(--color-text-secondary)';
            }}
            aria-label="Open settings"
            title="Settings"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </button>
        )}
      </div>
      <div className="flex-1 overflow-y-auto p-6">
        {props.messages.length === 0 ? (
          <div className="h-full flex items-center justify-center">
            <div className="text-center max-w-md">
              <div className="text-6xl mb-6 opacity-50">💬</div>
              <div className="text-xl font-semibold mb-3" style={{ color: 'var(--color-text-primary)' }}>No messages yet</div>
              <div className="text-sm leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                Start a conversation by sending a message, or let the orchestrator run to see bots interact
              </div>
            </div>
          </div>
        ) : (
          <MessageList
            messages={props.messages}
            typingBots={props.typingBots}
            bots={props.bots}
            onDeleteMessage={props.onDeleteMessage}
          />
        )}
        <div ref={messagesEndRef} />
      </div>
      <div className="border-t" style={{
        borderColor: 'var(--color-border)',
        background: 'linear-gradient(to top, rgba(0, 0, 0, 0.1), transparent)'
      }}>
        {/* User typing indicator - shows above input box like Discord */}
        {userTyping && (
          <div className="px-6 pt-3 pb-2 fade-in">
            <div className="flex items-center gap-2.5 text-xs" style={{ color: 'var(--color-text-secondary)' }}>
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold shadow-lg"
                style={{
                  backgroundColor: 'rgba(59, 130, 246, 0.25)',
                  color: '#60A5FA',
                  boxShadow: '0 0 15px rgba(59, 130, 246, 0.3)',
                }}
              >
                {(userName || 'User')[0].toUpperCase()}
              </div>
              <span className="font-medium" style={{ color: 'var(--color-text-primary)' }}>{userName || 'User'}</span>
              <span style={{ color: 'var(--color-text-muted)' }}>is typing</span>
              <div className="flex gap-1 ml-1">
                <span className="typing-dot w-2 h-2 rounded-full bg-blue-400" />
                <span className="typing-dot w-2 h-2 rounded-full bg-blue-400" />
                <span className="typing-dot w-2 h-2 rounded-full bg-blue-400" />
              </div>
            </div>
          </div>
        )}
        <div className="p-6">
          <MessageInput 
            onSendMessage={props.onSendMessage}
            onTypingChange={setUserTyping}
          />
        </div>
      </div>
    </div>
  );
}

