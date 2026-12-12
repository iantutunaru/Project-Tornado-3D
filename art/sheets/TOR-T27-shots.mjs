// TOR-T27's shots for sheet 1: opens pages of a running dev server (npm run dev, or port 5181) in headless Chrome at the
// iPhone 13's Safari size (390 x 699 at 3x) and saves each as a PNG. The game's own page for the saucers and hats in play,
// on the cards and home; TOR-T27-game.html for the close-ups and the cat's pictures (window.t27, a data URL each).
// Usage: node art/sheets/TOR-T27-shots.mjs <base url> <list.json> <out folder>   (from the project's root)
// list.json: [{ "page": "/index.html?test&...", "until": "s.step === 3", "js": "...", "then": "s.carded", "wait": ms,
//               "name": "...", "also": [{ "js": "...", "until": "...", "wait": ms, "name": "..." }] }
//             | { "t27": "close('S4-gold','straw',300,52,'#d2d6db')", "name": "..." }]
// `until` and `then` see the game's state as `s` (window.__game.state()); `js` runs once `until` holds, then `then` is waited
// for. `also` goes on with the same page: each step's js, its wait for its until, then its shot. A step that never comes
// stops the run with the state it saw. Needs the browser-game-kit skill's lib/chrome.mjs; KIT names its folder.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const kit = process.env.KIT ?? join(homedir(), '.claude/skills/browser-game-kit');
const { run } = await import(pathToFileURL(join(kit, 'scripts/lib/chrome.mjs')).href);
run({ limit: 900, needsArgs: 3, usage: 'node art/sheets/TOR-T27-shots.mjs <base url> <list.json> <out folder>' }, async ({ open, args }) => {
  const [base, list, out] = args;
  mkdirSync(out, { recursive: true });
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  let tool = null;
  for (const s of JSON.parse(readFileSync(list, 'utf8'))) {
    if (s.t27) { // the working page: one call that gives a picture
      if (!tool) {
        tool = await open();
        await tool.phone({ width: 390, height: 699, scale: 3 });
        await tool.goto(`${base}/art/sheets/TOR-T27-game.html`);
        await tool.waitForGame({ timeoutMs: 60000 });
      }
      const url = await tool.evaluate(`window.t27.${s.t27}`);
      writeFileSync(join(out, `${s.name}.png`), Buffer.from(url.split(',')[1], 'base64'));
      console.log('OK', s.name);
      continue;
    }
    const game = await open();
    await game.phone({ width: 390, height: 699, scale: 3 });
    await game.goto(`${base}${s.page}`);
    await game.waitForGame({ timeoutMs: 60000 });
    const state = () => game.evaluate('window.__game.state()');
    const until = async (cond, limit, name) => {
      const end = Date.now() + (limit ?? 120) * 1000;
      while (!(await game.evaluate(`(() => { const s = window.__game.state(); return !!(${cond ?? 'true'}); })()`))) {
        if (Date.now() > end) throw new Error(`${name}: ${cond} never came in ${limit ?? 120} s, ${JSON.stringify(await state())}`);
        await sleep(50);
      }
    };
    const shoot = async (name) => {
      writeFileSync(join(out, `${name}.png`), await game.screenshot());
      const { screen, phase, level, step, calling, carded } = await state();
      console.log('OK', name, JSON.stringify({ screen, phase, level, step, calling, carded }));
    };
    await until(s.until, s.limit, s.name);
    if (s.js) await game.evaluate(s.js);
    await until(s.then, s.limit, s.name);
    await sleep(s.wait ?? 0);
    await shoot(s.name);
    for (const a of s.also ?? []) {
      if (a.js) await game.evaluate(a.js);
      await until(a.until, a.limit, a.name);
      await sleep(a.wait ?? 0);
      await shoot(a.name);
    }
    await game.send('Page.navigate', { url: 'about:blank' });
  }
});
