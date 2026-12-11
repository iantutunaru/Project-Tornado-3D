// TOR-T03's motion page, checked: opens it from the disk in headless Chrome, holds moments of each mood and saves the four
// ways side by side; then counts, per way and mood, how far the picture moves between two moments (0 = it stands still).
// Usage: node art/sheets/TOR-T03-motion-check.mjs <out folder> [--still]   (from the project's root)
// Passes when all 16 pairs move and nothing is missing or logged; --still is the fail case: time does not pass, so none move.
import { mkdirSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const kit = process.env.KIT ?? join(homedir(), '.claude/skills/browser-game-kit');
const { run } = await import(pathToFileURL(join(kit, 'scripts/lib/chrome.mjs')).href);
run({ limit: 110, needsArgs: 1, usage: 'node art/sheets/TOR-T03-motion-check.mjs <out folder> [--still]' }, async ({ open, args }) => {
  const still = args.includes('--still');
  mkdirSync(args[0], { recursive: true });
  const page = await open();
  const logged = [];
  page.on('Runtime.exceptionThrown', (e) => logged.push(e.exceptionDetails.exception?.description ?? e.exceptionDetails.text));
  page.on('Runtime.consoleAPICalled', (e) => { if (e.type === 'error') logged.push(e.args.map((a) => a.value ?? a.description).join(' ')); });
  await page.phone({ width: 1290, height: 900, scale: 1 });
  await page.goto(pathToFileURL(resolve('art/sheets/TOR-T03-motion.html')).href, { waitMs: 800 });
  const until = Date.now() + 15000;
  while (!(await page.evaluate('window.motion && window.motion.ready'))) { if (Date.now() > until) throw new Error('the page never got ready'); await new Promise((r) => setTimeout(r, 100)); }
  // A strip: the four cats, drawn big, at moments of one mood.
  const strip = (mood, times) => page.evaluate(`(() => { const t = ${JSON.stringify(times)}, o = document.createElement('canvas'), s = 230; o.width = s * t.length; o.height = s * 4; const g = o.getContext('2d'); g.fillStyle = '#16243a'; g.fillRect(0, 0, o.width, o.height);
    t.forEach((a, x) => { window.motion.at('${mood}', a); big.forEach((b, y) => g.drawImage(b, x * s, y * s, s, s)); }); return o.toDataURL('image/png'); })()`);
  const moved = (mood, a, b) => page.evaluate(`(() => { const px = (t) => { window.motion.at('${mood}', t); return big.map((c) => c.getContext('2d').getImageData(0, 0, STAGE, STAGE).data); }; const p = px(${a}), q = px(${b});
    return p.map((d, i) => { let n = 0; for (let k = 0; k < d.length; k += 4) if (Math.abs(d[k] - q[i][k]) + Math.abs(d[k + 3] - q[i][k + 3]) > 60) n++; return n; }); })()`);
  let bad = 0;
  for (const mood of ['idle', 'cheer', 'alarm', 'sulk']) {
    const times = mood === 'idle' ? [0, 0.6, 1.2, 1.95, 2.4, 2.6] : [0.04, 0.1, 0.16, 0.24, 0.34, 0.5, 0.72, 1.1];
    writeFileSync(join(args[0], `${mood}.png`), Buffer.from((await strip(mood, times)).split(',')[1], 'base64'));
    // A file:// page may not read its pixels back once a picture of another file is drawn; the pictures here are data, so it may.
    const n = await moved(mood, 0.3, still ? 0.3 : 0.75);
    n.forEach((v, i) => { const ok = v > 300; bad += !ok; console.log(ok ? 'OK  ' : 'FAIL', mood, `way ${i + 1}: ${v} of ${640 * 640} px differ`); });
  }
  // Nothing may touch its canvas's edge: what swings out would be cut off there.
  const cut = await page.evaluate(`(() => { let worst = 0; for (const m of ['idle', 'cheer', 'alarm', 'sulk']) for (let t = 0; t < 1.5; t += 0.05) { window.motion.at(m, t); for (const c of big) { const d = c.getContext('2d').getImageData(0, 0, STAGE, STAGE).data; let n = 0;
    for (let i = 0; i < STAGE; i++) for (const k of [i, i + STAGE * (STAGE - 1), i * STAGE, i * STAGE + STAGE - 1]) if (d[k * 4 + 3] > 20) n++; worst = Math.max(worst, n); } } return worst; })()`);
  console.log(cut ? 'FAIL' : 'OK  ', `${cut} px of a cat on its canvas's edge, at worst`);
  await page.evaluate("window.motion.at('cheer', 0.72)");
  writeFileSync(join(args[0], 'page.png'), await page.screenshot());
  const missing = await page.evaluate("[...document.images].filter((i) => !i.naturalWidth).length");
  console.log(missing ? 'FAIL' : 'OK  ', `${missing} pictures missing`);
  console.log(logged.length ? 'FAIL' : 'OK  ', `${logged.length} errors logged`, logged.slice(0, 2).join(' | '));
  if (bad || missing || cut || logged.length) { console.log(`${bad} of 16 stand still`); return 1; }
});
