// TOR-T32 chat 10 scratch (TOR-T32-Q18): the lighter models' sheet shots, headless (390 x 699 at 2x, the dev server). Each
// level opens as round 3 stood it (`&stand&played&botseed=<n>`: the low bot plays up to the level's biggest size, then
// stops), then at each spot, paused, in one page (lighter_page.js): a shot as it ships and the same again (they must match),
// the heavy kinds at a half and at a quarter, the shipped models back (must match the first), the trees thinned evenly by
// the triangles over `--line` (520000) and put back; with the renderer's triangles for each and where the heavy kinds sit.
// Writes <out>/<name>_{ship,ship2,half,quarter,restored,thin}.png and <out>/shots.json.
// From the project root: node docs/research/t32/lighter_shots.mjs <out> <seed> <name>=<level>:<x>,<z> ... [--port 5180] [--line 520000]
// Do not edit files the dev server serves while it runs: Vite reloads the page.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { run, sleep, fail } from 'file:///C:/Users/Admin/.claude/skills/browser-game-kit/scripts/lib/chrome.mjs';

const opt = (args, k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
run({ limit: 1800, needsArgs: 3, usage: 'node lighter_shots.mjs <out> <seed> L20a=20:18,18 ...' }, async ({ open, args }) => {
  const port = opt(args, '--port', '5180');
  const line = Number(opt(args, '--line', '520000'));
  const plain = args.filter((a, i) => !a.startsWith('--') && !['--port', '--line'].includes(args[i - 1]));
  const [outDir, seed, ...specs] = plain;
  mkdirSync(outDir, { recursive: true });
  const spots = specs.map((s) => {
    const m = /^([\w-]+)=(\d+):(-?[\d.]+),(-?[\d.]+)$/.exec(s);
    if (!m) fail(`a spot must look like L20a=20:18,18 (got ${s})`);
    return { name: m[1], level: +m[2], x: +m[3], z: +m[4] };
  });
  const page = await open();
  await page.phone({ width: 390, height: 699, scale: 2 });
  const all = [];
  const save = (name, tag, url) => writeFileSync(join(outDir, `${name}_${tag}.png`), Buffer.from(url.split(',')[1], 'base64'));
  for (const level of [...new Set(spots.map((s) => s.level))]) {
    await page.goto(`http://127.0.0.1:${port}/?test&fresh&noclock&stand&played&level=${level}&botseed=${seed}`);
    await page.waitForGame({ timeoutMs: 60000 });
    const t0 = Date.now(); let stop = null;
    while (!stop && Date.now() - t0 < 360000) {
      await sleep(1000);
      stop = await page.evaluate(`(__game.events().find((e) => e.name === 'played_stop') ?? {}).data ?? null`);
    }
    if (!stop) fail(`level ${level}: no played_stop in 360 s`);
    await page.evaluate(`import('/docs/research/t32/lighter_page.js').then(() => true)`);
    for (const s of spots.filter((p) => p.level === level)) {
      await page.evaluate('__game.resume()');
      await page.evaluate(`__game.stage(${s.x}, ${s.z}, ${stop.step})`);
      await sleep(1500); // the view eases in
      await page.evaluate('__game.pause()');
      await page.evaluate(`__game.stage(${s.x}, ${s.z}, ${stop.step})`);
      await sleep(100);
      const st = await page.evaluate('__game.state()');
      if (st.x !== s.x || st.z !== s.z || st.lifted !== stop.lifted) fail(`${s.name}: at ${st.x}, ${st.z}, lifted ${st.lifted} against ${stop.lifted}`);
      const r = await page.evaluate(`(async () => {
        const L = __lighter;
        const kinds = await L.find();
        const out = { kinds, places: L.places() };
        out.ship = L.shot(); out.cShip = L.count(); out.ship2 = L.shot();
        out.halfRows = await L.apply(0.5); out.half = L.shot(); out.cHalf = L.count();
        out.quarterRows = await L.apply(0.25); out.quarter = L.shot(); out.cQuarter = L.count();
        L.restore(); out.restored = L.shot(); out.cRestored = L.count();
        out.thinRows = L.thin(Math.max(0, out.cShip.triangles - ${line})); out.thin = L.shot(); out.cThin = L.count();
        L.unthin(); out.cBack = L.count();
        return out;
      })()`);
      for (const tag of ['ship', 'ship2', 'half', 'quarter', 'restored', 'thin']) { save(s.name, tag, r[tag]); delete r[tag]; }
      const row = { ...s, seed: +seed, step: stop.step, lifted: stop.lifted, things: stop.things, ...r };
      all.push(row);
      console.log(`${s.name} L${level} (${s.x}, ${s.z}) lifted ${stop.lifted}: ship ${r.cShip.triangles}, half ${r.cHalf.triangles}, quarter ${r.cQuarter.triangles},`
        + ` restored ${r.cRestored.triangles}, thin ${r.cThin.triangles} (${r.thinRows.removed} of ${r.thinRows.trees} trees), back ${r.cBack.triangles}; ${r.places.length} heavy copies on screen`);
    }
  }
  writeFileSync(join(outDir, 'shots.json'), JSON.stringify(all, null, 1));
});
