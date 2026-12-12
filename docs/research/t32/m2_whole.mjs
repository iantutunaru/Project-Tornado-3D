// TOR-T32 chat 4: whole phone-size shots of M2 (back faces off) for the user's pick (TOR-T32-Q4), on the dev server.
// Each spot: the page staged and paused, a shot as the game ships, the same shot again (must match: 0%), FrontSide on the set
// `faced` turns (opaque, not alpha tested, double sided, the bundle's materials: those with `instanceGlow`), a shot, the sides
// restored, a shot (must match the first: 0%). With `--count` it also opens the spot with `&faces=front` and counts the drawn
// bundle materials the switch left FrontSide, which must equal those front sided as shipped plus the set this script turns
// (the switch and the shots agree; at level 6's stand 5 of 16 are front sided as shipped, 7 turned, 12 under the switch).
// `--keep corn,...` adds <name>_keep.png, a shot in the same paused page with the named materials left double sided (the pick's
// third option). Each line also gives the triangles
// drawn a material name (instances counted) and the names turned.
// Usage: node docs/research/t32/m2_whole.mjs <out-folder> <name>=<level>:<x>,<z>,<step> ... [--count] [--keep a,b] [--port 5180]
// Writes <name>_both.png, <name>_front.png, <name>_both2.png, <name>_restored.png and prints a JSON line a spot.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { run, sleep, fail } from 'file:///C:/Users/Admin/.claude/skills/browser-game-kit/scripts/lib/chrome.mjs';

const PROBE = `(async () => {
  const url = performance.getEntriesByType('resource').map((e) => e.name).find((n) => /\\/three\\.js\\?v=/.test(n));
  if (!url) throw new Error('three not found among the loaded resources');
  const T = await import(url);
  const drawn = [];
  const proto = T.Object3D.prototype.onBeforeRender;
  const tris = new Map();
  T.Object3D.prototype.onBeforeRender = function (r, s, c, g, m) {
    if (!m) return; drawn.push(m);
    const n = ((g.index ? g.index.count : g.attributes.position.count) / 3) * (this.isInstancedMesh ? this.count : 1);
    tris.set(m.name, (tris.get(m.name) || 0) + n);
  };
  try { __game.info(); } finally { T.Object3D.prototype.onBeforeRender = proto; }
  const bundle = [...new Set(drawn)].filter((m) => m.onBeforeCompile && m.onBeforeCompile.name === 'instanceGlow');
  const opaque = bundle.filter((m) => !m.transparent && m.alphaTest === 0);
  const cv = document.querySelector('canvas');
  const shot = () => { __game.info(); return cv.toDataURL('image/png'); };
  const out = { w: cv.width, h: cv.height, nBundle: bundle.length, frontNow: opaque.filter((m) => m.side === T.FrontSide).length };
  if (window.__countOnly) return out;
  const mats = opaque.filter((m) => m.side === T.DoubleSide);
  const kept = mats.filter((m) => !(window.__keep || []).includes(m.name));
  out.tris = Object.fromEntries([...tris].map(([k, v]) => [k, Math.round(v)]));
  out.nTurned = mats.length;
  out.turned = mats.map((m) => m.name).join('|');
  out.both = shot(); out.both2 = shot();
  for (const m of mats) { m.side = T.FrontSide; m.needsUpdate = true; }
  out.front = shot();
  for (const m of mats) { m.side = T.DoubleSide; m.needsUpdate = true; }
  out.restored = shot();
  if (window.__keep) {
    for (const m of kept) { m.side = T.FrontSide; m.needsUpdate = true; }
    out.keep = shot();
    for (const m of kept) { m.side = T.DoubleSide; m.needsUpdate = true; }
  }
  return out;
})()`;

const usage = 'node m2_whole.mjs <out-folder> <name>=<level>:<x>,<z>,<step> ... [--count] [--port 5180]';
run({ limit: 600, needsArgs: 2, usage }, async ({ open, args }) => {
  const portAt = args.indexOf('--port');
  const port = portAt >= 0 ? args[portAt + 1] : '5180';
  const count = args.includes('--count');
  const keepAt = args.indexOf('--keep');
  const keep = keepAt >= 0 ? args[keepAt + 1].split(',') : [];
  const plain = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--port' && args[i - 1] !== '--keep');
  const [outDir, ...spots] = plain;
  mkdirSync(outDir, { recursive: true });
  const page = await open();
  await page.phone({ width: 390, height: 699, scale: 2 });
  const load = async (q) => {
    await page.goto(`http://127.0.0.1:${port}/?test&fresh&noclock&stand&${q}`);
    await page.waitForGame({ timeoutMs: 60000 });
    await sleep(4000); // the view eases in
    await page.evaluate('__game.pause()');
    await sleep(300);
  };
  for (const s of spots) {
    const m = /^([\w-]+)=(\d+):(-?[\d.]+),(-?[\d.]+),(\d)$/.exec(s);
    if (!m) fail(`a spot must look like name=6:-20,30,5 (got ${s})`);
    const [, name, level, x, z, step] = m;
    const q = `level=${level}&stage=${x},${z},${step}`;
    await load(q);
    if (keep.length) await page.evaluate(`window.__keep = ${JSON.stringify(keep)}`);
    const r = await page.evaluate(PROBE);
    for (const k of ['both', 'both2', 'front', 'restored', 'keep']) {
      if (!r[k]) continue;
      writeFileSync(join(outDir, `${name}_${k}.png`), Buffer.from(r[k].split(',')[1], 'base64'));
      delete r[k];
    }
    const line = { name, q, ...r };
    if (count) {
      await load(`${q}&faces=front`);
      await page.evaluate('window.__countOnly = true');
      const c = await page.evaluate(PROBE);
      line.switchFront = c.frontNow;
      line.switchBundle = c.nBundle;
    }
    console.log(JSON.stringify(line));
  }
});
