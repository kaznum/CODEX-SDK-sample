import chalk from 'chalk';
import { createInterface } from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { env } from './env.js';
import { ThreadManager } from './threadManager.js';
import { formatCodexError, runThread } from './codexClient.js';

const HELP_TEXT = `
Commands:
  /newthread           Start a brand new thread and make it active.
  /resume <thread-id>  Resume a previous thread by ID.
  /list                Show available thread IDs.
  /help                Display this help message.
  /exit                Quit the application.
`;

async function main() {
  console.log(chalk.cyanBright('Codex SDK Threaded CLI Sample'));
  console.log(`Model: ${env.model}`);
  const manager = new ThreadManager();
  console.log(chalk.green(`Created initial thread: ${manager.getActiveThreadId()}`));
  console.log(HELP_TEXT.trim());

  const rl = createInterface({
    input,
    output,
    terminal: true,
    historySize: 100
  });

  const close = () => {
    rl.close();
    process.exit(0);
  };

  process.on('SIGINT', () => {
    console.log(chalk.yellow('\nReceived SIGINT. Exiting...'));
    close();
  });

  while (true) {
    const threadId = manager.getActiveThreadId();
    const line = await rl.question(chalk.magentaBright(`[${threadId}]> `));
    const trimmed = line.trim();

    if (!trimmed) {
      continue;
    }

    if (trimmed === '/exit') {
      break;
    }

    if (trimmed === '/help') {
      console.log(HELP_TEXT.trim());
      continue;
    }

    if (trimmed === '/list') {
      const threads = manager.listThreads();
      console.log(chalk.blueBright('Active threads:'));
      threads.forEach((thread) => {
        const isActive = thread.id === manager.getActiveThreadId();
        const remoteSuffix = thread.remoteId ? ` | remote: ${thread.remoteId}` : '';
        console.log(
          `${isActive ? '*' : ' '} ${thread.id}${remoteSuffix} (updated ${thread.updatedAt.toLocaleTimeString()})`
        );
      });
      continue;
    }

    if (trimmed === '/newthread') {
      const record = manager.createThread();
      console.log(
        chalk.green(
          `Started new thread ${record.id}${record.remoteId ? ` (remote: ${record.remoteId})` : ''}.`
        )
      );
      continue;
    }

    if (trimmed.startsWith('/resume ')) {
      const [, threadIdToResume] = trimmed.split(/\s+/, 2);
      if (!threadIdToResume) {
        console.log(chalk.red('Usage: /resume <thread-id>'));
        continue;
      }
      try {
        manager.resumeThread(threadIdToResume);
        console.log(chalk.green(`Resumed thread ${threadIdToResume}.`));
      } catch (error) {
        console.log(formatCodexError(error));
      }
      continue;
    }

    try {
      const record = manager.getThread(threadId);
      manager.addMessage(threadId, 'user', trimmed);
      const turn = await runThread(record.codexThread, trimmed);
      manager.syncRemoteId(threadId);
      const response = turn.finalResponse?.trim() ?? '';
      if (response) {
        manager.addMessage(threadId, 'assistant', response);
      }
      const remoteInfo = record.codexThread.id ? ` (remote: ${record.codexThread.id})` : '';
      const usageInfo = turn.usage
        ? ` [tokens in:${turn.usage.input_tokens} out:${turn.usage.output_tokens}]`
        : '';
      console.log(
        chalk.green(
          `\n[Thread ${threadId}${remoteInfo}] Codex response:${usageInfo}\n${response || '[no content]'}\n`
        )
      );
    } catch (error) {
      console.log(formatCodexError(error));
    }
  }

  close();
}

main().catch((error) => {
  console.error(formatCodexError(error));
  process.exit(1);
});
