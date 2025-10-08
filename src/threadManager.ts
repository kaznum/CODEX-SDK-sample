import { randomUUID } from 'node:crypto';
import type { Thread as CodexThread } from '@openai/codex-sdk';
import { startThread as startCodexThread, resumeThread as resumeCodexThread } from './codexClient.js';

export type MessageRole = 'user' | 'assistant';

export interface ThreadMessage {
  role: MessageRole;
  content: string;
  timestamp: Date;
}

export interface ManagedThread {
  id: string;
  remoteId: string | null;
  codexThread: CodexThread;
  messages: ThreadMessage[];
  createdAt: Date;
  updatedAt: Date;
}

export class ThreadManager {
  private threads = new Map<string, ManagedThread>();
  private activeThreadId: string;

  constructor() {
    const record = this.createThread();
    this.activeThreadId = record.id;
  }

  private registerThread(codexThread: CodexThread): ManagedThread {
    const id = randomUUID();
    const record: ManagedThread = {
      id,
      remoteId: codexThread.id,
      codexThread,
      messages: [],
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.threads.set(id, record);
    return record;
  }

  public createThread(): ManagedThread {
    const codexThread = startCodexThread();
    const record = this.registerThread(codexThread);
    this.activeThreadId = record.id;
    return record;
  }

  public resumeThread(id: string): ManagedThread {
    const thread = this.threads.get(id);
    if (!thread) {
      throw new Error(`Thread ${id} does not exist.`);
    }
    this.activeThreadId = id;
    return thread;
  }

  public resumeRemoteThread(remoteId: string): ManagedThread {
    const codexThread = resumeCodexThread(remoteId);
    const record = this.registerThread(codexThread);
    record.remoteId = remoteId;
    this.activeThreadId = record.id;
    return record;
  }

  public getActiveThreadId(): string {
    return this.activeThreadId;
  }

  public listThreads(): ManagedThread[] {
    return Array.from(this.threads.values()).sort(
      (a, b) => b.updatedAt.getTime() - a.updatedAt.getTime()
    );
  }

  public addMessage(threadId: string, role: MessageRole, content: string): ThreadMessage {
    const thread = this.threads.get(threadId);
    if (!thread) {
      throw new Error(`Thread ${threadId} does not exist.`);
    }

    const message: ThreadMessage = {
      role,
      content,
      timestamp: new Date()
    };

    thread.messages.push(message);
    thread.updatedAt = new Date();
    return message;
  }

  public getThread(threadId: string): ManagedThread {
    const thread = this.threads.get(threadId);
    if (!thread) {
      throw new Error(`Thread ${threadId} does not exist.`);
    }
    return thread;
  }

  public syncRemoteId(threadId: string): void {
    const record = this.threads.get(threadId);
    if (!record) {
      throw new Error(`Thread ${threadId} does not exist.`);
    }
    record.remoteId = record.codexThread.id ?? record.remoteId;
  }

  public getMessages(threadId: string): ThreadMessage[] {
    const thread = this.threads.get(threadId);
    if (!thread) {
      throw new Error(`Thread ${threadId} does not exist.`);
    }
    return thread.messages;
  }
}
