// Whether the browser runs scripts with its JIT (TOR-T12 chat 21): on the iPhone the layout and the ground's masks took
// as long as in WebKit on the PC with its JIT turned off (JSC_useJIT=false), about 15 times longer than with it. A round
// logs this loop's time at start-up so its file says which way the phone ran. Calibration, WebKit 26.6 on the PC
// (Playwright's build 2368, 2026-12-10): JIT_FAST_MS and JIT_SLOW_MS below, five runs each.
const N = 2_000_000;
/** The loop's time with the JIT (2 to 4 ms) and without it (60 to 62 ms), WebKit on the PC; a phone is read against them. */
export const JIT_FAST_MS = 4;
export const JIT_SLOW_MS = 62;

/** Times a fixed arithmetic loop over a typed array; returns milliseconds and the sum (so the loop cannot be dropped). */
export function jitLoop(): { ms: number; sum: number } {
  const v = new Float32Array(1024);
  for (let i = 0; i < v.length; i++) v[i] = (i * 7) % 13;
  const t0 = performance.now();
  let sum = 0;
  for (let i = 0; i < N; i++) sum += v[i & 1023] * 0.5 + (i & 3);
  return { ms: performance.now() - t0, sum };
}
