import { config as loadEnv } from 'dotenv';

loadEnv();

function requiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

const CODEX_API_KEY = requiredEnv('CODEX_API_KEY');
const CODEX_BASE_URL = process.env.CODEX_BASE_URL ?? 'https://api.openai.com/v1';
const CODEX_MODEL = process.env.CODEX_MODEL ?? 'gpt-4o-mini';

export const env = {
  apiKey: CODEX_API_KEY,
  baseURL: CODEX_BASE_URL,
  model: CODEX_MODEL
};
