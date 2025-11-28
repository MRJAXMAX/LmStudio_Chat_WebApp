import { ensureDir, readJson, writeJson, listDirectories } from '../utils/fs.js';
import { BOTS_DIR } from '../config.js';
import { join } from 'path';
import { v4 as uuidv4 } from 'uuid';
import type { Bot, BotConfig, BotMemory } from './types.js';

const DEFAULT_COLORS = [
  '#8B5CF6', // Purple
  '#3B82F6', // Blue
  '#10B981', // Green
  '#F59E0B', // Amber
  '#EF4444', // Red
  '#EC4899', // Pink
  '#06B6D4', // Cyan
  '#84CC16', // Lime
];

export async function initializeBots(): Promise<void> {
  await ensureDir(BOTS_DIR);
}

export async function getAllBots(): Promise<Bot[]> {
  const botIds = await listDirectories(BOTS_DIR);
  const bots: Bot[] = [];

  for (const id of botIds) {
    const bot = await getBot(id);
    if (bot) {
      bots.push(bot);
    }
  }

  return bots;
}

export async function getBot(id: string): Promise<Bot | null> {
  const configPath = join(BOTS_DIR, id, 'config.json');
  const memoryPath = join(BOTS_DIR, id, 'memory.json');

  const config = await readJson<BotConfig>(configPath);
  if (!config) {
    return null;
  }

  // Ensure enabled field exists (default to true for backward compatibility)
  if (config.enabled === undefined) {
    config.enabled = true;
  }

  const memory = await readJson<BotMemory>(memoryPath) || {
    facts: [],
    analysisLog: [],
    conversationHistory: [],
    feelings: [],
    events: [],
    relationships: [],
  };
  
  // Ensure all memory arrays exist
  if (!memory.feelings) memory.feelings = [];
  if (!memory.events) memory.events = [];
  if (!memory.relationships) memory.relationships = [];
  if (!memory.facts) memory.facts = [];
  if (!memory.analysisLog) memory.analysisLog = [];
  if (!memory.conversationHistory) memory.conversationHistory = [];
  // Initialize new mind map fields if missing
  if (!memory.personality) memory.personality = [];
  if (!memory.goals) memory.goals = [];
  if (!memory.conversationalGoals) memory.conversationalGoals = [];
  if (!memory.shortTermMemory) memory.shortTermMemory = [];
  if (!memory.longTermMemory) memory.longTermMemory = [];

  return { config, memory };
}

export async function createBot(name: string, model: string, systemPrompt: string): Promise<Bot> {
  const id = uuidv4();
  const botDir = join(BOTS_DIR, id);
  await ensureDir(botDir);

  const existingBots = await getAllBots();
  const usedColors = existingBots.map(b => b.config.color);
  const availableColors = DEFAULT_COLORS.filter(c => !usedColors.includes(c));
  const color = availableColors.length > 0 
    ? availableColors[0] 
    : DEFAULT_COLORS[existingBots.length % DEFAULT_COLORS.length];

  const config: BotConfig = {
    id,
    name,
    model,
    systemPrompt,
    color,
    enabled: true, // New bots are enabled by default
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const memory: BotMemory = {
    facts: [],
    analysisLog: [],
    conversationHistory: [],
    feelings: [],
    events: [],
    relationships: [],
    personality: [], // Will be initialized by mind-map-updater on first message
    goals: [],
    conversationalGoals: [], // V2: Conversational goals for things to mention/share
    shortTermMemory: [],
    longTermMemory: [],
  };
  
  await writeJson(join(botDir, 'config.json'), config);
  await writeJson(join(botDir, 'memory.json'), memory);

  return { config, memory };
}

export async function updateBot(id: string, updates: Partial<BotConfig>): Promise<Bot | null> {
  const bot = await getBot(id);
  if (!bot) {
    return null;
  }

  const updatedConfig: BotConfig = {
    ...bot.config,
    ...updates,
    updatedAt: new Date().toISOString(),
  };

  await writeJson(join(BOTS_DIR, id, 'config.json'), updatedConfig);

  return {
    config: updatedConfig,
    memory: bot.memory,
  };
}

export async function updateBotMemory(id: string, memory: BotMemory): Promise<void> {
  await writeJson(join(BOTS_DIR, id, 'memory.json'), memory);
}

/**
 * Add a feeling to a bot's memory (by ID)
 */
export async function addFeelingToBot(
  id: string,
  feeling: string,
  intensity: 'low' | 'medium' | 'high',
  causedBy: string,
  causedById: string,
  reason: string,
  context: string = ''
): Promise<void> {
  const bot = await getBot(id);
  if (!bot) return;
  
  const newFeeling: import('./types.js').Feeling = {
    timestamp: new Date().toISOString(),
    feeling,
    intensity,
    causedBy,
    causedById,
    reason,
    context,
  };
  
  bot.memory.feelings.push(newFeeling);
  
  // Keep only last 100 feelings
  if (bot.memory.feelings.length > 100) {
    bot.memory.feelings = bot.memory.feelings.slice(-100);
  }
  
  await updateBotMemory(id, bot.memory);
}

/**
 * Add an event to a bot's memory (by ID)
 */
export async function addEventToBot(
  id: string,
  event: string,
  description: string,
  participants: string[],
  significance: 'low' | 'medium' | 'high',
  relatedFeelings?: string[]
): Promise<void> {
  const bot = await getBot(id);
  if (!bot) return;
  
  const newEvent: import('./types.js').Event = {
    timestamp: new Date().toISOString(),
    event,
    description,
    participants,
    significance,
    relatedFeelings: relatedFeelings || [],
  };
  
  bot.memory.events.push(newEvent);
  
  // Keep only last 50 events
  if (bot.memory.events.length > 50) {
    bot.memory.events = bot.memory.events.slice(-50);
  }
  
  await updateBotMemory(id, bot.memory);
}

/**
 * Update relationship score between two participants (by bot ID)
 */
export async function updateBotRelationship(
  id: string,
  participantId: string,
  participantName: string,
  scoreChange: number,
  note?: string
): Promise<void> {
  const bot = await getBot(id);
  if (!bot) return;
  
  let relationship = bot.memory.relationships.find(r => r.participantId === participantId);
  
  if (!relationship) {
    // Start with neutral relationship (50)
    relationship = {
      participantId,
      participantName,
      score: 50,
      lastUpdated: new Date().toISOString(),
      notes: [],
    };
    bot.memory.relationships.push(relationship);
  }
  
  // Update score (clamp between 0-100)
  relationship.score = Math.max(0, Math.min(100, relationship.score + scoreChange));
  relationship.lastUpdated = new Date().toISOString();
  
  // Add note if provided
  if (note) {
    relationship.notes.push(`${new Date().toISOString()}: ${note}`);
    // Keep only last 20 notes
    if (relationship.notes.length > 20) {
      relationship.notes = relationship.notes.slice(-20);
    }
  }
  
  await updateBotMemory(id, bot.memory);
}

export async function clearBotMemory(id: string): Promise<void> {
  const bot = await getBot(id);
  if (!bot) {
    return;
  }
  
  const memory: BotMemory = {
    facts: [],
    analysisLog: [],
    conversationHistory: [],
    feelings: [],
    events: [],
    relationships: [],
    conversationalGoals: [],
  };
  await updateBotMemory(id, memory);
}

export async function deleteBot(id: string): Promise<boolean> {
  const bot = await getBot(id);
  if (!bot) {
    return false;
  }

  const { rm } = await import('fs/promises');
  const botDir = join(BOTS_DIR, id);
  await rm(botDir, { recursive: true, force: true });
  return true;
}

