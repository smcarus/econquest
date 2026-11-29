import { test } from 'node:test';
import assert from 'node:assert/strict';
import { aiLockState, aiPolicy, aiRefusal, aiRouteAllowed, isLocalUrl, parseAiLockFile } from '../src/utils/aiAllowed';
import { aiLine } from '../src/utils/plainBrief';

test('AI lock: any by default; none and local read from .env', () => {
  assert.equal(aiPolicy(undefined), 'any');
  assert.equal(aiPolicy('anything else'), 'any');
  for (const v of ['none', 'NONE', 'off', 'no', '0']) assert.equal(aiPolicy(v), 'none', v);
  assert.equal(aiPolicy('local'), 'local');
});

test('AI lock: local allows only this computer or a private network address', () => {
  for (const u of ['http://localhost:11434', 'http://127.0.0.1:11434', 'http://host.docker.internal:11434', 'http://ollama:11434', 'http://10.0.0.5:8000/v1', 'http://192.168.1.20:11434', 'http://172.20.0.2:11434', 'http://mac.local:11434', 'http://[::1]:11434']) assert.equal(isLocalUrl(u), true, u);
  for (const u of ['https://api.example.com/v1', 'http://172.32.0.1', 'http://8.8.8.8', 'not a url', '']) assert.equal(isLocalUrl(u), false, u);
  assert.equal(aiRouteAllowed('local', { kind: 'gemini' }), false);
  assert.equal(aiRouteAllowed('local', { kind: 'web_search' }), false);
  assert.equal(aiRouteAllowed('local', { kind: 'ollama', url: 'http://localhost:11434' }), true);
  assert.equal(aiRouteAllowed('local', { kind: 'openai_compatible', url: 'https://api.example.com/v1' }), false);
  assert.equal(aiRouteAllowed('none', { kind: 'ollama', url: 'http://localhost:11434' }), false);
  assert.equal(aiRouteAllowed('any', { kind: 'gemini' }), true);
  assert.match(aiRefusal('none'), /AI lock: none/);
});

test('AI lock: with AI_ALLOWED=none no model is asked and the answer says why', async () => {
  const before = process.env.AI_ALLOWED;
  process.env.AI_ALLOWED = 'none';
  try {
    const { executeResilientLlmStep } = await import('../src/server/ai');
    const r = await executeResilientLlmStep({ stepName: 'TEST', providerMode: 'gemini', runtimeConfig: {}, systemInstruction: 's', prompt: 'p', responseSchema: {}, fallbackValue: { x: 1 } });
    assert.equal(r.usedFallback, true);
    assert.deepEqual(r.data, { x: 1 });
    assert.match(r.failure || '', /AI lock: none/);
  } finally {
    if (before === undefined) delete process.env.AI_ALLOWED;
    else process.env.AI_ALLOWED = before;
  }
});

test('briefs say whether AI drafted the options, and when it was an online service', () => {
  assert.match(aiLine(null, 'en'), /^AI: none\./);
  assert.match(aiLine('qwen2.5:32b', 'en'), /drafted by the AI model qwen2\.5:32b;/);
  assert.match(aiLine('gemini-2.5-flash', 'en'), /online service \(Google Gemini\)/);
  assert.match(aiLine(null, 'pt'), /^IA: nenhuma/);
});

test('AI lock: the Settings choice applies unless AI_ALLOWED is set in .env, which fixes it', () => {
  assert.deepEqual(aiLockState(undefined, {}), { policy: 'any', fixed: false });
  assert.deepEqual(aiLockState('', parseAiLockFile({ policy: 'none', since: '2026-11-29T15:00:00Z', by: 'Ana' })), { policy: 'none', fixed: false, since: '2026-11-29T15:00:00Z', by: 'Ana' });
  assert.deepEqual(aiLockState('local', { policy: 'any' }), { policy: 'local', fixed: true });
  assert.deepEqual(parseAiLockFile({ policy: 'everything' }), {});
  assert.deepEqual(parseAiLockFile(null), {});
});
