// TOR-T29 chat 2: shoots a page of this folder whose layers fill #cover: frame.html, the capture's wide frame, at 1920 x
// 1080 (1x), or banner.html, the page's banner, at 960 x 300 (2x). The dev server must run.
// Usage: node art/sheets/TOR-T29/frame_shot.mjs <out.png> <base> [page=frame.html] [size=1920x1080] [scale=1] [extra link]
//   e.g. node art/sheets/TOR-T29/frame_shot.mjs <scratch>/banner.png http://localhost:5180 banner.html 960x300 2
import { writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const kit = join(homedir(), '.claude/skills/browser-game-kit/scripts/lib/chrome.mjs');
const { fail, run, sleep } = await import(pathToFileURL(kit).href);

run({ limit: 60, needsArgs: 2, usage: 'node frame_shot.mjs <out.png> <base> [page] [size] [scale] [extra]' }, async ({ open, args }) => {
  const [out, base, file = 'frame.html', size = '1920x1080', scale = '1', extra = ''] = args;
  const [width, height] = size.split('x').map(Number);
  const page = await open();
  await page.phone({ width, height, scale: Number(scale) });
  const link = `${base}/art/sheets/TOR-T29/${file}${extra}`;
  await page.goto(link, { waitMs: 300 });
  // Ready: the page's flag, the font, and every background picture decoded; one that fails to load stops the run (chat 2c) (as cover_shots.mjs).
  const ready = `(async () => { if (!window.coverReady) return false; await document.fonts.ready;
    const urls = [...document.querySelectorAll('#cover *')].map((e) => getComputedStyle(e).backgroundImage)
      .flatMap((b) => [...b.matchAll(/url\\("?([^")]+)"?\\)/g)].map((m) => m[1]));
    const got = await Promise.all(urls.map((u) => new Promise((r) => { const i = new Image(); i.onload = () => r(''); i.onerror = () => r(u); i.src = u; })));
    const lost = got.filter(Boolean); if (lost.length) return 'missing: ' + lost.join(', ');
    return document.fonts.check('700 46px Fredoka') && urls.length; })()`;
  const t0 = Date.now();
  let n = await page.evaluate(ready);
  while (!n || typeof n === 'string') {
    if (typeof n === 'string') fail(`${n} at ${link}`);
    if (Date.now() - t0 > 20000) fail(`frame never ready at ${link}`);
    await sleep(200); n = await page.evaluate(ready);
  }
  await sleep(300);
  writeFileSync(out, await page.screenshot());
  console.log('shot', out, `(${n} pictures)`);
});
