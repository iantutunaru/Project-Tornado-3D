// The grey box (TOR-T04): wires the sim, the 3D view, the drag input and the HTML screens. A first visit opens
// straight on level 1 with the title over it, cleared by the first drag; later visits open on home (TOR-T04-Q5).
// Link parameters: `?test` puts the kit's test hook on the page (browser-game-kit contract.md); `?level=N` starts on
// level N (for checks); `?fresh` plays as a first visit without touching the saved progress; with `?test`,
// `&bot=low|mid|high` lets the test bot steer each level through the same input a drag gives (for checks and the
// phone's frame round).
import { Bot, SKILLS } from './bot/bot.ts';
import { attachDrag } from './input/drag.ts';
import { loadProgress, saveProgress, type Progress } from './meta/save.ts';
import { LEVELS } from './sim/levels.ts';
import { Sim } from './sim/sim.ts';
import { Hud } from './ui/hud.ts';
import './ui/style.css';
import { GameView } from './view/scene.ts';

type Screen = 'home' | 'play';

const params = new URLSearchParams(location.search);
const app = document.getElementById('app')!;
const canvas = document.getElementById('view') as HTMLCanvasElement;
const view = new GameView(canvas);
const hud = new Hud(app);

const saved = params.has('fresh') ? null : loadProgress();
const progress: Progress = saved ?? { unlocked: 1 };
let screen: Screen = 'home';
let sim: Sim;
let titleUp = false;
let shownResult = false;

const botSkill = params.has('test') ? SKILLS.find((k) => k.name === params.get('bot')) : undefined;
let bot: Bot | null = null;

function load(level: number): void {
  const row = LEVELS[Math.min(LEVELS.length, Math.max(1, level)) - 1];
  sim = new Sim(row, { record: true });
  view.load(sim);
  shownResult = false;
  bot = botSkill ? new Bot(sim, botSkill, row.id * 1009) : null;
}

function play(level: number, withTitle = false): void {
  load(level);
  screen = 'play';
  hud.showPlay(sim);
  titleUp = withTitle;
  hud.showTitle(withTitle);
}

function goHome(): void {
  load(progress.unlocked);
  screen = 'home';
  hud.showHome(progress.unlocked);
}

attachDrag(app, {
  onMove(dx, dz) {
    if (screen !== 'play' || sim.phase === 'won' || sim.phase === 'failed') return;
    sim.move(dx, dz);
  },
  onFirstSteer() {
    if (titleUp) { titleUp = false; hud.showTitle(false); }
  },
});

hud.playButton.addEventListener('click', () => play(progress.unlocked));
hud.cardButton.addEventListener('click', () => {
  if (sim.phase === 'won') play(sim.row.id >= LEVELS.length ? sim.row.id : sim.row.id + 1);
  else play(sim.row.id);
});
// The buttons sit on the drag surface: a press on one must not start a steer.
for (const b of [hud.playButton, hud.cardButton]) b.addEventListener('pointerdown', (e) => e.stopPropagation());

const resize = () => {
  const r = app.getBoundingClientRect();
  view.resize(r.width, r.height);
};
addEventListener('resize', resize);
resize();

const forced = Number(params.get('level'));
if (forced >= 1) play(forced);
else if (!saved) play(1, true);
else goHome();

let last = performance.now();
let readyFlag = false;
function frame(now: number): void {
  const dt = Math.min(100, now - last);
  last = now;
  if (screen === 'play') {
    if (bot && titleUp) { titleUp = false; hud.showTitle(false); }
    if (bot) { for (let n = sim.advanceTicks(dt); n > 0; n--) { bot.think(); sim.update(); } } else sim.advance(dt);
    if (sim.events.length) { view.onEvents(sim.events); sim.events.length = 0; }
    hud.update(sim);
    if (!shownResult && sim.phase === 'won') {
      shownResult = true;
      progress.unlocked = Math.max(progress.unlocked, Math.min(LEVELS.length, sim.row.id + 1));
      if (!params.has('fresh')) saveProgress(progress);
      hud.showWon(sim.row.id, sim.secondsLeft, sim.row.id >= LEVELS.length);
    } else if (!shownResult && sim.phase === 'failed') {
      shownResult = true;
      hud.showFailed();
    }
  }
  view.frame(dt / 1000);
  readyFlag = true;
  requestAnimationFrame(frame);
}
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
      lifted: sim.alive.length - sim.alive.reduce((a, b) => a + b, 0),
    }),
    point: (id: string) => {
      if (id === 'play') return center(hud.playButton);
      if (id === 'next' || id === 'retry' || id === 'card') return center(hud.cardButton);
      if (id === 'saucer') return view.toPage(sim.x, 0, sim.z);
      return null;
    },
  };
}
