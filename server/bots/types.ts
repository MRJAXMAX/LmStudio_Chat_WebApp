export interface BotConfig {
  id: string;
  name: string;
  model: string;
  systemPrompt: string;
  color: string;
  enabled?: boolean; // Whether bot is enabled in chat (default: true)
  createdAt: string;
  updatedAt: string;
}

export interface Feeling {
  timestamp: string;
  feeling: string;
  intensity: 'low' | 'medium' | 'high';
  causedBy: string; // Who caused this feeling (sender name)
  causedById: string; // ID of who caused it
  reason: string; // Why they feel this way
  context: string; // Additional context about the situation
}

export interface Event {
  timestamp: string;
  event: string;
  description: string;
  participants: string[]; // Who was involved
  significance: 'low' | 'medium' | 'high';
  relatedFeelings?: string[]; // IDs of related feelings
}

export interface Relationship {
  participantId: string;
  participantName: string;
  score: number; // 0-100, where 100 is perfect relationship, 0 is horrible
  lastUpdated: string;
  notes: string[]; // Brief notes about interactions
}

export interface PersonalityTrait {
  name: string; // e.g., "friendly", "paranoid", "curious"
  value: number; // 0.0 to 1.0, strength of this trait
}

export interface Goal {
  id: string;
  description: string;
  priority: number; // 1-10, higher = more important
  status: 'active' | 'completed' | 'abandoned';
  createdAt: string;
  updatedAt: string;
}

// V2: Conversational Goals - Things the bot wants to mention/share during conversation
export interface ConversationalGoal {
  id: string;
  type: 'mention' | 'share_personal' | 'ask_question' | 'follow_up' | 'topic';
  description: string;
  targetParticipantId?: string; // If null, general conversation goal
  targetParticipantName?: string;
  context: string; // Why this goal exists, what triggered it
  priority: number; // 1-10, higher = more important
  urgency: number; // 0.0-1.0, time-sensitive (1.0 = mention ASAP)
  relevanceWindow: number; // Minutes - how long this goal stays relevant
  status: 'pending' | 'mentioned' | 'completed' | 'expired' | 'cancelled';
  relatedMemoryIds?: string[]; // Memories that relate to this goal
  relatedEmotionIds?: string[]; // Emotions that triggered this goal
  createdAt: string;
  updatedAt: string;
  expiresAt?: string; // When this goal expires if not mentioned
  mentionedAt?: string; // When it was mentioned in conversation
}

export interface MessageInterpretation {
  intent: 'friendly' | 'rude' | 'neutral' | 'threatening' | 'complimenting' | 'asking' | 'trading' | 'other';
  tone: 'positive' | 'negative' | 'neutral';
  directedAtBot: boolean;
  emotionalImpact: 'high' | 'medium' | 'low' | 'none';
  keywords: string[];
}

export interface BotStats {
  totalMessages: number;
  totalInteractions: number;
  averageResponseTime: number;
  longestConversation: number;
  achievements: string[];
  level: number;
  experience: number;
  lastActive: string;
}

export interface BotMemory {
  facts: string[];
  analysisLog: Array<{
    timestamp: string;
    analyzedBy: string;
    analyzedMessage: string;
    analysis: string;
  }>;
  conversationHistory: Array<{
    timestamp: string;
    sender: string;
    message: string;
  }>;
  feelings: Feeling[];
  events: Event[];
  relationships: Relationship[]; // How this bot feels about others
  personality?: PersonalityTrait[]; // Personality traits (0.0-1.0)
  goals?: Goal[]; // Current goals and intentions
  conversationalGoals?: ConversationalGoal[]; // V2: Things to mention/share in conversation
  shortTermMemory?: string[]; // Recent important memories (last 20)
  longTermMemory?: string[]; // Significant long-term memories
  stats?: BotStats; // Gamification stats
}

export interface Bot {
  config: BotConfig;
  memory: BotMemory;
}

export interface Message {
  id: string;
  sender: string;
  senderId: string;
  content: string;
  timestamp: string;
  type: 'user' | 'bot' | 'system';
}

