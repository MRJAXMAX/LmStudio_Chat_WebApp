import type { Bot } from '../types';

interface BotListProps {
  bots: Bot[];
  selectedBot: Bot | null;
  onSelectBot: (bot: Bot) => void;
  onToggleBot: (botId: string, enabled: boolean) => Promise<void>;
}

export function BotList(props: BotListProps) {
  return (
    <div className="p-2">
      {props.bots.length === 0 ? (
        <div className="p-4 text-center text-sm" style={{ color: 'var(--color-text-muted)' }}>
          No bots yet. Add one to get started!
        </div>
      ) : (
        props.bots.map(bot => {
          const isEnabled = bot.config.enabled !== false; // Default to true if undefined
          const isSelected = props.selectedBot?.config.id === bot.config.id;
          
          return (
            <div
              key={bot.config.id}
              className="w-full p-3 rounded-xl mb-2 transition-all fade-in"
              style={{
                backgroundColor: isSelected
                  ? 'rgba(0, 0, 0, 0.04)'
                  : 'transparent',
                borderTop: isSelected ? '1px solid var(--color-border)' : '1px solid transparent',
                borderRight: isSelected ? '1px solid var(--color-border)' : '1px solid transparent',
                borderBottom: isSelected ? '1px solid var(--color-border)' : '1px solid transparent',
                borderLeft: `4px solid ${isEnabled ? bot.config.color : '#6B7280'}`,
                boxShadow: isSelected
                  ? `0 0 20px ${isEnabled ? bot.config.color : '#6B7280'}20`
                  : 'none',
                opacity: isEnabled ? 1 : 0.5,
              }}
            >
              <div className="flex items-center gap-3">
                <button
                  onClick={() => props.onSelectBot(bot)}
                  className="flex items-center gap-3 flex-1 min-w-0 text-left"
                  style={{ cursor: 'pointer' }}
                >
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold shadow-lg transition-transform flex-shrink-0"
                    style={{
                      backgroundColor: isEnabled ? `${bot.config.color}25` : 'rgba(107, 114, 128, 0.25)',
                      color: isEnabled ? bot.config.color : '#6B7280',
                      boxShadow: isEnabled ? `0 0 15px ${bot.config.color}30` : '0 0 15px rgba(107, 114, 128, 0.3)',
                    }}
                  >
                    {bot.config.name[0].toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold truncate" style={{ color: isEnabled ? 'var(--color-text-primary)' : 'var(--color-text-muted)' }}>
                      {bot.config.name}
                    </div>
                    <div className="text-xs truncate mt-0.5" style={{ color: isEnabled ? 'var(--color-text-secondary)' : 'var(--color-text-muted)' }}>
                      {bot.config.model}
                    </div>
                  </div>
                </button>
                
                {/* Toggle Switch */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    props.onToggleBot(bot.config.id, !isEnabled);
                  }}
                  className="flex-shrink-0 w-11 h-6 rounded-full transition-all duration-200 relative focus:outline-none"
                  style={{
                    backgroundColor: isEnabled ? bot.config.color : '#6B7280',
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.boxShadow = `0 0 0 2px ${isEnabled ? bot.config.color : '#6B7280'}50`;
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                  title={isEnabled ? 'Disable bot in chat' : 'Enable bot in chat'}
                >
                  <span
                    className="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-md transform transition-transform duration-200"
                    style={{
                      transform: isEnabled ? 'translateX(20px)' : 'translateX(0)',
                    }}
                  />
                </button>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}

