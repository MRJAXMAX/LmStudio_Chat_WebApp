import type { Message } from '../bots/types.js';
import type { MessageInterpretation } from '../bots/types.js';

/**
 * STEP 1: Interpret Player Message
 * Determines the meaning and intent of a message using heuristics and pattern matching
 */
export function interpretMessage(message: Message, botName: string): MessageInterpretation {
  const content = message.content.toLowerCase();
  const words = content.split(/\s+/);
  
  // Check if message is directed at the bot
  const botNameLower = botName.toLowerCase();
  const directedAtBot = content.includes(botNameLower) || 
                        content.includes(`@${botNameLower}`) ||
                        words.some(word => word.length > 2 && botNameLower.includes(word));

  // Keywords for different intents
  const friendlyKeywords = ['hello', 'hi', 'hey', 'thanks', 'thank you', 'please', 'help', 'nice', 'good', 'great', 'awesome', 'love', 'appreciate'];
  const rudeKeywords = ['hate', 'stupid', 'idiot', 'dumb', 'suck', 'terrible', 'awful', 'bad', 'worst', 'disgusting', 'pathetic'];
  const threateningKeywords = ['kill', 'hurt', 'attack', 'destroy', 'threat', 'danger', 'violence', 'fight'];
  const complimentingKeywords = ['beautiful', 'smart', 'clever', 'amazing', 'wonderful', 'brilliant', 'talented', 'impressive', 'excellent'];
  const askingKeywords = ['what', 'how', 'why', 'when', 'where', 'who', '?', 'can you', 'will you', 'do you', 'are you'];
  const tradingKeywords = ['buy', 'sell', 'trade', 'price', 'cost', 'deal', 'offer', 'money', 'gold', 'coin', 'currency'];

  // Count keyword matches
  const friendlyCount = friendlyKeywords.filter(kw => content.includes(kw)).length;
  const rudeCount = rudeKeywords.filter(kw => content.includes(kw)).length;
  const threateningCount = threateningKeywords.filter(kw => content.includes(kw)).length;
  const complimentingCount = complimentingKeywords.filter(kw => content.includes(kw)).length;
  const askingCount = askingKeywords.filter(kw => content.includes(kw)).length;
  const tradingCount = tradingKeywords.filter(kw => content.includes(kw)).length;

  // Determine intent based on keyword counts and patterns
  let intent: MessageInterpretation['intent'] = 'neutral';
  let tone: MessageInterpretation['tone'] = 'neutral';
  let emotionalImpact: MessageInterpretation['emotionalImpact'] = 'none';

  if (threateningCount > 0) {
    intent = 'threatening';
    tone = 'negative';
    emotionalImpact = 'high';
  } else if (rudeCount > 0) {
    intent = 'rude';
    tone = 'negative';
    emotionalImpact = rudeCount >= 2 ? 'high' : 'medium';
  } else if (complimentingCount > 0) {
    intent = 'complimenting';
    tone = 'positive';
    emotionalImpact = complimentingCount >= 2 ? 'high' : 'medium';
  } else if (friendlyCount > 0) {
    intent = 'friendly';
    tone = 'positive';
    emotionalImpact = friendlyCount >= 2 ? 'medium' : 'low';
  } else if (tradingCount > 0) {
    intent = 'trading';
    tone = 'neutral';
    emotionalImpact = 'low';
  } else if (askingCount > 0) {
    intent = 'asking';
    tone = 'neutral';
    emotionalImpact = 'low';
  }

  // Check for question marks
  if (content.includes('?') && intent === 'neutral') {
    intent = 'asking';
  }

  // Determine emotional impact level
  if (emotionalImpact === 'none' && (directedAtBot || tone !== 'neutral')) {
    emotionalImpact = 'low';
  }

  // Extract relevant keywords
  const allKeywords = [
    ...friendlyKeywords,
    ...rudeKeywords,
    ...threateningKeywords,
    ...complimentingKeywords,
    ...askingKeywords,
    ...tradingKeywords,
  ];
  const foundKeywords = allKeywords.filter(kw => content.includes(kw));

  return {
    intent,
    tone,
    directedAtBot,
    emotionalImpact,
    keywords: foundKeywords,
  };
}






