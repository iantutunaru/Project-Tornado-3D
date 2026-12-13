// The models' download: the stall timer, the retries and the forced failures (TOR-T28-Q1). Run: npm test.
import assert from 'node:assert/strict';
import test from 'node:test';
import { download, failTries, fetchOnce, readFailLoads } from './download.ts';

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** A fetch whose body sends `chunks` bytes each, `gap` ms apart, then ends, or with `hang` stops sending and stays open;
 * an abort errors the body, as a browser's fetch does. */
function slowFetch(chunks: number[], gap: number, hang = false): typeof fetch {
  return (async (_url: string | URL | Request, init?: RequestInit) => {
    const body = new ReadableStream<Uint8Array>({
      async start(c) {
        init?.signal?.addEventListener('abort', () => c.error(new DOMException('aborted', 'AbortError')));
        for (const n of chunks) {
          await sleep(gap);
          if (init?.signal?.aborted) return;
          c.enqueue(new Uint8Array(n).fill(7));
        }
        if (!hang) c.close();
      },
    });
    return new Response(body, { status: 200 });
  }) as typeof fetch;
}

/** A fetch that fails its first `bad` calls with a network error, then answers 4 bytes; counts its calls. */
function flakyFetch(bad: number) {
  const f = {
    calls: 0,
    fetch: (async () => {
      f.calls++;
      if (f.calls <= bad) throw new TypeError('Failed to fetch');
      return new Response(new Uint8Array([1, 2, 3, 4]), { status: 200 });
    }) as typeof fetch,
  };
  return f;
}

test('a slow download that keeps sending is never cut, however long it takes in all', async () => {
  // 8 chunks 30 ms apart: 240 ms in all against a 60 ms stall limit.
  const buf = await fetchOnce('kinds.glb', 60, slowFetch([5, 5, 5, 5, 5, 5, 5, 5], 30));
  assert.equal(buf.byteLength, 40);
  assert.equal(new Uint8Array(buf)[39], 7);
});

// Its own limit: without the stall timer the body never ends, and the test fails here instead of hanging the run.
test('a download that stops sending fails after the stall limit', { timeout: 2000 }, async () => {
  const t0 = Date.now();
  await assert.rejects(fetchOnce('kinds.glb', 60, slowFetch([5, 5], 10, true)), /no new bytes for 60 ms/);
  const took = Date.now() - t0;
  assert.ok(took >= 60 && took < 1000, `failed after ${took} ms`);
});

test('a bad status fails the try and closes its body', async () => {
  let cancelled = false;
  const body = new ReadableStream<Uint8Array>({ start(c) { c.enqueue(new Uint8Array([1])); }, cancel() { cancelled = true; } });
  const f = (async () => new Response(body, { status: 404, statusText: 'Not Found' })) as typeof fetch;
  await assert.rejects(fetchOnce('kinds.glb', 1000, f), /404 Not Found/);
  await sleep(0);
  assert.ok(cancelled, 'the body was left open');
});

test('two failed tries are retried after 2 s and 5 s, and the third gives the file', async () => {
  const f = flakyFetch(2);
  const waits: number[] = [];
  const fails: number[] = [];
  const buf = await download('kinds.glb', { fetchFn: f.fetch, wait: async (ms) => { waits.push(ms); }, onFail: (n) => fails.push(n) });
  assert.deepEqual([...new Uint8Array(buf)], [1, 2, 3, 4]);
  assert.equal(f.calls, 3);
  assert.deepEqual(waits, [2000, 5000]);
  assert.deepEqual(fails, [1, 2]);
});

test('three failed tries throw the last error, with no fourth try', async () => {
  const f = flakyFetch(3);
  await assert.rejects(download('kinds.glb', { fetchFn: f.fetch, wait: async () => {} }), /Failed to fetch/);
  assert.equal(f.calls, 3);
});

test('?failloads=3 fails the whole first download on purpose, and a Try again then fetches at once', async () => {
  const f = flakyFetch(0);
  const failNow = failTries(3);
  const opts = { fetchFn: f.fetch, wait: async () => {}, failNow };
  await assert.rejects(download('kinds.glb', opts), /try 3 failed on purpose/);
  assert.equal(f.calls, 0);
  const buf = await download('kinds.glb', opts);
  assert.equal(buf.byteLength, 4);
  assert.equal(f.calls, 1);
});

test('failloads is read only behind ?test and only as 1 to 9', () => {
  assert.equal(readFailLoads(new URLSearchParams('test&failloads=3')), 3);
  assert.equal(readFailLoads(new URLSearchParams('failloads=3')), 0);
  assert.equal(readFailLoads(new URLSearchParams('test&failloads=0')), 0);
  assert.equal(readFailLoads(new URLSearchParams('test&failloads=x')), 0);
  assert.equal(readFailLoads(new URLSearchParams('test')), 0);
});
