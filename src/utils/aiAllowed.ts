/**
 * AI lock for offices that restrict AI tools. Set in Menu > Settings > AI model (by this computer, or
 * an admin when sign-in is on), saved in data/local/ai-lock.json. AI_ALLOWED in .env, when set, wins
 * and fixes the choice so nobody can loosen it from the screens.
 *
 * - any (default): every provider the person picks in Settings > AI model.
 * - local: only a model that runs on this computer or this network's own server (Ollama, or an
 *   OpenAI-compatible server at localhost or a private address). Google Gemini and any other
 *   online provider, and the council's web search, are refused.
 * - none: no AI at all. Every answer comes from the app's stated rules, as when no model is set.
 *
 * Browser-safe, pure.
 */

export type AiPolicy = 'any' | 'local' | 'none';

export function aiPolicy(v: string | undefined): AiPolicy {
  const s = (v ?? '').trim().toLowerCase();
  if (/^(none|off|no|false|0)$/.test(s)) return 'none';
  if (/^(local|local-only|localonly)$/.test(s)) return 'local';
  return 'any';
}

export const AI_POLICIES: AiPolicy[] = ['any', 'local', 'none'];

export interface AiLockFile {
  policy?: AiPolicy;
  since?: string;
  by?: string;
}

export function parseAiLockFile(v: unknown): AiLockFile {
  const o = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>;
  const policy = AI_POLICIES.includes(o.policy as AiPolicy) ? (o.policy as AiPolicy) : undefined;
  return { ...(policy ? { policy } : {}), ...(typeof o.since === 'string' ? { since: o.since } : {}), ...(typeof o.by === 'string' ? { by: o.by } : {}) };
}

export interface AiLockState {
  policy: AiPolicy;
  /** True when AI_ALLOWED in .env decides: the screen shows it and cannot change it. */
  fixed: boolean;
  since?: string;
  by?: string;
}

/** .env wins when AI_ALLOWED is set; otherwise the choice saved in Settings; otherwise any. */
export function aiLockState(envValue: string | undefined, file: AiLockFile): AiLockState {
  if ((envValue ?? '').trim()) return { policy: aiPolicy(envValue), fixed: true };
  return { policy: file.policy ?? 'any', fixed: false, ...(file.since ? { since: file.since } : {}), ...(file.by ? { by: file.by } : {}) };
}

/** True for localhost, a loopback address, a private (RFC 1918) address, *.local or a Docker host name. */
export function isLocalUrl(url: string | undefined): boolean {
  let host = '';
  try {
    host = new URL(String(url ?? '')).hostname.toLowerCase().replace(/^\[|\]$/g, '');
  } catch {
    return false;
  }
  if (!host) return false;
  if (host === 'localhost' || host === '::1' || host.endsWith('.local') || host === 'host.docker.internal' || host === 'ollama') return true;
  const m = /^(\d+)\.(\d+)\.\d+\.\d+$/.exec(host);
  if (!m) return false;
  const a = Number(m[1]);
  const b = Number(m[2]);
  return a === 127 || a === 10 || (a === 192 && b === 168) || (a === 172 && b >= 16 && b <= 31);
}

export type AiRoute = { kind: 'gemini' } | { kind: 'ollama' | 'openai_compatible'; url: string } | { kind: 'web_search' };

/** Whether this policy lets a call go out this way. */
export function aiRouteAllowed(policy: AiPolicy, route: AiRoute): boolean {
  if (policy === 'none') return false;
  if (policy === 'any') return true;
  if (route.kind === 'gemini' || route.kind === 'web_search') return false;
  return isLocalUrl(route.url);
}

/** Why a call was refused, in plain words, for the answer's "no AI" note. */
export function aiRefusal(policy: AiPolicy): string {
  return policy === 'none'
    ? 'AI is switched off for this copy of the app (AI lock: none, in Settings > AI model or AI_ALLOWED in .env), so the answer comes from stated rules only'
    : 'This copy of the app allows only AI that runs on this computer or its own network (AI lock: local, in Settings > AI model or AI_ALLOWED in .env)';
}
