# Mind Map System - Version 2 Specification
## Multi-Agent Cognitive Architecture Upgrade

**Version**: 2.0  
**Status**: Design Specification  
**Date**: 2025-01-27  
**Goal**: Create smoother behavior, richer internal state, improved reasoning continuity, and stable long-term memory

---

## Table of Contents

1. [System Architecture Overview](#1-system-architecture-overview)
2. [Core Data Structures V2](#2-core-data-structures-v2)
3. [Subsystem Behavior Requirements](#3-subsystem-behavior-requirements)
4. [System Flows & Processing Diagrams](#4-system-flows--processing-diagrams)
5. [Implementation Details](#5-implementation-details)
6. [Integration Strategy](#6-integration-strategy)
7. [Prioritized Improvements](#7-prioritized-improvements)
8. [Migration Path from V1](#8-migration-path-from-v1)

---

## 1. System Architecture Overview

### 1.1 Five Interconnected Subsystems

```
┌─────────────────────────────────────────────────────────────┐
│                    MESSAGE INTERPRETATION                    │
│  - Intent Detection                                          │
│  - Tone Analysis                                             │
│  - Emotional Content Extraction                              │
│  - Relationship Cue Detection                                │
│  - Thought Event Generation                                  │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│                      MIND MAP UPDATER                         │
│  - Knowledge Graph Maintenance                               │
│  - Node/Edge Updates                                         │
│  - Cross-Component Synchronization                           │
│  - State Consistency Management                              │
└──────┬──────────────┬──────────────┬──────────────┬─────────┘
       │              │              │              │
       ▼              ▼              ▼              ▼
┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐
│ EMOTIONAL   │ │   EVENT     │ │   MEMORY    │ │    GOAL     │
│  ANALYSIS   │ │  ANALYSIS   │ │   SYSTEM    │ │   PLANNER   │
│   ENGINE    │ │   ENGINE    │ │  (Semantic) │ │             │
└──────┬──────┘ └──────┬──────┘ └──────┬──────┘ └──────┬──────┘
       │              │              │              │
       └──────────────┴──────────────┴──────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│                  PROMPT INTEGRATION LAYER                    │
│  - Behavior Generation                                        │
│  - Speech/Tone Synthesis                                      │
│  - Action Planning                                            │
│  - Emotional Output Formatting                                │
│  - Thought Process Articulation                              │
└─────────────────────────────────────────────────────────────┘
```

### 1.2 Key Design Principles

1. **Dynamic State Evolution**: All components change over time
2. **Cross-Component Influence**: Subsystems affect each other bidirectionally
3. **Semantic Understanding**: Memory uses embeddings, not just strings
4. **100% Coverage**: Event analysis runs for every message
5. **Consistency**: State updates are atomic and consistent
6. **Traceability**: All changes are logged and reversible

---

## 2. Core Data Structures V2

### 2.1 Personality System (V2)

#### 2.1.1 Expanded Trait Definitions

**Primary Traits (12-20 total):**

```typescript
interface PersonalityTraitV2 {
  name: string;                    // Trait identifier
  baseValue: number;               // 0.0-1.0, initial/static component
  currentValue: number;            // 0.0-1.0, dynamic component
  driftRate: number;                // How fast trait changes (0.001-0.01)
  stability: number;               // Resistance to change (0.0-1.0)
  dependencies: TraitDependency[]; // Other traits that influence this
  lastUpdated: string;             // Timestamp
  updateHistory: TraitUpdate[];    // Change log
}

interface TraitDependency {
  traitName: string;
  influence: number;                // -1.0 to 1.0, how much it affects this trait
  relationship: 'positive' | 'negative' | 'complex';
}

interface TraitUpdate {
  timestamp: string;
  oldValue: number;
  newValue: number;
  reason: string;                   // What caused the change
  source: 'experience' | 'emotion' | 'relationship' | 'goal' | 'drift';
}
```

**Trait Catalog (20 Traits):**

1. **Openness** (0.0-1.0)
   - Willingness to try new things, accept novel ideas
   - Influences: curiosity, creativity
   - Dependencies: curiosity (+0.6), skepticism (-0.3)

2. **Confidence** (0.0-1.0)
   - Self-assurance, belief in own abilities
   - Influences: assertiveness, risk tolerance
   - Dependencies: neuroticism (-0.7), discipline (+0.4)

3. **Neuroticism** (0.0-1.0)
   - Emotional instability, anxiety proneness
   - Influences: risk tolerance, relationship building
   - Dependencies: confidence (-0.7), optimism (-0.5)

4. **Discipline** (0.0-1.0)
   - Self-control, ability to follow through
   - Influences: goal completion, relationship reliability
   - Dependencies: confidence (+0.4), impulsivity (-0.6)

5. **Optimism** (0.0-1.0)
   - Positive outlook, expectation of good outcomes
   - Influences: emotional recovery, relationship building
   - Dependencies: neuroticism (-0.5), confidence (+0.3)

6. **Skepticism** (0.0-1.0)
   - Questioning attitude, critical thinking
   - Influences: trust building, information acceptance
   - Dependencies: openness (-0.3), curiosity (+0.2)

7. **Risk Tolerance** (0.0-1.0)
   - Willingness to take chances
   - Influences: goal selection, relationship building
   - Dependencies: confidence (+0.5), neuroticism (-0.6)

8. **Creativity** (0.0-1.0)
   - Original thinking, problem-solving innovation
   - Influences: goal generation, conversation style
   - Dependencies: openness (+0.7), curiosity (+0.5)

9. **Assertiveness** (0.0-1.0)
   - Directness, willingness to express opinions
   - Influences: relationship dynamics, goal pursuit
   - Dependencies: confidence (+0.8), cooperativeness (-0.4)

10. **Cooperativeness** (0.0-1.0)
    - Willingness to work with others, compromise
    - Influences: relationship building, goal collaboration
    - Dependencies: assertiveness (-0.4), empathy (+0.6)

11. **Empathy** (0.0-1.0)
    - Understanding others' emotions, perspective-taking
    - Influences: relationship quality, emotional responses
    - Dependencies: cooperativeness (+0.6), neuroticism (+0.2)

12. **Curiosity** (0.0-1.0)
    - Desire to learn, explore, understand
    - Influences: goal generation, conversation engagement
    - Dependencies: openness (+0.6), skepticism (+0.2)

13. **Impulsivity** (0.0-1.0)
    - Tendency to act without thinking
    - Influences: goal completion, relationship stability
    - Dependencies: discipline (-0.6), risk tolerance (+0.4)

14. **Patience** (0.0-1.0)
    - Ability to wait, tolerate delays
    - Influences: goal persistence, relationship maintenance
    - Dependencies: discipline (+0.5), impulsivity (-0.7)

15. **Loyalty** (0.0-1.0)
    - Commitment to relationships, reliability
    - Influences: relationship stability, goal collaboration
    - Dependencies: cooperativeness (+0.5), empathy (+0.3)

16. **Ambition** (0.0-1.0)
    - Drive to achieve, pursue goals
    - Influences: goal generation, relationship building for goals
    - Dependencies: confidence (+0.4), discipline (+0.5)

17. **Adaptability** (0.0-1.0)
    - Ability to adjust to change
    - Influences: emotional recovery, goal modification
    - Dependencies: openness (+0.5), optimism (+0.3)

18. **Integrity** (0.0-1.0)
    - Honesty, moral consistency
    - Influences: trust building, relationship quality
    - Dependencies: discipline (+0.3), empathy (+0.2)

19. **Humor** (0.0-1.0)
    - Appreciation for comedy, ability to be funny
    - Influences: relationship building, emotional recovery
    - Dependencies: creativity (+0.4), optimism (+0.3)

20. **Resilience** (0.0-1.0)
    - Ability to recover from setbacks
    - Influences: emotional recovery, goal persistence
    - Dependencies: optimism (+0.6), discipline (+0.4)

#### 2.1.2 Personality Drift Mechanism

```typescript
interface PersonalityDrift {
  // Natural drift over time (slow convergence to base value)
  applyNaturalDrift(trait: PersonalityTraitV2, timeDelta: number): void;
  
  // Experience-based changes
  applyExperienceImpact(
    trait: PersonalityTraitV2,
    experience: Experience,
    impact: number
  ): void;
  
  // Emotion-based adjustments
  applyEmotionalImpact(
    trait: PersonalityTraitV2,
    emotion: EmotionV2,
    intensity: number
  ): void;
  
  // Relationship-based changes
  applyRelationshipImpact(
    trait: PersonalityTraitV2,
    relationship: RelationshipV2,
    interaction: Interaction
  ): void;
  
  // Goal-based adjustments
  applyGoalImpact(
    trait: PersonalityTraitV2,
    goal: GoalV2,
    outcome: 'success' | 'failure' | 'progress'
  ): void;
}
```

**Drift Rules:**
- Traits drift toward base value at rate: `driftRate * (1 - stability)`
- Strong experiences can shift traits by up to 0.1 per event
- Emotions can temporarily shift traits (decay over 1-24 hours)
- Successful goal completion strengthens related traits
- Failed goals weaken related traits

---

### 2.2 Emotional Engine (V2)

#### 2.2.1 Emotional Vocabulary (40 Emotions)

**Primary Emotions (8):**
- Joy, Sadness, Anger, Fear, Surprise, Disgust, Trust, Anticipation

**Secondary Emotions (16):**
- Love, Hate, Envy, Pride, Shame, Guilt, Hope, Despair, Anxiety, Excitement, Boredom, Contempt, Admiration, Gratitude, Resentment, Relief

**Complex Emotions (16):**
- Anxious Excitement, Bitter Amusement, Melancholic Nostalgia, Defensive Anger, Hopeful Anxiety, Cautious Optimism, Wistful Longing, Ironic Detachment, Bittersweet, Triumphant Relief, Nervous Anticipation, Resigned Acceptance, Fierce Determination, Tender Affection, Wary Curiosity, Playful Sarcasm

#### 2.2.2 Emotion Data Structure

```typescript
interface EmotionV2 {
  id: string;
  type: string;                    // Emotion name
  intensity: number;                // 0.0-1.0, current strength
  peakIntensity: number;           // Maximum reached
  baseIntensity: number;           // Starting intensity
  decayRate: number;                // Per-minute decay (0.001-0.1)
  duration: number;                // Milliseconds since creation
  residual: number;                 // 0.0-1.0, lingering effect after decay
  causedBy: string;                 // Participant ID
  causedByName: string;             // Participant name
  trigger: string;                  // What caused this emotion
  context: string;                  // Message/content that triggered it
  relatedEmotions: EmotionBlend[];  // Other emotions blending with this
  personalityModifiers: {           // How personality affects this emotion
    trait: string;
    modifier: number;                // Multiplier (0.5-2.0)
  }[];
  timestamp: string;
  lastUpdated: string;
}

interface EmotionBlend {
  emotionId: string;
  blendRatio: number;               // 0.0-1.0, how much it contributes
  blendType: 'additive' | 'multiplicative' | 'inhibitory';
}

interface EmotionalState {
  activeEmotions: EmotionV2[];      // Currently active emotions
  dominantEmotion: EmotionV2 | null; // Highest intensity
  emotionalBlend: string;           // Composite description
  overallValence: number;           // -1.0 (negative) to 1.0 (positive)
  overallArousal: number;           // 0.0 (calm) to 1.0 (intense)
  emotionalHistory: EmotionSnapshot[]; // Last 50 emotional states
}

interface EmotionSnapshot {
  timestamp: string;
  dominantEmotion: string;
  intensity: number;
  valence: number;
  arousal: number;
}
```

#### 2.2.3 Emotion Decay System

```typescript
class EmotionDecayEngine {
  // Exponential decay with residual buildup
  decayEmotion(emotion: EmotionV2, timeDelta: number): EmotionV2 {
    const minutes = timeDelta / 60000;
    const decayFactor = Math.exp(-emotion.decayRate * minutes);
    
    emotion.intensity = emotion.baseIntensity * decayFactor;
    
    // Build residual if intensity was high
    if (emotion.peakIntensity > 0.7) {
      emotion.residual = Math.min(1.0, 
        emotion.residual + (emotion.peakIntensity - 0.7) * 0.1
      );
    }
    
    // Residual also decays, but slower
    emotion.residual *= Math.exp(-0.0001 * minutes);
    
    return emotion;
  }
  
  // Blend multiple emotions into composite state
  blendEmotions(emotions: EmotionV2[]): EmotionalState {
    // Calculate weighted averages for valence/arousal
    // Generate composite emotion description
    // Determine dominant emotion
  }
}
```

**Decay Rates:**
- High-intensity emotions (0.8+): Decay 0.05-0.1 per minute
- Medium-intensity (0.4-0.8): Decay 0.01-0.05 per minute
- Low-intensity (<0.4): Decay 0.001-0.01 per minute
- Residual effects: Decay 0.0001 per minute (very slow)

---

### 2.3 Relationship Modeling (V2)

#### 2.3.1 Multi-Dimensional Relationship Vectors

```typescript
interface RelationshipV2 {
  participantId: string;
  participantName: string;
  
  // Multi-dimensional relationship vector
  dimensions: {
    trust: number;          // 0.0-1.0, how much they trust this person
    affinity: number;       // 0.0-1.0, how much they like this person
    irritation: number;     // 0.0-1.0, how much this person annoys them
    curiosity: number;      // 0.0-1.0, interest in learning about them
    fear: number;           // 0.0-1.0, how much they fear this person
    respect: number;        // 0.0-1.0, how much they respect them
    rivalry: number;        // 0.0-1.0, competitive feelings
    dependency: number;     // 0.0-1.0, how much they rely on them
    attraction: number;     // 0.0-1.0, romantic/platonic attraction
    familiarity: number;    // 0.0-1.0, how well they know them
  };
  
  // Composite score (weighted average)
  overallScore: number;    // 0-100, for backward compatibility
  
  // Relationship metadata
  relationshipType: 'friend' | 'rival' | 'mentor' | 'student' | 
                    'ally' | 'enemy' | 'neutral' | 'romantic' | 'family';
  
  // History and decay
  history: RelationshipEvent[];
  lastInteraction: string;
  decayRate: number;        // How fast relationship fades (0.001-0.01)
  stability: number;        // 0.0-1.0, resistance to change
  
  // Contextual notes
  notes: RelationshipNote[];
  significantMoments: string[]; // Key events in relationship
  
  // Timestamps
  createdAt: string;
  lastUpdated: string;
}

interface RelationshipEvent {
  timestamp: string;
  eventType: 'positive' | 'negative' | 'neutral' | 'significant';
  description: string;
  dimensionChanges: {
    dimension: string;
    change: number;         // -1.0 to 1.0
  }[];
  context: string;
}

interface RelationshipNote {
  timestamp: string;
  content: string;
  category: 'interaction' | 'observation' | 'feeling' | 'goal';
}
```

#### 2.3.2 Relationship Update Logic

```typescript
class RelationshipUpdater {
  updateFromInteraction(
    relationship: RelationshipV2,
    interaction: MessageInterpretation,
    emotionalImpact: EmotionalState
  ): RelationshipV2 {
    // Calculate dimension changes based on interaction
    const changes = this.calculateDimensionChanges(
      interaction,
      emotionalImpact
    );
    
    // Apply changes with stability dampening
    changes.forEach(change => {
      const currentValue = relationship.dimensions[change.dimension];
      const stabilityFactor = relationship.stability;
      const newValue = Math.max(0, Math.min(1,
        currentValue + (change.amount * (1 - stabilityFactor))
      ));
      relationship.dimensions[change.dimension] = newValue;
    });
    
    // Update relationship type if significant shift
    relationship.relationshipType = this.determineRelationshipType(
      relationship.dimensions
    );
    
    // Recalculate overall score
    relationship.overallScore = this.calculateOverallScore(
      relationship.dimensions
    );
    
    // Add to history
    relationship.history.push({
      timestamp: new Date().toISOString(),
      eventType: this.classifyEvent(interaction),
      description: interaction.summary,
      dimensionChanges: changes,
      context: interaction.context
    });
    
    // Keep last 100 events
    if (relationship.history.length > 100) {
      relationship.history = relationship.history.slice(-100);
    }
    
    return relationship;
  }
  
  applyDecay(relationship: RelationshipV2, timeDelta: number): RelationshipV2 {
    // Relationships decay toward neutral over time
    const minutes = timeDelta / 60000;
    const decayFactor = Math.exp(-relationship.decayRate * minutes);
    
    // Decay all dimensions toward 0.5 (neutral)
    Object.keys(relationship.dimensions).forEach(dim => {
      const current = relationship.dimensions[dim];
      const neutral = 0.5;
      relationship.dimensions[dim] = 
        neutral + (current - neutral) * decayFactor;
    });
    
    return relationship;
  }
}
```

**Dimension Change Rules:**
- Positive interactions: +trust, +affinity, -irritation
- Negative interactions: -trust, -affinity, +irritation, +fear
- Questions/curiosity: +curiosity, +familiarity
- Compliments: +respect, +affinity
- Threats: +fear, -trust, +irritation
- Help received: +trust, +dependency, +affinity

---

### 2.4 Goal System (V2)

#### 2.4.1 Hierarchical Goal Architecture

```typescript
interface GoalV2 {
  id: string;
  
  // Goal hierarchy
  parentGoalId: string | null;     // Parent goal (if sub-goal)
  subGoals: string[];               // Child goal IDs
  goalLevel: number;                // 0 = primary, 1+ = sub-goals
  
  // Goal definition
  description: string;
  category: 'social' | 'personal' | 'survival' | 'achievement' | 
            'relationship' | 'exploration' | 'creative';
  
  // Priority and importance
  priority: number;                  // 1-10, user-defined importance
  urgency: number;                   // 0.0-1.0, time-sensitive
  importance: number;                // 0.0-1.0, calculated from personality
  
  // Progress tracking
  status: 'active' | 'completed' | 'failed' | 'paused' | 'abandoned';
  progress: number;                  // 0.0-1.0, completion percentage
  milestones: Milestone[];
  currentMilestone: number;          // Index of current milestone
  
  // Goal dependencies
  prerequisites: string[];          // Goal IDs that must complete first
  blocks: string[];                  // Goal IDs this goal blocks
  
  // Influences
  createdBy: 'personality' | 'emotion' | 'relationship' | 'event' | 'user';
  personalityTraits: string[];      // Traits that influenced creation
  emotionalTriggers: string[];      // Emotions that created this goal
  
  // Consequences
  successConsequences: GoalConsequence[];
  failureConsequences: GoalConsequence[];
  
  // Persistence
  persistence: number;               // 0.0-1.0, how hard to abandon
  lastProgress: string;              // Timestamp of last progress
  abandonmentThreshold: number;     // Days without progress before abandon
  
  // Timestamps
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
  abandonedAt: string | null;
}

interface Milestone {
  id: string;
  description: string;
  progressRequired: number;         // 0.0-1.0, when this milestone is reached
  completed: boolean;
  completedAt: string | null;
}

interface GoalConsequence {
  type: 'personality' | 'emotion' | 'relationship' | 'memory';
  target: string;                   // What is affected
  change: number;                    // -1.0 to 1.0, magnitude of change
  description: string;
}

interface GoalPlan {
  goalId: string;
  steps: GoalStep[];
  currentStep: number;
  estimatedCompletion: string;      // Timestamp
}

interface GoalStep {
  id: string;
  description: string;
  action: string;                   // What bot should do
  prerequisites: string[];          // Steps that must complete first
  completed: boolean;
}
```

#### 2.4.2 Goal Generation & Planning

```typescript
class GoalPlanner {
  // Generate goals from various sources
  generateGoals(
    bot: BotV2,
    context: MessageInterpretation,
    emotionalState: EmotionalState
  ): GoalV2[] {
    const goals: GoalV2[] = [];
    
    // Personality-driven goals
    if (bot.personality.ambition.currentValue > 0.7) {
      goals.push(this.createAchievementGoal(bot, context));
    }
    
    // Emotion-driven goals
    if (emotionalState.dominantEmotion?.type === 'fear') {
      goals.push(this.createSafetyGoal(bot, context));
    }
    
    // Relationship-driven goals
    if (context.directedAtBot && context.intent === 'friendly') {
      goals.push(this.createFriendshipGoal(bot, context));
    }
    
    // Event-driven goals
    if (context.intent === 'threatening') {
      goals.push(this.createDefenseGoal(bot, context));
    }
    
    return goals;
  }
  
  // Update goal progress
  updateGoalProgress(
    goal: GoalV2,
    action: string,
    outcome: 'success' | 'failure' | 'partial'
  ): GoalV2 {
    if (outcome === 'success') {
      goal.progress += 0.1; // Increment progress
      goal.currentMilestone = this.checkMilestones(goal);
      
      if (goal.progress >= 1.0) {
        goal.status = 'completed';
        goal.completedAt = new Date().toISOString();
        this.applyConsequences(goal, 'success');
      }
    } else if (outcome === 'failure') {
      goal.progress = Math.max(0, goal.progress - 0.05);
      this.applyConsequences(goal, 'failure');
    }
    
    goal.lastProgress = new Date().toISOString();
    return goal;
  }
  
  // Check for goal abandonment
  checkGoalAbandonment(goal: GoalV2): void {
    const daysSinceProgress = 
      (Date.now() - new Date(goal.lastProgress).getTime()) / 86400000;
    
    if (daysSinceProgress > goal.abandonmentThreshold && 
        goal.persistence < 0.5) {
      goal.status = 'abandoned';
      goal.abandonedAt = new Date().toISOString();
      this.applyConsequences(goal, 'abandoned');
    }
  }
}
```

---

### 2.5 Memory System (V2)

#### 2.5.1 Semantic Memory Architecture

```typescript
interface MemoryV2 {
  id: string;
  
  // Memory content
  content: string;                  // Original text
  embedding: number[];              // Vector embedding (1536 dims for OpenAI)
  
  // Memory classification
  type: 'episodic' | 'semantic' | 'procedural' | 'emotional';
  category: 'person' | 'event' | 'fact' | 'feeling' | 'goal' | 'concept';
  
  // Memory properties
  importance: number;                // 0.0-1.0, calculated importance
  emotionalValence: number;         // -1.0 to 1.0
  emotionalArousal: number;         // 0.0-1.0
  
  // Memory relationships
  linkedMemories: string[];         // Other memory IDs
  linkedEntities: EntityLink[];    // People, places, concepts
  
  // Memory lifecycle
  createdAt: string;
  lastAccessed: string;
  accessCount: number;
  decayRate: number;                 // How fast it fades
  strength: number;                  // 0.0-1.0, current retrieval strength
  
  // Context
  participants: string[];            // Who was involved
  location: string | null;           // Where it happened
  relatedEmotions: string[];        // Emotion IDs
  relatedGoals: string[];           // Goal IDs
}

interface EntityLink {
  entityType: 'person' | 'place' | 'concept' | 'object';
  entityId: string;
  relationship: 'subject' | 'object' | 'location' | 'related';
  strength: number;                  // 0.0-1.0, link strength
}

interface MemorySystemV2 {
  // Memory stores
  shortTermMemory: MemoryV2[];      // Last 20-40 items, high detail
  workingMemory: MemoryV2[];         // Active context (5-7 items)
  longTermMemory: MemoryV2[];        // All memories with embeddings
  
  // Memory operations
  encodingThreshold: number;         // Importance needed for LTM (0.3)
  consolidationInterval: number;     // Minutes between consolidation (60)
  retrievalThreshold: number;        // Strength needed for retrieval (0.1)
  
  // Vector search
  embeddingModel: string;            // Model for embeddings
  similarityThreshold: number;        // Cosine similarity for retrieval (0.7)
}

interface MemoryRetrieval {
  memories: MemoryV2[];
  relevanceScores: number[];        // 0.0-1.0, how relevant each is
  retrievalMethod: 'semantic' | 'temporal' | 'emotional' | 'contextual';
  query: string;
  queryEmbedding: number[];
}
```

#### 2.5.2 Memory Operations

```typescript
class MemoryManagerV2 {
  // Encode new memory
  async encodeMemory(
    content: string,
    context: MessageContext,
    importance: number
  ): Promise<MemoryV2> {
    // Generate embedding
    const embedding = await this.generateEmbedding(content);
    
    // Create memory object
    const memory: MemoryV2 = {
      id: uuidv4(),
      content,
      embedding,
      type: this.classifyMemoryType(content),
      category: this.classifyCategory(content),
      importance,
      emotionalValence: context.emotionalValence,
      emotionalArousal: context.emotionalArousal,
      linkedMemories: [],
      linkedEntities: this.extractEntities(content),
      createdAt: new Date().toISOString(),
      lastAccessed: new Date().toISOString(),
      accessCount: 0,
      decayRate: this.calculateDecayRate(importance),
      strength: 1.0,
      participants: context.participants,
      relatedEmotions: context.emotionIds,
      relatedGoals: context.goalIds,
    };
    
    // Add to STM
    this.addToShortTermMemory(memory);
    
    // If important enough, encode to LTM
    if (importance >= this.encodingThreshold) {
      await this.consolidateToLTM(memory);
    }
    
    return memory;
  }
  
  // Retrieve relevant memories
  async retrieveMemories(
    query: string,
    context: RetrievalContext,
    limit: number = 10
  ): Promise<MemoryRetrieval> {
    // Generate query embedding
    const queryEmbedding = await this.generateEmbedding(query);
    
    // Search LTM using cosine similarity
    const candidates = this.longTermMemory.map(mem => ({
      memory: mem,
      similarity: this.cosineSimilarity(queryEmbedding, mem.embedding)
    }));
    
    // Filter by threshold and sort
    const relevant = candidates
      .filter(c => c.similarity >= this.similarityThreshold)
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, limit);
    
    // Boost by recency and access frequency
    const scored = relevant.map(c => ({
      memory: c.memory,
      relevanceScore: this.calculateRelevanceScore(
        c.memory,
        c.similarity,
        context
      )
    }));
    
    // Update access counts
    scored.forEach(s => {
      s.memory.lastAccessed = new Date().toISOString();
      s.memory.accessCount++;
      s.memory.strength = Math.min(1.0, s.memory.strength + 0.1);
    });
    
    return {
      memories: scored.map(s => s.memory),
      relevanceScores: scored.map(s => s.relevanceScore),
      retrievalMethod: 'semantic',
      query,
      queryEmbedding
    };
  }
  
  // Consolidate STM to LTM
  async consolidateMemories(): Promise<void> {
    // Review STM for important memories
    const toConsolidate = this.shortTermMemory.filter(mem =>
      mem.importance >= this.encodingThreshold &&
      !this.longTermMemory.find(ltm => ltm.id === mem.id)
    );
    
    // Add to LTM
    toConsolidate.forEach(mem => {
      this.longTermMemory.push(mem);
    });
    
    // Remove from STM (keep last 20)
    this.shortTermMemory = this.shortTermMemory.slice(-20);
  }
  
  // Apply memory decay
  applyDecay(timeDelta: number): void {
    const minutes = timeDelta / 60000;
    
    this.longTermMemory.forEach(mem => {
      // Decay strength
      mem.strength *= Math.exp(-mem.decayRate * minutes);
      
      // If strength too low, remove
      if (mem.strength < this.retrievalThreshold && 
          mem.importance < 0.5) {
        this.longTermMemory = this.longTermMemory.filter(m => m.id !== mem.id);
      }
    });
  }
}
```

**Memory Consolidation Rules:**
- STM → LTM: Importance >= 0.3, or emotional arousal >= 0.7
- Consolidation runs every 60 minutes
- Memories with high importance (0.8+) never decay below 0.3 strength
- Frequently accessed memories strengthen over time

---

## 3. Subsystem Behavior Requirements

### 3.1 Message Interpretation (V2)

#### 3.1.1 Enhanced Detection

```typescript
interface MessageInterpretationV2 {
  // Basic analysis
  intent: IntentType;
  tone: 'positive' | 'negative' | 'neutral' | 'mixed';
  emotionalContent: EmotionalContent;
  
  // Advanced detection
  relationshipCues: RelationshipCue[];
  personalityTriggers: string[];      // Traits this message might affect
  goalRelevance: GoalRelevance[];
  memoryTriggers: string[];           // What memories this might trigger
  
  // Thought events
  thoughtEvents: ThoughtEvent[];
  
  // Context
  directedAtBot: boolean;
  directedAtOthers: string[];         // Other participants mentioned
  conversationStage: 'opening' | 'middle' | 'closing' | 'conflict' | 'resolution';
  
  // Metadata
  confidence: number;                 // 0.0-1.0, how confident in interpretation
  ambiguity: number;                 // 0.0-1.0, how ambiguous the message is
}

interface EmotionalContent {
  detectedEmotions: string[];
  emotionalIntensity: number;         // 0.0-1.0
  emotionalValence: number;           // -1.0 to 1.0
  emotionalArousal: number;           // 0.0-1.0
}

interface RelationshipCue {
  participantId: string;
  cueType: 'trust' | 'affinity' | 'irritation' | 'curiosity' | 
           'fear' | 'respect' | 'rivalry';
  direction: 'increase' | 'decrease' | 'neutral';
  magnitude: number;                  // 0.0-1.0
}

interface ThoughtEvent {
  type: 'emotion' | 'memory' | 'goal' | 'relationship' | 'personality';
  description: string;
  priority: number;                  // 1-10
  targetSubsystem: string;
}
```

#### 3.1.2 Interpretation Pipeline

```typescript
class MessageInterpreterV2 {
  async interpret(
    message: Message,
    bot: BotV2,
    conversationContext: ConversationContext
  ): Promise<MessageInterpretationV2> {
    // Step 1: Basic keyword and pattern analysis
    const basic = this.basicAnalysis(message);
    
    // Step 2: LLM-powered deep analysis
    const deep = await this.deepLLMAnalysis(message, bot, conversationContext);
    
    // Step 3: Context-aware interpretation
    const contextual = this.applyContext(
      basic,
      deep,
      bot,
      conversationContext
    );
    
    // Step 4: Generate thought events
    const thoughtEvents = this.generateThoughtEvents(contextual, bot);
    
    return {
      ...contextual,
      thoughtEvents
    };
  }
  
  generateThoughtEvents(
    interpretation: MessageInterpretationV2,
    bot: BotV2
  ): ThoughtEvent[] {
    const events: ThoughtEvent[] = [];
    
    // Emotional thought events
    if (interpretation.emotionalContent.emotionalIntensity > 0.5) {
      events.push({
        type: 'emotion',
        description: `Feeling ${interpretation.emotionalContent.detectedEmotions[0]}`,
        priority: 8,
        targetSubsystem: 'emotional_analysis'
      });
    }
    
    // Memory thought events
    if (interpretation.memoryTriggers.length > 0) {
      events.push({
        type: 'memory',
        description: `Recalling memories about ${interpretation.memoryTriggers[0]}`,
        priority: 6,
        targetSubsystem: 'memory_system'
      });
    }
    
    // Goal thought events
    if (interpretation.goalRelevance.length > 0) {
      events.push({
        type: 'goal',
        description: `This relates to goal: ${interpretation.goalRelevance[0].goalId}`,
        priority: interpretation.goalRelevance[0].relevance,
        targetSubsystem: 'goal_planner'
      });
    }
    
    return events;
  }
}
```

---

### 3.2 Mind Map Updater (V2)

#### 3.2.1 Knowledge Graph Structure

```typescript
interface MindMapGraph {
  nodes: MindMapNode[];
  edges: MindMapEdge[];
  lastUpdated: string;
}

interface MindMapNode {
  id: string;
  type: 'person' | 'event' | 'emotion' | 'goal' | 'memory' | 
        'concept' | 'place' | 'object';
  label: string;
  properties: Record<string, any>;
  importance: number;                // 0.0-1.0
  lastAccessed: string;
}

interface MindMapEdge {
  id: string;
  source: string;                    // Node ID
  target: string;                    // Node ID
  type: 'caused' | 'related_to' | 'part_of' | 'influences' | 
        'triggers' | 'prevents' | 'enables';
  strength: number;                   // 0.0-1.0
  properties: Record<string, any>;
}

class MindMapUpdaterV2 {
  // Update graph after message processing
  async updateGraph(
    graph: MindMapGraph,
    interpretation: MessageInterpretationV2,
    updates: SystemUpdates
  ): Promise<MindMapGraph> {
    // Add/update person nodes
    this.updatePersonNodes(graph, interpretation, updates.relationships);
    
    // Add/update event nodes
    this.updateEventNodes(graph, interpretation, updates.events);
    
    // Add/update emotion nodes
    this.updateEmotionNodes(graph, updates.emotions);
    
    // Add/update goal nodes
    this.updateGoalNodes(graph, updates.goals);
    
    // Add/update memory nodes
    this.updateMemoryNodes(graph, updates.memories);
    
    // Update edges (relationships between nodes)
    this.updateEdges(graph, interpretation, updates);
    
    // Prune low-importance nodes
    this.pruneGraph(graph);
    
    return graph;
  }
  
  // Find related nodes for context
  findRelatedNodes(
    graph: MindMapGraph,
    nodeId: string,
    maxDepth: number = 2
  ): MindMapNode[] {
    // BFS traversal to find connected nodes
    // Return nodes within maxDepth hops
  }
}
```

---

### 3.3 Emotional Analysis Engine (V2)

#### 3.3.1 Processing Pipeline

```typescript
class EmotionalAnalysisEngineV2 {
  async processEmotions(
    bot: BotV2,
    interpretation: MessageInterpretationV2,
    currentState: EmotionalState
  ): Promise<EmotionalState> {
    // Step 1: Decay existing emotions
    const decayed = this.decayEmotions(currentState.activeEmotions);
    
    // Step 2: Generate new emotions from interpretation
    const newEmotions = await this.generateEmotions(
      bot,
      interpretation
    );
    
    // Step 3: Blend emotions
    const blended = this.blendEmotions([...decayed, ...newEmotions]);
    
    // Step 4: Apply personality modifiers
    const modified = this.applyPersonalityModifiers(blended, bot.personality);
    
    // Step 5: Calculate composite state
    const composite = this.calculateCompositeState(modified);
    
    // Step 6: Update emotional history
    this.updateHistory(bot, composite);
    
    return composite;
  }
  
  async generateEmotions(
    bot: BotV2,
    interpretation: MessageInterpretationV2
  ): Promise<EmotionV2[]> {
    // Use LLM to generate nuanced emotional responses
    const prompt = this.buildEmotionPrompt(bot, interpretation);
    const response = await this.llmCall(prompt);
    
    // Parse structured emotion data
    return this.parseEmotionResponse(response);
  }
  
  blendEmotions(emotions: EmotionV2[]): EmotionV2[] {
    // Identify emotion clusters
    // Create composite emotions
    // Return blended set
  }
}
```

**Emotion Generation Rules:**
- High emotional content → Generate 1-3 primary emotions
- Personality affects intensity (neurotic bots feel more intensely)
- Relationships affect emotional response (trusted people cause stronger emotions)
- Goals affect emotions (goal-related events cause stronger reactions)

---

### 3.4 Event Analysis Engine (V2)

#### 3.4.1 100% Coverage Analysis

```typescript
class EventAnalysisEngineV2 {
  // Analyze EVERY message for events
  async analyzeEvent(
    message: Message,
    interpretation: MessageInterpretationV2,
    bot: BotV2,
    context: ConversationContext
  ): Promise<EventV2 | null> {
    // Always analyze, but with varying depth
    const analysisDepth = this.determineAnalysisDepth(
      interpretation,
      bot,
      context
    );
    
    if (analysisDepth === 'minimal') {
      // Quick heuristic analysis
      return this.quickEventAnalysis(interpretation);
    } else {
      // Full LLM analysis
      return await this.fullEventAnalysis(message, interpretation, bot);
    }
  }
  
  determineAnalysisDepth(
    interpretation: MessageInterpretationV2,
    bot: BotV2,
    context: ConversationContext
  ): 'minimal' | 'standard' | 'deep' {
    // Minimal: Routine bot-to-bot, low emotional content
    // Standard: User message, moderate emotional content
    // Deep: High emotional content, directed at bot, significant intent
    
    if (interpretation.directedAtBot) return 'deep';
    if (interpretation.emotionalContent.emotionalIntensity > 0.7) return 'deep';
    if (interpretation.intent === 'threatening' || 
        interpretation.intent === 'complimenting') return 'deep';
    if (context.lastMessageWasFromUser) return 'standard';
    return 'minimal';
  }
  
  async fullEventAnalysis(
    message: Message,
    interpretation: MessageInterpretationV2,
    bot: BotV2
  ): Promise<EventV2> {
    const prompt = this.buildEventPrompt(message, interpretation, bot);
    const response = await this.llmCall(prompt);
    return this.parseEventResponse(response);
  }
}

interface EventV2 {
  id: string;
  type: 'social' | 'emotional' | 'threat' | 'opportunity' | 
        'relationship' | 'goal' | 'memory';
  category: string;                 // Specific category
  description: string;
  significance: 'low' | 'medium' | 'high' | 'critical';
  participants: string[];
  emotionalImpact: number;           // 0.0-1.0
  relationshipImpact: number;        // 0.0-1.0
  goalRelevance: string[];           // Related goal IDs
  memoryTriggers: string[];          // Related memory IDs
  consequences: EventConsequence[];
  timestamp: string;
}

interface EventConsequence {
  type: 'emotion' | 'relationship' | 'goal' | 'personality' | 'memory';
  target: string;
  change: number;                    // -1.0 to 1.0
  description: string;
}
```

**Event Classification:**
- **Social Events**: Greetings, farewells, introductions, group dynamics
- **Emotional Events**: Strong emotional reactions, emotional support, conflicts
- **Threats**: Direct threats, insults, attacks, danger
- **Opportunities**: Offers, invitations, helpful information, compliments
- **Relationship Events**: Trust building, betrayals, reconciliations, deepening bonds
- **Goal Events**: Goal creation, progress, completion, failure, abandonment
- **Memory Events**: Significant moments worth remembering long-term

---

### 3.5 Prompt Integration Layer (V2)

#### 3.5.1 Comprehensive Prompt Construction

```typescript
class PromptIntegrationLayerV2 {
  async buildPrompt(
    bot: BotV2,
    conversationHistory: Message[],
    currentContext: ConversationContext
  ): Promise<string> {
    const sections: string[] = [];
    
    // 1. Core Identity
    sections.push(this.buildIdentitySection(bot));
    
    // 2. Current Emotional State (with blends)
    sections.push(this.buildEmotionalStateSection(bot.emotionalState));
    
    // 3. Personality Traits (with current values and guidance)
    sections.push(this.buildPersonalitySection(bot.personality));
    
    // 4. Relationships (multi-dimensional, with interaction guidance)
    sections.push(this.buildRelationshipsSection(bot.relationships));
    
    // 5. Active Goals (hierarchical, with action plans)
    sections.push(this.buildGoalsSection(bot.goals));
    
    // 6. Relevant Memories (semantic search results)
    const memories = await this.retrieveRelevantMemories(
      bot,
      conversationHistory,
      currentContext
    );
    sections.push(this.buildMemoriesSection(memories));
    
    // 7. Recent Events (significant events)
    sections.push(this.buildEventsSection(bot.recentEvents));
    
    // 8. Mind Map Context (related nodes)
    const relatedNodes = this.findRelatedMindMapNodes(
      bot.mindMap,
      currentContext
    );
    sections.push(this.buildMindMapSection(relatedNodes));
    
    // 9. Behavioral Guidance (synthesized from all systems)
    sections.push(this.buildBehavioralGuidanceSection(bot, currentContext));
    
    // 10. Response Formatting Rules
    sections.push(this.buildFormattingRules(bot));
    
    return sections.join('\n\n');
  }
  
  buildBehavioralGuidanceSection(
    bot: BotV2,
    context: ConversationContext
  ): string {
    // Synthesize guidance from:
    // - Emotional state → tone and mood
    // - Personality traits → behavioral patterns
    // - Relationships → interaction style
    // - Goals → conversation focus
    // - Recent events → response priorities
    
    let guidance = '=== BEHAVIORAL GUIDANCE ===\n';
    
    // Emotional guidance
    if (bot.emotionalState.dominantEmotion) {
      const emotion = bot.emotionalState.dominantEmotion;
      guidance += `Your current emotional state (${emotion.type}, intensity ${emotion.intensity.toFixed(2)}) should influence your tone:\n`;
      guidance += this.getEmotionalToneGuidance(emotion);
    }
    
    // Personality guidance
    const activeTraits = bot.personality.traits
      .filter(t => t.currentValue > 0.6)
      .sort((a, b) => b.currentValue - a.currentValue)
      .slice(0, 3);
    
    if (activeTraits.length > 0) {
      guidance += `\nYour strongest personality traits right now:\n`;
      activeTraits.forEach(trait => {
        guidance += `- ${trait.name} (${(trait.currentValue * 100).toFixed(0)}%): ${this.getTraitBehaviorGuidance(trait)}\n`;
      });
    }
    
    // Relationship guidance
    if (context.respondingTo) {
      const relationship = bot.relationships.find(
        r => r.participantId === context.respondingTo
      );
      if (relationship) {
        guidance += `\nYour relationship with ${relationship.participantName}:\n`;
        guidance += this.getRelationshipGuidance(relationship);
      }
    }
    
    // Goal guidance
    const activeGoals = bot.goals
      .filter(g => g.status === 'active')
      .sort((a, b) => b.priority - a.priority)
      .slice(0, 2);
    
    if (activeGoals.length > 0) {
      guidance += `\nYour active goals should influence this conversation:\n`;
      activeGoals.forEach(goal => {
        guidance += `- ${goal.description} (Priority ${goal.priority}/10): ${this.getGoalActionGuidance(goal)}\n`;
      });
    }
    
    return guidance;
  }
}
```

---

## 4. System Flows & Processing Diagrams

### 4.1 End-to-End Processing Flow

```
┌─────────────────────────────────────────────────────────────┐
│                    MESSAGE ARRIVES                           │
│  (User or Bot Message)                                       │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│              MESSAGE INTERPRETATION (V2)                     │
│  1. Basic keyword/pattern analysis                            │
│  2. LLM-powered deep analysis                                 │
│  3. Context-aware interpretation                             │
│  4. Generate thought events                                  │
│  Output: MessageInterpretationV2                             │
└──────┬──────────────────────────────────────────────────────┘
       │
       ├──────────────────────────────────────────────────────┐
       │                                                       │
       ▼                                                       ▼
┌──────────────────────┐                          ┌──────────────────────┐
│  MIND MAP UPDATER    │                          │  EMOTIONAL ANALYSIS   │
│  - Update graph      │                          │  - Decay emotions     │
│  - Sync components   │                          │  - Generate new       │
│  - Maintain state    │                          │  - Blend emotions     │
└──────┬───────────────┘                          │  - Apply modifiers   │
       │                                          └──────┬───────────────┘
       │                                                  │
       ├──────────────────────────────────────────────────┤
       │                                                  │
       ▼                                                  ▼
┌──────────────────────┐                          ┌──────────────────────┐
│  EVENT ANALYSIS      │                          │  RELATIONSHIP        │
│  (100% coverage)     │                          │  UPDATER             │
│  - Classify event    │                          │  - Update dimensions │
│  - Assess impact     │                          │  - Apply decay       │
│  - Generate conseq.  │                          │  - Update history    │
└──────┬───────────────┘                          └──────┬───────────────┘
       │                                                  │
       ├──────────────────────────────────────────────────┤
       │                                                  │
       ▼                                                  ▼
┌──────────────────────┐                          ┌──────────────────────┐
│  MEMORY SYSTEM        │                          │  GOAL PLANNER        │
│  - Encode memory      │                          │  - Update progress   │
│  - Retrieve relevant  │                          │  - Generate goals    │
│  - Consolidate STM   │                          │  - Check abandonment │
│  - Apply decay        │                          │  - Apply consequences│
└──────┬───────────────┘                          └──────┬───────────────┘
       │                                                  │
       └──────────────────┬──────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│              PROMPT INTEGRATION LAYER                        │
│  1. Build comprehensive prompt                              │
│  2. Inject all mind map data                                 │
│  3. Generate behavioral guidance                             │
│  4. Synthesize response instructions                         │
└──────┬──────────────────────────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────────────────────────┐
│                    LLM RESPONSE GENERATION                   │
│  - Generate response using enriched prompt                   │
│  - Response reflects all mind map components                 │
└──────┬──────────────────────────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────────────────────────┐
│              POST-PROCESSING & FEEDBACK                      │
│  - Analyze bot's own response                                │
│  - Update mind map based on response                        │
│  - Log all changes                                           │
│  - Emit response to chat                                     │
└─────────────────────────────────────────────────────────────┘
```

### 4.2 Emotional Processing Pipeline

```
Current Emotional State
    │
    ├─→ Decay existing emotions (exponential decay)
    │
    ├─→ Generate new emotions from interpretation
    │   ├─→ LLM analysis
    │   ├─→ Personality modifiers
    │   └─→ Relationship context
    │
    ├─→ Blend emotions
    │   ├─→ Identify emotion clusters
    │   ├─→ Create composite emotions
    │   └─→ Calculate blend ratios
    │
    ├─→ Apply personality modifiers
    │   ├─→ Neuroticism → intensity boost
    │   ├─→ Optimism → positive bias
    │   └─→ Resilience → recovery speed
    │
    └─→ Calculate composite state
        ├─→ Dominant emotion
        ├─→ Overall valence
        ├─→ Overall arousal
        └─→ Emotional blend description
```

### 4.3 Relationship Update Pipeline

```
Message Interpretation
    │
    ├─→ Extract relationship cues
    │   ├─→ Intent (positive/negative)
    │   ├─→ Emotional content
    │   └─→ Directness
    │
    ├─→ Calculate dimension changes
    │   ├─→ Trust: +0.1 to -0.2
    │   ├─→ Affinity: +0.15 to -0.15
    │   ├─→ Irritation: +0.1 to -0.1
    │   └─→ ... (all dimensions)
    │
    ├─→ Apply changes with stability dampening
    │   └─→ Change = baseChange * (1 - stability)
    │
    ├─→ Update relationship type
    │   └─→ Reclassify based on new dimensions
    │
    ├─→ Add to history
    │   └─→ Store event with dimension changes
    │
    └─→ Recalculate overall score
        └─→ Weighted average of dimensions
```

### 4.4 Memory Encoding/Retrieval Flow

```
New Message/Event
    │
    ├─→ Calculate importance score
    │   ├─→ Emotional arousal
    │   ├─→ Relationship significance
    │   ├─→ Goal relevance
    │   └─→ Event significance
    │
    ├─→ Generate embedding
    │   └─→ Vector representation (1536 dims)
    │
    ├─→ Create memory object
    │   ├─→ Content + embedding
    │   ├─→ Links to entities
    │   └─→ Metadata
    │
    ├─→ Add to STM
    │   └─→ Keep last 20-40 items
    │
    ├─→ Consolidate to LTM (if important)
    │   └─→ Importance >= 0.3
    │
    └─→ Link to related memories
        └─→ Semantic similarity > 0.7

Retrieval Query
    │
    ├─→ Generate query embedding
    │
    ├─→ Search LTM (cosine similarity)
    │   └─→ Threshold: 0.7
    │
    ├─→ Boost by recency
    │   └─→ Recent memories weighted higher
    │
    ├─→ Boost by access frequency
    │   └─→ Frequently accessed = stronger
    │
    └─→ Return top N memories
        └─→ Ranked by relevance score
```

---

## 5. Implementation Details

### 5.1 Module Structure

```
server/orchestrator/
├── message-interpreter-v2.ts      # Enhanced message interpretation
├── mind-map-updater-v2.ts         # Knowledge graph maintenance
├── emotional-engine-v2.ts         # Emotional analysis & blending
├── event-engine-v2.ts             # 100% event analysis
├── memory-manager-v2.ts           # Semantic memory system
├── goal-planner-v2.ts            # Hierarchical goal system
├── relationship-manager-v2.ts     # Multi-dimensional relationships
├── personality-drift.ts          # Personality evolution
└── prompt-integration-v2.ts       # Comprehensive prompt building

server/bots/
├── types-v2.ts                   # All V2 data structures
└── embedding-service.ts           # Vector embedding generation
```

### 5.2 Key Implementation Classes

#### 5.2.1 Personality Drift Implementation

```typescript
// server/orchestrator/personality-drift.ts

export class PersonalityDriftEngine {
  private readonly DRIFT_INTERVAL = 60000; // 1 minute
  private readonly MAX_DRIFT_PER_INTERVAL = 0.001;
  
  /**
   * Apply natural drift toward base value
   */
  applyNaturalDrift(
    trait: PersonalityTraitV2,
    timeDelta: number
  ): PersonalityTraitV2 {
    const minutes = timeDelta / 60000;
    const driftAmount = trait.driftRate * minutes;
    const targetValue = trait.baseValue;
    const currentValue = trait.currentValue;
    
    // Drift toward base value
    const difference = targetValue - currentValue;
    const drift = Math.sign(difference) * 
                  Math.min(Math.abs(difference), driftAmount);
    
    trait.currentValue = Math.max(0, Math.min(1, currentValue + drift));
    trait.lastUpdated = new Date().toISOString();
    
    return trait;
  }
  
  /**
   * Apply experience-based personality change
   */
  applyExperienceImpact(
    trait: PersonalityTraitV2,
    experience: Experience,
    impact: number // -1.0 to 1.0
  ): PersonalityTraitV2 {
    const change = impact * (1 - trait.stability) * 0.1;
    const oldValue = trait.currentValue;
    trait.currentValue = Math.max(0, Math.min(1, oldValue + change));
    
    trait.updateHistory.push({
      timestamp: new Date().toISOString(),
      oldValue,
      newValue: trait.currentValue,
      reason: `Experience: ${experience.description}`,
      source: 'experience'
    });
    
    trait.lastUpdated = new Date().toISOString();
    return trait;
  }
  
  /**
   * Process all traits for a bot
   */
  processAllTraits(bot: BotV2, timeDelta: number): void {
    bot.personality.traits.forEach(trait => {
      // Natural drift
      this.applyNaturalDrift(trait, timeDelta);
      
      // Check dependencies
      trait.dependencies.forEach(dep => {
        const depTrait = bot.personality.traits.find(
          t => t.name === dep.traitName
        );
        if (depTrait) {
          this.applyDependencyInfluence(trait, depTrait, dep);
        }
      });
    });
  }
}
```

#### 5.2.2 Emotion Blending Implementation

```typescript
// server/orchestrator/emotional-engine-v2.ts

export class EmotionBlender {
  /**
   * Blend multiple emotions into composite states
   */
  blendEmotions(emotions: EmotionV2[]): EmotionV2[] {
    if (emotions.length === 0) return [];
    if (emotions.length === 1) return emotions;
    
    // Group emotions by compatibility
    const groups = this.groupCompatibleEmotions(emotions);
    
    const blended: EmotionV2[] = [];
    
    groups.forEach(group => {
      if (group.length === 1) {
        blended.push(group[0]);
      } else {
        // Create composite emotion
        const composite = this.createCompositeEmotion(group);
        blended.push(composite);
      }
    });
    
    return blended;
  }
  
  private createCompositeEmotion(emotions: EmotionV2[]): EmotionV2 {
    // Calculate weighted blend
    const totalIntensity = emotions.reduce(
      (sum, e) => sum + e.intensity, 0
    );
    
    const composite: EmotionV2 = {
      id: uuidv4(),
      type: this.generateCompositeName(emotions),
      intensity: Math.min(1.0, totalIntensity / emotions.length),
      peakIntensity: Math.max(...emotions.map(e => e.peakIntensity)),
      baseIntensity: emotions[0].baseIntensity,
      decayRate: emotions.reduce((sum, e) => sum + e.decayRate, 0) / emotions.length,
      duration: Math.max(...emotions.map(e => e.duration)),
      residual: emotions.reduce((sum, e) => sum + e.residual, 0) / emotions.length,
      causedBy: emotions[0].causedBy,
      causedByName: emotions[0].causedByName,
      trigger: emotions.map(e => e.type).join(' + '),
      context: emotions[0].context,
      relatedEmotions: emotions.map(e => ({
        emotionId: e.id,
        blendRatio: e.intensity / totalIntensity,
        blendType: 'additive' as const
      })),
      personalityModifiers: emotions[0].personalityModifiers,
      timestamp: emotions[0].timestamp,
      lastUpdated: new Date().toISOString()
    };
    
    return composite;
  }
  
  private generateCompositeName(emotions: EmotionV2[]): string {
    // Generate names like "Anxious Excitement", "Bitter Amusement"
    const names = emotions.map(e => e.type);
    
    // Use predefined composite names if available
    const compositeMap: Record<string, string> = {
      'anxiety+excitement': 'Anxious Excitement',
      'bitterness+amusement': 'Bitter Amusement',
      'melancholy+nostalgia': 'Melancholic Nostalgia',
      // ... more mappings
    };
    
    const key = names.sort().join('+');
    return compositeMap[key] || names.join(' + ');
  }
}
```

#### 5.2.3 Semantic Memory Implementation

```typescript
// server/orchestrator/memory-manager-v2.ts

export class MemoryManagerV2 {
  private embeddingService: EmbeddingService;
  private similarityThreshold = 0.7;
  
  constructor() {
    this.embeddingService = new EmbeddingService();
  }
  
  /**
   * Generate embedding for text
   */
  private async generateEmbedding(text: string): Promise<number[]> {
    // Use OpenAI embeddings or local model
    return await this.embeddingService.embed(text);
  }
  
  /**
   * Calculate cosine similarity between two vectors
   */
  private cosineSimilarity(a: number[], b: number[]): number {
    if (a.length !== b.length) {
      throw new Error('Vectors must have same length');
    }
    
    let dotProduct = 0;
    let normA = 0;
    let normB = 0;
    
    for (let i = 0; i < a.length; i++) {
      dotProduct += a[i] * b[i];
      normA += a[i] * a[i];
      normB += b[i] * b[i];
    }
    
    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
  }
  
  /**
   * Retrieve relevant memories using semantic search
   */
  async retrieveMemories(
    query: string,
    bot: BotV2,
    limit: number = 10
  ): Promise<MemoryRetrieval> {
    // Generate query embedding
    const queryEmbedding = await this.generateEmbedding(query);
    
    // Search all LTM memories
    const candidates = bot.memorySystem.longTermMemory.map(mem => {
      const similarity = this.cosineSimilarity(queryEmbedding, mem.embedding);
      return { memory: mem, similarity };
    });
    
    // Filter and sort
    const relevant = candidates
      .filter(c => c.similarity >= this.similarityThreshold)
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, limit)
      .map(c => ({
        memory: c.memory,
        relevanceScore: this.calculateRelevanceScore(c.memory, c.similarity)
      }));
    
    // Update access counts
    relevant.forEach(r => {
      r.memory.lastAccessed = new Date().toISOString();
      r.memory.accessCount++;
      r.memory.strength = Math.min(1.0, r.memory.strength + 0.1);
    });
    
    return {
      memories: relevant.map(r => r.memory),
      relevanceScores: relevant.map(r => r.relevanceScore),
      retrievalMethod: 'semantic',
      query,
      queryEmbedding
    };
  }
  
  private calculateRelevanceScore(
    memory: MemoryV2,
    similarity: number
  ): number {
    // Combine similarity with recency and access frequency
    const recencyScore = this.calculateRecencyScore(memory);
    const frequencyScore = Math.min(1.0, memory.accessCount / 10);
    
    return (
      similarity * 0.6 +      // Semantic similarity (60%)
      recencyScore * 0.25 +    // Recency (25%)
      frequencyScore * 0.15    // Access frequency (15%)
    );
  }
  
  private calculateRecencyScore(memory: MemoryV2): number {
    const hoursSinceAccess = 
      (Date.now() - new Date(memory.lastAccessed).getTime()) / 3600000;
    
    // Exponential decay: recent = 1.0, 24h ago = 0.5, 1 week = 0.1
    return Math.exp(-hoursSinceAccess / 24);
  }
}
```

---

## 6. Integration Strategy

### 6.1 LLM Integration Points

1. **Message Interpretation**: Deep analysis for complex messages
2. **Emotion Generation**: Nuanced emotional responses
3. **Event Classification**: Detailed event analysis
4. **Goal Generation**: Creative goal creation
5. **Memory Summarization**: Consolidate STM to LTM
6. **Response Generation**: Final bot response

### 6.2 Embedding Service Integration

```typescript
// server/bots/embedding-service.ts

export class EmbeddingService {
  private model: string = 'text-embedding-ada-002'; // or local model
  
  async embed(text: string): Promise<number[]> {
    // Option 1: Use OpenAI API
    if (process.env.OPENAI_API_KEY) {
      return await this.openAIEmbed(text);
    }
    
    // Option 2: Use local embedding model
    return await this.localEmbed(text);
  }
  
  private async openAIEmbed(text: string): Promise<number[]> {
    const response = await fetch('https://api.openai.com/v1/embeddings', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: this.model,
        input: text
      })
    });
    
    const data = await response.json();
    return data.data[0].embedding;
  }
  
  private async localEmbed(text: string): Promise<number[]> {
    // Use local model via LM Studio or similar
    // Implementation depends on available local models
  }
}
```

### 6.3 State Persistence

```typescript
// All V2 data structures stored in memory.json
interface BotMemoryV2 {
  // V1 compatibility
  facts: string[];
  conversationHistory: ConversationEntry[];
  analysisLog: AnalysisLogEntry[];
  
  // V2 additions
  personality: PersonalityV2;
  emotionalState: EmotionalState;
  relationships: RelationshipV2[];
  goals: GoalV2[];
  memorySystem: MemorySystemV2;
  mindMap: MindMapGraph;
  recentEvents: EventV2[];
}
```

---

## 7. Prioritized Improvements

### Phase 1: Foundation (Weeks 1-2)
**Priority: CRITICAL - Stability & Core Functionality**

1. **Dynamic Personality System** ⭐⭐⭐
   - Implement 20 traits with drift mechanism
   - Add trait dependencies
   - Enable experience-based changes
   - **Impact**: High - Makes bots feel alive and evolving

2. **Emotion Decay & Blending** ⭐⭐⭐
   - Implement exponential decay
   - Create emotion blending system
   - Add residual effects
   - **Impact**: High - Prevents emotional state stagnation

3. **100% Event Analysis** ⭐⭐⭐
   - Remove 10% limitation
   - Implement depth-based analysis
   - Add event classification
   - **Impact**: High - Ensures no significant events are missed

4. **Multi-Dimensional Relationships** ⭐⭐
   - Replace linear scoring with vectors
   - Add relationship decay
   - Implement history tracking
   - **Impact**: Medium-High - More nuanced relationship dynamics

### Phase 2: Enhancement (Weeks 3-4)
**Priority: HIGH - Richness & Depth**

5. **Semantic Memory System** ⭐⭐⭐
   - Implement embedding generation
   - Add vector search
   - Create memory consolidation
   - **Impact**: High - Enables true semantic understanding

6. **Hierarchical Goal System** ⭐⭐
   - Implement goal hierarchies
   - Add progress tracking
   - Create goal consequences
   - **Impact**: Medium-High - More realistic goal pursuit

7. **Mind Map Knowledge Graph** ⭐⭐
   - Build graph structure
   - Implement node/edge updates
   - Add relationship finding
   - **Impact**: Medium - Better context understanding

8. **Enhanced Prompt Integration** ⭐⭐
   - Comprehensive prompt building
   - Behavioral guidance synthesis
   - Cross-component influence
   - **Impact**: Medium-High - Better response quality

### Phase 3: Advanced Features (Weeks 5-6)
**Priority: MEDIUM - Polish & Emergence**

9. **Personality Drift Visualization** ⭐
   - UI for trait evolution
   - Historical tracking
   - **Impact**: Low-Medium - Better debugging/understanding

10. **Memory Visualization** ⭐
    - Semantic memory browser
    - Relationship graphs
    - **Impact**: Low-Medium - User understanding

11. **Cross-Component Feedback Loops** ⭐
    - Emotions affect goals
    - Goals affect relationships
    - Relationships affect personality
    - **Impact**: Medium - Emergent behavior

12. **Advanced Emotion Blends** ⭐
    - Complex emotion combinations
    - Cultural emotion variations
    - **Impact**: Low - Nice to have

---

## 8. Migration Path from V1

### 8.1 Data Migration

```typescript
// server/orchestrator/migration-v1-to-v2.ts

export class V1ToV2Migrator {
  /**
   * Migrate V1 bot memory to V2 format
   */
  async migrateBotMemory(bot: Bot): Promise<BotV2> {
    // Migrate personality (5 traits → 20 traits)
    const personalityV2 = this.migratePersonality(bot.memory.personality);
    
    // Migrate emotions (simple → complex with decay)
    const emotionalState = this.migrateEmotions(bot.memory.feelings);
    
    // Migrate relationships (linear → multi-dimensional)
    const relationshipsV2 = this.migrateRelationships(bot.memory.relationships);
    
    // Migrate goals (simple → hierarchical)
    const goalsV2 = this.migrateGoals(bot.memory.goals);
    
    // Migrate memories (strings → semantic)
    const memorySystemV2 = await this.migrateMemories(bot.memory);
    
    return {
      ...bot,
      memory: {
        ...bot.memory,
        personality: personalityV2,
        emotionalState,
        relationships: relationshipsV2,
        goals: goalsV2,
        memorySystem: memorySystemV2,
        mindMap: this.initializeMindMap(bot),
        recentEvents: []
      }
    };
  }
  
  private migratePersonality(
    oldTraits: PersonalityTrait[]
  ): PersonalityV2 {
    const newTraits: PersonalityTraitV2[] = [];
    
    // Map old traits to new
    const traitMap: Record<string, string[]> = {
      'friendly': ['friendly', 'cooperativeness', 'empathy'],
      'paranoid': ['neuroticism', 'skepticism'],
      'curious': ['curiosity', 'openness'],
      'aggressive': ['assertiveness', 'risk_tolerance'],
      'helpful': ['helpful', 'empathy', 'cooperativeness']
    };
    
    oldTraits.forEach(oldTrait => {
      const newTraitNames = traitMap[oldTrait.name] || [oldTrait.name];
      newTraitNames.forEach(name => {
        newTraits.push({
          name,
          baseValue: oldTrait.value,
          currentValue: oldTrait.value,
          driftRate: 0.001,
          stability: 0.7,
          dependencies: [],
          lastUpdated: new Date().toISOString(),
          updateHistory: []
        });
      });
    });
    
    // Add default traits for missing ones
    const defaultTraits = ['confidence', 'discipline', 'optimism', 'resilience'];
    defaultTraits.forEach(name => {
      if (!newTraits.find(t => t.name === name)) {
        newTraits.push({
          name,
          baseValue: 0.5,
          currentValue: 0.5,
          driftRate: 0.001,
          stability: 0.7,
          dependencies: [],
          lastUpdated: new Date().toISOString(),
          updateHistory: []
        });
      }
    });
    
    return { traits: newTraits };
  }
}
```

### 8.2 Gradual Rollout Strategy

1. **Week 1**: Deploy V2 alongside V1 (feature flag)
2. **Week 2**: Migrate 10% of bots to V2
3. **Week 3**: Migrate 50% of bots to V2
4. **Week 4**: Migrate all bots to V2
5. **Week 5**: Remove V1 code

---

## 9. Debugging & Iteration Guidelines

### 9.1 Debugging Tools

```typescript
// server/orchestrator/debug-v2.ts

export class MindMapDebugger {
  /**
   * Generate comprehensive debug report
   */
  generateDebugReport(bot: BotV2): DebugReport {
    return {
      personality: {
        traits: bot.personality.traits.map(t => ({
          name: t.name,
          current: t.currentValue,
          base: t.baseValue,
          drift: t.currentValue - t.baseValue
        })),
        recentChanges: this.getRecentPersonalityChanges(bot)
      },
      emotions: {
        active: bot.emotionalState.activeEmotions,
        dominant: bot.emotionalState.dominantEmotion,
        blend: bot.emotionalState.emotionalBlend,
        history: bot.emotionalState.emotionalHistory.slice(-10)
      },
      relationships: bot.relationships.map(r => ({
        participant: r.participantName,
        score: r.overallScore,
        dimensions: r.dimensions,
        recentEvents: r.history.slice(-5)
      })),
      goals: {
        active: bot.goals.filter(g => g.status === 'active'),
        progress: bot.goals.map(g => ({
          id: g.id,
          description: g.description,
          progress: g.progress,
          status: g.status
        }))
      },
      memories: {
        stmCount: bot.memorySystem.shortTermMemory.length,
        ltmCount: bot.memorySystem.longTermMemory.length,
        recent: bot.memorySystem.shortTermMemory.slice(-5)
      }
    };
  }
}
```

### 9.2 Iteration Checklist

- [ ] Personality traits evolving correctly
- [ ] Emotions decaying at expected rates
- [ ] Relationships updating with interactions
- [ ] Goals progressing and completing
- [ ] Memories consolidating properly
- [ ] Events being detected 100% of the time
- [ ] Prompt integration including all components
- [ ] Cross-component influences working
- [ ] Performance acceptable (<2s per message)
- [ ] State persistence working correctly

---

## 10. Conclusion

Version 2 of the Mind Map System represents a comprehensive upgrade that transforms static bot personalities into dynamic, evolving entities with rich internal states. The system maintains backward compatibility while adding significant depth and realism.

**Key Achievements:**
- 20 dynamic personality traits with drift
- 40-emotion vocabulary with blending
- Multi-dimensional relationship vectors
- Hierarchical goal system with tracking
- Semantic memory with vector search
- 100% event analysis coverage
- Comprehensive prompt integration

**Next Steps:**
1. Implement Phase 1 (Foundation)
2. Test with small bot population
3. Iterate based on feedback
4. Roll out gradually
5. Monitor performance and adjust

This specification provides a complete roadmap for building a robust, dynamic, and influential cognitive architecture for multi-agent systems.

---

*Specification Version: 2.0*  
*Last Updated: 2025-01-27*  
*Status: Ready for Implementation*




