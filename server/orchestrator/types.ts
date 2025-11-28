import type { Message } from '../bots/types.js';

export interface OrchestratorState {
  isRunning: boolean;
  currentBotIndex: number;
  bots: string[];
  delayMin: number;
  delayMax: number;
}

export type OrchestratorEvent = 
  | { type: 'message'; message: Message }
  | { type: 'typing'; botId: string; isTyping: boolean }
  | { type: 'analysis'; botId: string; analyzing: string }
  | { type: 'state'; state: OrchestratorState };






