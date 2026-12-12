// TOR-T32 chat 7 scratch: the played stand's scan, headless (TOR-T32-Q15). For each level and bot seed, the page opens
// with `&stand&played` (the low bot plays up to the level's biggest size in play, then stops; `played_stop` in its events),
// then the saucer is staged at each of the level's scan spots (stand.ts `scanSpots`, at the stand's size) and one paused
// frame's triangles are counted, with share.mjs's hook by group (trees, other scenery, things, farmers) as the check that
// the hook saw the renderer's whole frame.
// From the project root, on the dev server: node docs/research/t32/played_scan.mjs <port> <levels a-b> <seeds a-b> [--json=file] [--extra=&q]
import { writeFileSync } from 'node:fs';
import { run, sleep, fail } from 'file:///C:/Users/Admin/.claude/skills/browser-game-kit/scripts/lib/chrome.mjs';
import { scanSpots } from '../../../src/platform/stand.ts';
import { LEVELS } from '../../../src/sim/levels.ts';
import { TUNING } from '../../../src/sim/tuning.ts';

const TREES = /TreeCrown|Tree_/;
const PROBE = `(async () => {
  const meta = await (await fetch('/node_modules/.vite/deps/_metadata.json')).json();
  const T = await import('/node_modules/.vite/deps/three.js?v=' + meta.browserHash);
  const g = { trees: 0, scenery: 0, things: 0, farmers: 0, other: 0 }; let calls = 0, tris = 0;
  const proto = T.Object3D.prototype.onBeforeRender;
  T.Object3D.prototype.onBeforeRender = function (r, s, c, geo, m) {
    if (!geo || !geo.attributes || !geo.attributes.position) return;
    const n = this.isInstancedMesh ? this.count : 1;
    const t = n * (geo.index ? geo.index.count : geo.attributes.position.count) / 3;
    const props = this.userData && this.userData.props;
    const key = props ? (${TREES}.test(props[0].model) ? 'trees' : 'scenery')
      : geo.attributes.skinIndex || (m.type === 'ShaderMaterial' && /clip/i.test(m.name || '')) ? 'farmers'
      : this.isInstancedMesh && m.type !== 'ShaderMaterial' ? 'things' : 'other';
    g[key] += t; calls++; tris += t;
  };
  let info;
  try { info = __game.info(); } finally { T.Object3D.prototype.onBeforeRender = proto; }
  for (const k in g) g[k] = Math.round(g[k]);
  return { calls: info.calls, triangles: info.triangles, hookCalls: calls, hookTris: Math.round(tris), g };
})()`;

const range = (s) => { const [a, b] = s.split('-').map(Number); return Array.from({ length: (b ?? a) - a + 1 }, (_, i) => a + i); };

run({ limit: 7200, needsArgs: 3, usage: 'node played_scan.mjs <port> <levels a-b> <seeds a-b> [--json=file]' }, async ({ open, args }) => {
  const [port, lv, sd, ...rest] = args;
  const jsonOut = (rest.find((a) => a.startsWith('--json=')) ?? '').slice(7);
  const extra = (rest.find((a) => a.startsWith('--extra=')) ?? '--extra=').slice(8);
  const page = await open();
  await page.phone({ width: 390, height: 699, scale: 2 });
  const all = [];
  for (const level of range(lv)) for (const seed of range(sd)) {
    await page.goto(`http://127.0.0.1:${port}/?test&fresh&noclock&stand&played&level=${level}&botseed=${seed}${extra}`);
    await page.waitForGame({ timeoutMs: 60000 });
    const t0 = Date.now(); let stop = null;
    while (!stop && Date.now() - t0 < 360000) {
      await sleep(1000);
      stop = await page.evaluate(`(__game.events().find((e) => e.name === 'played_stop') ?? {}).data ?? null`);
    }
    if (!stop) fail(`level ${level} seed ${seed}: no played_stop in 360 s`);
    const st0 = await page.evaluate('__game.state()');
    if (st0.phase !== 'ready' || st0.step !== stop.step) fail(`level ${level} seed ${seed}: after the stop phase ${st0.phase}, step ${st0.step}`);
    const row = LEVELS[level - 1];
    const spots = scanSpots(row.half, TUNING.viewRadius[stop.step - 1]);
    const res = [];
    for (const [x, z] of spots) {
      await page.evaluate('__game.resume()');
      await page.evaluate(`__game.stage(${x}, ${z}, ${stop.step})`);
      await sleep(250);
      await page.evaluate('__game.pause()');
      await page.evaluate(`__game.stage(${x}, ${z}, ${stop.step})`);
      await sleep(50);
      const out = await page.evaluate(PROBE);
      const st = await page.evaluate('__game.state()');
      if (st.x !== x || st.z !== z || st.lifted !== stop.lifted) fail(`level ${level} seed ${seed} (${x}, ${z}): at ${st.x}, ${st.z}, lifted ${st.lifted} against ${stop.lifted}`);
      res.push({ x, z, ...out });
    }
    const top = res.reduce((a, b) => (b.triangles > a.triangles ? b : a));
    const hookOff = Math.max(...res.map((r) => Math.abs(r.hookTris - r.triangles) / r.triangles));
    all.push({ level, seed, stop, spots: res });
    console.log(`L${level} s${seed} ${stop.why} reached ${stop.reached} stand ${stop.step} lifted ${stop.lifted}/${stop.things} in ${stop.secs}s;`
      + ` ${res.length} spots, top (${top.x}, ${top.z}) ${top.triangles} tris (trees ${top.g.trees}), over 520k: ${res.filter((r) => r.triangles > 520000).map((r) => `(${r.x},${r.z}) ${r.triangles}`).join(' ') || 'none'}; hook off at most ${(hookOff * 100).toFixed(2)}%`);
  }
  if (jsonOut) writeFileSync(jsonOut, JSON.stringify(all, null, 1));
});
