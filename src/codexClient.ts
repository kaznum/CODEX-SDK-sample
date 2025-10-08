import { Codex, Thread, type RunResult } from '@openai/codex-sdk';
import chalk from 'chalk';
import { env } from './env.js';

const codex = new Codex({
  apiKey: env.apiKey,
  baseUrl: env.baseURL
});

export type CodexThread = Thread;

export function startThread(): Thread {
  return codex.startThread({
    model: env.model
  });
}

export function resumeThread(threadId: string): Thread {
  return codex.resumeThread(threadId, {
    model: env.model
  });
}

export async function runThread(thread: Thread, input: string): Promise<RunResult> {
  if (!input.trim()) {
    throw new Error('Cannot run Codex thread with empty input.');
  }
  return thread.run(input);
}

export function formatCodexError(error: unknown): string {
  if (error instanceof Error) {
    return chalk.red(error.message);
  }
  return chalk.red('An unknown error occurred while communicating with Codex.');
}
