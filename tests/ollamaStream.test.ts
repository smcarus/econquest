import { test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import { callOllamaOrOpenAICompatible } from '../src/server/ai.ts';
import { ModelWaitError } from '../src/utils/modelFailure.ts';

/** A stand-in Ollama that streams the given pieces, then either finishes or goes quiet with the connection open. */
async function fakeOllama(pieces: string[], finish: boolean, gapMs = 10): Promise<{ url: string; close: () => void }> {
  const open = new Set<http.ServerResponse>();
  const srv = http.createServer((req, res) => {
    req.resume();
    req.on('end', async () => {
      open.add(res);
      res.writeHead(200, { 'Content-Type': 'application/x-ndjson' });
      for (const p of pieces) {
        res.write(`${JSON.stringify({ message: { role: 'assistant', content: p }, done: false })}\n`);
        await new Promise((r) => setTimeout(r, gapMs));
      }
      if (finish) res.end(`${JSON.stringify({ message: { role: 'assistant', content: '' }, done: true, eval_count: pieces.length })}\n`);
    });
  });
  await new Promise<void>((r) => srv.listen(0, '127.0.0.1', () => r()));
  return {
    url: `http://127.0.0.1:${(srv.address() as AddressInfo).port}`,
    close: () => {
      for (const r of open) r.destroy();
      srv.close();
    },
  };
}

const wait = { firstTokenMs: 2000, idleMs: 300, totalMs: 10_000 };
const call = (url: string) => callOllamaOrOpenAICompatible(url, 'qwen2.5:32b', 'S', 'U', true, 2000, undefined, {}, wait);

test('a model that goes quiet after a complete JSON object: that object is the answer', async () => {
  const f = await fakeOllama(['{"a"', ': 1', '}', '\n\n'], false);
  try {
    assert.deepEqual(JSON.parse(await call(f.url)), { a: 1 });
  } finally {
    f.close();
  }
});

test('a model that goes quiet partway through its JSON: a stall, reported as one', async () => {
  const f = await fakeOllama(['{"a"', ': 1'], false);
  try {
    await assert.rejects(call(f.url), (e: unknown) => e instanceof ModelWaitError && e.kind === 'idle');
  } finally {
    f.close();
  }
});

test('a busy moment in this process is not taken for a silent model', async () => {
  const f = await fakeOllama(['{"a"', ': 1, ', '"b": 2', '}'], true, 50);
  try {
    const p = call(f.url);
    // Block the event loop for longer than the stall limit while the model keeps writing.
    await new Promise((r) => setTimeout(r, 20));
    const until = Date.now() + 600;
    while (Date.now() < until) {
      // busy
    }
    assert.deepEqual(JSON.parse(await p), { a: 1, b: 2 });
  } finally {
    f.close();
  }
});
