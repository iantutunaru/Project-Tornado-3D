// TOR-T32 chat 6 scratch: what one paused frame draws at a spot, per scenery model (by its props' model) and per other
// object (things by material name, farmers, hulls, the rest by class): instances, triangles and vertices; with the
// renderer's own call and triangle totals as the check that the hook saw the whole frame.
// --played (with --bot=low|mid|high, high by default): the bot plays the level until the saucer's step is 5 (or 300 s pass), then the saucer is staged at the
// spot and paused, so what play has lifted by then is gone.
// From the project root (share_read.py reads art/synty-converted/farm_kinds.json).
// Usage: node share.mjs <port> <name>=<level>:<x>,<z>,<step> ... [--extra=&q] [--json=file]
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
    const o = rows[key] ??= { calls: 0, n: 0, tri: 0, vtx: 0 };
    o.calls++; o.n += n; o.tri += n * t; o.vtx += n * g.attributes.position.count;
    calls++; tris += n * t;
  };
  let info;
  try { info = __game.info(); } finally { T.Object3D.prototype.onBeforeRender = proto; }
  return { calls: info.calls, triangles: info.triangles, hookCalls: calls, hookTris: Math.round(tris), rows };
})()`;

run({ limit: 1500, needsArgs: 2, usage: 'node share.mjs <port> name=6:-20,30,5 ...' }, async ({ open, args }) => {
  const [port, ...rest] = args;
  const extra = (rest.find((a) => a.startsWith('--extra=')) ?? '--extra=').slice(8);
  const jsonOut = (rest.find((a) => a.startsWith('--json=')) ?? '').slice(7);
  const bot = (rest.find((a) => a.startsWith('--bot=')) ?? '--bot=high').slice(6);
  const spots = rest.filter((a) => !a.startsWith('--'));
  const page = await open();
  await page.phone({ width: 390, height: 699, scale: 2 });
  const all = [];
  for (const s of spots) {
    const m = /^([\w-]+)=(\d+):(-?[\d.]+),(-?[\d.]+),(\d)$/.exec(s);
    if (!m) fail(`bad spot ${s}`);
    const [, name, level, x, z, step] = m;
    let played = null;
    if (rest.includes('--played')) {
      await page.goto(`http://127.0.0.1:${port}/?test&fresh&noclock&bot=${bot}&level=${level}${extra}`);
      await page.waitForGame({ timeoutMs: 60000 });
      const t0 = Date.now(); let st;
      do { await sleep(1000); st = await page.evaluate('__game.state()'); } while (st.step < Number(step) && (st.phase === 'playing' || st.phase === 'ready') && Date.now() - t0 < 300000);
      played = { secs: Math.round((Date.now() - t0) / 1000), step: st.step, phase: st.phase, lifted: st.lifted, left: st.secondsLeft };
      await page.evaluate(`__game.stage(${x}, ${z}, ${step})`);
      await sleep(40);
      await page.evaluate('__game.pause()');
      await sleep(300);
      await page.evaluate(`__game.stage(${x}, ${z}, ${step})`);
    } else {
      await page.goto(`http://127.0.0.1:${port}/?test&fresh&noclock&stand&level=${level}&stage=${x},${z},${step}${extra}`);
      await page.waitForGame({ timeoutMs: 60000 });
      await sleep(4000);
      await page.evaluate('__game.pause()');
      await sleep(300);
    }
    const st = await page.evaluate('__game.state()');
    const out = await page.evaluate(PROBE);
    all.push({ name, level: +level, x: +x, z: +z, step: +step, at: [st.x, st.z, st.step], played, ...out });
    console.log(name, JSON.stringify(played), 'at', st.x, st.z, 'step', st.step, 'calls', out.calls, '/', out.hookCalls, 'tris', out.triangles, '/', out.hookTris);
  }
  if (jsonOut) writeFileSync(jsonOut, JSON.stringify(all, null, 1));
});
