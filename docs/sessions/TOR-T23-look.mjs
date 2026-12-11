// Shots of the feel's versions (TOR-T23) at 390 x 664 with the page's clock stepped by hand, so a half-second rise can be looked at frame by
// frame. Usage: node docs/sessions/TOR-T23-look.mjs <jobs.json> <out folder>; the jobs file is a list of
// { name, q: "bump=thud", level: 6, clock: true (the level's own clock), base: "http://localhost:4181", steps: [...] }, a step any of { stage: "x,z,step", drag: [dx, dz]
// (-1 to 1, held), free: 1 (lift the finger; the clock starts at the first drag), go: ms, shot: "name", eval: "js",
// until: "js" (runs the clock a frame at a time until it is true, at most 60 s), burst: [shots, ms between, "name"] }, done in that order.
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { homedir } from 'node:os';
import { join } from 'node:path';
const { run, sleep } = await import(pathToFileURL(join(homedir(), '.claude/skills/browser-game-kit/scripts/lib/chrome.mjs')).href);
const CLOCK = `(() => { const raf = window.requestAnimationFrame.bind(window); let q = null, t = 0;
 window.requestAnimationFrame = (f) => q ? q.push(f) : raf((n) => { t = n; f(n); });
 window.__hold = () => { q = []; };
 window.__go = (ms) => { let left = ms; while (left > 0.01) { const d = Math.min(left, 1000/60); left -= d; t += d; const now = q; q = []; for (const f of now) f(t); } return q.length; }; })()`;
run({ limit: 600, needsArgs: 2, usage: 'look.mjs <jobs.json> <out>' }, async ({ open, args }) => {
  const [jobsFile, out] = args; const jobs = JSON.parse(readFileSync(jobsFile, 'utf8')); mkdirSync(out, { recursive: true });
  const page = await open(); await page.phone({ width: 390, height: 664, scale: 2 });
  const errs = []; page.on('Runtime.exceptionThrown', (e) => errs.push(e.exceptionDetails.exception?.description ?? e.exceptionDetails.text));
  page.on('Runtime.consoleAPICalled', (e) => { if (e.type === 'error' || e.type === 'warning') errs.push(e.args.map((a) => a.value ?? a.description).join(' ').slice(0, 1500)); });
  await page.send('Runtime.enable'); await page.send('Page.enable'); await page.send('Page.addScriptToEvaluateOnNewDocument', { source: CLOCK });
  const touch = (type, x, y) => page.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
  for (const j of jobs) {
    await page.goto(`${j.base ?? 'http://localhost:5181'}/?test&fresh${j.clock ? "" : "&noclock"}&level=${j.level ?? 6}&${j.q ?? ''}`, { waitMs: 300 });
    await page.waitForGame({ timeoutMs: 60000 });
    await page.evaluate('window.__hold()'); await sleep(60); await page.evaluate('window.__go(20)');
    if (j.hide !== false) await page.evaluate("(() => { const s = document.createElement('style'); s.textContent = '#app > *:not(#view) { visibility: hidden !important }'; document.head.append(s); })()");
    let held = null;
    for (const s of j.steps) {
      if (s.stage) await page.evaluate(`window.__game.stage(${s.stage})`);
      if (s.eval) console.log(j.name, JSON.stringify(await page.evaluate(s.eval)));
      if (s.drag) { const [dx, dy] = s.drag; if (held) await touch('touchEnd'); await touch('touchStart', 195, 450); await touch('touchMove', 195 + dx * 50, 450 + dy * 50); held = true; }
      if (s.free) { if (held) await touch('touchEnd'); held = null; }
      if (s.go) await page.evaluate(`window.__go(${s.go})`);
      if (s.until) console.log(j.name, 'until', await page.evaluate(`(() => { let n = 0; while (!(${s.until}) && n < 3600) { window.__go(1000 / 60); n++; } return n; })()`), 'frames');
      if (s.burst) for (let k = 0; k < s.burst[0]; k++) {
        await sleep(40); writeFileSync(`${out}/${s.burst[2]}${String(k).padStart(2, '0')}.png`, await page.screenshot());
        await page.evaluate(`window.__go(${s.burst[1]})`);
      }
      if (s.shot) { await sleep(40); writeFileSync(`${out}/${s.shot}.png`, await page.screenshot()); }
    }
    if (held) await touch('touchEnd');
    const st = await page.evaluate('window.__game.state()');
    console.log(j.name, 'step', st.step, 'at', st.x, st.z, 'lifted', st.lifted, errs.length ? 'LOGGED ' + errs.splice(0).join(' | ') : 'nothing logged');
  }
});
