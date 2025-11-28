import axios, { AxiosInstance, CancelTokenSource } from 'axios';
import { LM_STUDIO_URL } from '../config.js';
import { orchestrator } from '../websocket/index.js';
import { logger, LogCategory } from '../utils/logger.js';
import http from 'http';
import https from 'https';

export interface LMStudioModel {
  id: string;
  object: string;
  created: number;
  owned_by: string;
}

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface ChatCompletionRequest {
  model: string;
  messages: ChatMessage[];
  temperature?: number;
  max_tokens?: number;
  stream?: boolean;
}

// Circuit Breaker State
enum CircuitState {
  CLOSED = 'CLOSED',      // Normal operation
  OPEN = 'OPEN',          // Failing, reject requests
  HALF_OPEN = 'HALF_OPEN' // Testing if service recovered
}

// Circuit Breaker to prevent cascading failures
class CircuitBreaker {
  private state: CircuitState = CircuitState.CLOSED;
  private failureCount = 0;
  private successCount = 0;
  private lastFailureTime = 0;
  private readonly failureThreshold = 5; // Open after 5 failures
  private readonly successThreshold = 2; // Close after 2 successes in half-open
  private readonly timeout = 30000; // 30 seconds before trying half-open

  isOpen(): boolean {
    if (this.state === CircuitState.OPEN) {
      // Check if we should try half-open
      if (Date.now() - this.lastFailureTime > this.timeout) {
        this.state = CircuitState.HALF_OPEN;
        this.successCount = 0;
        logger.info(LogCategory.LM_STUDIO, 'Circuit breaker entering HALF_OPEN state');
        return false; // Allow one request through
      }
      return true; // Still open, reject requests
    }
    return false; // Closed or half-open, allow requests
  }

  recordSuccess(): void {
    if (this.state === CircuitState.HALF_OPEN) {
      this.successCount++;
      if (this.successCount >= this.successThreshold) {
        this.state = CircuitState.CLOSED;
        this.failureCount = 0;
        logger.info(LogCategory.LM_STUDIO, 'Circuit breaker CLOSED - service recovered');
      }
    } else if (this.state === CircuitState.CLOSED) {
      // Reset failure count on success
      this.failureCount = Math.max(0, this.failureCount - 1);
    }
  }

  recordFailure(): void {
    this.lastFailureTime = Date.now();
    if (this.state === CircuitState.HALF_OPEN) {
      // Failed during half-open, go back to open
      this.state = CircuitState.OPEN;
      this.failureCount = this.failureThreshold;
      logger.warn(LogCategory.LM_STUDIO, 'Circuit breaker OPEN - service still failing');
    } else if (this.state === CircuitState.CLOSED) {
      this.failureCount++;
      if (this.failureCount >= this.failureThreshold) {
        this.state = CircuitState.OPEN;
        logger.error(LogCategory.LM_STUDIO, 'Circuit breaker OPEN - too many failures', undefined, {
          failureCount: this.failureCount,
        });
      }
    }
  }

  reset(): void {
    this.state = CircuitState.CLOSED;
    this.failureCount = 0;
    this.successCount = 0;
    this.lastFailureTime = 0;
  }
}

// Request with metadata for stall detection and cancellation
interface QueuedRequest {
  requestFn: () => Promise<any>;
  resolve: (value: any) => void;
  reject: (error: any) => void;
  botId?: string;
  model?: string; // Track which model this request uses
  timestamp: number;
  priority: number;
  cancelToken?: CancelTokenSource;
  requestId: string; // For deduplication
}

// Create HTTP agent with keep-alive for connection pooling
const httpAgent = new http.Agent({
  keepAlive: true,
  keepAliveMsecs: 30000,
  maxSockets: 50,
  maxFreeSockets: 10,
});

const httpsAgent = new https.Agent({
  keepAlive: true,
  keepAliveMsecs: 30000,
  maxSockets: 50,
  maxFreeSockets: 10,
});

// Create axios instance with connection pooling
const axiosInstance: AxiosInstance = axios.create({
  httpAgent,
  httpsAgent,
  timeout: 60000, // 60 second timeout (reduced from 120 for faster failure detection)
  validateStatus: (status) => status < 500, // Don't throw on 4xx
});

// Advanced rate limiting queue with circuit breaker, retry logic, and request cancellation
class RequestQueue {
  private queue: QueuedRequest[] = [];
  private processing = false;
  private circuitBreaker = new CircuitBreaker();
  
  // Adaptive concurrency - starts higher for better throughput
  private maxConcurrent = 4; // Start with 4 concurrent requests
  private currentRequests = 0;
  
  // Token bucket rate limiting
  private tokens = 15; // More tokens for bursts
  private maxTokens = 15;
  private tokenRefillRate = 3; // 3 tokens/second = ~15 requests/second max
  private lastTokenRefill = Date.now();
  
  // Minimal delay between requests
  private minDelayBetweenRequests = 30; // Reduced to 30ms for faster responses
  
  private lastRequestTime = 0;
  private activeRequests = new Map<string, QueuedRequest>();
  private maxQueueSize = 100; // Increased queue size
  
  // Performance tracking
  private recentResponseTimes: number[] = [];
  private recentErrors = 0;
  private totalProcessed = 0;
  private requestDeduplication = new Map<string, Promise<any>>(); // Prevent duplicate requests
  
  // Priority levels
  static PRIORITY_HIGH = 1000;
  static PRIORITY_NORMAL = 500;
  static PRIORITY_LOW = 100;

  clear(): void {
    // Cancel all active requests
    for (const request of this.activeRequests.values()) {
      if (request.cancelToken) {
        request.cancelToken.cancel('Queue cleared');
      }
    }
    this.queue = [];
    this.activeRequests.clear();
    this.requestDeduplication.clear();
    this.circuitBreaker.reset();
  }

  // Exponential backoff with jitter
  private getBackoffDelay(attempt: number): number {
    const baseDelay = 1000; // 1 second base
    const maxDelay = 30000; // 30 seconds max
    const exponentialDelay = Math.min(baseDelay * Math.pow(2, attempt), maxDelay);
    const jitter = Math.random() * 0.3 * exponentialDelay; // 0-30% jitter
    return exponentialDelay + jitter;
  }

  // Retry logic with exponential backoff
  private async executeWithRetry<T>(
    requestFn: () => Promise<T>,
    maxRetries: number = 3,
    botId?: string
  ): Promise<T> {
    let lastError: any;
    
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        // Check circuit breaker
        if (this.circuitBreaker.isOpen()) {
          throw new Error('Circuit breaker is OPEN - service unavailable');
        }

        const result = await requestFn();
        
        // Record success
        this.circuitBreaker.recordSuccess();
        return result;
      } catch (error: any) {
        lastError = error;
        
        // Don't retry on cancellation or certain errors
        if (error.message?.includes('cancel') || 
            error.message?.includes('stopped') ||
            (error.response && error.response.status >= 400 && error.response.status < 500)) {
          this.circuitBreaker.recordFailure();
          throw error;
        }

        // Record failure
        this.circuitBreaker.recordFailure();

        // If this was the last attempt, throw
        if (attempt === maxRetries) {
          break;
        }

        // Calculate backoff delay
        const delay = this.getBackoffDelay(attempt);
        logger.debug(LogCategory.LM_STUDIO, `Request failed, retrying in ${delay}ms`, {
          botId,
          attempt: attempt + 1,
          maxRetries,
          error: error.message,
        });

        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }

    throw lastError;
  }

  async add<T>(
    requestFn: () => Promise<T>,
    botId?: string,
    priority: number = RequestQueue.PRIORITY_NORMAL,
    requestId?: string, // Optional request ID for deduplication
    model?: string // Track which model this request uses
  ): Promise<T> {
    return new Promise((resolve, reject) => {
      // Check circuit breaker first
      if (this.circuitBreaker.isOpen()) {
        reject(new Error('LM Studio service is temporarily unavailable. Please try again in a moment.'));
        return;
      }

      // Request deduplication - if same request is already in flight, return that promise
      // Generate requestId if not provided
      const dedupKey = requestId || `${botId || 'unknown'}-${Date.now()}-${Math.random()}`;
      if (this.requestDeduplication.has(dedupKey)) {
        logger.debug(LogCategory.LM_STUDIO, 'Deduplicating request', { botId, requestId: dedupKey });
        return this.requestDeduplication.get(dedupKey)!.then(resolve).catch(reject);
      }

      this.refillTokens();
      
      if (this.queue.length >= this.maxQueueSize) {
        if (priority >= RequestQueue.PRIORITY_HIGH) {
          // High priority requests wait and retry
          const checkAndAdd = () => {
            if (this.queue.length < this.maxQueueSize) {
              this.addRequest(requestFn, resolve, reject, botId, priority, dedupKey, model);
            } else {
              setTimeout(checkAndAdd, 200);
            }
          };
          setTimeout(checkAndAdd, 200);
          return;
        } else {
          reject(new Error('Request queue is full. Please try again later.'));
          return;
        }
      }

      this.addRequest(requestFn, resolve, reject, botId, priority, dedupKey, model);
    });
  }

  private addRequest<T>(
    requestFn: () => Promise<T>,
    resolve: (value: T) => void,
    reject: (error: any) => void,
    botId: string | undefined,
    priority: number,
    requestId: string,
    model?: string
  ): void {
    const cancelToken = axios.CancelToken.source();
    
    const queuedRequest: QueuedRequest = {
      requestFn: async () => {
        // Wrap in retry logic
        const promise = this.executeWithRetry(
          async () => {
            // Check if cancelled
            if (cancelToken.token.reason) {
              throw new Error('Request cancelled');
            }
            return await requestFn();
          },
          3, // 3 retries
          botId
        );
        
        // Store in deduplication map
        this.requestDeduplication.set(requestId, promise);
        
        // Clean up after completion
        promise.finally(() => {
          this.requestDeduplication.delete(requestId);
        });
        
        return promise;
      },
      resolve,
      reject,
      botId,
      model, // Track which model this request uses
      timestamp: Date.now(),
      priority,
      cancelToken,
      requestId,
    };

    this.queue.push(queuedRequest);
    
    // Sort by priority, then timestamp
    this.queue.sort((a, b) => {
      if (b.priority !== a.priority) {
        return b.priority - a.priority;
      }
      return a.timestamp - b.timestamp;
    });
    
    this.process();
  }

  private refillTokens(): void {
    const now = Date.now();
    const timePassed = now - this.lastTokenRefill;
    const tokensToAdd = Math.floor((timePassed / 1000) * this.tokenRefillRate);
    
    if (tokensToAdd > 0) {
      this.tokens = Math.min(this.maxTokens, this.tokens + tokensToAdd);
      this.lastTokenRefill = now;
    }
  }

  prioritizeStalledBot(botId: string): boolean {
    const requestIndex = this.queue.findIndex(req => req.botId === botId);
    if (requestIndex === -1) {
      return false;
    }

    const request = this.queue[requestIndex];
    
    if (this.activeRequests.has(botId)) {
      return false;
    }

    request.priority = RequestQueue.PRIORITY_HIGH;
    
    this.queue.sort((a, b) => {
      if (b.priority !== a.priority) {
        return b.priority - a.priority;
      }
      return a.timestamp - b.timestamp;
    });
    
    return true;
  }

  // Cancel requests for a specific bot
  cancelBotRequests(botId: string): void {
    // Cancel queued requests
    const queuedRequests = this.queue.filter(req => req.botId === botId);
    for (const request of queuedRequests) {
      if (request.cancelToken) {
        request.cancelToken.cancel('Bot disabled');
      }
      request.reject(new Error('Request cancelled - bot disabled'));
    }
    this.queue = this.queue.filter(req => req.botId !== botId);
    
    // Cancel active requests
    const activeRequest = this.activeRequests.get(botId);
    if (activeRequest && activeRequest.cancelToken) {
      activeRequest.cancelToken.cancel('Bot disabled');
    }
  }

  // Cancel requests for a specific model
  cancelModelRequests(modelName: string): void {
    logger.info(LogCategory.LM_STUDIO, `Cancelling all requests for model: ${modelName}`, {
      model: modelName,
    });

    // Cancel queued requests for this model
    const queuedRequests = this.queue.filter(req => req.model === modelName);
    let cancelledCount = 0;
    for (const request of queuedRequests) {
      if (request.cancelToken) {
        request.cancelToken.cancel('Model unloading');
        cancelledCount++;
      }
      request.reject(new Error('Request cancelled - model unloading'));
    }
    this.queue = this.queue.filter(req => req.model !== modelName);
    
    // Cancel active requests for this model
    for (const [botId, request] of this.activeRequests.entries()) {
      if (request.model === modelName && request.cancelToken) {
        request.cancelToken.cancel('Model unloading');
        this.activeRequests.delete(botId);
        cancelledCount++;
      }
    }

    logger.info(LogCategory.LM_STUDIO, `Cancelled ${cancelledCount} request(s) for model ${modelName}`, {
      model: modelName,
      cancelledCount,
    });
  }

  private adjustConcurrency(): void {
    if (this.recentResponseTimes.length > 20) {
      this.recentResponseTimes.shift();
    }

    const errorRate = this.recentErrors / Math.max(1, this.totalProcessed);
    const avgResponseTime = this.recentResponseTimes.length > 0
      ? this.recentResponseTimes.reduce((a, b) => a + b, 0) / this.recentResponseTimes.length
      : 0;

    // More aggressive concurrency adjustment
    if (errorRate > 0.25 || avgResponseTime > 25000) {
      this.maxConcurrent = Math.max(2, this.maxConcurrent - 1);
      logger.warn(LogCategory.LM_STUDIO, 'Reducing concurrency', undefined, {
        maxConcurrent: this.maxConcurrent,
        errorRate,
        avgResponseTime,
      });
    } else if (errorRate < 0.05 && avgResponseTime < 8000 && this.maxConcurrent < 6) {
      this.maxConcurrent = Math.min(6, this.maxConcurrent + 1);
      logger.info(LogCategory.LM_STUDIO, 'Increasing concurrency', {
        maxConcurrent: this.maxConcurrent,
        errorRate,
        avgResponseTime,
      });
    }
  }

  getActiveBotIds(): string[] {
    return Array.from(this.activeRequests.keys());
  }

  private async process(): Promise<void> {
    if (this.processing || this.queue.length === 0) {
      return;
    }

    this.processing = true;

    while (this.queue.length > 0) {
      // Wait if at max concurrency
      while (this.currentRequests >= this.maxConcurrent) {
        await new Promise(resolve => setTimeout(resolve, 25)); // Check more frequently
      }

      this.refillTokens();
      
      const queuedRequest = this.queue[0];
      
      // Check circuit breaker
      if (this.circuitBreaker.isOpen()) {
        // Wait a bit before checking again
        await new Promise(resolve => setTimeout(resolve, 1000));
        continue;
      }
      
      // Token bucket check (high priority bypasses)
      if (this.tokens < 1 && queuedRequest && queuedRequest.priority < RequestQueue.PRIORITY_HIGH) {
        await new Promise(resolve => setTimeout(resolve, 50));
        this.refillTokens();
        if (this.tokens < 1 && queuedRequest && queuedRequest.priority < RequestQueue.PRIORITY_HIGH) {
          continue;
        }
      }

      // Minimal delay (high priority bypasses)
      if (queuedRequest && queuedRequest.priority < RequestQueue.PRIORITY_HIGH) {
        const timeSinceLastRequest = Date.now() - this.lastRequestTime;
        if (timeSinceLastRequest < this.minDelayBetweenRequests) {
          await new Promise(resolve => setTimeout(resolve, this.minDelayBetweenRequests - timeSinceLastRequest));
        }
      }

      const request = this.queue.shift();
      if (!request) continue;

      // Consume token
      this.tokens = Math.max(0, this.tokens - 1);
      
      this.currentRequests++;
      this.lastRequestTime = Date.now();
      const requestStartTime = Date.now();
      
      if (request.botId) {
        this.activeRequests.set(request.botId, request);
      }
      
      logger.debug(LogCategory.LM_STUDIO, 'Processing request', {
        botId: request.botId,
        priority: request.priority,
        queueSize: this.queue.length,
        currentRequests: this.currentRequests,
        waitTime: Date.now() - request.timestamp,
      });
      
      // Execute request
      request.requestFn()
        .then((result) => {
          const responseTime = Date.now() - requestStartTime;
          this.recentResponseTimes.push(responseTime);
          this.totalProcessed++;
          
          if (this.totalProcessed % 10 === 0) {
            this.adjustConcurrency();
          }
          
          request.resolve(result);
        })
        .catch((error) => {
          const responseTime = Date.now() - requestStartTime;
          this.recentResponseTimes.push(responseTime);
          this.recentErrors++;
          this.totalProcessed++;
          
          this.adjustConcurrency();
          
          // Don't log cancellation errors
          if (!error.message?.includes('cancel') && !error.message?.includes('cancelled')) {
            logger.warn(LogCategory.LM_STUDIO, 'Request failed', error, {
              botId: request.botId,
              errorRate: this.recentErrors / this.totalProcessed,
            });
          }
          
          request.reject(error);
        })
        .finally(() => {
          this.currentRequests--;
          if (request.botId) {
            this.activeRequests.delete(request.botId);
          }
          this.process();
        });
    }

    this.processing = false;
  }
}

const requestQueue = new RequestQueue();

export const RequestQueuePriorities = {
  HIGH: RequestQueue.PRIORITY_HIGH,
  NORMAL: RequestQueue.PRIORITY_NORMAL,
  LOW: RequestQueue.PRIORITY_LOW,
};

export function clearRequestQueue(): void {
  requestQueue.clear();
}

export function prioritizeStalledBot(botId: string): boolean {
  return requestQueue.prioritizeStalledBot(botId);
}

export function getActiveBotIds(): string[] {
  return requestQueue.getActiveBotIds();
}

export function cancelBotRequests(botId: string): void {
  requestQueue.cancelBotRequests(botId);
}

export function cancelModelRequests(modelName: string): void {
  requestQueue.cancelModelRequests(modelName);
}

export async function checkLMStudioStatus(): Promise<{ available: boolean; error?: string }> {
  try {
    const response = await axiosInstance.get(`${LM_STUDIO_URL}/v1/models`, {
      timeout: 5000,
    });
    return { available: true };
  } catch (error: any) {
    if (error.code === 'ECONNREFUSED' || error.code === 'ENOTFOUND') {
      return { available: false, error: 'LM Studio server is not running or not reachable' };
    }
    return { available: false, error: error.message || 'Unknown error' };
  }
}

export async function getModels(): Promise<LMStudioModel[]> {
  try {
    const response = await axiosInstance.get(`${LM_STUDIO_URL}/v1/models`, {
      timeout: 10000,
    });
    
    if (Array.isArray(response.data)) {
      return response.data;
    } else if (response.data && Array.isArray(response.data.data)) {
      return response.data.data;
    } else if (response.data && response.data.models && Array.isArray(response.data.models)) {
      return response.data.models;
    }
    return [];
  } catch (error: any) {
    if (error.code !== 'ECONNREFUSED' && error.code !== 'ENOTFOUND' && error.code !== 'ETIMEDOUT') {
      logger.error(LogCategory.LM_STUDIO, 'Error fetching models', error);
    }
    
    if (error.code === 'ECONNREFUSED' || error.code === 'ENOTFOUND' || error.code === 'ETIMEDOUT') {
      const connectionError = new Error('Cannot connect to LM Studio. Make sure it is running on http://127.0.0.1:1234');
      (connectionError as any).code = error.code;
      throw connectionError;
    }
    if (error.response) {
      throw new Error(`LM Studio returned error: ${error.response.status} - ${JSON.stringify(error.response.data)}`);
    }
    throw new Error(`Failed to fetch models: ${error.message}`);
  }
}

export async function chatCompletion(
  model: string,
  messages: ChatMessage[],
  temperature: number = 0.7,
  max_tokens: number = 2000,
  botId?: string,
  priority: number = RequestQueue.PRIORITY_NORMAL
): Promise<string> {
  // Check orchestrator state
  let orchestratorState;
  try {
    orchestratorState = (orchestrator as any).getState();
    if (!orchestratorState || !orchestratorState.isRunning) {
      throw new Error('Orchestrator is stopped. Please start the orchestrator to enable LM Studio API calls.');
    }
  } catch (error: any) {
    if (error.message && error.message.includes('stopped')) {
      throw error;
    }
  }

  // Create request ID for deduplication (based on content hash)
  // IMPORTANT: Include the full message content to ensure analysis requests don't collide with conversation requests
  // Analysis requests have different prompts (they ask for JSON), so they should have different IDs
  // Check if this is an analysis request by looking for analysis-specific prompts
  const isAnalysisRequest = messages.some(msg => 
    msg.content.includes('Respond ONLY with a JSON') ||
    msg.content.includes('hasFeeling') ||
    msg.content.includes('isEvent') ||
    msg.content.includes('Analyze the emotional impact') ||
    msg.content.includes('Analyze if this is a significant event')
  );
  
  const contentHash = JSON.stringify({ model, messages, isAnalysis: isAnalysisRequest }); // Include analysis flag
  const requestId = `${botId || 'unknown'}-${isAnalysisRequest ? 'analysis-' : 'conv-'}${Buffer.from(contentHash).toString('base64').slice(0, 24)}`;

  return requestQueue.add(async () => {
    // Double-check orchestrator state
    try {
      const currentState = (orchestrator as any).getState();
      if (!currentState || !currentState.isRunning) {
        throw new Error('Orchestrator was stopped. LM Studio API call cancelled.');
      }
    } catch (error: any) {
      if (error.message && error.message.includes('stopped')) {
        throw error;
      }
    }

    try {
      const response = await axiosInstance.post(
        `${LM_STUDIO_URL}/v1/chat/completions`,
        {
          model,
          messages,
          temperature,
          max_tokens,
          stream: false,
        },
        {
          timeout: 60000, // 60 seconds
        }
      );

      const content = response.data.choices[0]?.message?.content || '';
      
      if (!content || content.trim().length === 0) {
        throw new Error('LM Studio returned empty response');
      }
      
      return content;
    } catch (error: any) {
      const errorCode = error.code;
      const isConnectionError = errorCode === 'ECONNREFUSED' || 
                               errorCode === 'ENOTFOUND' || 
                               errorCode === 'ETIMEDOUT' ||
                               errorCode === 'ECONNRESET' ||
                               error.message?.includes('socket hang up') ||
                               error.message?.includes('timeout');
      
      // Don't log connection errors as errors - they're expected during startup
      if (!isConnectionError) {
        logger.error(LogCategory.LM_STUDIO, 'LM Studio chat completion failed', error, {
          model,
          messageCount: messages.length,
          botId,
          errorCode,
        });
      }
      
      const apiError = new Error(`LM Studio API error: ${error.message}`);
      (apiError as any).code = errorCode;
      (apiError as any).isConnectionError = isConnectionError;
      throw apiError;
    }
  }, botId, priority, requestId, model); // Pass model to track which model is being used
}
