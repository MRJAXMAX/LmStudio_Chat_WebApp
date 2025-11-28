import { getBot, updateBotMemory, getAllBots } from '../bots/manager.js';
import { chatCompletion, getActiveBotIds, cancelBotRequests } from '../api/lmstudio.js';
import type { Bot, Message } from '../bots/types.js';
import type { OrchestratorState, OrchestratorEvent } from './types.js';
import { logger, LogCategory } from '../utils/logger.js';
import { v4 as uuidv4 } from 'uuid';

// Bot status tracking
interface BotStatus {
  botId: string;
  status: 'idle' | 'analyzing' | 'thinking' | 'responding' | 'cooldown';
  lastMessageTime: number;
  cooldownUntil: number;
  messageCount: number;
}

// Turn queue entry
interface TurnQueueEntry {
  botId: string;
  priority: number; // Higher = more urgent
  timestamp: number;
  reason: string; // Why this bot should speak
}

export class OrchestratorRefactored {
  private state: OrchestratorState = {
    isRunning: false,
    currentBotIndex: 0,
    bots: [],
    delayMin: 2000,  // Minimum 2 seconds between bot messages
    delayMax: 5000,  // Maximum 5 seconds between bot messages
  };

  private eventHandlers: ((event: OrchestratorEvent) => void)[] = [];
  private conversationHistory: Message[] = [];
  
  // Bot status tracking
  private botStatuses = new Map<string, BotStatus>();
  
  // Turn queue - strict FIFO with priority
  private turnQueue: TurnQueueEntry[] = [];
  private isProcessingTurn = false;
  
  // Global rate limiting
  private lastGlobalMessageTime = 0;
  private globalCooldown = 3000; // 3 seconds minimum between ANY bot messages
  private activeLLMCall: string | null = null; // Only ONE active LLM call at a time
  
  // Memory update throttling
  private lastMemoryUpdate: Map<string, number> = new Map();
  private memoryUpdateInterval = 2000; // Update memory max once per 2 seconds per bot
  
  // Short-term memory (RAM only, reset on restart)
  private shortTermMemory: Map<string, Message[]> = new Map(); // botId -> last 20 messages
  
  // Debug mode
  private debugMode = false;
  private debugLog: string[] = [];
  private maxDebugLogSize = 100;

  onEvent(handler: (event: OrchestratorEvent) => void): void {
    this.eventHandlers.push(handler);
  }

  private emit(event: OrchestratorEvent): void {
    this.eventHandlers.forEach(handler => handler(event));
  }

  private debug(message: string): void {
    if (this.debugMode) {
      const timestamp = new Date().toISOString();
      this.debugLog.push(`[${timestamp}] ${message}`);
      if (this.debugLog.length > this.maxDebugLogSize) {
        this.debugLog.shift();
      }
      logger.debug(LogCategory.ORCHESTRATOR, message);
    }
  }

  setDebugMode(enabled: boolean): void {
    this.debugMode = enabled;
    if (enabled) {
      this.debugLog = [];
      this.debug('Debug mode enabled');
    }
  }

  getDebugLog(): string[] {
    return [...this.debugLog];
  }

  getDebugState(): any {
    return {
      isRunning: this.state.isRunning,
      activeLLMCall: this.activeLLMCall,
      queueSize: this.turnQueue.length,
      queue: this.turnQueue.map(e => ({
        botId: e.botId,
        priority: e.priority,
        reason: e.reason,
        waitTime: Date.now() - e.timestamp,
      })),
      botStatuses: Array.from(this.botStatuses.entries()).map(([id, status]) => ({
        botId: id,
        status: status.status,
        cooldownRemaining: Math.max(0, status.cooldownUntil - Date.now()),
        messageCount: status.messageCount,
      })),
      globalCooldownRemaining: Math.max(0, this.globalCooldown - (Date.now() - this.lastGlobalMessageTime)),
      shortTermMemorySizes: Array.from(this.shortTermMemory.entries()).map(([id, msgs]) => ({
        botId: id,
        messageCount: msgs.length,
      })),
    };
  }

  async start(): Promise<void> {
    if (this.state.isRunning) {
      return;
    }

    const bots = await getAllBots();
    const enabledBots = bots.filter(b => b.config.enabled !== false);
    if (enabledBots.length === 0) {
      throw new Error('No enabled bots available');
    }

    this.state.isRunning = true;
    this.state.bots = enabledBots.map(b => b.config.id);
    this.state.currentBotIndex = 0;

    // Initialize bot statuses
    for (const botId of this.state.bots) {
      this.botStatuses.set(botId, {
        botId,
        status: 'idle',
        lastMessageTime: 0,
        cooldownUntil: 0,
        messageCount: 0,
      });
      this.shortTermMemory.set(botId, []);
    }

    this.debug(`Orchestrator started with ${this.state.bots.length} bots`);
    this.emit({ type: 'state', state: { ...this.state } });
  }

  stop(): void {
    this.state.isRunning = false;
    this.turnQueue = [];
    this.isProcessingTurn = false;
    this.activeLLMCall = null;
    
    // Clear all bot statuses
    for (const botId of this.botStatuses.keys()) {
      this.setBotStatus(botId, 'idle');
      cancelBotRequests(botId);
      this.emit({ type: 'typing', botId, isTyping: false });
    }
    
    this.debug('Orchestrator stopped');
    this.emit({ type: 'state', state: { ...this.state } });
  }

  private setBotStatus(botId: string, status: BotStatus['status']): void {
    const botStatus = this.botStatuses.get(botId);
    if (botStatus) {
      botStatus.status = status;
      if (status === 'responding') {
        botStatus.lastMessageTime = Date.now();
        botStatus.messageCount++;
      }
    }
  }

  private isBotOnCooldown(botId: string): boolean {
    const botStatus = this.botStatuses.get(botId);
    if (!botStatus) return true;
    return Date.now() < botStatus.cooldownUntil;
  }

  private setBotCooldown(botId: string, duration: number): void {
    const botStatus = this.botStatuses.get(botId);
    if (botStatus) {
      botStatus.cooldownUntil = Date.now() + duration;
      botStatus.status = 'cooldown';
    }
  }

  private canBotSpeak(botId: string): boolean {
    if (!this.state.isRunning) return false;
    if (this.activeLLMCall !== null) return false; // Another bot is already speaking
    if (this.isBotOnCooldown(botId)) return false;
    
    const botStatus = this.botStatuses.get(botId);
    if (!botStatus) return false;
    if (botStatus.status !== 'idle' && botStatus.status !== 'cooldown') return false;
    
    // Check global cooldown
    const timeSinceLastMessage = Date.now() - this.lastGlobalMessageTime;
    if (timeSinceLastMessage < this.globalCooldown) return false;
    
    return true;
  }

  private addToTurnQueue(botId: string, priority: number, reason: string): void {
    // Don't add if already in queue
    if (this.turnQueue.some(e => e.botId === botId)) {
      return;
    }
    
    this.turnQueue.push({
      botId,
      priority,
      timestamp: Date.now(),
      reason,
    });
    
    // Sort by priority (higher first), then timestamp
    this.turnQueue.sort((a, b) => {
      if (b.priority !== a.priority) {
        return b.priority - a.priority;
      }
      return a.timestamp - b.timestamp;
    });
    
    this.debug(`Added ${botId} to queue (priority: ${priority}, reason: ${reason}). Queue size: ${this.turnQueue.length}`);
    this.processTurnQueue();
  }

  private async processTurnQueue(): Promise<void> {
    if (this.isProcessingTurn || this.turnQueue.length === 0) {
      return;
    }

    // Check if we can process the next turn
    const nextTurn = this.turnQueue[0];
    if (!nextTurn) return;

    if (!this.canBotSpeak(nextTurn.botId)) {
      // Bot can't speak yet, wait a bit and try again
      setTimeout(() => this.processTurnQueue(), 500);
      return;
    }

    this.isProcessingTurn = true;
    const turn = this.turnQueue.shift();
    
    if (!turn) {
      this.isProcessingTurn = false;
      return;
    }

    this.debug(`Processing turn for ${turn.botId} (${turn.reason})`);
    
    try {
      await this.makeBotSpeak(turn.botId);
    } catch (error: any) {
      logger.error(LogCategory.ORCHESTRATOR, `Error in bot turn for ${turn.botId}`, error);
    } finally {
      this.isProcessingTurn = false;
      // Continue processing queue
      setTimeout(() => this.processTurnQueue(), 100);
    }
  }

  async addUserMessage(message: Message): Promise<void> {
    // Check for duplicates
    const isDuplicate = this.conversationHistory.some(existingMsg => 
      existingMsg.id === message.id || (
        existingMsg.senderId === message.senderId &&
        existingMsg.content === message.content &&
        Math.abs(new Date(existingMsg.timestamp).getTime() - new Date(message.timestamp).getTime()) < 5000
      )
    );

    if (isDuplicate) {
      this.debug(`Prevented duplicate user message: ${message.content.substring(0, 50)}`);
      return;
    }

    // Add to conversation history
    this.conversationHistory.push(message);
    this.emit({ type: 'message', message });

    if (!this.state.isRunning) {
      this.debug('Orchestrator is stopped. Message added but no bot will respond.');
      return;
    }

    this.debug(`User message received: ${message.content.substring(0, 50)}`);

    // STEP 1: All bots analyze the message (memory update only, no responses)
    await this.analyzeMessageForAllBots(message);

    // STEP 2: Select ONE bot to respond (highest priority)
    const selectedBotId = await this.selectBotToRespond(message);
    
    if (selectedBotId) {
      // Add to turn queue with high priority
      this.addToTurnQueue(selectedBotId, 1000, 'Responding to user message');
    } else {
      this.debug('No bot selected to respond to user message');
    }
  }

  private async analyzeMessageForAllBots(message: Message): Promise<void> {
    const bots = await getAllBots();
    const enabledBots = bots.filter(b => b.config.enabled !== false && this.state.bots.includes(b.config.id));

    this.debug(`Analyzing message for ${enabledBots.length} bots`);

    // Update short-term memory for all bots (fast, in RAM)
    for (const bot of enabledBots) {
      const botStatus = this.botStatuses.get(bot.config.id);
      if (!botStatus) continue;

      this.setBotStatus(bot.config.id, 'analyzing');
      
      // Add to short-term memory
      const shortTerm = this.shortTermMemory.get(bot.config.id) || [];
      shortTerm.push(message);
      // Keep only last 20 messages
      if (shortTerm.length > 20) {
        shortTerm.shift();
      }
      this.shortTermMemory.set(bot.config.id, shortTerm);

      // Throttled long-term memory update (only if enough time has passed)
      const lastUpdate = this.lastMemoryUpdate.get(bot.config.id) || 0;
      const timeSinceUpdate = Date.now() - lastUpdate;
      
      if (timeSinceUpdate >= this.memoryUpdateInterval) {
        // Update long-term memory (JSON file) - this is slower
        this.updateBotLongTermMemory(bot, message).catch(err => {
          logger.error(LogCategory.MEMORY, `Error updating long-term memory for ${bot.config.name}`, err);
        });
        this.lastMemoryUpdate.set(bot.config.id, Date.now());
      }

      this.setBotStatus(bot.config.id, 'idle');
    }
  }

  private async updateBotLongTermMemory(bot: Bot, message: Message): Promise<void> {
    // Simplified memory update - just add to conversation history
    if (!bot.memory.conversationHistory) {
      bot.memory.conversationHistory = [];
    }

    // Check for duplicates
    const isDuplicate = bot.memory.conversationHistory.some(
      entry => entry.timestamp === message.timestamp && 
               entry.sender === message.sender && 
               entry.message === message.content
    );

    if (!isDuplicate) {
      bot.memory.conversationHistory.push({
        timestamp: message.timestamp,
        sender: message.sender,
        message: message.content,
      });

      // Keep only last 100 messages in long-term memory
      if (bot.memory.conversationHistory.length > 100) {
        bot.memory.conversationHistory = bot.memory.conversationHistory.slice(-100);
      }

      await updateBotMemory(bot.config.id, bot.memory);
    }
  }

  private async selectBotToRespond(message: Message): Promise<string | null> {
    const bots = await getAllBots();
    const enabledBots = bots.filter(b => b.config.enabled !== false && this.state.bots.includes(b.config.id));
    
    if (enabledBots.length === 0) return null;

    // Check if message mentions a specific bot
    const messageLower = message.content.toLowerCase();
    for (const bot of enabledBots) {
      const botNameLower = bot.config.name.toLowerCase();
      if (messageLower.includes(botNameLower) || messageLower.includes(`@${botNameLower}`)) {
        this.debug(`Bot ${bot.config.name} was mentioned, selecting them to respond`);
        return bot.config.id;
      }
    }

    // Round-robin: get next bot in rotation
    const currentIndex = this.state.currentBotIndex;
    const nextIndex = (currentIndex + 1) % enabledBots.length;
    this.state.currentBotIndex = nextIndex;
    
    const selectedBot = enabledBots[nextIndex];
    this.debug(`Selected bot ${selectedBot.config.name} via round-robin`);
    return selectedBot.config.id;
  }

  private async makeBotSpeak(botId: string): Promise<void> {
    if (!this.canBotSpeak(botId)) {
      this.debug(`Bot ${botId} cannot speak right now`);
      return;
    }

    const bot = await getBot(botId);
    if (!bot || bot.config.enabled === false) {
      this.debug(`Bot ${botId} not found or disabled`);
      return;
    }

    // Mark as active LLM call
    this.activeLLMCall = botId;
    this.setBotStatus(botId, 'thinking');
    this.emit({ type: 'typing', botId, isTyping: true });

    try {
      const message = await this.generateBotMessage(bot);
      
      if (!message || message.trim().length === 0) {
        this.debug(`Bot ${bot.config.name} generated empty message`);
        return;
      }

      const botMessage: Message = {
        id: `msg-${uuidv4()}`,
        sender: bot.config.name,
        senderId: bot.config.id,
        content: message.trim(),
        timestamp: new Date().toISOString(),
        type: 'bot',
      };

      // Check for duplicates
      const isDuplicate = this.conversationHistory.some(existingMsg => 
        existingMsg.senderId === botMessage.senderId &&
        existingMsg.content === botMessage.content &&
        Math.abs(new Date(existingMsg.timestamp).getTime() - new Date(botMessage.timestamp).getTime()) < 5000
      );

      if (isDuplicate) {
        this.debug(`Prevented duplicate message from ${bot.config.name}`);
        return;
      }

      // Add to conversation
      this.conversationHistory.push(botMessage);
      this.emit({ type: 'message', message: botMessage });
      this.lastGlobalMessageTime = Date.now();

      // Update short-term memory for all bots
      for (const otherBotId of this.state.bots) {
        if (otherBotId === botId) continue;
        const shortTerm = this.shortTermMemory.get(otherBotId) || [];
        shortTerm.push(botMessage);
        if (shortTerm.length > 20) {
          shortTerm.shift();
        }
        this.shortTermMemory.set(otherBotId, shortTerm);
      }

      // Update bot's own memory (throttled)
      const lastUpdate = this.lastMemoryUpdate.get(botId) || 0;
      if (Date.now() - lastUpdate >= this.memoryUpdateInterval) {
        await this.updateBotLongTermMemory(bot, botMessage);
        this.lastMemoryUpdate.set(botId, Date.now());
      }

      // Set cooldown for this bot
      const cooldownDuration = Math.floor(Math.random() * (this.state.delayMax - this.state.delayMin + 1)) + this.state.delayMin;
      this.setBotCooldown(botId, cooldownDuration);
      
      this.debug(`Bot ${bot.config.name} spoke. Cooldown: ${cooldownDuration}ms`);

      // Queue next bot for conversation continuation
      const nextBotId = await this.selectBotToRespond(botMessage);
      if (nextBotId && nextBotId !== botId) {
        this.addToTurnQueue(nextBotId, 100, 'Continuing conversation');
      }

    } catch (error: any) {
      logger.error(LogCategory.ORCHESTRATOR, `Error making bot ${bot?.config.name || botId} speak`, error);
    } finally {
      this.activeLLMCall = null;
      this.setBotStatus(botId, 'idle');
      this.emit({ type: 'typing', botId, isTyping: false });
    }
  }

  private async generateBotMessage(bot: Bot): Promise<string> {
    // Build messages from short-term memory (fast, in RAM)
    const shortTerm = this.shortTermMemory.get(bot.config.id) || [];
    const recentMessages = shortTerm.slice(-10); // Last 10 messages

    const messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [];

    // System prompt
    messages.push({
      role: 'system',
      content: `You are ${bot.config.name}. ${bot.config.systemPrompt}\n\nKeep your response short (2-4 sentences). Respond naturally to the conversation.`,
    });

    // Recent conversation
    for (const msg of recentMessages) {
      if (msg.senderId === bot.config.id) {
        messages.push({ role: 'assistant', content: msg.content });
      } else {
        messages.push({ role: 'user', content: `${msg.sender}: ${msg.content}` });
      }
    }

    // Generate response
    const response = await chatCompletion(
      bot.config.model,
      messages,
      0.8,
      300, // Reduced max tokens for faster responses
      bot.config.id,
      1000 // HIGH priority for active conversations
    );

    return response || '';
  }

  getState(): OrchestratorState {
    return { ...this.state };
  }

  getConversationHistory(): Message[] {
    return [...this.conversationHistory];
  }

  clearConversationHistory(): void {
    this.conversationHistory = [];
    this.shortTermMemory.clear();
    this.emit({
      type: 'message',
      message: {
        id: `system-${Date.now()}`,
        sender: 'System',
        senderId: 'system',
        content: 'Conversation history has been cleared.',
        timestamp: new Date().toISOString(),
        type: 'system',
      },
    });
  }
}




