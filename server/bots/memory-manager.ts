import { ensureDir, readJson, writeJson, fileExists } from '../utils/fs.js';
import { MEMORY_DIR } from '../config.js';
import { join } from 'path';
import type { Feeling, Event } from './types.js';

export interface Relationship {
  participantId: string;
  participantName: string;
  score: number; // 0-100
  lastUpdated: string;
  notes: string[];
}

export interface BotMemoryFile {
  feelings: Feeling[];
  events: Event[];
  relationships: Relationship[];
  lastUpdated: string;
}

/**
 * Get the memory file path for a bot by name
 */
function getMemoryFilePath(botName: string): string {
  const sanitizedName = botName.replace(/[^a-zA-Z0-9]/g, ''); // Remove special characters
  return join(MEMORY_DIR, `${sanitizedName}memory.json`);
}

/**
 * Initialize memory directory
 */
export async function initializeMemoryDir(): Promise<void> {
  await ensureDir(MEMORY_DIR);
}

/**
 * Load memory for a bot by name
 */
export async function loadBotMemory(botName: string): Promise<BotMemoryFile> {
  await initializeMemoryDir();
  
  const memoryPath = getMemoryFilePath(botName);
  const memory = await readJson<BotMemoryFile>(memoryPath);
  
  if (!memory) {
    // Create default memory file if it doesn't exist
    const defaultMemory: BotMemoryFile = {
      feelings: [],
      events: [],
      relationships: [],
      lastUpdated: new Date().toISOString(),
    };
    await saveBotMemory(botName, defaultMemory);
    return defaultMemory;
  }

  // Ensure relationships array exists
  if (!memory.relationships) {
    memory.relationships = [];
  }
  
  return memory;
}

/**
 * Save memory for a bot by name
 */
export async function saveBotMemory(botName: string, memory: BotMemoryFile): Promise<void> {
  await initializeMemoryDir();
  
  const memoryPath = getMemoryFilePath(botName);
  memory.lastUpdated = new Date().toISOString();
  await writeJson(memoryPath, memory);
}

/**
 * Add a feeling to a bot's memory
 */
export async function addFeeling(
  botName: string,
  feeling: string,
  intensity: 'low' | 'medium' | 'high',
  causedBy: string,
  causedById: string,
  reason: string,
  context: string = ''
): Promise<void> {
  const memory = await loadBotMemory(botName);
  
  const newFeeling: Feeling = {
    timestamp: new Date().toISOString(),
    feeling,
    intensity,
    causedBy,
    causedById,
    reason,
    context,
  };
  
  memory.feelings.push(newFeeling);
  
  // Keep only last 100 feelings
  if (memory.feelings.length > 100) {
    memory.feelings = memory.feelings.slice(-100);
  }
  
  await saveBotMemory(botName, memory);
}

/**
 * Add an event to a bot's memory
 */
export async function addEvent(
  botName: string,
  event: string,
  description: string,
  participants: string[],
  significance: 'low' | 'medium' | 'high',
  relatedFeelings?: string[]
): Promise<void> {
  const memory = await loadBotMemory(botName);
  
  const newEvent: Event = {
    timestamp: new Date().toISOString(),
    event,
    description,
    participants,
    significance,
    relatedFeelings: relatedFeelings || [],
  };
  
  memory.events.push(newEvent);
  
  // Keep only last 50 events
  if (memory.events.length > 50) {
    memory.events = memory.events.slice(-50);
  }
  
  await saveBotMemory(botName, memory);
}

/**
 * Clear all memory for a bot
 */
export async function clearBotMemory(botName: string): Promise<void> {
  const defaultMemory: BotMemoryFile = {
    feelings: [],
    events: [],
    relationships: [],
    lastUpdated: new Date().toISOString(),
  };
  await saveBotMemory(botName, defaultMemory);
}

/**
 * Delete memory file for a bot
 */
export async function deleteBotMemory(botName: string): Promise<boolean> {
  const memoryPath = getMemoryFilePath(botName);
  const exists = await fileExists(memoryPath);
  
  if (exists) {
    const { rm } = await import('fs/promises');
    await rm(memoryPath);
    return true;
  }
  
  return false;
}

/**
 * Get all feelings for a bot
 */
export async function getBotFeelings(botName: string): Promise<Feeling[]> {
  const memory = await loadBotMemory(botName);
  return memory.feelings;
}

/**
 * Get all events for a bot
 */
export async function getBotEvents(botName: string): Promise<Event[]> {
  const memory = await loadBotMemory(botName);
  return memory.events;
}

/**
 * Update relationship score between two participants
 */
export async function updateRelationship(
  botName: string,
  participantId: string,
  participantName: string,
  scoreChange: number, // Positive or negative change
  note?: string
): Promise<void> {
  const memory = await loadBotMemory(botName);
  
  let relationship = memory.relationships.find(r => r.participantId === participantId);
  
  if (!relationship) {
    // Start with neutral relationship (50)
    relationship = {
      participantId,
      participantName,
      score: 50,
      lastUpdated: new Date().toISOString(),
      notes: [],
    };
    memory.relationships.push(relationship);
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
  
  await saveBotMemory(botName, memory);
}

/**
 * Get relationship with a specific participant
 */
export async function getRelationship(botName: string, participantId: string): Promise<Relationship | null> {
  const memory = await loadBotMemory(botName);
  return memory.relationships.find(r => r.participantId === participantId) || null;
}

/**
 * Get all relationships for a bot
 */
export async function getAllRelationships(botName: string): Promise<Relationship[]> {
  const memory = await loadBotMemory(botName);
  return memory.relationships || [];
}

