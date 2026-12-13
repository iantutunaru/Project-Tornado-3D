// A file the level cannot start without, fetched with a stall timer and retried (TOR-T28-Q1). A download counts as
// failed when no new bytes arrive for `stallMs`; the whole download has no limit, since a slow link that works needs
// 30 s or more for the models. After the last try the caller shows a message with a way to try again.

/** 10 s with no new bytes, then two more tries after 2 s and 5 s (TOR-T28-Q1). */
export const STALL_MS = 10_000;
export const RETRY_DELAYS: readonly number[] = [2000, 5000];

export interface DownloadOptions {
  stallMs?: number;
  retryDelays?: readonly number[];
  /** Asked before each try: true fails it before it fetches (`?test&failloads=N`, `failTries`), for the play check and the
   * phone round. */
  failNow?: () => boolean;
  fetchFn?: typeof fetch;
  wait?: (ms: number) => Promise<void>;
  /** Called as each failed try ends, with its number (1 for the first) and why. */
  onFail?: (tryNo: number, err: unknown) => void;
}

/** One try: the file's bytes, or a throw on a bad status, a network error or `stallMs` with no new bytes. */
export async function fetchOnce(url: string, stallMs: number, fetchFn: typeof fetch = fetch): Promise<ArrayBuffer> {
  const ctl = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  let stalled = false;
  const arm = () => {
    clearTimeout(timer);
    timer = setTimeout(() => { stalled = true; ctl.abort(); }, stallMs);
  };
  arm();
  try {
    const res = await fetchFn(url, { signal: ctl.signal });
    if (!res.ok) {
      void res.body?.cancel().catch(() => {});
      throw new Error(`${res.status} ${res.statusText}`);
    }
    if (!res.body) return await res.arrayBuffer();
    const reader = res.body.getReader();
    const parts: Uint8Array[] = [];
    let size = 0;
    for (;;) {
      arm();
      const { done, value } = await reader.read();
      if (done) break;
      parts.push(value);
      size += value.byteLength;
    }
    const out = new Uint8Array(size);
    let at = 0;
    for (const p of parts) { out.set(p, at); at += p.byteLength; }
    return out.buffer;
  } catch (err) {
    throw stalled ? new Error(`${url}: no new bytes for ${stallMs} ms`) : err;
  } finally {
    clearTimeout(timer);
  }
}

/** The file's bytes after up to 1 + retryDelays.length tries; throws the last try's error when every one failed. */
export async function download(url: string, opts: DownloadOptions = {}): Promise<ArrayBuffer> {
  const stallMs = opts.stallMs ?? STALL_MS;
  const delays = opts.retryDelays ?? RETRY_DELAYS;
  const wait = opts.wait ?? ((ms: number) => new Promise<void>((r) => setTimeout(r, ms)));
  let err: unknown;
  for (let i = 0; i <= delays.length; i++) {
    if (i > 0) await wait(delays[i - 1]);
    try {
      if (opts.failNow?.()) throw new Error(`${url}: try ${i + 1} failed on purpose (?failloads)`);
      return await fetchOnce(url, stallMs, opts.fetchFn);
    } catch (e) {
      err = e;
      opts.onFail?.(i + 1, e);
    }
  }
  throw err;
}

/** A `failNow` that fails the first `n` tries it is asked about, across every `download` it is given to (so a Try again
 * after the message goes on counting). */
export function failTries(n: number): () => boolean {
  let left = n;
  return () => left-- > 0;
}

/** `?test&failloads=N`: how many tries of each download fail on purpose; 0 without `test` or a whole number from 1 to 9. */
export function readFailLoads(params: URLSearchParams): number {
  if (!params.has('test')) return 0;
  const n = Number(params.get('failloads'));
  return Number.isInteger(n) && n >= 1 && n <= 9 ? n : 0;
}
