/**
 * Centralized logging utility with error tracking, file persistence, and automatic error detection
 */

import { writeFile, appendFile, mkdir, readFile } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';

export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
  CRITICAL = 4,
}

export enum LogCategory {
  SERVER = 'SERVER',
  WEBSOCKET = 'WEBSOCKET',
  ORCHESTRATOR = 'ORCHESTRATOR',
  API = 'API',
  BOT = 'BOT',
  LM_STUDIO = 'LM_STUDIO',
  MEMORY = 'MEMORY',
  MIND_MAP = 'MIND_MAP',
  DATABASE = 'DATABASE',
  UNKNOWN = 'UNKNOWN',
}

export interface LogEntry {
  timestamp: string;
  level: LogLevel;
  category: LogCategory;
  message: string;
  error?: {
    message: string;
    name: string;
    stack?: string;
  };
  context?: Record<string, any>;
  stack?: string;
  id: string; // Unique ID for each log entry
}

interface ErrorPattern {
  pattern: RegExp;
  category: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  suggestedFix?: string;
}

class Logger {
  private logs: LogEntry[] = [];
  private maxLogs = 1000; // Keep last 1000 logs in memory
  private minLevel: LogLevel = LogLevel.DEBUG;
  private logDir: string;
  private errorLogFile: string;
  private currentLogFile: string;
  private errorPatterns: ErrorPattern[] = [];

  constructor() {
    // Set log directory
    this.logDir = join(process.cwd(), 'logs');
    this.errorLogFile = join(this.logDir, 'errors.jsonl');
    this.currentLogFile = join(this.logDir, `app-${new Date().toISOString().split('T')[0]}.log`);
    
    // Initialize log directory
    this.initializeLogDirectory();
    
    // Initialize error patterns for automatic detection
    this.initializeErrorPatterns();
  }

  private async initializeLogDirectory(): Promise<void> {
    try {
      if (!existsSync(this.logDir)) {
        await mkdir(this.logDir, { recursive: true });
      }
    } catch (error) {
      // Fallback to console if directory creation fails
      console.error('Failed to create log directory:', error);
    }
  }

  private initializeErrorPatterns(): void {
    this.errorPatterns = [
      {
        pattern: /ECONNREFUSED|Connection refused/i,
        category: 'Connection Error',
        severity: 'high',
        description: 'Failed to connect to external service',
        suggestedFix: 'Check if the service is running and accessible',
      },
      {
        pattern: /EADDRINUSE|Port.*already in use/i,
        category: 'Port Conflict',
        severity: 'critical',
        description: 'Port is already in use',
        suggestedFix: 'Stop the process using the port or change the port number',
      },
      {
        pattern: /ENOENT|no such file or directory/i,
        category: 'File System Error',
        severity: 'medium',
        description: 'File or directory not found',
        suggestedFix: 'Check if the file/directory exists and permissions are correct',
      },
      {
        pattern: /timeout|ETIMEDOUT/i,
        category: 'Timeout Error',
        severity: 'high',
        description: 'Operation timed out',
        suggestedFix: 'Increase timeout or check network connectivity',
      },
      {
        pattern: /WebSocket.*closed|WebSocket.*failed/i,
        category: 'WebSocket Error',
        severity: 'high',
        description: 'WebSocket connection issue',
        suggestedFix: 'Check WebSocket server status and network connectivity',
      },
      {
        pattern: /JSON.*parse|SyntaxError/i,
        category: 'Parse Error',
        severity: 'medium',
        description: 'Failed to parse JSON',
        suggestedFix: 'Check JSON format and validate data',
      },
      {
        pattern: /Cannot read property|undefined is not a function/i,
        category: 'Runtime Error',
        severity: 'high',
        description: 'Runtime error - undefined property or function',
        suggestedFix: 'Check for null/undefined values and function definitions',
      },
      {
        pattern: /Memory|heap|out of memory/i,
        category: 'Memory Error',
        severity: 'critical',
        description: 'Memory-related error',
        suggestedFix: 'Check memory usage and consider increasing Node.js memory limit',
      },
      {
        pattern: /LM Studio|1234|lmstudio/i,
        category: 'LM Studio Error',
        severity: 'high',
        description: 'LM Studio connection or API error',
        suggestedFix: 'Ensure LM Studio is running on port 1234 with a model loaded',
      },
      {
        pattern: /orchestrator|bot.*error/i,
        category: 'Orchestrator Error',
        severity: 'high',
        description: 'Orchestrator or bot operation error',
        suggestedFix: 'Check orchestrator state and bot configurations',
      },
    ];
  }

  setMinLevel(level: LogLevel): void {
    this.minLevel = level;
  }

  private shouldLog(level: LogLevel): boolean {
    return level >= this.minLevel;
  }

  private detectErrorPattern(message: string, error?: Error): ErrorPattern | null {
    const searchText = `${message} ${error?.message || ''} ${error?.stack || ''}`;
    for (const pattern of this.errorPatterns) {
      if (pattern.pattern.test(searchText)) {
        return pattern;
      }
    }
    return null;
  }

  private formatMessage(level: LogLevel, category: LogCategory, message: string, error?: Error, context?: Record<string, any>): string {
    const timestamp = new Date().toISOString();
    const levelStr = LogLevel[level];
    const contextStr = context ? ` | Context: ${JSON.stringify(context)}` : '';
    const errorStr = error ? ` | Error: ${error.message}` : '';
    const stackStr = error?.stack ? ` | Stack: ${error.stack.split('\n').slice(0, 3).join(' -> ')}` : '';
    
    return `[${timestamp}] [${levelStr}] [${category}] ${message}${errorStr}${contextStr}${stackStr}`;
  }

  private async log(level: LogLevel, category: LogCategory, message: string, error?: Error, context?: Record<string, any>): Promise<void> {
    if (!this.shouldLog(level)) {
      return;
    }

    const logId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const entry: LogEntry = {
      id: logId,
      timestamp: new Date().toISOString(),
      level,
      category,
      message,
      error: error ? {
        message: error.message,
        name: error.name,
        stack: error.stack,
      } : undefined,
      context,
      stack: error?.stack,
    };

    // Detect error patterns for automatic debugging
    const detectedPattern = level >= LogLevel.ERROR ? this.detectErrorPattern(message, error) : null;
    if (detectedPattern) {
      entry.context = {
        ...entry.context,
        detectedError: {
          category: detectedPattern.category,
          severity: detectedPattern.severity,
          description: detectedPattern.description,
          suggestedFix: detectedPattern.suggestedFix,
        },
      };
    }

    // Add to in-memory log
    this.logs.push(entry);
    if (this.logs.length > this.maxLogs) {
      this.logs.shift();
    }

    // Format and output to console
    const formatted = this.formatMessage(level, category, message, error, context);
    
    switch (level) {
      case LogLevel.DEBUG:
        console.debug(formatted);
        break;
      case LogLevel.INFO:
        console.info(formatted);
        break;
      case LogLevel.WARN:
        console.warn(formatted);
        break;
      case LogLevel.ERROR:
        console.error(formatted);
        break;
      case LogLevel.CRITICAL:
        console.error(`🚨 CRITICAL: ${formatted}`);
        break;
    }

    // Write to file asynchronously (don't await to avoid blocking)
    this.writeToFile(entry, formatted).catch(err => {
      console.error('Failed to write log to file:', err);
    });

    // For errors and critical, also write to error log
    if (level >= LogLevel.ERROR) {
      this.writeToErrorLog(entry).catch(err => {
        console.error('Failed to write error log:', err);
      });
    }

    // For critical errors, also log to stderr
    if (level === LogLevel.CRITICAL) {
      process.stderr.write(`CRITICAL ERROR: ${formatted}\n`);
    }
  }

  private async writeToFile(entry: LogEntry, formatted: string): Promise<void> {
    try {
      const logLine = `${formatted}\n`;
      await appendFile(this.currentLogFile, logLine, 'utf8');
    } catch (error) {
      // Silently fail - don't break the app if logging fails
    }
  }

  private async writeToErrorLog(entry: LogEntry): Promise<void> {
    try {
      const errorLine = JSON.stringify(entry) + '\n';
      await appendFile(this.errorLogFile, errorLine, 'utf8');
    } catch (error) {
      // Silently fail
    }
  }

  debug(category: LogCategory, message: string, context?: Record<string, any>): void {
    this.log(LogLevel.DEBUG, category, message, undefined, context).catch(() => {});
  }

  info(category: LogCategory, message: string, context?: Record<string, any>): void {
    this.log(LogLevel.INFO, category, message, undefined, context).catch(() => {});
  }

  warn(category: LogCategory, message: string, error?: Error, context?: Record<string, any>): void {
    this.log(LogLevel.WARN, category, message, error, context).catch(() => {});
  }

  error(category: LogCategory, message: string, error?: Error, context?: Record<string, any>): void {
    this.log(LogLevel.ERROR, category, message, error, context).catch(() => {});
  }

  critical(category: LogCategory, message: string, error?: Error, context?: Record<string, any>): void {
    this.log(LogLevel.CRITICAL, category, message, error, context).catch(() => {});
  }

  // Get recent logs (for debugging/API)
  getLogs(level?: LogLevel, category?: LogCategory, limit: number = 100): LogEntry[] {
    let filtered = this.logs;

    if (level !== undefined) {
      filtered = filtered.filter(log => log.level >= level);
    }

    if (category !== undefined) {
      filtered = filtered.filter(log => log.category === category);
    }

    return filtered.slice(-limit);
  }

  // Get error statistics
  getErrorStats(): { total: number; byCategory: Record<string, number>; byLevel: Record<string, number>; recentErrors: LogEntry[] } {
    const errors = this.logs.filter(log => log.level >= LogLevel.ERROR);
    const byCategory: Record<string, number> = {};
    const byLevel: Record<string, number> = {};

    errors.forEach(error => {
      byCategory[error.category] = (byCategory[error.category] || 0) + 1;
      byLevel[LogLevel[error.level]] = (byLevel[LogLevel[error.level]] || 0) + 1;
    });

    return {
      total: errors.length,
      byCategory,
      byLevel,
      recentErrors: errors.slice(-20), // Last 20 errors
    };
  }

  // Get error log file path
  getErrorLogPath(): string {
    return this.errorLogFile;
  }

  // Read error logs from file
  async readErrorLogs(limit: number = 100): Promise<LogEntry[]> {
    try {
      if (!existsSync(this.errorLogFile)) {
        return [];
      }

      const content = await readFile(this.errorLogFile, 'utf8');
      const lines = content.trim().split('\n').filter(line => line.trim());
      const entries: LogEntry[] = [];

      // Read from end (most recent first)
      for (let i = lines.length - 1; i >= 0 && entries.length < limit; i--) {
        try {
          const entry = JSON.parse(lines[i]) as LogEntry;
          entries.push(entry);
        } catch (e) {
          // Skip invalid JSON lines
        }
      }

      return entries.reverse(); // Return in chronological order
    } catch (error) {
      return [];
    }
  }

  // Get analysis of recent errors for debugging
  async getErrorAnalysis(): Promise<{
    summary: {
      totalErrors: number;
      criticalErrors: number;
      recentErrorCount: number;
    };
    patterns: Array<{
      pattern: string;
      count: number;
      severity: string;
      suggestedFix: string;
    }>;
    recentErrors: LogEntry[];
    recommendations: string[];
  }> {
    const errors = this.logs.filter(log => log.level >= LogLevel.ERROR);
    const recentErrors = errors.slice(-50);
    
    // Count error patterns
    const patternCounts = new Map<string, { count: number; severity: string; fix: string }>();
    
    recentErrors.forEach(entry => {
      const detected = entry.context?.detectedError;
      if (detected) {
        const key = detected.category;
        const existing = patternCounts.get(key) || { count: 0, severity: detected.severity, fix: detected.suggestedFix || '' };
        existing.count++;
        patternCounts.set(key, existing);
      }
    });

    const patterns = Array.from(patternCounts.entries()).map(([pattern, data]) => ({
      pattern,
      count: data.count,
      severity: data.severity,
      suggestedFix: data.fix,
    })).sort((a, b) => b.count - a.count);

    // Generate recommendations
    const recommendations: string[] = [];
    if (errors.length > 100) {
      recommendations.push('High error rate detected. Consider reviewing system health.');
    }
    if (errors.some(e => e.level === LogLevel.CRITICAL)) {
      recommendations.push('Critical errors detected. Immediate attention required.');
    }
    if (patterns.some(p => p.pattern.includes('Connection'))) {
      recommendations.push('Connection errors detected. Check network connectivity and service availability.');
    }
    if (patterns.some(p => p.pattern.includes('LM Studio'))) {
      recommendations.push('LM Studio errors detected. Ensure LM Studio is running with a model loaded.');
    }

    return {
      summary: {
        totalErrors: errors.length,
        criticalErrors: errors.filter(e => e.level === LogLevel.CRITICAL).length,
        recentErrorCount: recentErrors.length,
      },
      patterns,
      recentErrors: recentErrors.slice(-10),
      recommendations,
    };
  }

  // Clear logs
  clear(): void {
    this.logs = [];
  }
}

// Export singleton instance
export const logger = new Logger();

// Set default log level based on environment
if (process.env.NODE_ENV === 'production') {
  logger.setMinLevel(LogLevel.INFO);
} else {
  logger.setMinLevel(LogLevel.DEBUG);
}

