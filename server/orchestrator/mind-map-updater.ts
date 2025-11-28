import type { Bot, Message, MessageInterpretation, PersonalityTrait, Goal, ConversationalGoal } from '../bots/types.js';
import { updateBotMemory, addEventToBot } from '../bots/manager.js';
import { v4 as uuidv4 } from 'uuid';
import { logger } from '../utils/logger.js';
import { LogCategory } from '../utils/logger.js';

/**
 * STEP 2: Update Mind Map
 * Adjusts emotions, memories, and relationships based on message interpretation
 */
export async function updateMindMapFromMessage(
  bot: Bot,
  message: Message,
  interpretation: MessageInterpretation
): Promise<void> {
  try {
    const memory = bot.memory;
    
    // Initialize personality if not exists (extract from system prompt or use defaults)
    if (!memory.personality || memory.personality.length === 0) {
      logger.debug(LogCategory.MIND_MAP, `Initializing personality for ${bot.config.name}`, { botId: bot.config.id });
      await initializePersonality(bot);
    }

  // Initialize goals if not exists
  if (!memory.goals) {
    memory.goals = [];
    // Don't save here - will save at the end
  }

  // Initialize conversational goals if not exists
  if (!memory.conversationalGoals) {
    memory.conversationalGoals = [];
  }

  // Initialize memory arrays if not exists
  if (!memory.shortTermMemory) {
    memory.shortTermMemory = [];
  }
  if (!memory.longTermMemory) {
    memory.longTermMemory = [];
  }

  // Update emotions based on interpretation
  await updateEmotions(bot, message, interpretation);

  // Update relationships
  await updateRelationships(bot, message, interpretation);

  // Update memories
  await updateMemories(bot, message, interpretation);

  // Update goals based on interaction
  await updateGoals(bot, message, interpretation);

  // Update conversational goals (V2)
  await updateConversationalGoals(bot, message, interpretation);

  // Update personality traits based on behavior and conversation history
  await updatePersonalityFromBehavior(bot, message, interpretation);

  // Save all changes once at the end to prevent race conditions
  await updateBotMemory(bot.config.id, memory);
  
  logger.debug(LogCategory.MIND_MAP, `Mind map updated for ${bot.config.name}`, {
    botId: bot.config.id,
    personalityTraits: memory.personality?.length || 0,
    emotions: memory.feelings?.length || 0,
    relationships: memory.relationships?.length || 0,
    goals: memory.goals?.length || 0,
    conversationalGoals: memory.conversationalGoals?.length || 0,
    shortTermMemories: memory.shortTermMemory?.length || 0,
    longTermMemories: memory.longTermMemory?.length || 0,
  });
  } catch (error) {
    logger.error(LogCategory.MIND_MAP, `Error updating mind map for ${bot.config.name}`, error instanceof Error ? error : new Error(String(error)), {
      botId: bot.config.id,
      messageSender: message.sender,
      messageContent: message.content.substring(0, 50),
    });
    throw error; // Re-throw to let caller handle
  }
}

async function initializePersonality(bot: Bot): Promise<void> {
  const systemPrompt = bot.config.systemPrompt.toLowerCase();
  
  // Comprehensive trait detection from system prompt
  const traits: PersonalityTrait[] = [];
  
  // Friendly/Kind traits
  const friendlyKeywords = ['friendly', 'kind', 'nice', 'warm', 'welcoming', 'pleasant', 'amiable', 'cordial', 'gentle'];
  const friendlyScore = friendlyKeywords.filter(kw => systemPrompt.includes(kw)).length;
  traits.push({ 
    name: 'friendly', 
    value: Math.min(1.0, 0.3 + (friendlyScore * 0.15)) 
  });

  // Paranoid/Suspicious traits
  const paranoidKeywords = ['paranoid', 'suspicious', 'cautious', 'wary', 'distrustful', 'skeptical', 'guarded', 'defensive'];
  const paranoidScore = paranoidKeywords.filter(kw => systemPrompt.includes(kw)).length;
  traits.push({ 
    name: 'paranoid', 
    value: Math.min(1.0, 0.1 + (paranoidScore * 0.2)) 
  });

  // Curious traits
  const curiousKeywords = ['curious', 'inquisitive', 'interested', 'exploratory', 'questioning', 'wondering', 'investigative'];
  const curiousScore = curiousKeywords.filter(kw => systemPrompt.includes(kw)).length;
  traits.push({ 
    name: 'curious', 
    value: Math.min(1.0, 0.3 + (curiousScore * 0.15)) 
  });

  // Aggressive/Hostile traits
  const aggressiveKeywords = ['aggressive', 'hostile', 'angry', 'combative', 'confrontational', 'belligerent', 'hostile', 'fierce'];
  const aggressiveScore = aggressiveKeywords.filter(kw => systemPrompt.includes(kw)).length;
  traits.push({ 
    name: 'aggressive', 
    value: Math.min(1.0, 0.1 + (aggressiveScore * 0.2)) 
  });

  // Helpful traits
  const helpfulKeywords = ['helpful', 'supportive', 'assist', 'aid', 'beneficial', 'useful', 'cooperative', 'accommodating'];
  const helpfulScore = helpfulKeywords.filter(kw => systemPrompt.includes(kw)).length;
  traits.push({ 
    name: 'helpful', 
    value: Math.min(1.0, 0.3 + (helpfulScore * 0.15)) 
  });

  // Optimistic traits
  const optimisticKeywords = ['optimistic', 'positive', 'hopeful', 'upbeat', 'cheerful', 'bright', 'sunny'];
  const optimisticScore = optimisticKeywords.filter(kw => systemPrompt.includes(kw)).length;
  if (optimisticScore > 0) {
    traits.push({ 
      name: 'optimistic', 
      value: Math.min(1.0, 0.3 + (optimisticScore * 0.15)) 
    });
  }

  // Pessimistic traits
  const pessimisticKeywords = ['pessimistic', 'negative', 'gloomy', 'cynical', 'doubtful', 'despairing', 'hopeless'];
  const pessimisticScore = pessimisticKeywords.filter(kw => systemPrompt.includes(kw)).length;
  if (pessimisticScore > 0) {
    traits.push({ 
      name: 'pessimistic', 
      value: Math.min(1.0, 0.3 + (pessimisticScore * 0.15)) 
    });
  }

  // Creative traits
  const creativeKeywords = ['creative', 'imaginative', 'artistic', 'innovative', 'original', 'inventive'];
  const creativeScore = creativeKeywords.filter(kw => systemPrompt.includes(kw)).length;
  if (creativeScore > 0) {
    traits.push({ 
      name: 'creative', 
      value: Math.min(1.0, 0.3 + (creativeScore * 0.15)) 
    });
  }

  // Analytical traits
  const analyticalKeywords = ['analytical', 'logical', 'rational', 'systematic', 'methodical', 'precise', 'detailed'];
  const analyticalScore = analyticalKeywords.filter(kw => systemPrompt.includes(kw)).length;
  if (analyticalScore > 0) {
    traits.push({ 
      name: 'analytical', 
      value: Math.min(1.0, 0.3 + (analyticalScore * 0.15)) 
    });
  }

  // Humorous traits
  const humorousKeywords = ['humorous', 'funny', 'witty', 'comical', 'playful', 'jovial', 'amusing'];
  const humorousScore = humorousKeywords.filter(kw => systemPrompt.includes(kw)).length;
  if (humorousScore > 0) {
    traits.push({ 
      name: 'humorous', 
      value: Math.min(1.0, 0.3 + (humorousScore * 0.15)) 
    });
  }

  // Assertive traits
  const assertiveKeywords = ['assertive', 'confident', 'bold', 'decisive', 'forceful', 'determined', 'strong-willed'];
  const assertiveScore = assertiveKeywords.filter(kw => systemPrompt.includes(kw)).length;
  if (assertiveScore > 0) {
    traits.push({ 
      name: 'assertive', 
      value: Math.min(1.0, 0.3 + (assertiveScore * 0.15)) 
    });
  }

  // Shy/Introverted traits
  const shyKeywords = ['shy', 'introverted', 'reserved', 'quiet', 'timid', 'withdrawn', 'reclusive'];
  const shyScore = shyKeywords.filter(kw => systemPrompt.includes(kw)).length;
  if (shyScore > 0) {
    traits.push({ 
      name: 'shy', 
      value: Math.min(1.0, 0.3 + (shyScore * 0.15)) 
    });
  }

  // Empathetic traits
  const empatheticKeywords = ['empathetic', 'compassionate', 'understanding', 'sympathetic', 'caring', 'sensitive'];
  const empatheticScore = empatheticKeywords.filter(kw => systemPrompt.includes(kw)).length;
  if (empatheticScore > 0) {
    traits.push({ 
      name: 'empathetic', 
      value: Math.min(1.0, 0.3 + (empatheticScore * 0.15)) 
    });
  }

  // Ensure at least basic traits exist
  if (traits.length === 0) {
    traits.push(
      { name: 'friendly', value: 0.5 },
      { name: 'curious', value: 0.5 },
      { name: 'helpful', value: 0.5 }
    );
  }

  bot.memory.personality = traits;
  // Don't save here - will be saved by updateMindMapFromMessage at the end
}

async function updateEmotions(
  bot: Bot,
  message: Message,
  interpretation: MessageInterpretation
): Promise<void> {
  if (interpretation.emotionalImpact === 'none' && !interpretation.directedAtBot) {
    return;
  }

  // Ensure personality is initialized
  if (!bot.memory.personality || bot.memory.personality.length === 0) {
    await initializePersonality(bot);
  }

  // Consider bot's personality when determining emotional response
  const personality = bot.memory.personality || [];
  const friendlyTrait = personality.find(t => t.name === 'friendly')?.value || 0.5;
  const paranoidTrait = personality.find(t => t.name === 'paranoid')?.value || 0.1;
  const aggressiveTrait = personality.find(t => t.name === 'aggressive')?.value || 0.2;

  // Map interpretation to emotions with personality influence
  let emotion: string = 'neutral';
  let intensity: 'low' | 'medium' | 'high' = 'low';
  let reason = '';

  if (interpretation.intent === 'rude' || interpretation.intent === 'threatening') {
    // Paranoid bots feel more threatened, aggressive bots get angrier
    emotion = 'angry';
    const baseIntensity = interpretation.emotionalImpact === 'high' ? 'high' : interpretation.emotionalImpact === 'medium' ? 'medium' : 'low';
    // Boost intensity if bot is aggressive or paranoid
    if (aggressiveTrait > 0.6 || paranoidTrait > 0.6) {
      intensity = baseIntensity === 'high' ? 'high' : baseIntensity === 'medium' ? 'high' : 'medium';
    } else {
      intensity = baseIntensity;
    }
    reason = `${message.sender} was ${interpretation.intent} towards ${bot.config.name}`;
  } else if (interpretation.intent === 'complimenting') {
    // Friendly bots feel happier about compliments
    emotion = 'happy';
    const baseIntensity = interpretation.emotionalImpact === 'high' ? 'high' : interpretation.emotionalImpact === 'medium' ? 'medium' : 'low';
    if (friendlyTrait > 0.7) {
      intensity = baseIntensity === 'high' ? 'high' : baseIntensity === 'medium' ? 'high' : 'medium';
    } else {
      intensity = baseIntensity;
    }
    reason = `${message.sender} complimented ${bot.config.name}`;
  } else if (interpretation.intent === 'friendly') {
    // Friendly bots respond more positively
    emotion = friendlyTrait > 0.6 ? 'pleased' : 'neutral';
    intensity = friendlyTrait > 0.7 ? 'medium' : 'low';
    reason = `${message.sender} was friendly`;
  } else if (interpretation.directedAtBot && interpretation.tone === 'neutral') {
    // Being addressed directly can create interest (curious bots) or caution (paranoid bots)
    const curiousTrait = personality.find(t => t.name === 'curious')?.value || 0.5;
    if (curiousTrait > 0.6) {
      emotion = 'interested';
      intensity = 'low';
      reason = `${message.sender} addressed ${bot.config.name} directly`;
    } else if (paranoidTrait > 0.6) {
      emotion = 'cautious';
      intensity = 'low';
      reason = `${message.sender} addressed ${bot.config.name} - being cautious`;
    }
  }

  if (emotion !== 'neutral') {
    // Add feeling directly to bot memory to avoid reloading from disk
    const newFeeling = {
      timestamp: new Date().toISOString(),
      feeling: emotion,
      intensity,
      causedBy: message.sender,
      causedById: message.senderId,
      reason,
      context: message.content,
    };
    
    if (!bot.memory.feelings) {
      bot.memory.feelings = [];
    }
    bot.memory.feelings.push(newFeeling);
    
    // Keep only last 100 feelings
    if (bot.memory.feelings.length > 100) {
      bot.memory.feelings = bot.memory.feelings.slice(-100);
    }
    
    // Don't save here - will be saved by updateMindMapFromMessage at the end
  }
}

async function updateRelationships(
  bot: Bot,
  message: Message,
  interpretation: MessageInterpretation
): Promise<void> {
  if (message.senderId === bot.config.id || message.senderId === 'system') {
    return; // Don't update relationship with self or system
  }

  // Calculate relationship score change
  let scoreChange = 0;
  
  if (interpretation.intent === 'rude') {
    scoreChange = interpretation.emotionalImpact === 'high' ? -15 : interpretation.emotionalImpact === 'medium' ? -10 : -5;
  } else if (interpretation.intent === 'threatening') {
    scoreChange = -20;
  } else if (interpretation.intent === 'complimenting') {
    scoreChange = interpretation.emotionalImpact === 'high' ? +10 : interpretation.emotionalImpact === 'medium' ? +7 : +5;
  } else if (interpretation.intent === 'friendly') {
    scoreChange = +3;
  }

  if (scoreChange !== 0) {
    // Update relationship directly in bot memory to avoid reloading from disk
    if (!bot.memory.relationships) {
      bot.memory.relationships = [];
    }
    
    let relationship = bot.memory.relationships.find(
      r => r.participantId === message.senderId || r.participantName === message.sender
    );
    
    if (!relationship) {
      // Create new relationship
      relationship = {
        participantId: message.senderId,
        participantName: message.sender,
        score: 50 + scoreChange, // Start at neutral (50) and adjust
        lastUpdated: new Date().toISOString(),
        notes: [],
      };
      bot.memory.relationships.push(relationship);
    } else {
      // Update existing relationship
      relationship.score = Math.max(0, Math.min(100, relationship.score + scoreChange));
      relationship.lastUpdated = new Date().toISOString();
      if (!relationship.notes) {
        relationship.notes = [];
      }
      relationship.notes.push(`Message interpretation: ${interpretation.intent} (${interpretation.tone})`);
      // Keep only last 10 notes
      if (relationship.notes.length > 10) {
        relationship.notes = relationship.notes.slice(-10);
      }
    }
    
    // Don't save here - will be saved by updateMindMapFromMessage at the end
  }
}

async function updateMemories(
  bot: Bot,
  message: Message,
  interpretation: MessageInterpretation
): Promise<void> {
  const memory = bot.memory;
  
  // Add to short-term memory if significant
  if (interpretation.emotionalImpact !== 'none' || interpretation.directedAtBot) {
    const memoryEntry = `${message.sender}: ${message.content}`;
    
    if (!memory.shortTermMemory) {
      memory.shortTermMemory = [];
    }
    
    memory.shortTermMemory.push(memoryEntry);
    
    // Keep only last 20 short-term memories
    if (memory.shortTermMemory.length > 20) {
      memory.shortTermMemory = memory.shortTermMemory.slice(-20);
    }
  }

  // Add to long-term memory if highly significant
  if (interpretation.emotionalImpact === 'high' || 
      (interpretation.intent === 'threatening' || interpretation.intent === 'complimenting')) {
    if (!memory.longTermMemory) {
      memory.longTermMemory = [];
    }
    
    const longTermEntry = `[${new Date(message.timestamp).toLocaleDateString()}] ${message.sender} was ${interpretation.intent}: "${message.content.substring(0, 100)}"`;
    memory.longTermMemory.push(longTermEntry);
    
    // Keep only last 50 long-term memories
    if (memory.longTermMemory.length > 50) {
      memory.longTermMemory = memory.longTermMemory.slice(-50);
    }
  }

  // Update facts if new information is learned
  if (interpretation.intent === 'asking' && interpretation.directedAtBot) {
    // Bot might learn something from the question
    const fact = `User asked about: ${message.content.substring(0, 80)}`;
    if (!memory.facts.includes(fact)) {
      memory.facts.push(fact);
      // Keep only last 30 facts
      if (memory.facts.length > 30) {
        memory.facts = memory.facts.slice(-30);
      }
    }
  }

  // Don't save here - will be saved by updateMindMapFromMessage at the end
}

async function updateGoals(
  bot: Bot,
  message: Message,
  interpretation: MessageInterpretation
): Promise<void> {
  const memory = bot.memory;
  
  if (!memory.goals) {
    memory.goals = [];
  }

  // Create or update goals based on interactions
  if (interpretation.intent === 'trading') {
    // Bot might have a goal to trade
    const tradingGoal = memory.goals.find(g => g.description.toLowerCase().includes('trade') || g.description.toLowerCase().includes('sell'));
    if (!tradingGoal) {
      memory.goals.push({
        id: `goal-${Date.now()}`,
        description: 'Engage in trade with user',
        priority: 7,
        status: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    }
  }

  if (interpretation.intent === 'threatening') {
    // Bot might have a goal to stay safe
    const safetyGoal = memory.goals.find(g => g.description.toLowerCase().includes('safe') || g.description.toLowerCase().includes('protect'));
    if (!safetyGoal) {
      memory.goals.push({
        id: `goal-${Date.now()}`,
        description: 'Stay safe and protect myself',
        priority: 10,
        status: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    } else {
      // Increase priority of safety goal
      safetyGoal.priority = Math.min(10, safetyGoal.priority + 1);
      safetyGoal.updatedAt = new Date().toISOString();
    }
  }

  // Clean up completed/abandoned goals (older than 1 hour)
  const oneHourAgo = Date.now() - 3600000;
  memory.goals = memory.goals.filter(goal => {
    if (goal.status === 'completed' || goal.status === 'abandoned') {
      const updatedTime = new Date(goal.updatedAt).getTime();
      return updatedTime > oneHourAgo; // Keep if updated recently
    }
    return true; // Keep all active goals
  });

  // Don't save here - will be saved by updateMindMapFromMessage at the end
}

// Update personality traits based on actual behavior and conversation history
async function updatePersonalityFromBehavior(
  bot: Bot,
  message: Message,
  interpretation: MessageInterpretation
): Promise<void> {
  const memory = bot.memory;
  
  // Ensure personality is initialized before updating
  if (!memory.personality || memory.personality.length === 0) {
    logger.debug(LogCategory.MIND_MAP, `Personality not initialized for ${bot.config.name}, initializing now`, { botId: bot.config.id });
    await initializePersonality(bot);
    // If still empty after initialization, return early
    if (!memory.personality || memory.personality.length === 0) {
      logger.warn(LogCategory.MIND_MAP, `Failed to initialize personality for ${bot.config.name}`, undefined, { botId: bot.config.id });
      return;
    }
  }

  // Analyze conversation history to see how bot actually behaves
  const recentMessages = memory.conversationHistory?.slice(-20) || [];
  const botMessages = recentMessages.filter(m => m.sender === bot.config.name);
  
  // Analyze bot's recent emotional responses
  const recentFeelings = memory.feelings?.slice(-10) || [];
  
  // Analyze relationships to see if bot is generally friendly or hostile
  const relationships = memory.relationships || [];
  const avgRelationshipScore = relationships.length > 0
    ? relationships.reduce((sum, r) => sum + r.score, 0) / relationships.length
    : 50;

  // Small adjustments based on behavior (personality drift)
  // Changes are gradual - max 0.02 per interaction to prevent wild swings
  const adjustmentRate = 0.02;

  // Update friendly trait based on relationships and positive interactions
  const friendlyTrait = memory.personality.find(t => t.name === 'friendly');
  if (friendlyTrait) {
    if (interpretation.intent === 'friendly' && interpretation.directedAtBot) {
      friendlyTrait.value = Math.min(1.0, friendlyTrait.value + adjustmentRate);
    } else if (interpretation.intent === 'rude' || interpretation.intent === 'threatening') {
      friendlyTrait.value = Math.max(0.0, friendlyTrait.value - adjustmentRate * 0.5);
    }
    // Adjust based on average relationship score
    if (avgRelationshipScore > 60) {
      friendlyTrait.value = Math.min(1.0, friendlyTrait.value + adjustmentRate * 0.3);
    } else if (avgRelationshipScore < 40) {
      friendlyTrait.value = Math.max(0.0, friendlyTrait.value - adjustmentRate * 0.3);
    }
  }

  // Update paranoid trait based on threat responses
  const paranoidTrait = memory.personality.find(t => t.name === 'paranoid');
  if (paranoidTrait) {
    if (interpretation.intent === 'threatening' || interpretation.intent === 'rude') {
      paranoidTrait.value = Math.min(1.0, paranoidTrait.value + adjustmentRate);
    } else if (interpretation.intent === 'friendly' || interpretation.intent === 'complimenting') {
      paranoidTrait.value = Math.max(0.0, paranoidTrait.value - adjustmentRate * 0.5);
    }
  }

  // Update curious trait based on asking questions and engagement
  const curiousTrait = memory.personality.find(t => t.name === 'curious');
  if (curiousTrait) {
    // Check if bot asks questions in their messages
    const botAsksQuestions = botMessages.some(m => 
      m.message.toLowerCase().includes('?') || 
      m.message.toLowerCase().includes('what') ||
      m.message.toLowerCase().includes('why') ||
      m.message.toLowerCase().includes('how')
    );
    if (botAsksQuestions) {
      curiousTrait.value = Math.min(1.0, curiousTrait.value + adjustmentRate * 0.5);
    }
    if (interpretation.intent === 'asking' && interpretation.directedAtBot) {
      curiousTrait.value = Math.min(1.0, curiousTrait.value + adjustmentRate);
    }
  }

  // Update aggressive trait based on hostile responses
  const aggressiveTrait = memory.personality.find(t => t.name === 'aggressive');
  if (aggressiveTrait) {
    const angryFeelings = recentFeelings.filter(f => 
      f.feeling.toLowerCase().includes('angry') || 
      f.feeling.toLowerCase().includes('hostile')
    );
    if (angryFeelings.length > 2) {
      aggressiveTrait.value = Math.min(1.0, aggressiveTrait.value + adjustmentRate);
    } else if (interpretation.intent === 'complimenting') {
      aggressiveTrait.value = Math.max(0.0, aggressiveTrait.value - adjustmentRate * 0.5);
    }
  }

  // Update helpful trait based on helpful behavior
  const helpfulTrait = memory.personality.find(t => t.name === 'helpful');
  if (helpfulTrait) {
    const helpfulKeywords = ['help', 'assist', 'support', 'aid', 'guide', 'advice'];
    const botIsHelpful = botMessages.some(m => 
      helpfulKeywords.some(kw => m.message.toLowerCase().includes(kw))
    );
    if (botIsHelpful) {
      helpfulTrait.value = Math.min(1.0, helpfulTrait.value + adjustmentRate * 0.5);
    }
    if (interpretation.intent === 'asking' && interpretation.directedAtBot) {
      helpfulTrait.value = Math.min(1.0, helpfulTrait.value + adjustmentRate * 0.3);
    }
  }

  // Update optimistic/pessimistic based on emotional responses
  const optimisticTrait = memory.personality.find(t => t.name === 'optimistic');
  const pessimisticTrait = memory.personality.find(t => t.name === 'pessimistic');
  
  const positiveFeelings = recentFeelings.filter(f => 
    f.feeling.toLowerCase().includes('happy') || 
    f.feeling.toLowerCase().includes('joy') ||
    f.feeling.toLowerCase().includes('pleased')
  );
  const negativeFeelings = recentFeelings.filter(f => 
    f.feeling.toLowerCase().includes('sad') || 
    f.feeling.toLowerCase().includes('angry') ||
    f.feeling.toLowerCase().includes('fear')
  );

  if (optimisticTrait) {
    if (positiveFeelings.length > negativeFeelings.length) {
      optimisticTrait.value = Math.min(1.0, optimisticTrait.value + adjustmentRate * 0.5);
    } else if (negativeFeelings.length > positiveFeelings.length * 2) {
      optimisticTrait.value = Math.max(0.0, optimisticTrait.value - adjustmentRate * 0.5);
    }
  }

  if (pessimisticTrait) {
    if (negativeFeelings.length > positiveFeelings.length * 2) {
      pessimisticTrait.value = Math.min(1.0, pessimisticTrait.value + adjustmentRate * 0.5);
    } else if (positiveFeelings.length > negativeFeelings.length) {
      pessimisticTrait.value = Math.max(0.0, pessimisticTrait.value - adjustmentRate * 0.5);
    }
  }

  // Update empathetic trait based on emotional responses to others
  const empatheticTrait = memory.personality.find(t => t.name === 'empathetic');
  if (empatheticTrait) {
    if (interpretation.emotionalImpact === 'high' && interpretation.directedAtBot) {
      empatheticTrait.value = Math.min(1.0, empatheticTrait.value + adjustmentRate * 0.5);
    }
    // If bot responds to others' emotions
    const respondsToEmotions = botMessages.some(m => 
      m.message.toLowerCase().includes('feel') ||
      m.message.toLowerCase().includes('understand') ||
      m.message.toLowerCase().includes('sorry')
    );
    if (respondsToEmotions) {
      empatheticTrait.value = Math.min(1.0, empatheticTrait.value + adjustmentRate * 0.3);
    }
  }

  // Don't save here - will be saved by updateMindMapFromMessage at the end
}

async function updateConversationalGoals(
  bot: Bot,
  message: Message,
  interpretation: MessageInterpretation
): Promise<void> {
  const memory = bot.memory;
  
  if (!memory.conversationalGoals) {
    memory.conversationalGoals = [];
  }

  const now = Date.now();

  // Generate conversational goals based on context
  // 1. If someone asks a question, bot might want to follow up later
  if (interpretation.intent === 'asking' && interpretation.directedAtBot) {
    const followUpGoal = memory.conversationalGoals.find(
      g => g.type === 'follow_up' && 
           g.targetParticipantId === message.senderId &&
           g.status === 'pending'
    );
    
    if (!followUpGoal) {
      memory.conversationalGoals.push({
        id: uuidv4(),
        type: 'follow_up',
        description: `Follow up on ${message.sender}'s question about: ${message.content.substring(0, 50)}...`,
        targetParticipantId: message.senderId,
        targetParticipantName: message.sender,
        context: `${message.sender} asked about this topic`,
        priority: 7,
        urgency: 0.6,
        relevanceWindow: 30, // 30 minutes
        status: 'pending',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        expiresAt: new Date(now + 30 * 60000).toISOString(),
      });
    }
  }

  // 2. If bot has strong feelings about someone, might want to share
  if (interpretation.directedAtBot && interpretation.emotionalImpact === 'high') {
    const recentFeeling = memory.feelings?.[memory.feelings.length - 1];
    if (recentFeeling && (recentFeeling.intensity === 'high' || recentFeeling.intensity === 'medium')) {
      const shareGoal = memory.conversationalGoals.find(
        g => g.type === 'share_personal' &&
             g.targetParticipantId === message.senderId &&
             g.status === 'pending'
      );
      
      if (!shareGoal) {
        memory.conversationalGoals.push({
          id: uuidv4(),
          type: 'share_personal',
          description: `Share how ${recentFeeling.feeling} I feel about ${message.sender}'s message`,
          targetParticipantId: message.senderId,
          targetParticipantName: message.sender,
          context: `Feeling ${recentFeeling.feeling} (${recentFeeling.intensity}) because: ${recentFeeling.reason}`,
          priority: 6,
          urgency: 0.5,
          relevanceWindow: 60, // 1 hour
          status: 'pending',
          relatedEmotionIds: [recentFeeling.timestamp], // Use timestamp as ID
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          expiresAt: new Date(now + 60 * 60000).toISOString(),
        });
      }
    }
  }

  // 3. If someone mentions something interesting, bot might want to mention related topic
  if (interpretation.intent === 'friendly' && interpretation.keywords.length > 0) {
    const topicGoal = memory.conversationalGoals.find(
      g => g.type === 'topic' &&
           g.description.toLowerCase().includes(interpretation.keywords[0].toLowerCase()) &&
           g.status === 'pending'
    );
    
    if (!topicGoal && interpretation.keywords.length > 0) {
      memory.conversationalGoals.push({
        id: uuidv4(),
        type: 'topic',
        description: `Mention something about ${interpretation.keywords[0]}`,
        targetParticipantId: message.senderId,
        targetParticipantName: message.sender,
        context: `${message.sender} mentioned ${interpretation.keywords[0]}, might be relevant to bring up`,
        priority: 5,
        urgency: 0.3,
        relevanceWindow: 45, // 45 minutes
        status: 'pending',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        expiresAt: new Date(now + 45 * 60000).toISOString(),
      });
    }
  }

  // 4. If bot has a good relationship, might want to share personal info
  if (interpretation.intent === 'friendly' && interpretation.directedAtBot) {
    const relationship = memory.relationships?.find(
      r => r.participantId === message.senderId
    );
    
    if (relationship && relationship.score >= 70) {
      const personalShareGoal = memory.conversationalGoals.find(
        g => g.type === 'share_personal' &&
             g.targetParticipantId === message.senderId &&
             g.status === 'pending' &&
             !g.description.toLowerCase().includes('feel') // Not an emotion share
      );
      
      if (!personalShareGoal && Math.random() > 0.7) { // 30% chance
        memory.conversationalGoals.push({
          id: uuidv4(),
          type: 'share_personal',
          description: `Share something personal with ${message.sender} (good relationship)`,
          targetParticipantId: message.senderId,
          targetParticipantName: message.sender,
          context: `Good relationship (${relationship.score}/100), might share something personal`,
          priority: 4,
          urgency: 0.2,
          relevanceWindow: 120, // 2 hours
          status: 'pending',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          expiresAt: new Date(now + 120 * 60000).toISOString(),
        });
      }
    }
  }

  // Clean up expired goals
  memory.conversationalGoals = memory.conversationalGoals.filter(goal => {
    if (goal.status === 'expired' || goal.status === 'cancelled') {
      return false; // Remove expired/cancelled
    }
    
    if (goal.expiresAt) {
      const expiresTime = new Date(goal.expiresAt).getTime();
      if (now > expiresTime && goal.status === 'pending') {
        goal.status = 'expired';
        goal.updatedAt = new Date().toISOString();
        return true; // Keep but mark as expired
      }
    }
    
    return true;
  });

  // Keep only last 50 conversational goals
  if (memory.conversationalGoals.length > 50) {
    memory.conversationalGoals = memory.conversationalGoals
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 50);
  }

  // Don't save here - will be saved by updateMindMapFromMessage at the end
}
