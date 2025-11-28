export interface Bot {
  config: {
    id: string;
    name: string;
    model: string;
    systemPrompt: string;
    color: string;
    enabled?: boolean;
    createdAt: string;
    updatedAt: string;
  };
  memory: {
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
    feelings?: Array<{
      timestamp: string;
      feeling: string;
      intensity: 'low' | 'medium' | 'high';
      causedBy: string;
      causedById: string;
      reason: string;
      context: string;
    }>;
    events?: Array<{
      timestamp: string;
      event: string;
      description: string;
      participants: string[];
      significance: 'low' | 'medium' | 'high';
      relatedFeelings?: string[];
    }>;
    relationships?: Array<{
      participantId: string;
      participantName: string;
      score: number;
      lastUpdated: string;
      notes: string[];
    }>;
    personality?: Array<{
      name: string;
      value: number;
    }>;
    goals?: Array<{
      id: string;
      description: string;
      priority: number;
      status: 'active' | 'completed' | 'abandoned';
      createdAt: string;
      updatedAt: string;
    }>;
    conversationalGoals?: Array<{
      id: string;
      type: 'mention' | 'share_personal' | 'ask_question' | 'follow_up' | 'topic';
      description: string;
      targetParticipantId?: string;
      targetParticipantName?: string;
      context: string;
      priority: number;
      urgency: number;
      relevanceWindow: number;
      status: 'pending' | 'mentioned' | 'completed' | 'expired' | 'cancelled';
      relatedMemoryIds?: string[];
      relatedEmotionIds?: string[];
      createdAt: string;
      updatedAt: string;
      expiresAt?: string;
      mentionedAt?: string;
    }>;
    shortTermMemory?: string[];
    longTermMemory?: string[];
  };
}

export interface Message {
  id: string;
  sender: string;
  senderId: string;
  content: string;
  timestamp: string;
  type: 'user' | 'bot' | 'system';
}

export interface Model {
  id: string;
  object: string;
  created: number;
  owned_by: string;
}

