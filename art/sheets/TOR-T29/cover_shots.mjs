// TOR-T29 chat 1: shoots cover.html's options at 630 x 500 CSS px, 2x (1260 x 1000 PNG each). The dev server must run.
// Usage: node art/sheets/TOR-T29/cover_shots.mjs <out folder> <base> [option ...]
//   an option is A, C, D or B:<picture in pieces/>, e.g. B:paint_s23.webp; with none, every option of the sheet.
import { mkdirSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const kit = join(homedir(), '.claude/skills/browser-game-kit/scripts/lib/chrome.mjs');
const { fail, run, sleep } = await import(pathToFileURL(kit).href);

run({ limit: 120, needsArgs: 2, usage: 'node cover_shots.mjs <out> <base> [option ...]' }, async ({ open, args }) => {
  const [out, base, ...given] = args;
  const opts = given.length ? given : ['A', 'B:paint_s23.webp', 'B:paint_s11.webp', 'C', 'D'];
  mkdirSync(out, { recursive: true });
  const page = await open();
  await page.phone({ width: 630, height: 500, scale: 2 });
  for (const o of opts) {
    const [opt, bg] = o.split(':');
    const link = `${base}/art/sheets/TOR-T29/cover.html?opt=${opt}${bg ? `&bg=./pieces/${bg}` : ''}`;
    await page.goto(link, { waitMs: 300 });
    const t0 = Date.now();
    // Ready: the page's flag, the font, and every background picture decoded; one that fails to load stops the run (chat 2c).
    const ready = `(async () => { if (!window.coverReady) return false; await document.fonts.ready;
      const urls = [...document.querySelectorAll('#cover *')].map((e) => getComputedStyle(e).backgroundImage)
        .flatMap((b) => [...b.matchAll(/url\\("?([^")]+)"?\\)/g)].map((m) => m[1]));
      const got = await Promise.all(urls.map((u) => new Promise((r) => { const i = new Image(); i.onload = () => r(''); i.onerror = () => r(u); i.src = u; })));
    const lost = got.filter(Boolean); if (lost.length) return 'missing: ' + lost.join(', ');
      return document.fonts.check('700 46px Fredoka') && urls.length; })()`;
    let n = await page.evaluate(ready);
    while (!n || typeof n === 'string') {
      if (typeof n === 'string') fail(`${n} at ${link}`);
      if (Date.now() - t0 > 20000) fail(`cover ${o} never ready at ${link}`);
      await sleep(200); n = await page.evaluate(ready);
    }
    await sleep(300);
    const name = bg ? `${opt}_${bg.replace(/\.\w+$/, '')}` : opt;
    writeFileSync(join(out, `${name}.png`), await page.screenshot());
    console.log('shot', name, `(${n} pictures)`);
  }
});
