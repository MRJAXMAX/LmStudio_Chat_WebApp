# Mind Map System Analysis Report

## Executive Summary

The Mind Map System is a sophisticated cognitive architecture that enables bots to maintain persistent psychological states, emotional memories, relationships, and goals. It transforms simple message processing into a dynamic, personality-driven interaction system where bots develop unique identities and respond based on their accumulated experiences.

**Current Status**: Functional but limited in depth and influence. The system has the foundation for rich bot personalities but needs enhancement to be truly dynamic and influential.

---

## 1. System Architecture Overview

### 1.1 Core Components

The Mind Map System consists of **five interconnected subsystems**:

1. **Message Interpretation** (`message-interpreter.ts`)
   - Analyzes incoming messages using keyword matching
   - Determines intent, tone, and emotional impact
   - Identifies if message is directed at the bot

2. **Mind Map Updater** (`mind-map-updater.ts`)
   - Processes interpretations and updates bot's mental state
   - Manages emotions, relationships, memories, and goals
   - Initializes personality traits from system prompts

3. **Emotional Analysis** (LLM-powered, in `engine.ts`)
   - Deep analysis of feelings using bot's configured model
   - Generates structured emotional responses
   - Links emotions to specific events and relationships

4. **Event Analysis** (LLM-powered, in `engine.ts`)
   - Identifies significant events in conversations
   - Categorizes events by significance (low/medium/high)
   - Links events to feelings and participants

5. **Prompt Integration** (in `engine.ts` `buildMessagesForBot()`)
   - Injects mind map data into LLM prompts
   - Provides behavioral guidance based on state
   - Influences bot responses dynamically

---

## 2. Data Structures

### 2.1 Personality Traits (`PersonalityTrait[]`)

**Structure:**
```typescript
{
  name: string;        // e.g., "friendly", "paranoid", "curious"
  value: number;      // 0.0 to 1.0 (strength of trait)
}
```

**Current Traits:**
- `friendly` (0.0-1.0)
- `paranoid` (0.0-1.0)
- `curious` (0.0-1.0)
- `aggressive` (0.0-1.0)
- `helpful` (0.0-1.0)

**Initialization:**
- Extracted from system prompt using keyword matching
- Default values assigned if not found
- **Static** - traits do not evolve over time

**Influence:**
- Affects emotional response intensity
- Provides behavioral guidance in prompts
- Modifies how bots interpret messages

**Limitations:**
- Only 5 traits supported
- No trait evolution or learning
- Simple keyword-based initialization
- Traits don't change based on experiences

---

### 2.2 Emotions/Feelings (`Feeling[]`)

**Structure:**
```typescript
{
  timestamp: string;
  feeling: string;              // e.g., "angry", "happy", "cautious"
  intensity: 'low' | 'medium' | 'high';
  causedBy: string;             // Who caused this feeling
  causedById: string;           // ID of causer
  reason: string;               // Why they feel this way
  context: string;              // Message content that triggered it
}
```

**Update Mechanisms:**

1. **Heuristic-Based** (in `updateEmotions()`)
   - Triggered by message interpretation
   - Uses personality traits to modulate intensity
   - Simple rule-based mapping

2. **LLM-Powered Analysis** (in `analyzeMessageForFeelingsAndEvents()`)
   - Deep analysis using bot's configured model
   - Generates structured JSON responses
   - More nuanced than heuristics
   - Only runs for significant messages (mentions bot or from user)

**Storage:**
- Last 100 feelings kept
- Older feelings automatically pruned

**Influence:**
- Injected into LLM prompts as "Current Emotional State"
- Affects tone and mood guidance
- Provides context for responses

**Limitations:**
- Limited emotion vocabulary
- No emotion decay over time
- No emotion combinations or complex states
- Feelings don't influence future interpretations

---

### 2.3 Relationships (`Relationship[]`)

**Structure:**
```typescript
{
  participantId: string;
  participantName: string;
  score: number;                // 0-100 (0=hostile, 100=excellent)
  lastUpdated: string;
  notes: string[];              // Brief interaction notes
}
```

**Update Logic:**
- Score changes based on message intent:
  - `rude`: -5 to -15 points
  - `threatening`: -20 points
  - `complimenting`: +5 to +10 points
  - `friendly`: +3 points
- Scores clamped between 0-100
- Notes track interaction history (last 10)

**Relationship Tiers:**
- 80-100: Excellent/close friend
- 60-79: Good friend
- 40-59: Neutral acquaintance
- 20-39: Strained relationship
- 0-19: Poor/hostile relationship

**Influence:**
- Determines interaction style in prompts
- Affects trust level and openness
- Used for defender bot detection
- Provides specific behavioral guidance

**Limitations:**
- Simple linear scoring system
- No relationship history beyond notes
- No relationship decay over time
- No complex relationship dynamics (allies, rivals, etc.)

---

### 2.4 Goals (`Goal[]`)

**Structure:**
```typescript
{
  id: string;
  description: string;
  priority: number;             // 1-10 (higher = more important)
  status: 'active' | 'completed' | 'abandoned';
  createdAt: string;
  updatedAt: string;
}
```

**Generation:**
- Created based on message interpretation:
  - `trading` intent → "Engage in trade with user" (priority 7)
  - `threatening` intent → "Stay safe and protect myself" (priority 10)
- Goals auto-cleanup after 1 hour if completed/abandoned

**Influence:**
- Injected into prompts as "Active Goals"
- Provides action guidance
- Should influence what bot talks about
- Priority affects emphasis

**Limitations:**
- Very limited goal generation (only 2 triggers)
- No goal progression tracking
- No goal dependencies or sub-goals
- Goals don't evolve or adapt
- No goal-based planning

---

### 2.5 Memory Systems

#### Short-Term Memory (`string[]`)
- **Purpose**: Recent important memories (last 20)
- **Trigger**: Emotional impact or directed at bot
- **Format**: `"Sender: Message content"`
- **Use**: Injected into prompts when relevant to current conversation

#### Long-Term Memory (`string[]`)
- **Purpose**: Significant long-term memories (last 50)
- **Trigger**: High emotional impact or significant intents (threatening/complimenting)
- **Format**: `"[Date] Sender was intent: 'Message preview...'"`
- **Use**: Provides context for relationships and past interactions

#### Facts (`string[]`)
- **Purpose**: Learned information (last 30)
- **Trigger**: Questions directed at bot
- **Format**: `"User asked about: Question content"`
- **Use**: Stored but not actively used in prompts

**Limitations:**
- Simple string-based storage
- No semantic search or relevance ranking
- No memory consolidation or forgetting curves
- No memory associations or connections
- Limited context extraction

---

### 2.6 Events (`Event[]`)

**Structure:**
```typescript
{
  timestamp: string;
  event: string;                // Event name
  description: string;
  participants: string[];       // Who was involved
  significance: 'low' | 'medium' | 'high';
  relatedFeelings?: string[];   // Linked feeling IDs
}
```

**Generation:**
- LLM-powered analysis (only for significant messages)
- Identifies important conversation moments
- Links to feelings and participants

**Influence:**
- Injected into prompts as "Significant Events"
- Provides context for current situation
- Limited to last 2 events shown

**Limitations:**
- Only analyzed for 10% of bot-to-bot messages (performance optimization)
- No event relationships or chains
- No event consequences tracking
- Limited event vocabulary

---

## 3. Processing Flow

### 3.1 Message Processing Pipeline

```
User/Bot Message Arrives
    ↓
[STEP 1] Message Interpretation (message-interpreter.ts)
    ├─ Keyword matching
    ├─ Intent detection (friendly/rude/threatening/etc.)
    ├─ Tone analysis (positive/negative/neutral)
    ├─ Emotional impact assessment
    └─ Directed-at-bot detection
    ↓
[STEP 2] Mind Map Update (mind-map-updater.ts)
    ├─ Initialize personality (if first message)
    ├─ Update emotions (heuristic-based)
    ├─ Update relationships (score changes)
    ├─ Update memories (short-term/long-term)
    └─ Update goals (create/modify)
    ↓
[STEP 3] Deep Analysis (engine.ts - optional, non-blocking)
    ├─ LLM-powered feeling analysis
    └─ LLM-powered event analysis
    ↓
[STEP 4] Bot Response Generation (engine.ts)
    ├─ Build prompt with mind map context
    ├─ Inject personality traits
    ├─ Inject emotional state
    ├─ Inject relationships
    ├─ Inject goals
    ├─ Inject relevant memories
    └─ Generate response via LLM
```

### 3.2 Prompt Construction

The mind map data is integrated into bot prompts in this order:

1. **System Prompt** (user-defined)
2. **Remembered Facts** (last 3)
3. **Current Emotional State** (dominant emotions with intensity)
4. **Significant Events** (last 2)
5. **Relationships** (all relationships with interaction guidance)
6. **Personality Traits** (with behavioral guidance)
7. **Active Goals** (top 3 by priority with action guidance)
8. **Relevant Memories** (short-term and long-term, filtered by participants)

**Key Feature**: The prompt provides **actionable guidance** rather than just data:
- Emotions → "You are ANGRY. Your responses should be more direct..."
- Relationships → "You trust them deeply. Be warm, supportive..."
- Goals → "Look for opportunities to trade or sell..."

---

## 4. Current Strengths

### 4.1 Multi-Layered Memory System
- Short-term and long-term memory separation
- Automatic pruning to prevent bloat
- Relevance-based memory retrieval

### 4.2 Personality-Driven Behavior
- Traits extracted from system prompts
- Personality influences emotional responses
- Behavioral guidance based on trait strength

### 4.3 Relationship Dynamics
- Score-based relationship tracking
- Interaction notes for context
- Relationship-aware response generation

### 4.4 Emotional Intelligence
- Dual analysis (heuristic + LLM)
- Intensity-based emotional responses
- Emotion-to-tone mapping

### 4.5 Goal-Oriented Behavior
- Dynamic goal creation
- Priority-based goal emphasis
- Goal-driven action guidance

---

## 5. Current Limitations & Areas for Improvement

### 5.1 Personality System

**Issues:**
- Only 5 traits (friendly, paranoid, curious, aggressive, helpful)
- Traits are static (never change)
- Simple keyword-based initialization
- No trait interactions or synergies
- No trait evolution based on experiences

**Recommendations:**
- Expand trait vocabulary (20+ traits)
- Add trait evolution based on experiences
- Implement trait interactions (e.g., high curiosity + low trust = investigative)
- Add trait decay/strengthening over time
- Use LLM to extract traits from system prompt

### 5.2 Emotional System

**Issues:**
- Limited emotion vocabulary
- No emotion decay (feelings persist indefinitely)
- No emotion combinations (can't be "angry but also curious")
- Emotions don't influence future interpretations
- No emotional state transitions

**Recommendations:**
- Expand emotion vocabulary (30+ emotions)
- Implement emotion decay over time
- Add emotion combinations and complex states
- Make emotions influence message interpretation
- Add emotional state machines

### 5.3 Relationship System

**Issues:**
- Simple linear scoring (add/subtract points)
- No relationship history beyond notes
- No relationship decay over time
- No complex dynamics (allies, rivals, mentors, etc.)
- Relationship changes are too predictable

**Recommendations:**
- Add relationship history timeline
- Implement relationship decay (forgiveness over time)
- Add relationship types (friend, rival, mentor, etc.)
- Make relationship changes more nuanced
- Add relationship milestones and events

### 5.4 Goal System

**Issues:**
- Very limited goal generation (only 2 triggers)
- No goal progression tracking
- No goal dependencies or sub-goals
- Goals don't evolve or adapt
- No goal-based planning or strategies

**Recommendations:**
- Expand goal generation (LLM-powered)
- Add goal progress tracking
- Implement goal hierarchies (main goals → sub-goals)
- Add goal adaptation based on outcomes
- Create goal-based action planning

### 5.5 Memory System

**Issues:**
- Simple string-based storage
- No semantic search or relevance ranking
- No memory consolidation or forgetting curves
- No memory associations or connections
- Limited context extraction

**Recommendations:**
- Add semantic memory search
- Implement memory consolidation (short-term → long-term)
- Add forgetting curves (memories fade over time)
- Create memory associations (link related memories)
- Use embeddings for memory retrieval

### 5.6 Event System

**Issues:**
- Only analyzed for 10% of bot-to-bot messages
- No event relationships or chains
- No event consequences tracking
- Limited event vocabulary

**Recommendations:**
- Increase event analysis frequency
- Add event chains (event A leads to event B)
- Track event consequences
- Expand event vocabulary
- Add event importance ranking

### 5.7 Integration & Influence

**Issues:**
- Mind map data is injected but may not be strongly followed
- No feedback loop (responses don't update mind map)
- Limited cross-component interactions
- No mind map visualization

**Recommendations:**
- Strengthen prompt guidance (make it more directive)
- Add feedback loops (analyze bot's own responses)
- Create cross-component interactions (emotions affect goals, etc.)
- Build mind map visualization UI
- Add mind map debugging tools

---

## 6. Data Flow & Dependencies

### 6.1 Update Frequency

- **Every Message**: Personality (if first), Emotions (heuristic), Relationships, Memories, Goals
- **Selective (10-100%)**: Emotions (LLM), Events (LLM)
- **On Response**: Mind map data injected into prompt

### 6.2 Data Dependencies

```
Personality Traits
    ↓ influences
Emotional Responses
    ↓ influences
Relationship Changes
    ↓ influences
Goal Creation
    ↓ influences
Memory Storage
    ↓ influences
Bot Responses
```

### 6.3 Storage

- All mind map data stored in `data/bots/<id>/memory.json`
- Persisted after each message processing
- Loaded when bot is accessed

---

## 7. Performance Considerations

### 7.1 Current Optimizations

- LLM analysis only for significant messages (mentions bot or from user)
- Event analysis only 10% of bot-to-bot messages
- Memory pruning (last N items only)
- Batch processing of bots (3 at a time)

### 7.2 Performance Issues

- LLM analysis is expensive (2 calls per significant message)
- No caching of interpretations
- Memory arrays grow linearly
- No lazy loading of mind map data

---

## 8. Recommendations for Enhancement

### 8.1 Immediate Improvements

1. **Expand Personality Traits**
   - Add 15+ new traits
   - Use LLM to extract traits from system prompt
   - Make traits influence each other

2. **Enhance Emotional System**
   - Add emotion decay over time
   - Implement emotion combinations
   - Make emotions influence interpretations

3. **Improve Relationship Dynamics**
   - Add relationship history timeline
   - Implement relationship decay
   - Add relationship types

4. **Strengthen Goal System**
   - Use LLM to generate goals
   - Add goal progress tracking
   - Create goal hierarchies

### 8.2 Advanced Enhancements

1. **Semantic Memory System**
   - Use embeddings for memory search
   - Implement memory consolidation
   - Add memory associations

2. **Mind Map Visualization**
   - Build UI to visualize bot's mind map
   - Show relationships as graphs
   - Display emotional state over time

3. **Feedback Loops**
   - Analyze bot's own responses
   - Update mind map based on bot behavior
   - Create self-reflection mechanisms

4. **Cross-Component Interactions**
   - Emotions affect goal priorities
   - Relationships influence emotional responses
   - Goals affect relationship building

---

## 9. Conclusion

The Mind Map System provides a solid foundation for creating dynamic, personality-driven bots. It successfully maintains emotional states, relationships, and goals that influence bot behavior. However, the system is currently **limited in depth and influence**.

**Key Strengths:**
- Multi-layered memory system
- Personality-driven behavior
- Relationship dynamics
- Emotional intelligence

**Key Weaknesses:**
- Static personality traits
- Limited emotion vocabulary
- Simple relationship scoring
- Basic goal system
- No semantic memory

**Priority Improvements:**
1. Make personality traits dynamic and evolving
2. Expand emotional system with decay and combinations
3. Enhance relationship system with history and types
4. Strengthen goal system with LLM generation
5. Add semantic memory with embeddings

With these enhancements, the Mind Map System could become a truly robust, dynamic, and influential cognitive architecture that creates deeply engaging and realistic bot personalities.

---

## Appendix: File Locations

- **Message Interpreter**: `server/orchestrator/message-interpreter.ts`
- **Mind Map Updater**: `server/orchestrator/mind-map-updater.ts`
- **Emotional/Event Analysis**: `server/orchestrator/engine.ts` (lines 1740-2034)
- **Prompt Integration**: `server/orchestrator/engine.ts` (lines 1440-1661)
- **Type Definitions**: `server/bots/types.ts`
- **UI Components**: 
  - `web/src/components/MemoryEditor.tsx` (memory viewing)
  - `web/src/components/RelationshipViewer.tsx` (relationship viewing)

---

*Report Generated: 2025-01-27*
*System Version: Current Production Build*




