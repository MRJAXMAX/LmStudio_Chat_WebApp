import { TypingIndicator } from './TypingIndicator';
import type { Message, Bot } from '../types';

interface MessageListProps {
  messages: Message[];
  typingBots: Set<string>;
  bots: Bot[];
  onDeleteMessage?: (messageId: string) => void;
}

export function MessageList(props: MessageListProps) {
  const getBotColor = (botId: string) => {
    const bot = props.bots.find(b => b.config.id === botId);
    return bot?.config.color || '#8B5CF6';
  };

  // Check if message is an error message that can be deleted
  const isErrorMessage = (content: string): boolean => {
    const errorPhrase = "I'm having trouble processing that right now. Could you rephrase your question?";
    return content.includes(errorPhrase) || 
           content.includes("I'm having trouble with the language model right now. Please try again in a moment.") ||
           content.includes("I'm having trouble connecting to the language model");
  };

  return (
    <div className="space-y-4">
      {props.messages.map(message => (
        <div
          key={message.id}
          className="fade-in group"
        >
          <div className="flex items-start gap-3 rounded-lg p-2 -m-2 transition-colors" style={{
            backgroundColor: 'transparent'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.01)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'transparent';
          }}>
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold flex-shrink-0 shadow-lg transition-transform group-hover:scale-105"
              style={{
                backgroundColor: message.type === 'user' 
                  ? '#3B82F6' 
                  : `${getBotColor(message.senderId)}25`,
                color: message.type === 'user' 
                  ? '#fff' 
                  : getBotColor(message.senderId),
                boxShadow: message.type === 'user'
                  ? '0 0 20px rgba(59, 130, 246, 0.3)'
                  : `0 0 20px ${getBotColor(message.senderId)}30`,
              }}
            >
              {message.sender[0].toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="font-semibold text-sm" style={{ color: 'var(--color-text-primary)' }}>{message.sender}</span>
                <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                  {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              <div
                className="rounded-xl px-4 py-3 text-sm leading-relaxed transition-all group-hover:shadow-lg relative"
                style={{
                  backgroundColor: message.type === 'user'
                    ? 'rgba(59, 130, 246, 0.15)'
                    : 'rgba(0, 0, 0, 0.02)',
                  borderLeft: message.type === 'bot' 
                    ? `4px solid ${getBotColor(message.senderId)}`
                    : 'none',
                  border: message.type === 'user'
                    ? '1px solid rgba(59, 130, 246, 0.2)'
                    : `1px solid var(--color-border)`,
                  color: 'var(--color-text-primary)'
                }}
              >
                <div className="whitespace-pre-wrap break-words pr-6">{message.content}</div>
                {isErrorMessage(message.content) && props.onDeleteMessage && (
                  <button
                    onClick={() => props.onDeleteMessage?.(message.id)}
                    className="absolute top-2 right-2 w-6 h-6 rounded-full flex items-center justify-center transition-all opacity-60 hover:opacity-100 hover:bg-red-500/20 hover:border-red-500/50"
                    style={{
                      border: '1px solid var(--color-border)',
                      color: 'var(--color-text-secondary)',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.color = '#ef4444';
                      e.currentTarget.style.borderColor = '#ef4444';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.color = 'var(--color-text-secondary)';
                      e.currentTarget.style.borderColor = 'var(--color-border)';
                    }}
                    title="Delete this error message"
                    aria-label="Delete message"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      ))}
      {Array.from(props.typingBots).map(botId => {
        const bot = props.bots.find(b => b.config.id === botId);
        if (!bot) return null;
        return (
          <TypingIndicator key={botId} botName={bot.config.name} botColor={bot.config.color} />
        );
      })}
    </div>
  );
}

