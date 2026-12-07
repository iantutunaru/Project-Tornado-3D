// TOR-T01: the run controller both spike pages share. It drives the frame loop, runs the scripted scene once per
// pixel ratio (?dprs=3,2 by default), measures every frame and sends the round's events file to the PC
// (browser-game-kit contract.md, "Round files"; read by fps_read.py). With ?test it puts window.__game on the page
// (ready, state, point, events). The library pages give it a Spike: they load the GLB and draw; this file times.
import { RUN_S, WARMUP_S } from './plan';
import './hud.css';

export interface Spike {
  lib: string; // "three" or "babylon"
  version: string;
  /** Loads the scene; resolves once it can draw. */
  load(canvas: HTMLCanvasElement): Promise<void>;
  setPixelRatio(ratio: number): void;
  /** Puts the scene at run time t (s; t < 0 is the warm-up, props at rest) and draws one frame. */
  frame(t: number): void;
  /** Counts of the last frame drawn. */
  stats(): { draws: number; triangles: number };
  /** Puts every lifted prop back, for the next run. */
  reset(): void;
}

interface GameEvent { name: string; at: string; data: Record<string, unknown> }

const params = new URLSearchParams(location.search);
const round = params.get('round') ?? 'pc';
const ratios = (params.get('dprs') ?? '3,2').split(',').map(Number).filter((n) => n > 0);
const nativeRatio = window.devicePixelRatio;
const loadedAt = new Date(Date.now() - performance.now()).toISOString();

export function browserName(ua = navigator.userAgent): string {
  const ios = /iPhone|iPad|iPod/.test(ua);
  const chrome = ua.match(/(?:CriOS|Chrome)\/([\d.]+)/);
  const safari = ua.match(/Version\/([\d.]+).*Safari/);
  const firefox = ua.match(/(?:FxiOS|Firefox)\/([\d.]+)/);
  const name = chrome ? `Chrome-${chrome[1]}` : firefox ? `Firefox-${firefox[1]}` : safari ? `Safari-${safari[1]}` : 'browser';
  return (ios ? 'iOS-' : '') + name;
}

function gpuName(canvas: HTMLCanvasElement): string {
  const gl = (canvas.getContext('webgl2') ?? canvas.getContext('webgl')) as WebGLRenderingContext | null;
  if (!gl) return 'unknown';
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  return String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
}

export async function start(spike: Spike): Promise<void> {
  const browser = browserName();
  const events: GameEvent[] = [];
  const log = (name: string, data: Record<string, unknown> = {}) => events.push({ name, at: new Date().toISOString(), data });
  const canvas = document.getElementById('view') as HTMLCanvasElement;
  const hud = document.getElementById('hud') as HTMLDivElement;
  const result = document.getElementById('result') as HTMLDivElement;
  let phase = 'loading';
  let ready = false;
  let sent = 'not yet';
  let runIndex = -1;
  let runT = 0;
  const summaries: string[] = [];

  if (params.has('test')) {
    (window as unknown as { __game: object }).__game = {
      ready: () => ready,
      state: () => ({ lib: spike.lib, phase, run: runIndex, ratio: ratios[runIndex] ?? null, t: Math.round(runT * 10) / 10, ...spike.stats() }),
      point: () => null,
      events: () => events,
    };
  }

  const head = () => ({
    lib: spike.lib, version: spike.version, ua: navigator.userAgent, nativeRatio,
    screen: `${screen.width}x${screen.height}`, viewport: `${innerWidth}x${innerHeight}`,
    portrait: innerHeight > innerWidth, gpu: gpuName(document.createElement('canvas')),
  });

  const send = async () => {
    sent = 'sending';
    try {
      const res = await fetch('/__report', {
        method: 'POST', headers: { 'content-type': 'application/json' }, keepalive: true,
        body: JSON.stringify({ kind: 'events', round, browser, loadedAt, lib: spike.lib, head: head(), events }),
      });
      sent = res.ok ? 'yes' : `no (${res.status})`;
    } catch {
      sent = 'no (no answer)';
    }
  };
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') { log('hidden'); void send(); }
  });

  log('page', head());
  await spike.load(canvas);

  // The frame loop. Frames are counted per whole second and grouped in 10 s windows (fps_read.py's input).
  let last = 0;
  let winStart = 0;
  let secStart = 0;
  let secFrames = 0;
  let secs: number[] = [];
  let long34 = 0;
  let maxGap = 0;
  let liveFps = 0;
  let runStartAt = 0;
  let warmStart = 0;

  const flushWindow = (now: number) => {
    if (secs.length) log('fps', { s: secs.join(','), long34, maxGap: Math.round(maxGap * 10) / 10, scene: 'level', ms: Math.round(now - winStart) });
    secs = []; long34 = 0; maxGap = 0; winStart = now;
  };

  const beginRun = (now: number) => {
    runIndex++;
    spike.reset();
    spike.setPixelRatio(ratios[runIndex]);
    phase = 'warmup';
    warmStart = now;
  };

  const showHud = () => {
    const s = spike.stats();
    const what = phase === 'run' ? `run ${runIndex + 1}/${ratios.length} at pixel ratio ${ratios[runIndex]}: ${Math.floor(runT)} of ${RUN_S} s`
      : phase === 'warmup' ? `getting ready (pixel ratio ${ratios[runIndex]})` : phase;
    hud.textContent = `${spike.lib} ${spike.version} · ${browser}\n${what}\n${liveFps} fps · ${s.draws} draws · ${Math.round(s.triangles / 1000)}k triangles`;
  };

  const tick = (now: number) => {
    if (last) {
      const gap = now - last;
      if (phase === 'run') {
        if (gap > 34) long34++;
        if (gap > maxGap) maxGap = gap;
      }
    }
    last = now;
    if (phase === 'warmup') {
      const w = (now - warmStart) / 1000;
      spike.frame(w - WARMUP_S);
      if (w >= WARMUP_S) {
        phase = 'run';
        runStartAt = now; winStart = now; secStart = now; secFrames = 0; secs = []; long34 = 0; maxGap = 0;
        log('level_start', { level: `${spike.lib}_dpr${ratios[runIndex]}`, ratio: ratios[runIndex], draws: spike.stats().draws, triangles: spike.stats().triangles });
      }
    } else if (phase === 'run') {
      runT = (now - runStartAt) / 1000;
      spike.frame(Math.min(runT, RUN_S));
      secFrames++;
      if (now - secStart >= 1000) {
        secs.push(secFrames); liveFps = secFrames; secFrames = 0; secStart += 1000;
        if (secs.length === 10) flushWindow(now);
      }
      if (runT >= RUN_S) {
        flushWindow(now);
        const s = spike.stats();
        log('level_complete', { level: `${spike.lib}_dpr${ratios[runIndex]}`, draws: s.draws, triangles: s.triangles });
        summaries.push(summarize(events, `${spike.lib}_dpr${ratios[runIndex]}`));
        void send();
        if (runIndex + 1 < ratios.length) beginRun(now);
        else { phase = 'done'; finish(); }
      }
    } else {
      spike.frame(phase === 'done' ? RUN_S : -1);
    }
    if (!ready && phase !== 'loading') {
      ready = true;
      log('playable', { ms: Math.round(now) });
    }
    showHud();
    requestAnimationFrame(tick);
  };

  const finish = () => {
    result.hidden = false;
    const render = () => {
      result.textContent = `${spike.lib} ${spike.version} · ${browser}\n\n${summaries.join('\n')}\n\nplayable at ${(events.find((e) => e.name === 'playable')?.data.ms as number / 1000).toFixed(2)} s\nsent to the PC: ${sent}`;
    };
    render();
    setInterval(render, 500);
  };

  phase = 'warmup';
  beginRunFirst();
  function beginRunFirst() {
    runIndex = -1;
    beginRun(performance.now());
  }
  requestAnimationFrame(tick);
}

/** One line per run for the result screen: the same sums fps_read.py makes. */
function summarize(events: GameEvent[], level: string): string {
  const startI = events.findIndex((e) => e.name === 'level_start' && e.data.level === level);
  const wins = events.slice(startI).filter((e) => e.name === 'fps').slice(0, 3);
  const secs = wins.flatMap((w) => String(w.data.s).split(',').map(Number));
  const avg = secs.reduce((a, b) => a + b, 0) / Math.max(1, secs.length);
  const worst = Math.min(...secs);
  const ok = avg >= 58 && worst >= 50 ? 'meets' : 'MISSES';
  return `${level}: avg ${avg.toFixed(1)} fps, worst second ${worst}, ${ok} the bar`;
}
