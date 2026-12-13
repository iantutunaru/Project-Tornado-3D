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
// `&noclock` sets every clock to 99 minutes, so a round can fly a level to its end (TOR-T09-Q6, Q9). A level is played
// with the upgrades the player owns; `?ups=plan` plays with those the price plan expects there, `?ups=none` with none,
// `?ups=2/1/1` with these (TOR-T25).
// The race (TOR-T05; src/race/) is hosted here: its state on its own key, its events on the log, its prize into the
// saved credits; with `?test`, `&raceshift=H` moves the race's clock H hours on (a round can see a window end).
// `?sound=0..1` and `?music=0..1` set the two volumes for this visit (TOR-T26-Q12; the settings screen's sliders keep them).
// A replay (TOR-T34): home's Levels opens the chooser; a won level below the newest open one moves no race and pays only what
// it beats its best by; the win card's Play again, the pause's Restart, and the warning before a lost level in the race.
// The looks (TOR-T27): the saucer and the hat the player wears, the looks screen from home, and a win's unlocked look on its card;
// `&saucer=<id>` and `&hat=<id|none>` hold a look over what is worn (src/meta/looks.ts ids).
import { SAUCER_LOOKS } from './view/saucer.ts';
import { SaucerPictures } from './view/saucerPicture.ts';
import { dressPoses, HATS } from './ui/hats.ts';
import { drawSaucer, hatCat, saucerBox, type SaucerArt } from './ui/lookArt.ts';
import { LooksScreen } from './ui/looks.ts';
import { newlyOpen, openLooks as looksOpenAt, unseenLooks, type Look } from './meta/looks.ts';
import { HAT_URLS, hatSheets } from './ui/hatPictures.ts';
import { wearHat } from './ui/puppet.ts';
import { EventLog, readAb, type EventData, type KeyValueStore } from './analytics/log.ts';
import { Sessions } from './analytics/session.ts';
import { buzz, tickButtons } from './audio/haptics.ts';
import { LevelSounds } from './audio/level.ts';
import { Sound } from './audio/sound.ts';
import { Volumes } from './audio/volumes.ts';
import { Bot, SKILLS } from './bot/bot.ts';
import { attachDrag } from './input/drag.ts';
import { cardOf, takeCard, type Card } from './meta/album.ts';
import { buyUpgrade, canBuy, linkUpgrades, racePrizes, type UpgradeId } from './meta/economy.ts';
import { RACE_TABLE } from './meta/raceTable.ts';
import { countsInRace, loadProgress, newProgress, saveProgress, winLevel, type Progress, type WinPay } from './meta/save.ts';
import { levelMarks, recordStars, starsFor, totalStars, upgradeTip, type StarTimes } from './meta/stars.ts';
import { takePack, type Pack } from './meta/shop.ts';
import { FrameLog, clockStep, sendFrames } from './platform/frameLog.ts';
import { GpuTimer } from './platform/gpuTimer.ts';
import { FrameRate } from './platform/frameRate.ts';
import { PauseController } from './platform/pause.ts';
import { PlayableMark } from './platform/playable.ts';
import { RoundLink, browserLabel, gpuName } from './platform/round.ts';
import { Race } from './race/race.ts';
import { PLAYER_AT, RaceScreens, TURN_MS } from './race/screens.ts';
import { Arrow } from './sim/arrow.ts';
import { screenDir } from './sim/sight.ts';
import { LEVELS } from './sim/levels.ts';
import { KINDS } from './sim/kinds.ts';
import { levelLayout } from './sim/place.ts';
import { Sim } from './sim/sim.ts';
import { TICKS_PER_SECOND, type Upgrades } from './sim/tuning.ts';
import { AdScreen, type AdMoment } from './ui/ad.ts';
import { AlbumScreen, CardFlight } from './ui/album.ts';
import { CardWait } from './ui/cardWait.ts';
import { catReady } from './ui/catView.ts';
import { HomeScreen } from './ui/home.ts';
import { Hud } from './ui/hud.ts';
import { LevelsScreen } from './ui/levels.ts';
import { LOW_SECONDS } from './ui/order.ts';
import { deafen } from './ui/parts.ts';
import { Pilot } from './ui/pilot.ts';
import { dress, PLATE_URLS } from './ui/plates.ts';
import { PictureWarmer, pagePictures } from './ui/warmPictures.ts';
import { LoadFailMessage } from './ui/loadFail.ts';
import { readFailLoads } from './platform/download.ts';
import { SettingsScreen } from './ui/settings.ts';
import { ShopScreen } from './ui/shop.ts';
import { TopBar } from './ui/topBar.ts';
import { UpgradesScreen } from './ui/upgrades.ts';
import './ui/style.css';
import './ui/meta.css';
import { readFaces, readLook } from './view/light.ts';
import { GROUND } from './view/look.ts';
import { GameView } from './view/scene.ts';
import { readDress } from './view/dressing.ts';
import { readCue, readGoal } from './view/cues.ts';
import { jitLoop } from './platform/jitProbe.ts';
import { kindPicture } from './view/kindPictures.ts';
import { readTexMax } from './view/models.ts';
import { readRender } from './view/render.ts';
import { readHide } from './view/layers.ts';
import { readCull } from './view/cull.ts';
import { readLite } from './view/lite.ts';
import { goalInReach, nextSeq, playedStep, playedStop, readWalk, scanSpots, seqIndex, SETTLE_S, standParams, standRows, standScene } from './platform/stand.ts';

type Screen = 'home' | 'play';

// `&seq=<k>`: row k of TOR-T32's stands (stand.ts) adds its own parameters to the link's, as if the link held them.
const params = standParams(new URLSearchParams(location.search));
/** `&stand`: a finger steers nothing, and a round's frames name the saucer's spot (stand.ts, TOR-T32). */
const stand = params.has('stand');
/** `&played` (with `&stand` and `?test`): the test bot plays the level up to its biggest size in play, then the stand begins (stand.ts,
 * TOR-T32-Q15). Until then the frames name the level, not a stand, so a reader leaves the bot's play out. */
const playedLink = stand && params.has('test') && params.has('played');
/** Whether the saucer stands now: from the start in a stand, after the bot's play in a played one. */
let standing = stand && !playedLink;
/** When the page started loading, ISO 8601: names a round's file (the round sends this load's own events, `log.mine()`). */
const loadedAt = new Date(Date.now() - performance.now()).toISOString();
const noClock = params.has('noclock');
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
    ratio: devicePixelRatio, portrait: innerHeight > innerWidth, gpu: gpuName(), link: `?${params.toString()}`,
  };
  round = new RoundLink(roundName, () => ({ kind: 'events', round: roundName, browser: browserLabel(), loadedAt, head, events: log.mine() }));
  // What a phone's console would show (TOR-T12 chat 20: on the iPhone the models never showed and the loop stopped
  // after three frames, with nothing in the log): script errors and console errors go to the round as `error` events.
  // The probe must never throw where the game would not: an argument with no string form becomes a marker.
  const text = (v: unknown): string => { try { return v instanceof Error ? v.stack ?? v.message : String(v ?? ''); } catch { return '[unprintable]'; } };
  const cut = (v: unknown, n: number) => text(v).slice(0, n);
  addEventListener('error', (e) => log.log('error', {
    msg: cut(e.message, 300), at: `${cut(e.filename, 200).split('/').pop()}:${e.lineno}:${e.colno}`, stack: cut((e.error as Error | undefined)?.stack, 1500),
  }));
  addEventListener('unhandledrejection', (e) => {
    const r = e.reason as { message?: unknown; stack?: unknown } | undefined;
    log.log('error', { msg: cut(r?.message ?? e.reason, 300), stack: cut(r?.stack, 1500), rejected: 1 });
  });
  const consoleError = console.error.bind(console);
  console.error = (...a: unknown[]) => {
    consoleError(...a);
    try { log.log('error', { msg: cut(a.map(text).join(' '), 2500), console: 1 }); } catch { /* the probe stays silent */ }
  };
}
/** A round's start-up mark: ms since the page started loading, as a `mark` event (the phone's slow step, TOR-T12 chat 20). */
const mark = (what: string): void => { if (round) log.log('mark', { what, ms: Math.round(performance.now()) }); };
// Whether this browser runs scripts with its JIT (jitProbe.ts): the loop's ms against 4 with it and 62 without, and whether
// WebAssembly is there (TOR-T12 chat 21: the iPhone's start was as slow as WebKit's with the JIT off).
if (round) { const j = jitLoop(); log.log('jit', { ms: Math.round(j.ms * 10) / 10, wasm: typeof WebAssembly }); }

// In a round, every frame goes to the PC as a frames file (TOR-T07-Q6), sent every 5 s and when the page is hidden;
// the frame that sends is marked `send`. Pointer events are counted by a capture listener on the window, before the
// game's own handlers (src/input/drag.ts) and the buttons' stopPropagation.
const frames = round ? new FrameLog(() => screen !== 'play' ? 'home' : standing ? standScene(sim.x, sim.z, sim.step) : 'level') : null;
const framesHead = round ? {
  head: true, ua: navigator.userAgent, screen: `${window.screen.width}x${window.screen.height}`, viewport: `${innerWidth}x${innerHeight}`,
  ratio: devicePixelRatio, gpu: gpuName(), link: `?${params.toString()}`,
  // How the view draws the sim (TOR-T07-Q15): tools/jitter_read.ts reads the drawn saucer's step by it.
  smooth: 'between', clockStep: clockStep(),
} : null;
let framesSentAt = performance.now();
/** The last frames batch on its way (a stand's row awaits it before it opens the next row), and the status a finished list keeps. */
let framesInFlight: Promise<void> = Promise.resolve();
let roundDone = '';
function sendFramesNow(all: boolean): Promise<void> {
  if (!frames || !round) return Promise.resolve();
  const lines = frames.take(all);
  if (lines.length === 0) return Promise.resolve();
  const link = round;
  return sendFrames({ round: link.name, browser: browserLabel(), loadedAt, head: framesHead, lines }, all).then((ok) => {
    // A batch that did not arrive goes back in front of the next one, and the status line says so until one does.
    if (!ok) frames.putBack(lines);
    link.flag([roundDone, ok ? '' : 'frames NOT SENT'].filter(Boolean).join(' · '));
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
// The light, L1s unless `?look=` names another (TOR-T15-Q1; light.ts); each level's own is set below.
// The dressing's density, full unless `&dress=0|1` steps it down (TOR-T12-Q36; dressing.ts).
// The lift cue and the goal marker, warm and B unless `&cue=none|warm|outline|pulse` and
// `&goal=ring|pin|pillar|pillarA|pillarB` name others (TOR-T12-Q69, Q89; cues.ts).
// The bundle's textures scaled down to 2048 or 1024 with `&tex=`, for the texture sheet (TOR-T12 chat 21; models.ts).
// The pixel ratio capped at 1.5 or 1 with `&ratio=`, and the edge smoothing off with `&aa=0`, for round 4 (TOR-T12-Q75; render.ts).
// The dressing thinned as the camera pulls back, with its painted spots, unless `&thin=0` keeps every prop
// (TOR-T12-Q84, Q85, Q87; thinning.ts, spots.ts).
// The things off screen left out and the opaque back faces undrawn, the game's way since round 2 (TOR-T32-Q12; cull.ts,
// light.ts `faced`); `&cull=off` and `&faces=both` draw them as before, to measure against. The heavy kinds drawn as
// lighter copies at the biggest size, unless `&lite=0` (TOR-T32-Q19, Q20; lite.ts).
const view = new GameView(canvas, GROUND, readLook(params), readDress(params.get('dress')), readCue(params.get('cue')),
  readGoal(params.get('goal')), readTexMax(params.get('tex')), readRender(params.get('ratio'), params.get('aa')),
  params.get('thin') !== '0', readHide(params.get('hide')), readCull(params.get('cull')), readFaces(params.get('faces')),
  readLite(params.get('lite')), readFailLoads(params));
// The models' download retried, then a message with Try again (TOR-T28-Q1); `?test&failloads=N` fails each download's first
// N tries on purpose. Each failed try and each message are logged, so a round's file shows them.
const loadFail = new LoadFailMessage(app, () => {
  log.log('load_retry', {});
  void view.loadModels();
});
dress(loadFail.box, 'panel');
dress(loadFail.button, 'smallPanel');
view.onLoadTry = (what, tryNo, err) => log.log('load_try_failed', { what, try: tryNo, why: String(err).slice(0, 160) });
view.onLoadFailed = (err) => {
  log.log('load_failed', { why: String(err).slice(0, 160) });
  loadFail.show();
};
// Each level's light (TOR-T23-Q19: afternoon on 11 to 15, golden hour on 16 to 19, sunset on 20), unless `?look=` holds one.
view.lightByLevel((level) => readLook(params, level));
// &spotdark=0..1: the spots' darker middle, as chat 26's sheet showed it (0.3); unset, SPOT.dark (flat, TOR-T12-Q88).
const spotDark = parseFloat(params.get('spotdark') ?? '');
if (spotDark >= 0 && spotDark <= 1) view.spotDark = spotDark;
// &saucer=<id> and &hat=<id|none> hold a saucer look and a hat over what the player wears (TOR-T27: checks, and the frame round
// with each look on level 20); an id the game does not have holds nothing.
const heldSaucer = params.get('saucer') ?? '';
const heldHat = params.get('hat') ?? '';
view.onMark = round ? mark : null;
// In a round each frame's draw is timed on the GPU when the browser gives the timer (Safari's "WebGL Timer Queries" flag,
// TOR-T32-Q6, Q7); the frames head says whether it does, and each frame line carries the answers that came in.
const gpuTimer = round ? new GpuTimer(view.renderer.getContext() as WebGL2RenderingContext) : null;
view.gpuTimer = gpuTimer;
if (framesHead && gpuTimer) Object.assign(framesHead, { gpuTimer: gpuTimer.available });
canvas.addEventListener('webglcontextlost', () => log.log('context_lost'));
canvas.addEventListener('webglcontextrestored', () => gpuTimer?.restart());
mark('view');
const hud = new Hud(app);
const home = new HomeScreen(app);
// The goals' pictures (TOR-T24-Q19), drawn from the view's loaded models: a kind at a time, when a level first needs it,
// at three times the 38 px they show at, then kept.
const pictures = new Map<string, string>();
hud.picture = (kind) => {
  const have = pictures.get(kind);
  const models = view.kindModels;
  if (have || !models) return have ?? null;
  const from = performance.now();
  const url = `url(${kindPicture(view.renderer, models, kind, 114, 4).toDataURL()})`;
  mark(`picture ${kind}, ${Math.round(performance.now() - from)} ms`);
  pictures.set(kind, url);
  return url;
};
/** The album's picture of a card, drawn once at three times its 80 px: a farmer's people each by their own model. */
const cardPicture = (card: Card): string | null => {
  const have = pictures.get(`card ${card.id}`);
  const models = view.kindModels;
  if (have || !models) return have ?? null;
  const from = performance.now();
  const k = KINDS.findIndex((x) => x.id === card.kind);
  const own = card.model < 0 ? models : Object.assign([...models], { [k]: [models[k][card.model]] });
  const url = `url(${kindPicture(view.renderer, own, card.kind, 240, 5).toDataURL()})`;
  mark(`card ${card.id}, ${Math.round(performance.now() - from)} ms`);
  pictures.set(`card ${card.id}`, url);
  return url;
};
/** The edge arrow for this screen's shape (TOR-T10-Q3, Q4); resize sets its aspect. */
const arrow = new Arrow();
const volumes = new Volumes(params.has('fresh') ? null : store, params);
const sound = new Sound(volumes);
sound.onState = (state) => {
  log.log('audio', { state });
  hud.showTapHint(state !== 'running');
};
sound.onLoaded = (what) => mark(`sound ${what}`);
// In a round, until the sound runs: which touches this browser counts as the user's leave for it (TOR-T26's round 1).
if (round) for (const on of ['touchstart', 'pointerdown', 'pointerup', 'touchend', 'click']) {
  addEventListener(on, () => {
    const audio = sound.state().context;
    if (audio !== 'running') log.log('gesture', { on, active: navigator.userActivation?.isActive ?? 'unknown', audio });
  }, { capture: true, passive: true });
}
const levelSounds = new LevelSounds(sound, (b) => buzz(navigator, b), LOW_SECONDS);
// Every button pops, but the pause button: the game falls silent at that tap. On the way down, so a button that goes away
// at its own click pops too.
app.addEventListener('click', (e) => {
  const b = (e.target as Element).closest('button');
  if (b && b !== hud.pauseButton && !b.disabled) sound.play('button'); // a locked look's tile takes no tap and makes no sound
}, { capture: true });

const saved = params.has('fresh') ? null : loadProgress();
const progress: Progress = saved ?? newProgress();
const keep = (): void => { if (!params.has('fresh')) saveProgress(progress); };
/** Which wear is the latest, so a hat's pictures that load late never put back an older pick. */
let wearing = 0;
/** The saucer and the hat worn (TOR-T27): on the saucer in play, in its dome and on every puppet; a link's hold wins. */
function wearLooks(): void {
  view.wearSaucer(SAUCER_LOOKS[SAUCER_LOOKS[heldSaucer] ? heldSaucer : progress.saucer] ?? SAUCER_LOOKS.teal);
  const hat = HATS[heldHat === 'none' || HATS[heldHat] ? heldHat : progress.hat];
  const n = ++wearing;
  if (!hat) { view.wearHat(null); wearHat(null); return; }
  hatSheets(hat.id).then((sheets) => {
    if (n !== wearing) return;
    const worn = { hat, sheets };
    view.wearHat(worn);
    wearHat(worn);
  }, (err: unknown) => console.error('the hat:', err)); // worn bare until a later wear loads it again
}
wearLooks();
let saucerPictures: SaucerPictures | null = null;
/** A saucer look's picture for the looks screen and the win card, by the page's own renderer (src/view/saucerPicture.ts); null
 * until the dome's poses are in. */
const saucerArt: SaucerArt = async (id, hatId, px) => {
  const poses = view.posesPicture;
  const look = SAUCER_LOOKS[id];
  if (!poses || !look) return null;
  const hat = HATS[hatId];
  const dressed = dressPoses(poses, hat ? { hat, sheets: await hatSheets(hat.id) } : null);
  saucerPictures ??= new SaucerPictures(view.renderer);
  const from = performance.now();
  const picture = saucerPictures.draw(look, dressed, px);
  mark(`saucer ${id}, ${px} px, ${Math.round(performance.now() - from)} ms`); // the phone round's timing (TOR-T27 chat 4)
  return picture;
};
/** The upgrades a level is played with: the player's own, unless the link names others. */
const upgradesFor = (level: number): Upgrades => linkUpgrades(params.get('ups'), level) ?? progress.upgrades;
let screen: Screen = 'home';
let sim: Sim;
/** The cat's mood and its calls (TOR-T03-Q3): the dome, the call and the cards all show it. */
const pilot = new Pilot();
let titleUp = false;
let shownResult = false;
/** A win's card waits about a second while the last thing goes in (TOR-T23-Q8, Q20); a fail's opens at once (TOR-T23-Q21). */
const cardWait = new CardWait();
/** This try failed once and went on with the ad's 15 seconds (TOR-T25-Q8): the race has had its turn, and there is no second ad. */
let wentOn = false;
/** The win's pay as its card shows it: what the ad doubles is what it paid (TOR-T34-Q2). */
let wonPay: WinPay | null = null;
/** This try moves the race: not a replay of a won level below the newest open one (TOR-T34-Q1). */
let counts = true;
/** The level was won before this try: after a win its main button opens the chooser when the next level is won too (`toLevels`, TOR-T34-Q5, Q13). */
let replayed = false;
/** The win card's Play again was tapped: the screens it still opens (the race's) lead to the same level (TOR-T34-Q3). */
let againAfter = false;
/** The stars the level's win gave, shown on its card. */
let wonStars = 1;
/** The looks the win's stars unlocked, the last shown on its card (TOR-T27-Q12). */
let wonLooks: Look[] = [];
/** The credits before the win's pay, for the card's count up a second after the win (TOR-T23-Q22). */
let creditsBeforeWin = 0;
/** Tries of each level in this page load (level_start's `try`). */
const tries = new Map<number, number>();

// The race (rules.md section 7; TOR-T05-Q9): the host's ports. Its state on its own key (in memory with `?fresh`);
// its events on the log with the arrays written as "a,b,c"; the prizes priced from the upgrades the next level is
// played with (TOR-T05-Q7); the visit's A/B arm (a race keeps the arm it opened with).
const RACE_KEY = 'tor.race.v1';
let raceMemory: string | null = null;
const raceShift = params.has('test') ? (parseFloat(params.get('raceshift') ?? '') || 0) * 3600_000 : 0;
const race = new Race({
  now: () => Date.now() + raceShift,
  arm: log.ab,
  table: RACE_TABLE,
  prizes: () => racePrizes(upgradesFor(progress.unlocked)),
  log: (name, data) => {
    const flat: EventData = {};
    for (const [k, v] of Object.entries(data)) {
      if (Array.isArray(v)) flat[k] = v.join(',');
      else if (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean') flat[k] = v;
    }
    log.log(name, flat);
  },
  store: params.has('fresh') || !store
    ? { load: () => raceMemory, save: (raw) => { raceMemory = raw; } }
    : { load: () => store.getItem(RACE_KEY), save: (raw) => store.setItem(RACE_KEY, raw) },
});
/** Where the results' button goes on: on to the card's level, or back to home (TOR-T05-Q20). */
let resultsFrom: 'card' | 'home' = 'home';
/** The race ended and its results wait for the final turn on the race's screen (TOR-T05-Q20). */
let resultsTimer: ReturnType<typeof setTimeout> | null = null;
/** What the level's card opens before the next level (TOR-T03-Q11): the race's screen, the results, or nothing. */
let cardOpens: 'race' | 'results' | null = null;
/** This win opened the race: its screen announces it. */
let raceOpened = false;
const raceScreens = new RaceScreens(
  { home: home.race, card: hud.raceCard, layer: app },
  { state: () => race.state, timeLeft: () => race.timeLeft, prizes: () => racePrizes(upgradesFor(progress.unlocked)) },
  { next: () => goOn(), collect },
);

// The race draws its own plain shapes and imports nothing (criterion 19): the game dresses them in the kit from outside.
for (const b of [raceScreens.closeButton, raceScreens.nextButton, raceScreens.collectButton]) dress(b, 'btn');
for (const b of app.querySelectorAll<HTMLElement>('.race-box')) dress(b, 'panel');
dress(raceScreens.homeButton, 'smallPanel');
tickButtons(app);
// In a round: each flip of a button's switch, beside what the finger felt (TOR-T26's round 2).
if (round) app.addEventListener('change', (e) => log.log('tick', { on: (e.target as Element).closest('button')?.id ?? '' }));

/** The race after a level's end (TOR-T03-Q11): a win's card opens the race's screen next; a fail's card names the leader and
 * keeps its one-tap Retry. A race that ended here shows its results before the next level (TOR-T05-Q20, Q21). */
function raceAfterLevel(won: boolean): void {
  if (!counts) return; // a replay is no turn and opens no race (TOR-T34-Q1)
  const before = race.state;
  if (wentOn) {
    // The fail before the ad was the race's turn (TOR-T25-Q8): a second fail changes nothing, a win steps the player alone, and
    // a race that ended on that fail still shows its results next.
    if (!won || before.status === 'ended') {
      if (cardOpens === 'results' && !won) raceScreens.showNews();
      return;
    }
    race.wonAfterLoss(sim.row.id);
  } else race.levelEnded(sim.row.id, won);
  const after = race.state;
  // A race opens on a win while waiting, or on the win after a race lapsed on this level (TOR-T05-Q24, Q25).
  raceOpened = after.status === 'running' && after.race !== before.race;
  const turned = before.status === 'running' && (after.finished > before.finished || after.player > before.player);
  const ended = before.status === 'running' && after.status === 'ended';
  cardOpens = won && (raceOpened || turned) ? 'race' : ended ? 'results' : null;
  if (!won && (turned || ended)) raceScreens.showNews();
}

/** The Upgrades screen shows itself once, the first time a win leaves an upgrade in reach (TOR-T25-Q2); not where a link
 * sets the upgrades or keeps the level. */
const offerUpgrades = (): boolean => sim.phase === 'won' && !progress.metUpgrades && !stay && !againAfter && !params.has('ups') && canBuy(progress);

/** After a won level the chooser comes next, not a level: after a replay (TOR-T34-Q5), unless the level after it is not won
 * yet, which comes next as after a first win (TOR-T34-Q13); and after the last level, which has no next one (TOR-T34-Q9);
 * not with `&again`, which stays on the level. */
const toLevels = (): boolean => sim.phase === 'won' && !stay
  && (sim.row.id >= LEVELS.length || (replayed && (progress.stars[sim.row.id] ?? 0) > 0));
/** The words on the button that starts what comes after the card. */
const playWords = (): string => (againAfter ? 'Play again' : toLevels() ? 'Levels' : 'Next level');
/** The words on the last button before it: the Upgrades screen may still come between. */
const nextWords = (): string => (offerUpgrades() ? 'Continue' : playWords());

/** The race's screen after a won level's card: the climb; a race that ended shows its results after the final turn. */
function showRace(): void {
  cardOpens = null;
  const ended = race.state.status === 'ended';
  app.style.setProperty('--race-tall', `${hud.cardTall}px`); // its button lies on the card's (src/race/race.css)
  hud.hideCard();
  topBar.hide();
  raceScreens.showTurn(raceOpened, ended ? 'Continue' : nextWords());
  // The race's sound lands with the player's own saucer, which climbs on a win; the rivals' steps are silent.
  if (!raceOpened) sound.play('race', { after: PLAYER_AT / 1000, ending: true });
  if (ended) resultsTimer = setTimeout(showResultsOnCard, TURN_MS);
}

/** The button of the level's card and of the race's screen: what comes next. During a final turn it shows the results now
 * rather than skipping them (TOR-T05-Q20). */
function goOn(): void {
  if (cardOpens === 'race') showRace();
  else if (cardOpens === 'results' || resultsTimer !== null) showResultsOnCard();
  else playNext();
}

/** The level after a card, or first the Upgrades screen, once. */
function playNext(): void {
  if (offerUpgrades()) openUpgrades('offer');
  else nextStep();
}

/** What comes after a card and the screens it opened: the same level again (Play again), the chooser, or the card's level. */
function nextStep(): void {
  if (againAfter) play(sim.row.id);
  else if (toLevels()) goLevels();
  else play(cardLevel());
}

/** `&again` goes on by itself, through the race's screen to the same level, and stops at a race's results, whose button
 * goes on (TOR-T05-Q20). */
function replayAgain(): void {
  if (!again) return;
  againTimer = setTimeout(() => {
    againTimer = null;
    goOn();
    if (raceScreens.turnOpen && resultsTimer === null) replayAgain();
  }, 1500);
}

function showResultsOnCard(): void {
  if (resultsTimer !== null) { clearTimeout(resultsTimer); resultsTimer = null; }
  if (againTimer !== null) { clearTimeout(againTimer); againTimer = null; } // a tap came first: `&again` stops here too
  cardOpens = null;
  resultsFrom = 'card';
  hud.hideCard();
  topBar.hide();
  raceScreens.showResults();
}

/** The results' one button: the prize into credits, then on; the next win opens the next race (TOR-T05-Q20, Q25). */
function collect(): void {
  const prize = race.collect();
  if (prize > 0) {
    progress.credits += prize;
    keep();
  }
  if (resultsFrom === 'card') { raceScreens.hideResults(); playNext(); }
  else {
    raceScreens.hideResults();
    raceScreens.showHome();
    showWallet();
    for (const b of [home.playButton, home.upgradesButton, home.shopButton, home.albumButton, home.levelsButton]) deafen(b); // under the results' button
  }
}

/** Home's race: a race that ended (on time, or while the page was closed) shows its results; one that lapsed only
 * hides home's card (TOR-T05-Q6, Q20, Q24). */
function raceOnHome(): void {
  race.tick();
  if (race.state.status === 'ended') {
    if (!raceScreens.resultsOpen) { resultsFrom = 'home'; raceScreens.showResults(); }
  } else raceScreens.showHome();
}

/** The credits' row over home, the cards and the Upgrades screen (TOR-T25-Q1, Q2). */
const topBar = new TopBar(app);
const upgrades = new UpgradesScreen(app, { buy, short: () => openShop(upgradesFrom) });
const shop = new ShopScreen(app, collectPack);
const album = new AlbumScreen(app, cardPicture);
const settings = new SettingsScreen(app, volumes, (bus) => { if (bus === 'sound') sound.play('button'); });
const levels = new LevelsScreen(app, LEVELS.length, (level) => play(level));
const looks = new LooksScreen(app, saucerArt, wearLook);
// A looks screen opened before the dome's poses were in (a tap on home's cat in the first seconds) draws its saucers then.
view.onPoses = () => looks.refresh();
const ad = new AdScreen(app, { finished: adFinished, closed: adClosed });
const cardFlight = new CardFlight(app);
topBar.credits.addEventListener('click', () => openShop(upgrades.open ? upgradesFrom : 'plain'));

/** Every screen of the page but the level's own, put away before another one takes it. */
function putAway(): void {
  home.hide();
  raceScreens.hideAll();
  for (const s of [upgrades, shop, album, settings, levels, looks]) s.hide();
  topBar.hide();
}

/** What the player holds, shown wherever it stands: the credits, and the green marks while an upgrade is in reach. */
function showWallet(): void {
  topBar.set(progress.credits);
  if (upgrades.open) upgrades.update(progress);
  showMarks();
}
/** The green marks wait for the first Upgrades screen (TOR-Q57, as TOR-T25-Q2 says): before it, the screen opens by itself. */
function showMarks(): void {
  const on = progress.metUpgrades && canBuy(progress);
  topBar.setMark(on);
  home.setMark(on);
  home.setNewCards(progress.newCards.length);
  home.setLooksMark(unseenLooks(totalStars(progress), progress.seenLooks).length > 0);
}

/** How the Upgrades screen was opened: from home, or by itself between two levels. */
type UpgradesFrom = 'home' | 'offer';
let upgradesFrom: UpgradesFrom = 'home';
function openUpgrades(from: UpgradesFrom): void {
  progress.metUpgrades = true;
  keep();
  showUpgrades(from, from === 'offer');
  log.log('upgrades_open', { from, credits: progress.credits });
}
function showUpgrades(from: UpgradesFrom, itself = false): void {
  upgradesFrom = from;
  putAway();
  hud.leave();
  topBar.show(from === 'home' ? 'upgrades' : 'offer', progress.credits);
  upgrades.nextButton.textContent = playWords();
  upgrades.show(progress, from === 'offer', itself);
}

/** The shop, from home (`plain`) or from the Upgrades screen, to which it goes back. */
let shopFrom: UpgradesFrom | 'plain' = 'plain';
function openShop(from: UpgradesFrom | 'plain'): void {
  shopFrom = from;
  putAway();
  topBar.show('shop', progress.credits);
  shop.show(progress.packs);
  log.log('shop_open', { from: from === 'plain' ? 'home' : 'upgrades', credits: progress.credits });
}

/** The box "No payment taken" was closed, by its button or the close: the pack's credits fly in (TOR-T25-Q15). */
function collectPack(pack: Pack): void {
  const before = progress.credits;
  if (takePack(progress, pack.id) === null) return;
  keep();
  sound.play('buy');
  shop.update(progress.packs);
  topBar.set(before);
  topBar.fly(shop.heapOf(pack.id), progress.credits);
  log.log('shop_pack', { pack: pack.id, paid: pack.credits, price: pack.price, credits: progress.credits });
}

function openAlbum(): void {
  putAway();
  topBar.show('album', progress.credits);
  album.show(progress.cards, progress.newCards);
  if (progress.newCards.length) { progress.newCards = []; keep(); }
}

/** The level chooser (TOR-T34-Q7, Q8), from home's tile or after a replay's win; its close leads home. */
function openLevels(): void {
  putAway();
  hud.leave();
  topBar.show('levels', progress.credits);
  levels.show(progress.unlocked, progress.stars);
  log.log('levels_open', { unlocked: progress.unlocked, stars: totalStars(progress) });
}
/** The looks screen (TOR-T27-Q4, Q9), from home's hat button or a tap on the cat; its close leads home. The open looks count as
 * seen once it has shown them with their marks. */
function openLooks(): void {
  putAway();
  hud.leave();
  topBar.show('looks', progress.credits);
  const stars = totalStars(progress);
  looks.show(stars, { saucer: progress.saucer, hat: progress.hat }, unseenLooks(stars, progress.seenLooks).map((l) => l.id));
  progress.seenLooks = looksOpenAt(stars).map((l) => l.id);
  keep();
  log.log('looks_open', { stars, saucer: progress.saucer, hat: progress.hat });
}
/** An open look tapped on the looks screen: worn from now on (TOR-T27-Q5). */
function wearLook(look: Look): void {
  progress[look.kind] = look.id;
  keep();
  wearLooks();
  looks.setWorn({ saucer: progress.saucer, hat: progress.hat });
  log.log('look_wear', { kind: look.kind, look: look.id });
}
/** The win card's line for the last look the win unlocked: its picture and name (TOR-T27-Q12); null with none. */
function freshLook(): { look: Look; draw: (box: HTMLElement) => void } | null {
  const look = wonLooks[wonLooks.length - 1];
  if (!look) return null;
  return { look, draw: (box) => {
    if (look.kind === 'hat') hatCat(box, look.id, FRESH_PIC);
    else void drawSaucer(saucerBox(box, FRESH_PIC), saucerArt, look.id, 'none');
  } };
}
/** The win card's picture of a new look, CSS px inside its 72 px frame. */
const FRESH_PIC = 58;

/** The chooser from a level's card: the level behind it is put away as on the way home. */
function goLevels(): void {
  load(progress.unlocked);
  screen = 'home';
  sound.music('home');
  titleUp = false;
  openLevels();
}

function openSettings(): void {
  putAway();
  settings.show();
}

/** The top row's close: the shop's box first, then the screen it was opened from. */
function closeScreen(): void {
  topBar.deafen();
  if (shop.open) {
    if (shop.closeBox()) return;
    if (shopFrom !== 'plain') { showUpgrades(shopFrom); return; }
  }
  openHome();
}

/** A thing was lifted: the first of its kind, or of the farmer's people, is a new card (TOR-T25-Q11). */
function liftedCard(i: number): void {
  const card = cardOf(sim.kind[i], i);
  if (!takeCard(progress, card.id)) return;
  keep();
  const url = cardPicture(card);
  if (url) {
    cardFlight.fly(card, url);
    // In a round only, so the event log of play stays as it was (the play check reads it by position): against `pictures`.
    if (round) log.log('card_fly', { card: card.id, ms: Math.round(performance.now()) });
  }
}
/** The pictures a level's new cards will need, drawn all at once while the level loads, before it is playable, so no lift
 * waits for one (TOR-T32-Q14: drawn one a frame before the first drag, as before, a drag in the first second met them at its
 * lifts, 38 to 70 ms a frame on the iPhone 13). */
let cardsToDraw: Card[] = [];
/** Draws the level's new cards' pictures now, if the models are in: at the load (`load`), or at the first frame after the
 * warm-up when the page's first level loads before its models. */
function drawCards(): void {
  if (!view.modelsReady || !view.kindModels) return;
  while (cardsToDraw.length) cardPicture(cardsToDraw.pop()!);
}

/** The mock rewarded ad (TOR-T25-Q9, Q14), from a card's button; the card waits under it. */
function openAd(moment: AdMoment): void {
  if (againTimer !== null) { clearTimeout(againTimer); againTimer = null; }
  topBar.hide();
  ad.show(moment);
  log.log('ad_shown', { moment, level: sim.row.id });
}
function adClosed(moment: AdMoment, left: number): void {
  topBar.show('card', progress.credits);
  log.log('ad_closed', { moment, level: sim.row.id, left: +left.toFixed(2) });
}
function adFinished(moment: AdMoment): void {
  if (moment === 'double' && wonPay) {
    const before = progress.credits;
    progress.credits += wonPay.paid;
    keep();
    topBar.show('card', before);
    hud.showDoubled(wonPay, cardOpens ? 'Continue' : nextWords()); // an upgrade may be in reach only now
    showMarks();
    topBar.fly(hud.cardPay, progress.credits);
  } else if (moment === 'plus15' && sim.keepGoing(MORE_SECONDS)) {
    wentOn = true;
    shownResult = false;
    raceScreens.hideAll();
    topBar.hide();
    sound.cutEnding();
    pilot.react('start');
    hud.showPlay(sim, marksNow(), true);
  }
  log.log('ad_finished', { moment, level: sim.row.id, credits: progress.credits });
}
/** The level's star marks on the clock this play started with (TOR-T37-Q5): scaled down when it is shorter than the clock the
 * table was fitted on. */
function marksNow(): StarTimes | null {
  return levelMarks(sim.row.id, sim.clockSeconds);
}

/** The win card's line with fewer than 3 stars (TOR-T34-Q6, TOR-T37-Q6): the player's own 3-star mark in whole seconds, and the
 * upgrades that can still bring it (src/meta/stars.ts, upgradeTip). */
function starHint(): { seconds: number; tip: string } | null {
  const marks = marksNow();
  if (wonStars >= 3 || !marks) return null;
  return { seconds: Math.floor(marks.three), tip: upgradeTip(sim.upgrades, sim.row.id) }; // the play's own, as its marks (a ?ups= link's)
}

/** What the fail card's ad gives, seconds (rules.md section 6). */
const MORE_SECONDS = 15;

function buy(id: UpgradeId): void {
  const price = buyUpgrade(progress, id);
  if (price === null) return;
  keep();
  sound.play('buy');
  showWallet();
  upgrades.update(progress, id);
  log.log('upgrade_buy', { id, level: progress.upgrades[id], price, credits: progress.credits });
}

const botSkill = params.has('test') ? SKILLS.find((k) => k.name === (params.get('bot') ?? (playedLink ? 'low' : null))) : undefined;
/** `&botseed=<n>`: another run of the same bot (the played stand's scan, TOR-T32); 0 by default, the bot's seed as before. */
const botSeed = Number.parseInt(params.get('botseed') ?? '', 10) || 0;
/** The played stand's end (set by the test hook): true when it stopped the bot before this tick. */
let playedCheck: (() => boolean) | null = null;
let bot: Bot | null = null;
const again = botSkill !== undefined && params.has('again');
/** The card's button replays the level, a win included (`&again` in a round's touch runs). */
const stay = params.has('again');
let againTimer: ReturnType<typeof setTimeout> | null = null;

let lastLayout: { id: number; layout: ReturnType<typeof levelLayout> } | null = null;
function load(level: number): void {
  if (againTimer !== null) { clearTimeout(againTimer); againTimer = null; }
  if (resultsTimer !== null) { clearTimeout(resultsTimer); resultsTimer = null; }
  cardOpens = null;
  againAfter = false;
  const table = LEVELS[Math.min(LEVELS.length, Math.max(1, level)) - 1];
  const row = noClock ? { ...table, clock: 99 * 60 } : table;
  // A retry gets the same layout object, so the view keeps its ground and scenery (TOR-T12-Q82).
  const ground = lastLayout && lastLayout.id === row.id ? lastLayout.layout : levelLayout(row);
  lastLayout = { id: row.id, layout: ground };
  mark('layout');
  sim = new Sim(row, { record: true, upgrades: upgradesFor(row.id), objects: ground.objects });
  mark('sim');
  view.load(sim, ground);
  mark('ground');
  levelSounds.start();
  shownResult = false;
  wentOn = false;
  wonPay = null;
  cardFlight.stop();
  cardsToDraw = [...new Map(Array.from(sim.kind, (k, i) => cardOf(k, i)).map((c) => [c.id, c])).values()].filter((c) => !progress.cards.includes(c.id));
  drawCards();
  pilot.react('start');
  arrow.reset();
  bot = botSkill ? new Bot(sim, botSkill, row.id * 1009 + botSeed) : null;
  if (bot) mark('bot');
}

function play(level: number, withTitle = false): void {
  load(level);
  counts = countsInRace(progress, sim.row.id);
  replayed = (progress.stars[sim.row.id - 1] ?? 0) > 0;
  screen = 'play';
  sound.music('play');
  putAway();
  hud.showPlay(sim, marksNow());
  titleUp = withTitle;
  hud.showTitle(withTitle);
  const n = (tries.get(sim.row.id) ?? 0) + 1;
  tries.set(sim.row.id, n);
  const data: EventData = { level: sim.row.id, try: n };
  if (bot) data.bot = bot.skill.name;
  if (noClock) data.noclock = 1;
  if (!counts) data.replay = 1;
  const u = sim.upgrades;
  data.ups = `${u.startSize}/${u.speed}/${u.time}`;
  log.log('level_start', data);
}

/** Home's own screens, over whatever level is loaded: on the way home, and when one of home's screens closes. */
function openHome(): void {
  putAway();
  hud.leave();
  home.show(progress.unlocked, totalStars(progress));
  topBar.show('home', progress.credits);
  showMarks();
  raceOnHome();
}

function goHome(): void {
  load(progress.unlocked);
  screen = 'home';
  sound.music('home');
  titleUp = false;
  openHome();
  log.log('home', { level: progress.unlocked });
}

/** Leaving a level from the pause, by Home or Restart (TOR-T25-Q3, TOR-T34-Q4): once the clock has started it is a lost level, and
 * the race's rivals take their turn, unless the level is a replay (TOR-T34-Q1). */
function quitLevel(restart: boolean): void {
  if (sim.phase !== 'playing') return;
  log.log('level_quit', { level: sim.row.id, try: tries.get(sim.row.id) ?? 1, left: +sim.secondsLeft.toFixed(2), ...(restart ? { restart: 1 } : {}) });
  if (!wentOn && counts) race.levelEnded(sim.row.id, false); // after the ad's 15 seconds the fail has had its turn already
}
function leaveLevel(): void {
  quitLevel(false);
  goHome();
}
function restartLevel(): void {
  const level = sim.row.id;
  const was = race.state.status;
  quitLevel(true);
  // A lost level that ended the race: home, where its results show, as Home leads there (TOR-T34-Q10).
  if (was === 'running' && race.state.status === 'ended') { goHome(); return; }
  play(level);
}
/** A way out of the pause would count as a lost level in a running race: the pause warns first, until "Don't ask again". */
const leavingCosts = (): boolean => sim.phase === 'playing' && counts && !wentOn && race.state.status === 'running';
function leaveBy(words: string, go: () => void): void {
  const run = (): void => { pause.resume(); go(); };
  if (!(leavingCosts() && progress.warnRace)) { run(); return; }
  pause.ask(words, (yes, tick) => {
    log.log('pause_warn', { action: words.toLowerCase(), go: yes ? 1 : 0, tick: tick ? 1 : 0 });
    if (!yes) return; // Cancel drops the tick: it is kept only with the way out it asked about (TOR-T34-Q11)
    if (tick) { progress.warnRace = false; keep(); }
    run();
  });
}

let firstSteer = false;
attachDrag(app, {
  onMove(dx, dz) {
    if (screen !== 'play' || pause.paused || sim.phase === 'won' || sim.phase === 'failed') return;
    // While the test bot flies, a finger never steers: a round's keep-awake or test taps that slide past the dead
    // zone would stop the bot (TOR-T04 r2's Chrome frame run; TOR-T07 r1's round check).
    if (bot) return;
    if (stand) return;
    sim.move(dx, dz);
  },
  onFirstSteer() {
    if (stand) return;
    if (!firstSteer) { firstSteer = true; log.log('first_tap', { ms: Math.round(performance.now()) }); }
    if (titleUp) { titleUp = false; hud.showTitle(false); }
  },
});

home.playButton.addEventListener('click', () => play(progress.unlocked));
home.upgradesButton.addEventListener('click', () => openUpgrades('home'));
// The card's home button lies on home's credits: a quick second tap would open the shop (the read of TOR-T25's diff).
topBar.homeButton.addEventListener('click', () => { goHome(); deafen(topBar.credits); });
home.shopButton.addEventListener('click', () => openShop('plain'));
home.albumButton.addEventListener('click', openAlbum);
home.levelsButton.addEventListener('click', openLevels);
home.looksButton.addEventListener('click', openLooks);
home.onCat = openLooks;
topBar.settingsButton.addEventListener('click', openSettings);
settings.closeButton.addEventListener('click', openHome);
topBar.closeButton.addEventListener('click', closeScreen);
hud.adButton.addEventListener('click', () => openAd(sim.phase === 'won' ? 'double' : 'plus15'));
upgrades.nextButton.addEventListener('click', nextStep);
/** The level the card's button starts: the next after a win, the same after a fail (or with `&again`). */
function cardLevel(): number {
  if (sim.phase === 'won' && !stay) return sim.row.id >= LEVELS.length ? sim.row.id : sim.row.id + 1;
  return sim.row.id;
}
hud.cardButton.addEventListener('click', goOn);
hud.againButton.addEventListener('click', () => { againAfter = true; goOn(); });
// The buttons sit on the drag surface: a press on one must not start a steer.
for (const b of [hud.cardButton, hud.pauseButton]) b.addEventListener('pointerdown', (e) => e.stopPropagation());

const resize = () => {
  const r = app.getBoundingClientRect();
  view.resize(r.width, r.height);
  arrow.setAspect(r.width / r.height);
  frames?.note('resize');
};
addEventListener('resize', resize);
resize();
// What the renderer really draws, so a round's file shows a `&ratio=` or `&aa=` switch took effect (TOR-T12-Q75).
if (round) log.log('drawn', { canvas: `${canvas.width}x${canvas.height}`, ratio: view.renderer.getPixelRatio(),
  aa: view.renderer.getContext().getContextAttributes()?.antialias ?? false });

// In a round, the frame rate goes to the PC with the event log: one `fps` event per 10 s window (fps_read.py).
const fps = round ? new FrameRate((w) => log.log('fps', { ...w, s: w.s.join(',') }), () => screen === 'play' ? 'level' : 'home') : null;
const uiPictures = new PictureWarmer();
const playable = new PlayableMark((ms) => {
  log.log('playable', { ms });
  void sound.load(); // after it, so the sound costs the start nothing (TOR-T26-Q3)
  // The UI's pictures, so no screen opens with gaps the first time (TOR-T28-Q5); `?test` notes any the list missed, and
  // `&warm=0` leaves them to load as each screen opens, as before, still noting them (the play check's fail case). In a
  // task of its own: off the playable frame, and a fault there cannot stop this loop.
  setTimeout(() => {
    try {
      uiPictures.start(params.get('warm') === '0' ? [] : [...pagePictures(document), ...PLATE_URLS, ...HAT_URLS], params.has('test'),
        // In a round's log only, when they were all in, against `playable` and the first `card_fly` (TOR-T28 round 2).
        (s) => { if (round) log.log('pictures', { ms: Math.round(performance.now()), asked: s.asked, failed: s.failed }); });
    } catch (e) {
      console.error('the UI pictures\' early fetch', e); // each screen then loads its own, as before
    }
  }, 0);
});

// The loop. It stops while paused, after the frame in hand is drawn (so a pause during loading still shows the
// world under the overlay), and starts again on the pause's tap.
let last = performance.now();
let readyFlag = false;
let wasReady = false;
let looping = false;
function frame(now: number): void {
  const t0 = performance.now();
  // Clamped at 0: after a resume `last` is performance.now(), which can be later than the next frame's timestamp.
  // The first frame after the warm-up (TOR-T12-Q82) starts the level at dt 0, not after the warm draw's long frame.
  const dt = view.modelsReady && !wasReady ? 0 : Math.max(0, Math.min(100, now - last));
  if (view.modelsReady && !wasReady) { hud.showPictures(); drawCards(); }
  wasReady = view.modelsReady;
  last = now;
  let ticks = 0;
  // The level waits for the farm's models (TOR-T12-Q79): until they are in and built, the sim, the clock and the bot
  // hold still, so nothing is lifted or timed before it is drawn (round 4: with the JIT the level was ready before the
  // models, a lift in that gap found no model slot and stopped the loop).
  if (screen === 'play' && !pause.paused && view.modelsReady) {
    if (bot && titleUp) { titleUp = false; hud.showTitle(false); }
    if (bot) {
      ticks = sim.advanceTicks(dt);
      for (let n = ticks; n > 0; n--) {
        if (playedCheck?.()) { ticks -= n; break; }
        bot.think(); sim.update();
      }
    } else ticks = sim.advance(dt);
    levelSounds.frame(sim, sim.events);
    pilot.frame(sim, sim.events, dt / 1000);
    if (sim.events.length) {
      for (const e of sim.events) if (e.t === 'lift') liftedCard(e.i);
      if (frames) for (const e of sim.events) if (e.t === 'lift') frames.note('lift');
      view.onEvents(sim.events);
      sim.events.length = 0;
    }
    hud.update(sim);
    const pointed = sim.phase === 'playing' ? arrow.update(sim) : -1;
    if (pointed >= 0) hud.pointArrow(screenDir(sim.ox[pointed] - sim.x, sim.oz[pointed] - sim.z), KINDS[sim.kind[pointed]].id);
    else hud.pointArrow(null);
    const cardDue = cardWait.frame(sim.phase, dt / 1000);
    // The win is paid and saved on its own frame, the card a second later (TOR-T23-Q22): a tab closed in the card's wait keeps it.
    if (!wonPay && sim.phase === 'won') {
      creditsBeforeWin = progress.credits;
      const pay = winLevel(progress, sim.row.id, wentOn ? 0 : sim.secondsLeft, LEVELS.length); // the ad's seconds are no bonus (TOR-T25-Q8)
      wonPay = pay;
      // Seconds played as the bots count them (src/bot/bot.ts, playOnce), so the star times mean what they were fitted on (TOR-T30-Q4).
      const played = sim.tick / TICKS_PER_SECOND;
      wonStars = starsFor(marksNow()!, played, wentOn);
      const starsBefore = totalStars(progress);
      recordStars(progress, sim.row.id, wonStars);
      wonLooks = newlyOpen(starsBefore, totalStars(progress));
      keep();
      // `played`: the stars' seconds, the winning tick included, where the clock (`seconds`) does not tick (TOR-T30-Q12).
      log.log('level_complete', {
        level: sim.row.id, try: tries.get(sim.row.id) ?? 1, seconds: +sim.secondsUsed.toFixed(2), played: +played.toFixed(3),
        left: +sim.secondsLeft.toFixed(2), shown: pay.seconds, screenClock: sim.clockSeconds,
        pay: pay.total, stars: wonStars, credits: progress.credits, ...(wentOn ? { wentOn: 1 } : {}),
      });
      for (const l of wonLooks) log.log('look_unlock', { kind: l.kind, look: l.id, stars: totalStars(progress) });
      // After the level's own event, so the log reads the level's end before the race's turn.
      raceAfterLevel(true);
    }
    if (!shownResult && sim.phase === 'won' && cardDue && wonPay) {
      shownResult = true;
      hud.showWon(wonPay, cardOpens ? 'Continue' : nextWords(), wonStars, starHint(), freshLook());
      topBar.show('card', creditsBeforeWin);
      showMarks();
      topBar.fly(hud.cardPay, progress.credits);
      replayAgain();
    } else if (!shownResult && sim.phase === 'failed' && cardDue) {
      shownResult = true;
      hud.showFailed(sim, !wentOn);
      topBar.show('card', progress.credits);
      showMarks();
      log.log('level_fail', {
        level: sim.row.id, try: tries.get(sim.row.id) ?? 1, step: sim.step,
        goal: sim.goal.map((g) => `${Math.min(g.got, g.n)}/${g.n}`).join(','),
        ...(wentOn ? { wentOn: 1 } : {}),
      });
      raceAfterLevel(false);
      replayAgain();
    }
  }
  if (screen === 'play' && !pause.paused && view.modelsReady) hud.showPilot(pilot, dt / 1000);
  if (screen === 'home' && !pause.paused) home.frame(dt / 1000);
  if (!pause.paused) ad.frame(dt / 1000);
  album.frame();
  view.mood = pilot.mood;
  view.eyes = pilot.eyes;
  view.frame(pause.paused ? 0 : dt / 1000);
  if (view.modelsReady) playable.afterDraw(now); // playable once the level can be played (TOR-T12-Q79)
  const t1 = performance.now();
  fps?.frame(now, t1 - t0);
  if (frames) {
    if (t1 - framesSentAt >= 5000) { framesSentAt = t1; frames.note('send'); }
    frames.frame(now, t0, t1, ticks, sim?.owed ?? 0, gpuTimer?.poll() ?? []);
    if (framesSentAt === t1) framesInFlight = sendFramesNow(false);
  }
  readyFlag = true;
  if (pause.paused) looping = false;
  else requestAnimationFrame(frame);
}

const pause = new PauseController(app, {
  pause() {
    sound.setPaused(true);
    sim?.move(0, 0);
    const inLevel = screen === 'play' && (sim.phase === 'ready' || sim.phase === 'playing');
    pause.buttons.hidden = !inLevel;
    pause.homeNote.hidden = !(inLevel && leavingCosts());
    pause.homeNote.textContent = 'Leaving or restarting counts as a lost level.';
    fps?.flush();
    void sendFramesNow(true);
    log.log('pause', { screen, level: sim?.row.id ?? 0, left: sim ? +sim.secondsLeft.toFixed(2) : 0 });
    // How often each sound has played, so a round's file shows what an answer rests on (TOR-T26).
    if (round) log.log('sounds', { ...sound.state().counts });
  },
  resume() {
    sound.setPaused(false);
    log.log('resume', { screen, level: sim?.row.id ?? 0, left: sim ? +sim.secondsLeft.toFixed(2) : 0 });
    if (!looping) { looping = true; last = performance.now(); requestAnimationFrame(frame); }
  },
});

dress(pause.box, 'panel');
for (const b of [pause.homeButton, pause.restartButton, pause.warnGo, pause.warnCancel]) dress(b, 'smallPanel');
pause.homeButton.addEventListener('click', () => leaveBy('Home', leaveLevel));
pause.restartButton.addEventListener('click', () => leaveBy('Restart', restartLevel));
hud.pauseButton.addEventListener('click', () => pause.pause());

// Hidden or closed: the session ends and a round sends what it has now (the page may not come back).
const onHidden = () => {
  sessions.hidden();
  void sendFramesNow(true);
  void round?.now();
};
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') onHidden();
  else sessions.shown();
});
addEventListener('pagehide', onHidden);

// The race's clock on home: the countdown each second, a window's end shown as it happens (TOR-T05-Q6).
setInterval(() => {
  if (screen === 'home' && !pause.paused) raceOnHome();
  else if (raceScreens.panelOpen) raceScreens.refresh();
}, 1000);

const forced = Number(params.get('level'));
if (forced >= 1) play(forced);
else if (!saved) {
  // A first visit (TOR-T04-Q5): level 1 with the title; from now on a visit is a later one and opens on home.
  play(1, true);
  keep();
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
  /** The buttons on screen under the tap bar (TOR-T24-Q3): 44 x 44 CSS px, a screen's main button 200 x 56, each measured
   * as drawn, 2.5 px inside its box all round; "" when every one meets it. */
  const smallTargets = () => [...app.querySelectorAll('button')].filter((b) => b.offsetParent !== null).flatMap((b) => {
    const r = b.getBoundingClientRect();
    const [w, h] = b.matches('.btn, .race-btn') ? [200, 56] : [44, 44];
    return r.width - 5 >= w && r.height - 5 >= h ? [] : [`${b.id} ${r.width.toFixed(1)}x${r.height.toFixed(1)}`];
  }).join(', ');
  /** TOR-T33's pictures drawn on the screen now, by name: for each selector (` | ` between them), its first shown element
   * (or its pseudo-element) has a picture for its background. Before TOR-T33 the race's saucers, banner and medals, the
   * logo and the star were shapes. `star` is the socket, `gold` a won star's gold, drawn by `::after`. */
  const ART: readonly [string, string, string?][] = [['logo', '.logo-plate | .logo-saucer'], ['star', '.star'], ['gold', '.star.won', '::after'],
    ['saucer', '.race-col .race-saucer'], ['banner', '.race-climb', '::before'], ['medal', '.race-medal'], ['clock', '.race-clock'],
    ['bigmedal', '.race-big-medal']];
  const art = () => ART.filter(([, sels, pseudo]) => sels.split(' | ').every((sel) => {
    const e = [...app.querySelectorAll<HTMLElement>(sel)].find((x) => x.offsetParent !== null);
    return !!e && getComputedStyle(e, pseudo ?? null).backgroundImage.includes('url(');
  })).map(([name]) => name).join(' ');
  /** How far the card's block or the race's box stands from the screen's middle, whole px "x,y"; "" with neither open (TOR-T03-Q12). */
  const offMiddle = () => {
    const box = [...app.querySelectorAll<HTMLElement>('.race-box, .card')].filter((e) => e.offsetParent !== null).pop();
    if (!box) return '';
    const r = app.getBoundingClientRect();
    const top = [...box.children].find((e) => (e as HTMLElement).offsetParent !== null) ?? box; // the card's top shown part: the new look's line, or the heading
    const a = (box.matches('.card') ? top : box).getBoundingClientRect();
    const b = (box.matches('.card') ? hud.cardButton : box).getBoundingClientRect();
    const px = (v: number) => Math.round(v) + 0; // no "-0"
    return `${px((b.left + b.right - r.left - r.right) / 2)},${px((a.top + b.bottom - r.top - r.bottom) / 2)}`;
  };
  /** The middle of a screen's main button, whole px: the card's and the race's after it lie on one spot (TOR-T03-Q11). */
  const mainAt = () => {
    const p = [...app.querySelectorAll<HTMLElement>('.btn, .race-btn')].map(center).filter((c) => c !== null).pop(); // the topmost screen's
    return p ? `${Math.round(p.x)},${Math.round(p.y)}` : '';
  };
  /** The words on that button (TOR-T34-Q3, Q5: Play again, Levels, Next level). */
  const mainWords = () => [...app.querySelectorAll<HTMLElement>('.btn, .race-btn')].filter((b) => center(b) !== null).pop()?.textContent ?? '';
  const stage = (x: number, z: number, step: number) => {
    sim.x = sim.px = x;
    sim.z = sim.pz = z;
    sim.step = step;
    sim.view = sim.pview = sim.tuning.viewRadius[step - 1];
  };
  // &stage=x,z,step: the level opens with the saucer there (sheet 2's panels, TOR-T12-Q22), once the models are in.
  const staged = (params.get('stage') ?? '').split(',').map(Number);
  if (staged.length === 3 && staged.every(Number.isFinite)) {
    // &live: the clock then starts with the saucer standing still, so the beam's cues run for a shot (sheet 3).
    const live = params.has('live');
    const put = () => {
      if (playedLink) return; // the played stand stages when the bot stops
      if (!(readyFlag && view.modelsReady)) { setTimeout(put, 50); return; }
      stage(staged[0], staged[1], staged[2]);
      if (live) { sim.move(1, 0); sim.move(0, 0); }
    };
    put();
  }
  // TOR-T32's stands (stand.ts): `&walk=<s>` stands that long at each of the level's scan spots, from SETTLE_S after the
  // level is ready; a row of the list (`&seq=`) stands its `hold` from the ready, then sends its files and opens the next row.
  // The played stand (TOR-T32-Q15): before each of the bot's ticks, whether it has played enough; then play stops where it
  // stands (the sim back to waiting for its first move, so nothing more is lifted and the clock holds, as in a stand from the
  // start; a thing still rising then hangs where it was) and the saucer stands at `&stage=`'s spot, or where the bot left
  // it, at the level's played size.
  if (playedLink && botSkill) {
    playedCheck = () => {
      const to = playedStep(sim.row.id, params.get('played'));
      const goalLeft = goalInReach(sim.goal.map((g) => ({ cls: KINDS[g.kind].cls, left: g.n - g.got })), sim.step);
      const why = sim.phase === 'playing' || sim.phase === 'ready' ? playedStop(sim.step, to, goalLeft, sim.tick / TICKS_PER_SECOND) : 'end';
      if (!why) return false;
      const reached = sim.step;
      bot = null;
      playedCheck = null;
      sim.move(0, 0);
      if (sim.phase === 'playing') sim.phase = 'ready';
      const at = staged.length >= 2 && Number.isFinite(staged[0]) && Number.isFinite(staged[1]) ? [staged[0], staged[1]] : [sim.x, sim.z];
      stage(at[0], at[1], to);
      standing = true;
      log.log('played_stop', { level: sim.row.id, why, reached, step: to, lifted: sim.alive.length - sim.alive.reduce((a, b) => a + b, 0),
        things: sim.alive.length, secs: +(sim.tick / TICKS_PER_SECOND).toFixed(1), x: at[0], z: at[1] });
      return true;
    };
  } else if (playedLink) standing = true; // no bot: a stand from the start
  const walkS = readWalk(params.get('walk'));
  const link = new URLSearchParams(location.search);
  const row = seqIndex(link);
  const hold = row >= 0 ? standRows(link)[row].hold : undefined;
  if (stand && (Number.isFinite(walkS) || hold !== undefined)) {
    const wait = (s: number) => new Promise((done) => setTimeout(done, s * 1000));
    const run = async () => {
      if (Number.isFinite(walkS)) {
        await wait(SETTLE_S);
        const step = sim.step;
        for (const [x, z] of scanSpots(sim.row.half, sim.tuning.viewRadius[step - 1])) {
          stage(x, z, step);
          log.log('stand_spot', { level: sim.row.id, x, z, step });
          await wait(walkS);
        }
      } else await wait(hold!);
      log.log('stand_done', { level: sim.row.id });
      if (row < 0) return;
      // A send that never gets an answer must not stop the list (round 1's second check): each wait gives up in time.
      await Promise.race([framesInFlight, wait(10)]);
      await Promise.race([Promise.all([round?.now(), sendFramesNow(true)]), wait(15)]);
      const next = nextSeq(location.search);
      if (next) { location.replace(next); return; }
      // The list's end: the status keeps saying so, and the game pauses, so the phone stops drawing (and warming) until
      // the user comes back (round 1's check).
      roundDone = 'all rows done';
      round?.flag(roundDone);
      pause.pause();
    };
    const start = () => {
      if (!(readyFlag && view.modelsReady && standing)) { setTimeout(start, 100); return; }
      void run();
    };
    setTimeout(start, 100); // after `put` has staged the saucer
  }
  (window as unknown as { __game: unknown }).__game = {
    ready: () => readyFlag && view.modelsReady, // TOR-T12: and the Synty models are in and built
    state: () => ({
      screen, title: titleUp, carded: shownResult, hint: app.querySelector<HTMLElement>('.tap-hint')!.offsetParent !== null, level: sim.row.id, phase: sim.phase, step: sim.step, meter: +sim.meter.toFixed(3),
      secondsLeft: +sim.secondsLeft.toFixed(2), x: +sim.x.toFixed(2), z: +sim.z.toFixed(2),
      goal: sim.goal.map((g) => ({ kind: g.kind, got: g.got, n: g.n })), unlocked: progress.unlocked,
      lifted: sim.alive.length - sim.alive.reduce((a, b) => a + b, 0), ab: log.ab, paused: pause.paused,
      v: +sim.speedNow.toFixed(3), clock: sim.row.clock, arrow: arrow.target,
      arrowAt: arrow.target >= 0 ? [sim.ox[arrow.target], sim.oz[arrow.target]] : null,
      ups: `${sim.upgrades.startSize}/${sim.upgrades.speed}/${sim.upgrades.time}`,
      stars: hud.starsShown, starsTotal: totalStars(progress), starsKept: progress.stars.join(''),
      credits: progress.credits, paidIn: app.querySelector('.pill span')!.textContent === progress.credits.toLocaleString('en-US'), owned: `${progress.upgrades.startSize}/${progress.upgrades.speed}/${progress.upgrades.time}`,
      upgrades: upgrades.open, shop: shop.open, album: album.open, settings: settings.open, ad: ad.open ? Math.ceil(ad.secondsLeft) : 0,
      flights: topBar.flights, cardCat: app.querySelector<HTMLElement>('.card .cat-room')!.offsetParent !== null,
      looks: looks.open, worn: `${progress.saucer},${progress.hat}`, seenLooks: progress.seenLooks.join(','),
      newLook: app.querySelector<HTMLElement>('.card-new')!.offsetParent ? app.querySelector('.card-new-words')!.textContent : '',
      lookPics: app.querySelectorAll('.looks canvas').length,
      levels: levels.open, lvFrame: getComputedStyle(app.querySelector('.lv')!).backgroundSize, bestPay: progress.bestPay.join(','), counts, warn: pause.asking, warnRace: progress.warnRace,
      starLine: app.querySelector<HTMLElement>('.card-hint')!.offsetParent ? app.querySelector('.card-hint')!.textContent : '',
      packs: progress.packs.length, cards: progress.cards.length, newCards: progress.newCards.length,
      sound: volumes.get('sound'), music: volumes.get('music'),
      upgradesNext: upgrades.nextButton.style.pointerEvents !== 'none', marked: app.querySelectorAll('.marked').length > 0, pay: hud.cardPay.offsetParent ? hud.cardPay.textContent : '', cat: pilot.mood, calling: pilot.calling, catDrawn: catReady(),
      small: smallTargets(), offMiddle: offMiddle(), mainAt: mainAt(), mainWords: mainWords(), line: app.querySelector<HTMLElement>('.card-line')!.offsetParent !== null,
      buttons: [...app.querySelectorAll('button')].filter((b) => b.offsetParent !== null).length, loadFail: loadFail.shown,
      art: art(),
      pictures: uiPictures.state(),
      // TOR-T35: a flying card's picture box, its shorter side in CSS px before its flight's scale (0 when none flies).
      flightPic: Math.max(0, ...[...app.querySelectorAll<HTMLElement>('.card-flight .ac-pic')].map((e) => Math.min(e.offsetWidth, e.offsetHeight))),
      race: {
        status: race.state.status, race: race.state.race, arm: race.state.arm, player: race.state.player,
        rivals: race.state.rivals.map((r) => r.wins), place: race.place, finished: race.state.finished,
        left: race.timeLeft, results: raceScreens.resultsOpen, panel: raceScreens.panelOpen, strip: raceScreens.turnOpen, news: [...app.querySelectorAll('.card .race-news > div')].map((e) => e.textContent).join('. '),
        climb: raceScreens.turnOpen ? [...app.querySelectorAll('.race-turn .race-count')].map((e) => e.textContent).join(' ') : '',
        home: !raceScreens.homeButton.hidden,
      },
    }),
    point: (id: string) => {
      if (id === 'next' || id === 'retry' || id === 'card') return center(hud.cardButton);
      if (id === 'pause') return center(hud.pauseButton);
      if (id === 'saucer') return view.toPage(sim.x, 0, sim.z);
      if (id === 'race-card') return center(raceScreens.homeButton);
      if (id === 'race-next') return center(raceScreens.nextButton);
      const meta: Record<string, string> = { home: 'go-home', close: 'upgrades-close', ad: 'card-ad' }; // the meta screens' buttons by their ids
      if (id in meta || ['play', 'upgrades', 'upgrades-next', 'pause-home', 'credits', 'buy-startSize', 'buy-speed', 'buy-time', 'shop', 'album', 'settings', 'settings-close', 'pack-small', 'pack-medium', 'pack-large', 'pack-collect', 'ad-close', 'sound-mute', 'music-mute', 'sound-slider', 'music-slider',
        'levels', 'card-again', 'pause-restart', 'warn-go', 'warn-cancel', 'warn-tick', 'looks', 'load-retry'].includes(id) || /^level-\d+$/.test(id) || /^look-(saucer|hat)-/.test(id)) return center(document.getElementById(meta[id] ?? id)!);
      if (id === 'race-close') return center(raceScreens.closeButton);
      if (id === 'race-collect') return center(raceScreens.collectButton);
      return null;
    },
    events: () => log.mine(),
    /** The ground point under a page point, metres (TOR-T10: the screen's shape measured). */
    ground: (px: number, py: number) => view.groundAt(px, py),
    sound: () => ({ ...sound.state(), peak: +sound.peak().toFixed(4) }),
    audioNode: () => sound.output,
    /** Pause and resume as the page's own events would (a check cannot hide a headless page). */
    pause: () => pause.pause(),
    resume: () => pause.resume(),
    /** Puts the saucer at a point and size step at once, its view eased in (TOR-T12-Q22: sheet 2's shots, the frame
     * measures beside the edge); a check pauses the game after it, or the beam lifts what it stands over. */
    stage: (x: number, z: number, step: number) => stage(x, z, step),
    /** Draws a frame now (so a hidden page, whose frames the browser slows, still measures what stands) and gives its
     * draw calls and triangles (three's renderer.info), and the geometries and textures held. */
    info: () => {
      view.frame(0);
      return { ...view.renderer.info.render, ...view.renderer.info.memory };
    },
    /** Every texture the scene's materials hold: name, size, and the video memory it takes as RGBA8 with its mipmaps
     * (TOR-T12 chat 21, the texture sheet). */
    textures: () => view.textureSizes(),
  };
}
