// The game's player (TOR-T26): one AudioContext, an effects bus and a music bus with their own volumes, a limiter at the end.
// It plays the cues (cues.ts) the level's sounds (level.ts) and the screens ask for, and one music loop: the level's runs
// on through cards, retries and levels, home has its own (TOR-T26-Q3).
//
// Everything loads after the game is playable (`load`), and the context is made then too, not inside the first touch,
// where the iPhone lost a frame of 149 to 236 ms (a touch before that still makes it). iOS runs a context only from a
// user's gesture, and a long drag is mostly none to it: every press and lift asks, until one is let in.
// Paused (hidden, unfocused, the pause button): the context is suspended, so nothing sounds (criterion 12).
import { readBundle } from './bundle.ts';
import { CUES, GAP_S, type Cue } from './cues.ts';
import { BUNDLES, LOOP_SECONDS, LOOP_URLS, type Loop } from './files.ts';
import type { Playing, SoundOut } from './level.ts';
import type { Volumes } from './volumes.ts';

/** The effects under the music, "in the background" of the three strengths heard: 13 dB down (TOR-T26-Q24). */
const EFFECTS_LEVEL = 10 ** (-13 / 20);
/** The last seconds' music: two semitones higher, so 12% faster (TOR-T26-Q16). */
const RUSH_RATE = 2 ** (2 / 12);
/** The music's share under a jingle. */
const DIP = 0.25;
/** A button pressed before the sound is let in pops when it is, if that is this soon. */
const LATE_POP_MS = 400;

export interface SoundState {
  /** 'none' before the context is made. */
  context: string;
  paused: boolean;
  /** Effects and loops ready to play. */
  loaded: number;
  /** The loop playing, and whether it runs at the last seconds' speed. */
  music: Loop | null;
  rush: boolean;
  hum: boolean;
  /** The music's share now: 1, less while a jingle dips it. */
  share: number;
  /** How often each cue has sounded. */
  counts: Partial<Record<Cue, number>>;
}

interface Graph {
  ctx: AudioContext;
  effects: GainNode;
  music: GainNode;
  dip: GainNode;
  out: DynamicsCompressorNode;
}

export class Sound implements SoundOut {
  private readonly volumes: Volumes;
  private graph: Graph | null = null;
  private readonly buffers = new Map<Cue | Loop, AudioBuffer>();
  private readonly lastAt = new Map<Cue, number>();
  private readonly counts: Partial<Record<Cue, number>> = {};
  private paused = false;
  /** The state last reported. A context waits suspended for the first touch: that is no change. */
  private told = 'suspended';
  private want: Loop | null = null;
  private playing: { loop: Loop; src: AudioBufferSourceNode; fade: GainNode } | null = null;
  private rushOn = false;
  private humOn = false;
  private humGain: GainNode | null = null;
  private popAt = -Infinity;
  /** What the level's end set off, the jingle and the race's sound: cut when the next level starts over it. */
  private ending: Playing[] = [];
  private meter: AnalyserNode | null = null;

  /** Told each time the context's state changes ('suspended', 'running'), so a round's log shows the mute. */
  onState: ((state: string) => void) | null = null;
  /** Told when the effects and then each loop are ready (a round's marks). */
  onLoaded: ((what: string) => void) | null = null;

  constructor(volumes: Volumes) {
    this.volumes = volumes;
    volumes.onChange = () => this.setVolumes();
    const ask = () => this.unlock();
    for (const e of ['touchstart', 'touchend', 'pointerup', 'mousedown', 'mouseup', 'click', 'keydown']) window.addEventListener(e, ask, { capture: true, passive: true });
  }

  /** Once the game is playable: the context, the effects, then the loops, the one wanted now first. */
  async load(): Promise<void> {
    const g = this.make();
    if (!g) return;
    await Promise.all(BUNDLES.map(async ({ name, url }) => {
      if (!url) { console.info(`[sound] ${name} is not in this build: its sounds stay silent (art/audio/README.md)`); return; }
      try {
        const files = readBundle(await get(url));
        await Promise.all(CUES.map(async (cue) => {
          const data = files.get(cue);
          if (data) this.buffers.set(cue, await g.ctx.decodeAudioData(data));
        }));
      } catch (e) { console.warn(`[sound] ${name} did not load`, e); }
    }));
    this.onLoaded?.('effects');
    for (const loop of this.want === 'home' ? ['home', 'play'] as const : ['play', 'home'] as const) {
      const url = LOOP_URLS[loop];
      if (!url) continue;
      try {
        this.buffers.set(loop, await g.ctx.decodeAudioData(await get(url)));
        this.onLoaded?.(`music ${loop}`);
        this.startMusic();
      } catch (e) { console.warn(`[sound] the ${loop} music did not load`, e); }
    }
  }

  private make(): Graph | null {
    if (this.graph) return this.graph;
    if (!window.AudioContext) return null;
    const ctx = new AudioContext();
    if (this.paused) void ctx.suspend().catch(() => undefined); // made during a pause: where a tap is not needed it would run
    const out = ctx.createDynamicsCompressor(); // only for pile-ups: what is near full scale is held back
    out.threshold.value = -6;
    out.ratio.value = 12;
    out.attack.value = 0.002;
    out.release.value = 0.12;
    out.knee.value = 4;
    out.connect(ctx.destination);
    const effects = ctx.createGain();
    const music = ctx.createGain();
    const dip = ctx.createGain();
    effects.connect(out);
    dip.connect(music).connect(out);
    this.graph = { ctx, effects, music, dip, out };
    this.setVolumes();
    ctx.onstatechange = () => this.tell();
    this.tell();
    return this.graph;
  }

  /** One report a change: some browsers announce a state twice. */
  private tell(): void {
    const state = this.graph!.ctx.state;
    // A resume asked for before the pause can finish after it.
    if (state === 'running' && this.paused) void this.graph!.ctx.suspend().catch(() => undefined);
    if (state === this.told) return;
    this.told = state;
    this.onState?.(state);
    if (state === 'running' && performance.now() - this.popAt < LATE_POP_MS) this.play('button');
    if (state === 'running') this.popAt = -Infinity;
  }

  /** Inside a gesture: let the sound run, unless the game is paused. */
  private unlock(): void {
    if (this.paused) return;
    const g = this.make();
    if (g && g.ctx.state !== 'running') void g.ctx.resume().catch(() => undefined);
  }

  /** Paused: nothing sounds. Resumed (inside the pause's tap): what was sounding goes on. */
  setPaused(on: boolean): void {
    this.paused = on;
    if (on) void this.graph?.ctx.suspend().catch(() => undefined);
    // Asked whatever the state says: right after the pause it can still read `running`, its suspend on the way.
    else void this.make()?.ctx.resume().catch(() => undefined);
  }

  private setVolumes(): void {
    if (!this.graph) return;
    this.graph.effects.gain.value = this.volumes.gain('sound') * EFFECTS_LEVEL;
    this.graph.music.gain.value = this.volumes.gain('music');
  }

  play(cue: Cue, { rate = 1, after = 0, ending = false }: { rate?: number; after?: number; ending?: boolean } = {}): Playing | null {
    const g = this.graph;
    if (!g || this.paused || g.ctx.state !== 'running') {
      // The visit's first press is often a button: it is also what lets the sound in, a moment later.
      if (cue === 'button' && !this.paused) this.popAt = performance.now();
      return null;
    }
    const buffer = this.buffers.get(cue);
    if (!buffer) return null;
    const at = g.ctx.currentTime + after;
    if (at - (this.lastAt.get(cue) ?? -Infinity) < (GAP_S[cue] ?? 0)) return null;
    this.lastAt.set(cue, at);
    const src = g.ctx.createBufferSource();
    src.buffer = buffer;
    src.playbackRate.value = rate;
    const fade = g.ctx.createGain();
    src.connect(fade).connect(g.effects);
    src.start(at);
    this.counts[cue] = (this.counts[cue] ?? 0) + 1;
    const playing = { stop: () => { // faded over a few hundredths of a second, so the cut is no click
      const t = g.ctx.currentTime;
      fade.gain.setTargetAtTime(0, t, 0.01);
      src.stop(Math.max(t, at) + 0.06);
    } };
    if (ending) this.ending.push(playing);
    return playing;
  }

  jingle(cue: Cue, after: number): void {
    const g = this.graph;
    if (!this.play(cue, { after, ending: true }) || !g) return;
    const t = g.ctx.currentTime;
    g.dip.gain.cancelScheduledValues(t);
    g.dip.gain.setTargetAtTime(DIP, t, 0.04);
    g.dip.gain.setTargetAtTime(1, t + this.buffers.get(cue)!.duration + 0.3, 0.35);
  }

  cutEnding(): void {
    const g = this.graph;
    if (!g || this.ending.length === 0) return;
    for (const p of this.ending) p.stop();
    this.ending = [];
    g.dip.gain.cancelScheduledValues(g.ctx.currentTime);
    g.dip.gain.setTargetAtTime(1, g.ctx.currentTime, 0.1);
  }

  hum(on: boolean): void {
    if (on === this.humOn) return;
    const g = this.graph;
    const buffer = this.buffers.get('hum');
    if (!g || !buffer) return;
    this.humOn = on;
    if (!this.humGain) {
      // One source that never stops, turned up and down: the beam takes things every few tenths of a second.
      this.humGain = g.ctx.createGain();
      this.humGain.gain.value = 0;
      const src = g.ctx.createBufferSource();
      src.buffer = buffer;
      src.loop = true;
      src.loopEnd = LOOP_SECONDS.hum;
      src.connect(this.humGain).connect(g.effects);
      src.start();
    }
    if (on) this.counts.hum = (this.counts.hum ?? 0) + 1;
    this.humGain.gain.setTargetAtTime(on ? 1 : 0, g.ctx.currentTime, on ? 0.03 : 0.05);
  }

  /** The loop the screen wants; it starts once it is loaded. The same loop runs on. */
  music(loop: Loop): void {
    this.want = loop;
    this.startMusic();
  }

  private startMusic(): void {
    const g = this.graph;
    const loop = this.want;
    const buffer = loop && this.buffers.get(loop);
    if (!g || !loop || !buffer || this.playing?.loop === loop) return;
    const t = g.ctx.currentTime;
    if (this.playing) {
      this.playing.fade.gain.setTargetAtTime(0, t, 0.15);
      this.playing.src.stop(t + 1);
    }
    const src = g.ctx.createBufferSource();
    const fade = g.ctx.createGain();
    src.buffer = buffer;
    src.loop = true;
    src.loopEnd = LOOP_SECONDS[loop];
    src.playbackRate.value = this.rushOn ? RUSH_RATE : 1;
    src.connect(fade).connect(g.dip);
    src.start();
    this.playing = { loop, src, fade };
  }

  rush(on: boolean): void {
    if (on === this.rushOn) return;
    this.rushOn = on;
    if (this.playing) this.playing.src.playbackRate.value = on ? RUSH_RATE : 1;
  }

  state(): SoundState {
    return {
      context: this.graph?.ctx.state ?? 'none', paused: this.paused, loaded: this.buffers.size, music: this.playing?.loop ?? null,
      rush: this.rushOn, hum: this.humOn, share: this.graph ? +this.graph.dip.gain.value.toFixed(2) : 1, counts: { ...this.counts },
    };
  }

  /** Where all the game's sound passes (the kit's video clips, contract.md). */
  get output(): AudioNode | null { return this.graph?.out ?? null; }

  /** For checks: the loudest sample of the last 0.7 s that went to the speaker, 0 to 1; 0 when the context does not run,
   * since a suspended one sends nothing and its meter keeps old samples. */
  peak(): number {
    const g = this.graph;
    if (!g) return 0;
    if (!this.meter) {
      this.meter = g.ctx.createAnalyser();
      this.meter.fftSize = 32768;
      g.out.connect(this.meter);
    }
    if (g.ctx.state !== 'running') return 0;
    const a = new Float32Array(this.meter.fftSize);
    this.meter.getFloatTimeDomainData(a);
    return a.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
  }
}

async function get(url: string): Promise<ArrayBuffer> {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return r.arrayBuffer();
}
