import { useState } from 'react';
import { BotList } from './BotList';
import { AddBotModal } from './AddBotModal';
import { useUser } from '../hooks/useUser';
import type { Bot } from '../types';

interface SidebarProps {
  bots: Bot[];
  selectedBot: Bot | null;
  onSelectBot: (bot: Bot) => void;
  onCreateBot: (name: string, model: string, systemPrompt: string) => Promise<Bot>;
  onToggleBot: (botId: string, enabled: boolean) => Promise<void>;
  orchestratorRunning: boolean;
  lmStudioServerAvailable: boolean;
  onToggleOrchestrator: () => void;
  isConnected: boolean;
}

export function Sidebar(props: SidebarProps) {
  const [showAddModal, setShowAddModal] = useState(false);
  const { userName } = useUser();

  return (
    <div className="w-64 glass-panel border-r flex flex-col" style={{ 
      width: 'var(--sidebar-width)',
      borderColor: 'var(--color-border)',
      backgroundColor: 'var(--color-bg-secondary)'
    }}>
      <div className="p-5 border-b" style={{
        borderColor: 'var(--color-border)',
        background: 'linear-gradient(to bottom, rgba(0, 0, 0, 0.1), transparent)'
      }}>
        <div className="mb-3">
          <h1 className="text-xl font-bold bg-gradient-to-r bg-clip-text text-transparent" style={{
            backgroundImage: 'linear-gradient(to right, var(--color-accent-primary), var(--color-accent-secondary))',
            WebkitTextFillColor: 'transparent'
          }}>
            ({userName || 'User'}) Chatroom
          </h1>
        </div>
        <div className="space-y-2 mb-4">
          <div className="flex items-center gap-2.5">
            <div className={`w-2.5 h-2.5 rounded-full shadow-lg ${props.isConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
            <span className="text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>
              {props.isConnected ? 'WebSocket Connected' : 'WebSocket Disconnected'}
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <div className={`w-2.5 h-2.5 rounded-full shadow-lg ${props.lmStudioServerAvailable ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
            <span className="text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>
              {props.lmStudioServerAvailable 
                ? 'LM Studio Server Ready' 
                : 'LM Studio Server Not Available'}
            </span>
          </div>
        </div>
        <div className="text-xs mb-4 px-2 py-1.5 rounded-lg border" style={{ 
          color: 'var(--color-text-muted)',
          backgroundColor: 'rgba(0, 0, 0, 0.02)',
          borderColor: 'var(--color-border)'
        }}>
          You: <span className="font-medium" style={{ color: 'var(--color-text-primary)' }}>{userName}</span>
        </div>
        <button
          onClick={props.onToggleOrchestrator}
          className={`w-full px-4 py-2.5 rounded-xl text-sm font-medium transition-all hover-lift border ${
            props.orchestratorRunning
              ? 'bg-red-500/20 text-red-400 hover:bg-red-500/30 border-red-500/30'
              : 'bg-green-500/20 text-green-400 hover:bg-green-500/30 border-green-500/30'
          }`}
          title={props.orchestratorRunning 
            ? 'Stop orchestrator and pause bot conversations' 
            : 'Start orchestrator to begin bot conversations'}
        >
          <span className="flex items-center justify-center gap-2">
            {props.orchestratorRunning ? (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Stop Orchestrator
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Start Orchestrator
              </>
            )}
          </span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        <BotList
          bots={props.bots}
          selectedBot={props.selectedBot}
          onSelectBot={props.onSelectBot}
          onToggleBot={props.onToggleBot}
        />
      </div>

      <div className="p-4 border-t" style={{
        borderColor: 'var(--color-border)',
        background: 'linear-gradient(to top, rgba(0, 0, 0, 0.1), transparent)'
      }}>
        <button
          onClick={() => setShowAddModal(true)}
          className="w-full px-4 py-3 bg-gradient-to-r from-purple-500/20 to-blue-500/20 hover:from-purple-500/30 hover:to-blue-500/30 text-purple-300 rounded-xl font-medium transition-all flex items-center justify-center gap-2 hover-lift border border-purple-500/20 shadow-lg"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          <span>Add Bot</span>
        </button>
      </div>

      {showAddModal && (
        <AddBotModal
          onClose={() => setShowAddModal(false)}
          onCreateBot={async (name, model, systemPrompt) => {
            await props.onCreateBot(name, model, systemPrompt);
            setShowAddModal(false);
          }}
        />
      )}
    </div>
  );
}

