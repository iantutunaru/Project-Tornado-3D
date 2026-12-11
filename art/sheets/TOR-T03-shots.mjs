// TOR-T03's shots: serves the project on port 5181 while it runs, opens TOR-T03-game.html in headless Chrome at the
// iPhone 13's Safari size (390 x 699 at 3x) and runs a list of calls on window.t03, each picture saved as a PNG.
// Usage: node art/sheets/TOR-T03-shots.mjs <list.json> <out folder>   (from the project's root)
// list.json: [{ "stage": [level, x, z, step] } | { "put": {...} | null } | { "box": true|false, "note": "..." }
//             | { "page": "/index.html?test&...", "until": "s.phase === 'won'", "wait": ms, "name": "..." }
//             | { "at": "note" }  (where the saucer stands on the page)
//             | { "shot": side, "tall"?: n, "name": "..." } | { "close": {...}, "size": n, "pitch": n, "bg": "#...", "name": "..." }]
// Needs the browser-game-kit skill's lib/chrome.mjs; KIT names its folder when it is not in the usual place.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createServer } from 'vite';

const kit = process.env.KIT ?? join(homedir(), '.claude/skills/browser-game-kit');
const { run } = await import(pathToFileURL(join(kit, 'scripts/lib/chrome.mjs')).href);
run({ limit: 110, needsArgs: 2, usage: 'node art/sheets/TOR-T03-shots.mjs <list.json> <out folder>' }, async ({ open, args }) => {
  const [list, out] = args;
  mkdirSync(out, { recursive: true });
  const server = await createServer({ server: { port: 5181, strictPort: true, host: '127.0.0.1', hmr: false }, logLevel: 'error' });
  await server.listen();
  try {
    const page = await open();
    await page.phone({ width: 390, height: 699, scale: 3 });
    await page.goto('http://127.0.0.1:5181/art/sheets/TOR-T03-game.html');
    await page.waitForGame({ timeoutMs: 40000 });
    const call = (f, ...a) => page.evaluate(`window.t03.${f}(${a.map((v) => JSON.stringify(v ?? null)).join(',')})`);
    const save = (name, url) => { writeFileSync(join(out, `${name}.png`), Buffer.from(url.split(',')[1], 'base64')); console.log('OK', name); };
    for (const s of JSON.parse(readFileSync(list, 'utf8'))) {
      if (s.page) { // the game's own page: load, wait until its state matches, shoot the screen
        const game = await open();
        await game.phone({ width: 390, height: 699, scale: 3 });
        await game.goto(`http://127.0.0.1:5181${s.page}`);
        await game.waitForGame({ timeoutMs: 40000 });
        const end = Date.now() + (s.limit ?? 30) * 1000;
        const met = () => game.evaluate(`(() => { const s = window.__game.state(); return !!(${s.until ?? 'true'}); })()`);
        while (!(await met())) {
          if (Date.now() > end) throw new Error(`${s.name}: ${s.until} never came, ${JSON.stringify(await game.evaluate('window.__game.state()'))}`);
          await new Promise((r) => setTimeout(r, 50));
        }
        await new Promise((r) => setTimeout(r, s.wait ?? 0));
        writeFileSync(join(out, `${s.name}.png`), await game.screenshot());
        console.log('OK', s.name, JSON.stringify(await game.evaluate('(({phase,level,step,secondsLeft,screen})=>({phase,level,step,secondsLeft,screen}))(window.__game.state())')));
        await game.send('Page.navigate', { url: 'about:blank' });
        continue;
      }
      if (s.stage) await call('stage', ...s.stage);
      else if ('put' in s) await call('put', s.put);
      else if ('box' in s) console.log('BOX', s.note ?? '', JSON.stringify(await call('box', s.box)));
      else if ('shot' in s) save(s.name, await call('shot', s.shot, s.tall ?? s.shot));
      else if (s.at) console.log('AT', s.at, JSON.stringify(await call('at')));
      else if (s.close) save(s.name, await call('close', s.close, s.size, s.pitch, s.bg));
    }
  } finally {
    await server.close();
  }
});
