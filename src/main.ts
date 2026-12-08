// The grey box (TOR-T04): wires the sim, the 3D view, the drag input, the HTML screens, the event log, the pause and
// the sound. A first visit opens straight on level 1 with the title over it, cleared by the first drag; later visits
// open on home (TOR-T04-Q5).
// Link parameters: `?test` puts the kit's test hook on the page (browser-game-kit contract.md); `?level=N` starts on
// level N (for checks); `?fresh` plays as a first visit without touching the saved progress; with `?test`,
// `&bot=low|mid|high` lets the test bot steer each level through the same input a drag gives (for checks and the
// phone's frame round); `?ab=A|B` sets the A/B arm (TOR-T04-Q15); `?round=<name>` sends the event log, with the frame
// rate, to the PC's receiver during a guided round (docs/sessions.md), and every frame as a frames file (TOR-T07-Q6);
// with `?test&bot=...`, `&again` replays the level after its card (a bot run of any length, TOR-T07-Q7), and without a
// bot it makes the card's button replay the same level, a win included (a round's runs stay on one level).
// `&noclock` sets every clock to 99 minutes, so a round can fly a level to its end (TOR-T09-Q6, Q9). Until the shop
// exists every level is played with the upgrades the price plan expects there (TOR-T10-Q1); `?ups=none` plays with none.
import { EventLog, readAb, type EventData, type KeyValueStore } from './analytics/log.ts';
import { Sessions } from './analytics/session.ts';
import { Sound } from './audio/sound.ts';
import { Bot, SKILLS } from './bot/bot.ts';
import { attachDrag } from './input/drag.ts';
import { buildUpgrades } from './meta/economy.ts';
import { loadProgress, saveProgress, type Progress } from './meta/save.ts';
import { FrameLog, clockStep, sendFrames } from './platform/frameLog.ts';
import { FrameRate } from './platform/frameRate.ts';
import { PauseController } from './platform/pause.ts';
import { PlayableMark } from './platform/playable.ts';
import { RoundLink, browserLabel, gpuName } from './platform/round.ts';
import { Arrow } from './sim/arrow.ts';
import { LEVELS } from './sim/levels.ts';
import { levelLayout } from './sim/place.ts';
import { Sim } from './sim/sim.ts';
import { Hud } from './ui/hud.ts';
import './ui/style.css';
import { GROUND } from './view/look.ts';
import { GameView } from './view/scene.ts';

type Screen = 'home' | 'play';

const params = new URLSearchParams(location.search);
/** When the page started loading, ISO 8601: names a round's file (the round sends this load's own events, `log.mine()`). */
const loadedAt = new Date(Date.now() - performance.now()).toISOString();
const noClock = params.has('noclock');
const upsNone = params.get('ups') === 'none';
let store: KeyValueStore | null;
try { store = localStorage; } catch { store = null; }

// The event log (rules.md section 9): the local store and the console, nothing on screen; every event carries the
// A/B arm. `torLog()` in the console gives every stored event, `torLog.clear()` empties the store.
let round: RoundLink | null = null;
const log = new EventLog(store, readAb(params.get('ab'), store), undefined, (name, data) => {
  console.info('[tor]', name, data ?? '');
  round?.soon();
});
(window as unknown as Record<string, unknown>).torLog = Object.assign(() => log.all(), { clear: () => log.clear() });
const roundName = params.get('round');
if (roundName) {
  const head = {
    ua: navigator.userAgent, screen: `${window.screen.width}x${window.screen.height}`, viewport: `${innerWidth}x${innerHeight}`,
    ratio: devicePixelRatio, portrait: innerHeight > innerWidth, gpu: gpuName(), link: location.search,
  };
  round = new RoundLink(roundName, () => ({ kind: 'events', round: roundName, browser: browserLabel(), loadedAt, head, events: log.mine() }));
}

// In a round, every frame goes to the PC as a frames file (TOR-T07-Q6), sent every 5 s and when the page is hidden;
// the frame that sends is marked `send`. Pointer events are counted by a capture listener on the window, before the
// game's own handlers (src/input/drag.ts) and the buttons' stopPropagation.
const frames = round ? new FrameLog(() => screen === 'play' ? 'level' : 'home') : null;
const framesHead = round ? {
  head: true, ua: navigator.userAgent, screen: `${window.screen.width}x${window.screen.height}`, viewport: `${innerWidth}x${innerHeight}`,
  ratio: devicePixelRatio, gpu: gpuName(), link: location.search,
  // How the view draws the sim (TOR-T07-Q15): tools/jitter_read.ts reads the drawn saucer's step by it.
  smooth: 'between', clockStep: clockStep(),
} : null;
let framesSentAt = performance.now();
function sendFramesNow(all: boolean): void {
  if (!frames || !round) return;
  const lines = frames.take(all);
  if (lines.length === 0) return;
  const link = round;
  void sendFrames({ round: link.name, browser: browserLabel(), loadedAt, head: framesHead, lines }, all).then((ok) => {
    // A batch that did not arrive goes back in front of the next one, and the status line says so until one does.
    if (!ok) frames.putBack(lines);
    link.flag(ok ? '' : 'frames NOT SENT');
  });
}
if (frames) {
  const opts = { capture: true, passive: true };
  addEventListener('pointerdown', (e) => frames.pointer('down', e.timeStamp), opts);
  addEventListener('pointermove', (e) => frames.pointer('move', e.timeStamp), opts);
  addEventListener('pointerup', (e) => frames.pointer('up', e.timeStamp), opts);
  addEventListener('pointercancel', (e) => frames.pointer('up', e.timeStamp), opts);
}

const sessions = new Sessions((name, data) => log.log(name, data));
sessions.shown();

const app = document.getElementById('app')!;
const canvas = document.getElementById('view') as HTMLCanvasElement;
// `?court=<hex>` tints the farmstead's court for its pick sheet (TOR-T10-Q11); removed with the pick.
const courtHex = /^[0-9a-f]{6}$/i.exec(params.get('court') ?? '')?.[0];
const view = new GameView(canvas, courtHex
  ? { ...GROUND, patch: { ...GROUND.patch, farmstead: parseInt(courtHex, 16) } } : GROUND);
const hud = new Hud(app);
/** The edge arrow for this screen's shape (TOR-T10-Q3, Q4); resize sets its aspect. */
const arrow = new Arrow();
const sound = new Sound();
sound.onState = (state) => log.log('audio', { state });

const saved = params.has('fresh') ? null : loadProgress();
const progress: Progress = saved ?? { unlocked: 1 };
let screen: Screen = 'home';
let sim: Sim;
let titleUp = false;
let shownResult = false;
/** Tries of each level in this page load (level_start's `try`). */
const tries = new Map<number, number>();

const botSkill = params.has('test') ? SKILLS.find((k) => k.name === params.get('bot')) : undefined;
let bot: Bot | null = null;
const again = botSkill !== undefined && params.has('again');
/** The card's button replays the level, a win included (`&again` in a round's touch runs). */
const stay = params.has('again');
let againTimer: ReturnType<typeof setTimeout> | null = null;

function load(level: number): void {
  if (againTimer !== null) { clearTimeout(againTimer); againTimer = null; }
  const table = LEVELS[Math.min(LEVELS.length, Math.max(1, level)) - 1];
  const row = noClock ? { ...table, clock: 99 * 60 } : table;
  const ground = levelLayout(row);
  sim = new Sim(row, { record: true, upgrades: buildUpgrades(row.id, upsNone), objects: ground.objects });
  view.load(sim, ground);
  shownResult = false;
  arrow.reset();
  bot = botSkill ? new Bot(sim, botSkill, row.id * 1009) : null;
}

function play(level: number, withTitle = false): void {
  load(level);
  screen = 'play';
  hud.showPlay(sim);
  titleUp = withTitle;
  hud.showTitle(withTitle);
  const n = (tries.get(sim.row.id) ?? 0) + 1;
  tries.set(sim.row.id, n);
  const data: EventData = { level: sim.row.id, try: n };
  if (bot) data.bot = bot.skill.name;
  if (noClock) data.noclock = 1;
  const u = sim.upgrades;
  data.ups = `${u.startSize}/${u.speed}/${u.time}`;
  log.log('level_start', data);
}

function goHome(): void {
  load(progress.unlocked);
  screen = 'home';
  hud.showHome(progress.unlocked);
  log.log('home', { level: progress.unlocked });
}

let firstSteer = false;
attachDrag(app, {
  onMove(dx, dz) {
    if (screen !== 'play' || pause.paused || sim.phase === 'won' || sim.phase === 'failed') return;
    // While the test bot flies, a finger never steers: a round's keep-awake or test taps that slide past the dead
    // zone would stop the bot (TOR-T04 r2's Chrome frame run; TOR-T07 r1's round check).
    if (bot) return;
    sim.move(dx, dz);
  },
  onFirstSteer() {
    if (!firstSteer) { firstSteer = true; log.log('first_tap', { ms: Math.round(performance.now()) }); }
    if (titleUp) { titleUp = false; hud.showTitle(false); }
  },
});

hud.playButton.addEventListener('click', () => play(progress.unlocked));
hud.cardButton.addEventListener('click', () => {
  if (sim.phase === 'won' && !stay) play(sim.row.id >= LEVELS.length ? sim.row.id : sim.row.id + 1);
  else play(sim.row.id);
});
// The buttons sit on the drag surface: a press on one must not start a steer.
for (const b of [hud.playButton, hud.cardButton]) b.addEventListener('pointerdown', (e) => e.stopPropagation());

const resize = () => {
  const r = app.getBoundingClientRect();
  view.resize(r.width, r.height);
  arrow.setAspect(r.width / r.height);
  frames?.note('resize');
};
addEventListener('resize', resize);
resize();

// In a round, the frame rate goes to the PC with the event log: one `fps` event per 10 s window (fps_read.py).
const fps = round ? new FrameRate((w) => log.log('fps', { ...w, s: w.s.join(',') }), () => screen === 'play' ? 'level' : 'home') : null;
const playable = new PlayableMark((ms) => log.log('playable', { ms }));

// The loop. It stops while paused, after the frame in hand is drawn (so a pause during loading still shows the
// world under the overlay), and starts again on the pause's tap.
let last = performance.now();
let readyFlag = false;
let looping = false;
function frame(now: number): void {
  const t0 = performance.now();
  // Clamped at 0: after a resume `last` is performance.now(), which can be later than the next frame's timestamp.
  const dt = Math.max(0, Math.min(100, now - last));
  last = now;
  let ticks = 0;
  if (screen === 'play' && !pause.paused) {
    if (bot && titleUp) { titleUp = false; hud.showTitle(false); }
    if (bot) {
      ticks = sim.advanceTicks(dt);
      for (let n = ticks; n > 0; n--) { bot.think(); sim.update(); }
    } else ticks = sim.advance(dt);
    if (sim.events.length) {
      for (const e of sim.events) if (e.t === 'lift') { sound.lift(sim.cls(e.i)); frames?.note('lift'); }
      view.onEvents(sim.events);
      sim.events.length = 0;
    }
    hud.update(sim);
    const pointed = sim.phase === 'playing' ? arrow.update(sim) : -1;
    hud.pointArrow(pointed >= 0 ? { dx: sim.ox[pointed] - sim.x, dz: sim.oz[pointed] - sim.z } : null);
    if (!shownResult && sim.phase === 'won') {
      shownResult = true;
      progress.unlocked = Math.max(progress.unlocked, Math.min(LEVELS.length, sim.row.id + 1));
      if (!params.has('fresh')) saveProgress(progress);
      hud.showWon(sim.row.id, sim.secondsLeft, sim.row.id >= LEVELS.length);
      if (again) againTimer = setTimeout(() => { againTimer = null; play(sim.row.id); }, 1500);
      log.log('level_complete', {
        level: sim.row.id, try: tries.get(sim.row.id) ?? 1, seconds: +(sim.row.clock - sim.secondsLeft).toFixed(2),
        left: +sim.secondsLeft.toFixed(2), shown: Math.ceil(sim.secondsLeft),
      });
    } else if (!shownResult && sim.phase === 'failed') {
      shownResult = true;
      hud.showFailed();
      if (again) againTimer = setTimeout(() => { againTimer = null; play(sim.row.id); }, 1500);
      log.log('level_fail', {
        level: sim.row.id, try: tries.get(sim.row.id) ?? 1, step: sim.step,
        goal: sim.goal.map((g) => `${Math.min(g.got, g.n)}/${g.n}`).join(','),
      });
    }
  }
  view.frame(pause.paused ? 0 : dt / 1000);
  playable.afterDraw(now);
  const t1 = performance.now();
  fps?.frame(now, t1 - t0);
  if (frames) {
    if (t1 - framesSentAt >= 5000) { framesSentAt = t1; frames.note('send'); }
    frames.frame(now, t0, t1, ticks, sim?.owed ?? 0);
    if (framesSentAt === t1) sendFramesNow(false);
  }
  readyFlag = true;
  if (pause.paused) looping = false;
  else requestAnimationFrame(frame);
}

const pause = new PauseController(app, {
  pause() {
    sound.setPaused(true);
    sim?.move(0, 0);
    fps?.flush();
    sendFramesNow(true);
    log.log('pause', { screen, level: sim?.row.id ?? 0, left: sim ? +sim.secondsLeft.toFixed(2) : 0 });
  },
  resume() {
    sound.setPaused(false);
    log.log('resume', { screen, level: sim?.row.id ?? 0, left: sim ? +sim.secondsLeft.toFixed(2) : 0 });
    if (!looping) { looping = true; last = performance.now(); requestAnimationFrame(frame); }
  },
});

// Hidden or closed: the session ends and a round sends what it has now (the page may not come back).
const onHidden = () => {
  sessions.hidden();
  sendFramesNow(true);
  void round?.now();
};
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') onHidden();
  else sessions.shown();
});
addEventListener('pagehide', onHidden);

const forced = Number(params.get('level'));
if (forced >= 1) play(forced);
else if (!saved) {
  // A first visit (TOR-T04-Q5): level 1 with the title; from now on a visit is a later one and opens on home.
  play(1, true);
  if (!params.has('fresh')) saveProgress(progress);
}
else goHome();

looping = true;
requestAnimationFrame(frame);

// The kit's test hook (browser-game-kit contract.md), only with ?test.
if (params.has('test')) {
  const center = (b: HTMLElement) => {
    if (b.offsetParent === null || b.closest('[hidden]')) return null;
    const r = b.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  };
  (window as unknown as { __game: unknown }).__game = {
    ready: () => readyFlag,
    state: () => ({
      screen, title: titleUp, level: sim.row.id, phase: sim.phase, step: sim.step, meter: +sim.meter.toFixed(3),
      secondsLeft: +sim.secondsLeft.toFixed(2), x: +sim.x.toFixed(2), z: +sim.z.toFixed(2),
      goal: sim.goal.map((g) => ({ kind: g.kind, got: g.got, n: g.n })), unlocked: progress.unlocked,
      lifted: sim.alive.length - sim.alive.reduce((a, b) => a + b, 0), ab: log.ab, paused: pause.paused,
      v: +sim.speedNow.toFixed(3), clock: sim.row.clock, arrow: arrow.target,
      ups: `${sim.upgrades.startSize}/${sim.upgrades.speed}/${sim.upgrades.time}`,
    }),
    point: (id: string) => {
      if (id === 'play') return center(hud.playButton);
      if (id === 'next' || id === 'retry' || id === 'card') return center(hud.cardButton);
      if (id === 'saucer') return view.toPage(sim.x, 0, sim.z);
      return null;
    },
    events: () => log.mine(),
    /** The ground point under a page point, metres (TOR-T10: the screen's shape measured). */
    ground: (px: number, py: number) => view.groundAt(px, py),
    sound: () => sound.state(),
    /** Pause and resume as the page's own events would (a check cannot hide a headless page). */
    pause: () => pause.pause(),
    resume: () => pause.resume(),
  };
}
