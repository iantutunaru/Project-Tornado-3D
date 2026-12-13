// TOR-T29 chat 1, the cover: shots of the high test bot playing a level, one every `every` seconds, at the iPhone 13's
// size (390 x 844, 3x), for the cover's game frame. The dev server must run. Chat 2, the store page's shots: the env
// PLAY_SIZE=360x640 shoots at that size (3x) instead, on the preview server too (TOR-T29-Q8).
// Usage: node art/sheets/TOR-T29/play_shots.mjs <out folder> <base> <level> [seconds=90] [every=1.5] [extra link, e.g. &noclock]
//   e.g. node art/sheets/TOR-T29/play_shots.mjs <scratch>/shots/L20 http://localhost:5180 20 120 1.5
import { mkdirSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const kit = join(homedir(), '.claude/skills/browser-game-kit/scripts/lib/chrome.mjs');
const { fail, run, sleep } = await import(pathToFileURL(kit).href);

run({ limit: 400, needsArgs: 3, usage: 'node play_shots.mjs <out> <base> <level> [seconds] [every] [extra]' }, async ({ open, args }) => {
  const [out, base, level, secs = '90', every = '1.5', extra = ''] = args;
  mkdirSync(out, { recursive: true });
  const page = await open();
  const [w, h] = (process.env.PLAY_SIZE ?? '390x844').split('x').map(Number);
  await page.phone({ width: w, height: h, scale: 3 });
  const st = () => page.evaluate('window.__game.state()');
  await page.goto(`${base}/?test&fresh&bot=high&level=${level}${extra}`, { waitMs: 300 });
  await page.waitForGame({ timeoutMs: 90000 });
  const t0 = Date.now();
  let s = await st();
  while (s.phase !== 'playing') {
    if (Date.now() - t0 > 30000) fail(`never playing: ${JSON.stringify(s).slice(0, 300)}`);
    await sleep(300); s = await st();
  }
  console.log('playing level', s.level);
  const end = Date.now() + Number(secs) * 1000;
  let k = 0;
  while (Date.now() < end) {
    s = await st();
    if (s.phase !== 'playing') { console.log('phase', s.phase, 'at shot', k); break; }
    const name = `${String(k).padStart(3, '0')}_s${s.step}`;
    writeFileSync(join(out, `${name}.png`), await page.screenshot());
    k += 1;
    await sleep(Number(every) * 1000);
  }
  console.log('shots', k);
});
