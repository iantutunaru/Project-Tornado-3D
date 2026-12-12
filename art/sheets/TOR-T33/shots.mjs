// TOR-T33 inventory: every screen of the running game at the iPhone 13's size (390 x 844, 3x), one PNG each; the dev
// server must run. `crops.py <out folder's parent>` then cuts the code-drawn pieces into inventory-closeups.jpg.
// Usage: node art/sheets/TOR-T33/shots.mjs <out folder>/shots http://localhost:5180   (about 3 minutes)
import { mkdirSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const kit = join(homedir(), '.claude/skills/browser-game-kit/scripts/lib/chrome.mjs');
const { fail, run, sleep } = await import(pathToFileURL(kit).href);

const now = Date.now();
const progress = { unlocked: 6, credits: 420, upgrades: { startSize: 1, speed: 1, time: 0 }, metUpgrades: true, packs: [], cards: [], newCards: [],
  stars: [3, 2, 2, 1, 3], bestPay: [50, 60, 70, 80, 90], warnRace: true };
const rivals = [{ wins: 3, level: 5, seed: 11 }, { wins: 1, level: 3, seed: 22 }, { wins: 2, level: 4, seed: 33 }, { wins: 0, level: 2, seed: 44 }];
const running = { v: 1, status: 'running', race: 1, arm: 'A', openedAt: now - 3600e3, endsAt: now + 20 * 3600e3, startLevel: 1, player: 2, rivals,
  finished: 4, last: { level: 5, won: true, rivals: [true, false, true, false] }, result: null, paid: false };
const ended = { ...running, status: 'ended', player: 5, rivals: rivals.map((r, i) => ({ ...r, wins: [4, 2, 3, 1][i] })),
  result: { place: 1, prize: 120, reason: 'five', endedAt: now - 1000 }, paid: false };

run({ limit: 280, needsArgs: 2, usage: 'node shots.mjs <out> <base>' }, async ({ open, args }) => {
  const [out, base] = args;
  mkdirSync(out, { recursive: true });
  const page = await open();
  await page.phone({ width: 390, height: 844, scale: 3 });
  const errs = [];
  page.on('Runtime.exceptionThrown', (e) => errs.push(e.exceptionDetails.exception?.description ?? e.exceptionDetails.text));
  await page.send('Runtime.enable');
  const st = () => page.evaluate('window.__game.state()');
  const shot = async (name) => { await sleep(500); writeFileSync(join(out, `${name}.png`), await page.screenshot()); console.log('shot', name); };
  const click = (id) => page.evaluate(`(() => { const b = document.getElementById(${JSON.stringify(id)}); if (!b) return false; b.click(); return true; })()`);
  const waitFor = async (f, ms, what) => {
    const t0 = Date.now();
    while (Date.now() - t0 < ms) { if (f(await st())) return; await sleep(150); }
    fail(`never reached: ${what}; state ${JSON.stringify(await st()).slice(0, 400)}`);
  };
  const seed = async (race, link = '', p = progress) => {
    await page.goto(`${base}/?test`, { waitMs: 200 });
    await page.evaluate(`localStorage.clear(); localStorage.setItem('tor.progress.v1', ${JSON.stringify(JSON.stringify(p))}); localStorage.setItem('tor.race.v1', ${JSON.stringify(JSON.stringify(race))}); true`);
    await page.goto(`${base}/?test${link}`, { waitMs: 300 });
    await page.waitForGame({ timeoutMs: 60000 });
  };
  const drag = "(()=>{const a=document.getElementById('app');a.setPointerCapture=()=>{};const r=a.getBoundingClientRect();const x=r.left+r.width/2,y=r.top+r.height/2;const o={pointerId:7,bubbles:true,isPrimary:true,pointerType:'mouse'};a.dispatchEvent(new PointerEvent('pointerdown',{...o,clientX:x,clientY:y}));a.dispatchEvent(new PointerEvent('pointermove',{...o,clientX:x+40,clientY:y}));a.dispatchEvent(new PointerEvent('pointerup',{...o,clientX:x+40,clientY:y}));return true})()";

  // A. Home and the meta screens, a race running.
  await seed(running);
  await waitFor((s) => s.screen === 'home', 5000, 'home');
  await shot('01-home');
  await click('race-card'); await shot('02-race-panel'); await click('race-close');
  await click('upgrades'); await shot('03-upgrades'); await click('upgrades-close');
  await click('shop'); await shot('04-shop'); await click('go-home');
  await click('album'); await shot('05-album'); await click('go-home');
  await click('levels'); await shot('06-levels'); await click('go-home');
  await click('settings'); await shot('07-settings'); await click('settings-close');
  // Play: the ready screen, the HUD, the pause, the race's warning, then the fail card with the race's line.
  await click('play');
  await waitFor((s) => s.screen === 'play' && s.phase === 'ready', 8000, 'ready');
  await shot('08-ready');
  await page.evaluate(drag);
  await waitFor((s) => s.phase === 'playing', 3000, 'playing');
  await sleep(1500);
  await shot('09-hud');
  await click('pause-button'); await shot('10-pause');
  await click('pause-restart'); await shot('11-warn'); await click('warn-cancel');
  await click('pause-button'); // resumes
  await page.evaluate('window.__game.resume()');
  await waitFor((s) => s.carded && s.phase !== 'won' && s.phase !== 'playing', 40000, 'the fail card');
  await shot('12-fail-card');

  // B. A replay of level 1 won by the test bot: its win card and the mock ad. A replay moves no race (TOR-T34).
  await seed(running, '&bot=high&level=1');
  await waitFor((s) => s.phase === 'won' && s.carded, 60000, "the replay's win card");
  await sleep(1800); // the stars fill
  await shot('13b-win-card-replay');
  await click('card-ad'); await sleep(600); await shot('14-ad');
  // A first win of level 1: the win card, the race's screen after it.
  await seed(running, '&bot=high&level=1', { ...progress, unlocked: 1, stars: [], bestPay: [] });
  await waitFor((s) => s.phase === 'won' && s.carded, 60000, 'the win card');
  await sleep(1800);
  await shot('13-win-card');
  await click('card-button');
  await waitFor((s) => s.race.strip, 3000, 'the race turn');
  await sleep(2500);
  await shot('15-race-turn');

  // C. An ended race on home: the results.
  await seed(ended);
  await waitFor((s) => s.race.results, 5000, 'the results');
  await shot('16-race-results');

  // D. A first visit: the title over level 1.
  await page.goto(`${base}/?test`, { waitMs: 200 });
  await page.evaluate('localStorage.clear(); true');
  await page.goto(`${base}/?test`, { waitMs: 300 });
  await page.waitForGame({ timeoutMs: 60000 });
  await shot('17-title');
  if (errs.length) { console.log('page errors:\n' + errs.join('\n')); return 1; }
  return 0;
});
