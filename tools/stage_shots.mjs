// Shots of a level with the saucer staged at a point and a size step, the HUD hidden (TOR-T21): one PNG a shot at 390 by
// 693, 2x, and a line with its triangles, draw calls and what the page logged as a warning or an error. The look of a
// layout before a round; the dev or the preview server must run. Needs the browser-game-kit skill on this PC.
//
// Usage: node tools/stage_shots.mjs <out folder> <base url> <name:level:x:z:step[:query]> ...
//   e.g. node tools/stage_shots.mjs shots http://localhost:5180 l6:6:0:0:1 far:6:0:0:5:dress=1
// Exit 1 when a page logged a warning or an error, or never got ready.
import { mkdirSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const kit = join(homedir(), '.claude/skills/browser-game-kit/scripts/lib/chrome.mjs');
const { fail, run, sleep } = await import(pathToFileURL(kit).href);
const HIDE = "(() => { const s = document.createElement('style'); s.textContent = '#app > *:not(#view) { display: none !important }'; document.head.append(s); })()";

run({ limit: 280, needsArgs: 3, usage: 'node tools/stage_shots.mjs <out folder> <base url> <name:level:x:z:step[:query]> ...' }, async ({ open, args }) => {
  const [out, base, ...shots] = args;
  mkdirSync(out, { recursive: true });
  const page = await open();
  await page.phone({ width: 390, height: 693, scale: 2 });
  let bad = 0;
  const errs = [];
  page.on('Runtime.exceptionThrown', (e) => errs.push(e.exceptionDetails.exception?.description ?? e.exceptionDetails.text));
  page.on('Runtime.consoleAPICalled', (e) => {
    if (e.type === 'error' || e.type === 'warning') errs.push(`${e.type}: ${e.args.map((a) => a.value ?? a.description).join(' ')}`);
  });
  await page.send('Runtime.enable');
  for (const s of shots) {
    const [name, level, x, z, step, query] = s.split(':');
    await page.goto(`${base}/?test&fresh&noclock&level=${level}${query ? `&${query}` : ''}`, { waitMs: 300 });
    await page.waitForGame({ timeoutMs: 60000 });
    await page.evaluate('window.__game.pause()');
    await page.evaluate(`window.__game.stage(${x}, ${z}, ${step})`);
    await page.evaluate(HIDE);
    await sleep(400);
    const info = await page.evaluate('window.__game.info()');
    const st = await page.evaluate('window.__game.state()');
    if (st.level !== Number(level) || st.step !== Number(step)) fail(`${name}: the page is on level ${st.level}, step ${st.step}`);
    writeFileSync(join(out, `${name}.png`), await page.screenshot());
    const said = errs.splice(0);
    bad += said.length;
    console.log(`${name}: ${info.triangles} triangles, ${info.calls} calls, ${said.length ? said.join(' | ') : 'nothing logged'}`);
  }
  if (bad) fail(`${bad} warnings or errors`);
});
