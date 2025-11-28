import { useState, useEffect } from 'react';
import { Sidebar } from './Sidebar';
import { ChatPanel } from './ChatPanel';
import { ConfigPanel } from './ConfigPanel';
import { SettingsHub } from './SettingsHub';
import type { Bot, Message } from '../types';

interface LayoutProps {
  bots: Bot[];
  selectedBot: Bot | null;
  onSelectBot: (bot: Bot) => void;
  onCreateBot: (name: string, model: string, systemPrompt: string) => Promise<Bot>;
  onUpdateBot: (id: string, updates: Partial<Bot['config']>) => Promise<Bot>;
  onDeleteBot: (id: string) => Promise<void>;
  onToggleBot: (botId: string, enabled: boolean) => Promise<void>;
  messages: Message[];
  onSendMessage: (content: string) => void;
  onDeleteMessage?: (messageId: string) => void;
  typingBots: Set<string>;
  orchestratorRunning: boolean;
  lmStudioServerAvailable: boolean;
  onToggleOrchestrator: () => void;
  isConnected: boolean;
  onReset?: () => void;
}

export function Layout(props: LayoutProps) {
  const [configPanelOpen, setConfigPanelOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [manuallyClosed, setManuallyClosed] = useState(false);
  const [lastSelectedBotId, setLastSelectedBotId] = useState<string | null>(null);

  // Auto-open config panel when a bot is selected (only if not manually closed)
  useEffect(() => {
    const currentBotId = props.selectedBot?.config.id || null;
    
    // If bot changed (different bot selected), reset manual close flag and open panel
    if (currentBotId && currentBotId !== lastSelectedBotId) {
      setManuallyClosed(false);
      setLastSelectedBotId(currentBotId);
      if (!configPanelOpen) {
        setConfigPanelOpen(true);
      }
    } else if (props.selectedBot && !configPanelOpen && !manuallyClosed) {
      // Same bot, but panel closed and not manually closed - reopen
      setConfigPanelOpen(true);
    } else if (!props.selectedBot) {
      // No bot selected - close panel
      setConfigPanelOpen(false);
      setManuallyClosed(false);
      setLastSelectedBotId(null);
    }
  }, [props.selectedBot?.config.id, configPanelOpen, manuallyClosed, lastSelectedBotId]);

  return (
    <div className="flex h-screen relative overflow-hidden" style={{ backgroundColor: 'var(--color-bg-primary)', color: 'var(--color-text-primary)' }}>
      {/* Settings Hub */}
      <SettingsHub isOpen={settingsOpen} onClose={() => setSettingsOpen(false)} />
      
      <Sidebar
        bots={props.bots}
        selectedBot={props.selectedBot}
        onSelectBot={props.onSelectBot}
        onCreateBot={props.onCreateBot}
        onToggleBot={props.onToggleBot}
        orchestratorRunning={props.orchestratorRunning}
        lmStudioServerAvailable={props.lmStudioServerAvailable}
        onToggleOrchestrator={props.onToggleOrchestrator}
        isConnected={props.isConnected}
      />
      <div className="flex-1 flex overflow-hidden">
        <ChatPanel
          messages={props.messages}
          onSendMessage={props.onSendMessage}
          onDeleteMessage={props.onDeleteMessage}
          typingBots={props.typingBots}
          bots={props.bots}
          onReset={props.onReset}
          selectedBot={props.selectedBot}
          onOpenSettings={() => setSettingsOpen(true)}
        />
        
        {/* Config Panel - slides in and resizes chat */}
        <div
          className={`h-full transition-all duration-300 ease-in-out flex-shrink-0 ${
            configPanelOpen && props.selectedBot ? 'w-96' : 'w-0'
          } overflow-hidden`}
        >
        {props.selectedBot && (
          <ConfigPanel
            bot={props.selectedBot}
            onUpdateBot={props.onUpdateBot}
            onDeleteBot={props.onDeleteBot}
            onClose={() => {
              setConfigPanelOpen(false);
              setManuallyClosed(true); // Mark as manually closed to prevent auto-reopening
            }}
            allBots={props.bots}
          />
        )}
        </div>
      </div>
    </div>
  );
}

