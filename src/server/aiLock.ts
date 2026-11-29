/**
 * The AI lock in force now (src/utils/aiAllowed.ts): AI_ALLOWED in .env when set, otherwise the
 * choice saved in Menu > Settings > AI model (data/local/ai-lock.json).
 */
import fs from 'fs';
import path from 'path';
import { DATA_DIR } from './config';
import { aiLockState, parseAiLockFile, type AiLockFile, type AiLockState, type AiPolicy } from '../utils/aiAllowed';

export const AI_LOCK_FILE = path.join(DATA_DIR, 'local', 'ai-lock.json');

export function loadAiLockFile(): AiLockFile {
  try {
    return parseAiLockFile(JSON.parse(fs.readFileSync(AI_LOCK_FILE, 'utf8')));
  } catch {
    return {};
  }
}

export function currentAiLock(): AiLockState {
  return aiLockState(process.env.AI_ALLOWED, loadAiLockFile());
}

export function currentAiPolicy(): AiPolicy {
  return currentAiLock().policy;
}
