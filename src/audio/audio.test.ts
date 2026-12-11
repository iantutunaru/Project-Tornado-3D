// The sounds' logic (TOR-T26), without Web Audio: the run of quick lifts, a level's cues on real bot runs, the volumes, the
// bundle, the buzz. Each test of a rule holds a case the rule must refuse.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import LOOPS from '../../art/audio/game/loops.json' with { type: 'json' };
import { Bot, SKILLS } from '../bot/bot.ts';
import { buildUpgrades } from '../meta/economy.ts';
import { LEVELS } from '../sim/levels.ts';
import { levelLayout } from '../sim/place.ts';
import { Sim, type SimEvent } from '../sim/sim.ts';
import { LOW_SECONDS } from '../ui/order.ts';
import { readBundle } from './bundle.ts';
import { LiftRun, RUSH_RATE, farmerCry, liftRate, scale } from './cues.ts';
import { BUZZ, buzz } from './haptics.ts';
import { LevelSounds } from './level.ts';
import { Volumes } from './volumes.ts';

const semitones = (rate: number) => Math.round(12 * Math.log2(rate));

test('quick lifts climb eight steps and hold; half a second without one starts again (Q5)', () => {
  const run = new LiftRun();
  const steps = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90].map((t) => run.next(t, 1)!.step);
  assert.deepEqual(steps, [0, 1, 2, 3, 4, 5, 6, 7, 7, 7]);
  assert.equal(run.next(120, 1)!.step, 7, '30 ticks later is still the same run');
  assert.equal(run.next(151, 1)!.step, 0, '31 ticks later is a new one');
  run.reset();
  assert.equal(run.next(152, 1)!.step, 0);
});

test('lifts within 50 ms are one sound, the biggest thing\'s (Q5)', () => {
  const run = new LiftRun();
  assert.deepEqual(run.next(100, 2), { bigger: false, step: 0 });
  assert.equal(run.next(101, 2), null);
  assert.deepEqual(run.next(102, 4), { bigger: true, step: 0 });
  assert.equal(run.next(102, 3), null);
  assert.deepEqual(run.next(103, 1), { bigger: false, step: 1 }, '3 ticks after the first is a new sound');
});

test('a run climbs any key from D and from A, and the shipped lifts climb the play loop\'s own', () => {
  assert.deepEqual(scale(2, 'D'), [0, 2, 4, 5, 7, 9, 11, 12]);
  assert.deepEqual(scale(9, 'D'), [0, 2, 4, 5, 7, 9, 10, 12]);
  assert.deepEqual(scale(2, 'F'), [0, 2, 3, 5, 7, 8, 10, 12]);
  assert.deepEqual(scale(9, 'D#'), [-1, 1, 3, 5, 6, 8, 10, 11], 'D sharp major has no A: the run starts on the note under it');
  assert.throws(() => scale(2, 'H'), /no such key/);
  // The notes of a major key, semitones above C.
  const NOTES = 'C C# D D# E F F# G G# A A# B'.split(' ');
  const inKey = (key: string, n: number) => [0, 2, 4, 5, 7, 9, 11].includes((n - NOTES.indexOf(key) + 24) % 12);
  const notes = [1, 2, 3, 4, 5].flatMap((cls) => [0, 1, 2, 3, 4, 5, 6, 7].map((step) => (cls % 2 === 1 ? 2 : 9) + semitones(liftRate(cls, step))));
  assert.ok(notes.every((n) => inKey(LOOPS.play.key, n)));
  assert.ok(notes.some((n) => !inKey(LOOPS.play.key, n + 1)), 'the same run a semitone off is not in it');
});

interface Heard { tick: number; what: string; rate?: number }

/** A level flown by the middle bot, with what the level's sounds asked for. */
function fly(level: number, clockCut = 0) {
  const row = { ...LEVELS[level - 1], clock: LEVELS[level - 1].clock - clockCut };
  const sim = new Sim(row, { record: true, upgrades: buildUpgrades(level, false), objects: levelLayout(row).objects });
  const bot = new Bot(sim, SKILLS.find((s) => s.name === 'mid')!, level * 1009);
  const heard: Heard[] = [];
  const buzzes: string[] = [];
  const lifts: { tick: number; cls: number }[] = [];
  const seen: SimEvent['t'][] = [];
  const note = (what: string, rate?: number) => heard.push({ tick: sim.tick, what, rate });
  const sounds = new LevelSounds({
    play: (cue, o) => { note(cue, o?.rate); return { stop: () => note(`stop ${cue}`) }; },
    jingle: (cue) => note(cue),
    cutEnding: () => note('cut'),
    hum: (on) => { if (on !== hum) { hum = on; note(on ? 'hum on' : 'hum off'); } },
    rush: (on) => { if (on !== rush) { rush = on; note(on ? 'rush on' : 'rush off'); } },
  }, (b) => buzzes.push(b), LOW_SECONDS);
  let hum = false;
  let rush = false;
  sounds.start();
  for (let n = 0; n < 7200 && sim.phase !== 'won' && sim.phase !== 'failed'; n++) {
    bot.think();
    sim.update();
    for (const e of sim.events) { seen.push(e.t); if (e.t === 'lift') lifts.push({ tick: sim.tick, cls: sim.cls(e.i) }); }
    sounds.frame(sim, sim.events);
    sim.events.length = 0;
  }
  sounds.frame(sim, []);
  return { sim, heard, buzzes, lifts, seen, sounds };
}

/** The listening page's own run of a whole level's lifts (art/sheets/TOR-T26-sounds.html, `climb`), what the user picked by. */
function climb(lifts: { tick: number; cls: number }[]) {
  const out: { tick: number; cls: number; step: number }[] = [];
  for (const m of lifts) {
    const g = out.at(-1);
    if (g && m.tick - g.tick < 3) g.cls = Math.max(g.cls, m.cls);
    else out.push({ ...m, step: 0 });
  }
  out.forEach((g, i) => { g.step = i === 0 || g.tick - out[i - 1].tick > 30 ? 0 : Math.min(7, out[i - 1].step + 1); });
  return out;
}

test('levels 1, 4, 6 and 10: the lifts sound as the page played them, and each moment has its sound', () => {
  const MOMENTS = ['step', 'wobble', 'drop', 'bump'] as const;
  const met = new Set<SimEvent['t']>();
  for (const level of [1, 4, 6, 10]) {
    const { sim, heard, lifts, seen, buzzes } = fly(level);
    for (const t of seen) met.add(t);
    assert.equal(sim.phase, 'won');
    const sounded: { cls: number; rate: number }[] = [];
    for (const h of heard) {
      if (h.what.startsWith('stop lift')) sounded.pop();
      else if (h.what.startsWith('lift')) sounded.push({ cls: Number(h.what[4]), rate: h.rate! });
    }
    const page = climb(lifts);
    assert.ok(page.length > 5); // level 1 is won with 10 on TOR-T21's map
    assert.deepEqual(sounded, page.map((g) => ({ cls: g.cls, rate: liftRate(g.cls, g.step) })));
    const n = (what: string) => heard.filter((h) => h.what === what).length;
    for (const t of MOMENTS) assert.equal(n(t), seen.filter((s) => s === t).length, `level ${level}: ${t}`);
    assert.ok(n('goal') >= 1 && n('goal') <= sim.goal.length);
    assert.equal(n('win'), 1);
    assert.equal(n('fail'), 0);
    assert.equal(n('hum on'), n('hum off'));
    assert.ok(n('hum on') > 0);
    assert.deepEqual(buzzes, [...Array(n('step')).fill('step'), 'win']);
    // The comparison itself: a run with one lift left out is not the page's.
    assert.notDeepEqual(sounded, climb(lifts.slice(1)).map((g) => ({ cls: g.cls, rate: liftRate(g.cls, g.step) })));
  }
  // A map change can leave a moment out of these runs: then its count above is 0 against 0 and checks nothing.
  assert.deepEqual(MOMENTS.filter((t) => !met.has(t)), [], 'moments no run had');
});

test('the clock running out: five ticks, tick and tock, the music rushed for them and not after (Q16)', () => {
  const { sim, heard, lifts } = fly(6, LEVELS[5].clock - 8);
  assert.equal(sim.phase, 'failed');
  assert.deepEqual(heard.filter((h) => h.what.startsWith('tick')).map((h) => h.what), ['tick1', 'tick2', 'tick1', 'tick2', 'tick1']);
  const rush = heard.filter((h) => h.what.startsWith('rush'));
  assert.deepEqual(rush.map((h) => h.what), ['rush on', 'rush off']);
  assert.equal(heard.find((h) => h.what === 'tick1')!.tick, rush[0].tick);
  // The lifts go up with the music, and only while it is rushed.
  const on = rush[0].tick;
  const sounded = heard.filter((h) => h.what.startsWith('lift')).map((h) => ({ tick: h.tick, rate: h.rate! }));
  const want = climb(lifts).map((g) => liftRate(g.cls, g.step));
  const up = (t: number) => (t >= on ? RUSH_RATE : 1);
  const told = sounded.filter((h, i) => sounded[i + 1] === undefined || sounded[i + 1].tick - h.tick >= 3);
  assert.ok(told.some((h) => h.tick < on) && told.some((h) => h.tick >= on));
  assert.deepEqual(told.map((h) => (h.rate / up(h.tick)).toFixed(6)), want.map((r) => r.toFixed(6)));
  assert.notDeepEqual(told.map((h) => h.rate.toFixed(6)), want.map((r) => r.toFixed(6)), 'without the rise they differ');
  assert.equal(heard.filter((h) => h.what === 'fail').length, 1);
  assert.equal(heard.filter((h) => h.what === 'win').length, 0);
});

test('the next level cuts the last one\'s jingle, and nothing else does', () => {
  const { heard, sounds } = fly(1);
  const ends = () => heard.filter((h) => h.what === 'win' || h.what === 'cut').map((h) => h.what);
  assert.deepEqual(ends(), ['cut', 'win'], 'the level\'s own start, then its win');
  sounds.start();
  assert.deepEqual(ends(), ['cut', 'win', 'cut']);
});

test('a farmer cries in a different voice each time, at the toy height', () => {
  const five = [0, 1, 2, 3, 4].map(farmerCry);
  assert.equal(new Set(five.map((c) => c.cue)).size, 5);
  for (const c of five) assert.ok(c.rate >= 1.439 && c.rate <= 1.561);
});

test('volumes: kept between visits, off at 0, the icon brings the old one back (Q12)', () => {
  const kept = new Map<string, string>();
  const store = { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => { kept.set(k, v); } };
  const a = new Volumes(store);
  assert.deepEqual([a.get('sound'), a.get('music')], [1, 0.6]);
  a.set('sound', 0.5);
  a.keep();
  for (const v of [0.3, 0.05, 0]) a.set('sound', v); // dragged down to off
  a.keep();
  const b = new Volumes(store);
  assert.equal(b.get('sound'), 0);
  assert.equal(b.gain('sound'), 0);
  b.toggle('sound');
  assert.equal(b.get('sound'), 0.5, 'not the last sliver of the drag');
  b.toggle('sound');
  assert.equal(new Volumes(store).get('sound'), 0);
  assert.equal(new Volumes(store, new URLSearchParams('sound=1&music=0')).get('sound'), 1);
  assert.equal(new Volumes(store).get('sound'), 0, 'the link is for one visit');
  const linked = new Volumes(store, new URLSearchParams('sound=1&music=0'));
  linked.set('music', 0.8); // one slider moved and let go: the other's link volume is still not kept
  linked.keep();
  assert.deepEqual([new Volumes(store).get('sound'), new Volumes(store).get('music')], [0, 0.8]);
  linked.set('sound', 1);
  linked.set('music', 0.6);
  linked.keep();
  assert.equal(new Volumes(store).get('sound'), 1, 'moved by hand, it is');
  linked.toggle('sound');
  assert.equal(new Volumes(store, new URLSearchParams('music=loud')).get('music'), 0.6);
  kept.set('tor.sound.v1', '{broken');
  assert.equal(new Volumes(store).get('sound'), 1);
});

test('a bundle gives its files back, and one cut short is refused', () => {
  const head = new TextEncoder().encode('{"a":[0,2],"b":[2,3]}');
  const data = new Uint8Array(4 + head.length + 5);
  new DataView(data.buffer).setUint32(0, head.length, true);
  data.set(head, 4);
  data.set([1, 2, 3, 4, 5], 4 + head.length);
  assert.deepEqual([...readBundle(data.buffer)].map(([k, v]) => [k, [...new Uint8Array(v)]]), [['a', [1, 2]], ['b', [3, 4, 5]]]);
  assert.throws(() => readBundle(data.buffer.slice(0, -1)), /cut short at "b"/);
});

test('the buzz: where the browser can, and only after the first touch', () => {
  const asked: number[][] = [];
  const nav = (active: boolean) => ({ vibrate: (p: number[]) => { asked.push(p); return true; }, userActivation: { hasBeenActive: active } });
  assert.equal(buzz(nav(true), 'step'), true);
  assert.equal(buzz(nav(false), 'win'), false);
  assert.equal(buzz({}, 'win'), false);
  assert.equal(buzz({ vibrate: () => { throw new Error('no'); } }, 'win'), false);
  assert.deepEqual(asked, [[...BUZZ.step]]);
});
