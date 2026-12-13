// TOR-T32 chat 10 scratch (TOR-T32-Q18): what each thing kind draws at named spots after the played stand, as round 3 stood
// them: the page opens with `&stand&played&botseed=<n>` (the low bot plays up to the level's biggest size in play, then stops;
// `played_stop`), then the saucer is staged at each spot at that size and one paused frame is counted with share.mjs's hook,
// per scenery model, per thing primitive (material and vertex count) and per farmer; the renderer's own totals check that the
// hook saw the whole frame. kinds_read.py turns the rows into what the lighter models save.
// From the project root, on the dev server: node docs/research/t32/kinds_played.mjs <port> <seed> <level>:<x>,<z> ... --json=<file>
import { writeFileSync } from 'node:fs';
import { run, sleep, fail } from 'file:///C:/Users/Admin/.claude/skills/browser-game-kit/scripts/lib/chrome.mjs';

const PROBE = `(async () => {
  const meta = await (await fetch('/node_modules/.vite/deps/_metadata.json')).json();
  const T = await import('/node_modules/.vite/deps/three.js?v=' + meta.browserHash);
  const rows = {}; let calls = 0, tris = 0;
  const proto = T.Object3D.prototype.onBeforeRender;
  T.Object3D.prototype.onBeforeRender = function (r, s, c, g, m) {
    if (!g || !g.attributes || !g.attributes.position) return;
    const n = this.isInstancedMesh ? this.count : 1;
    const props = this.userData && this.userData.props;
    const key = props ? 'scenery ' + props[0].model
      : g.attributes.skinIndex || (m.type === 'ShaderMaterial' && /clip/i.test(m.name || '')) ? 'farmer ' + (m.name || '')
      : this.isInstancedMesh && m.type === 'ShaderMaterial' ? 'shader ' + (m.name || '?')
      : this.isInstancedMesh ? 'thing ' + (m.name || '?') + ' v' + g.attributes.position.count
      : 'other ' + (this.name || m.name || m.type);
    const t = (g.index ? g.index.count : g.attributes.position.count) / 3;
    const o = rows[key] ??= { calls: 0, n: 0, tri: 0, vtx: 0, per: t, v: g.attributes.position.count };
    o.calls++; o.n += n; o.tri += n * t; o.vtx += n * g.attributes.position.count;
    calls++; tris += n * t;
  };
  let info;
  try { info = __game.info(); } finally { T.Object3D.prototype.onBeforeRender = proto; }
  return { calls: info.calls, triangles: info.triangles, hookCalls: calls, hookTris: Math.round(tris), rows };
})()`;

run({ limit: 1500, needsArgs: 3, usage: 'node kinds_played.mjs <port> <seed> 20:18,18 ... --json=file' }, async ({ open, args }) => {
  const [port, seed, ...rest] = args;
  const jsonOut = (rest.find((a) => a.startsWith('--json=')) ?? '').slice(7);
  const spots = rest.filter((a) => !a.startsWith('--')).map((s) => {
    const m = /^(\d+):(-?[\d.]+),(-?[\d.]+)$/.exec(s);
    if (!m) fail(`bad spot ${s}`);
    return { level: +m[1], x: +m[2], z: +m[3] };
  });
  const page = await open();
  await page.phone({ width: 390, height: 699, scale: 2 });
  const all = [];
  for (const level of [...new Set(spots.map((s) => s.level))]) {
    await page.goto(`http://127.0.0.1:${port}/?test&fresh&noclock&stand&played&level=${level}&botseed=${seed}`);
    await page.waitForGame({ timeoutMs: 60000 });
    const t0 = Date.now(); let stop = null;
    while (!stop && Date.now() - t0 < 360000) {
      await sleep(1000);
      stop = await page.evaluate(`(__game.events().find((e) => e.name === 'played_stop') ?? {}).data ?? null`);
    }
    if (!stop) fail(`level ${level}: no played_stop in 360 s`);
    for (const { x, z } of spots.filter((s) => s.level === level)) {
      await page.evaluate('__game.resume()');
      await page.evaluate(`__game.stage(${x}, ${z}, ${stop.step})`);
      await sleep(250);
      await page.evaluate('__game.pause()');
      await page.evaluate(`__game.stage(${x}, ${z}, ${stop.step})`);
      await sleep(50);
      const out = await page.evaluate(PROBE);
      const st = await page.evaluate('__game.state()');
      if (st.x !== x || st.z !== z || st.lifted !== stop.lifted) fail(`level ${level} (${x}, ${z}): at ${st.x}, ${st.z}, lifted ${st.lifted} against ${stop.lifted}`);
      all.push({ level, seed: +seed, x, z, step: stop.step, lifted: stop.lifted, things: stop.things, ...out });
      console.log(`L${level} (${x}, ${z}) step ${stop.step} lifted ${stop.lifted}/${stop.things}: renderer ${out.triangles} tris ${out.calls} calls, hook ${out.hookTris} ${out.hookCalls}`);
    }
  }
  if (jsonOut) writeFileSync(jsonOut, JSON.stringify(all, null, 1));
});
