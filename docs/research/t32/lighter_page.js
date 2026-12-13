// TOR-T32 chat 10 scratch (TOR-T32-Q18): pasted into the dev page (a paused frame) by lighter_shots.mjs. Defines
// window.__lighter, which makes simplified copies of the heavy kinds' drawn meshes in the page and swaps them in, for the
// sheet's shots; it changes no game code and the page is reloaded after.
//   await __lighter.find()        the drawn InstancedMeshes of the heavy kinds, by triangles and vertices a copy
//   await __lighter.apply(f)      each swapped for a copy simplified to f of its triangles (meshoptimizer, as simplify_probe.mjs:
//                                 welded on position, uv and colour, a 2% error cap, Permissive), its normals rebuilt flat
//   __lighter.restore()           the shipped geometry back
//   __lighter.thin(need)          trees removed evenly (by a hash of each instance's place) from the drawn tree meshes until
//                                 `need` triangles are gone; returns what it removed; __lighter.unthin() puts them back
//   __lighter.places(), __lighter.shot()   the heavy kinds' copies on the canvas; the canvas as a PNG data URL
//   __lighter.count()             the renderer's triangles for one frame, and per group (trees, things, the heavy kinds)
window.__lighter = (() => {
  // The heavy kinds' primitives: triangles and vertices one copy (farm_kinds.glb, simplify_permissive.json), the farmhouse's
  // glass (136 triangles, alpha blended) left out.
  const KINDS = { '14692:34905': 'farmhouse', '1426:2746': 'farmhouse props', '8914:17424': 'tractor',
    '3534:7352': 'shed props', '2568:4971': 'cart', '3518:7460': 'scarecrow' };
  const TREES = /TreeCrown|Tree_/;
  let T, S, found = [];
  const shipped = new Map();
  const cache = new Map();
  const thinned = [];
  async function libs() {
    if (T) return;
    const url = performance.getEntriesByType('resource').map((e) => e.name).find((n) => /\/three\.js\?v=/.test(n));
    if (!url) throw new Error('three not found among the loaded resources');
    T = await import(url);
    S = (await import('/node_modules/meshoptimizer/meshopt_simplifier.js')).MeshoptSimplifier;
    await S.ready;
  }
  function drawn() {
    const list = [];
    const proto = T.Object3D.prototype.onBeforeRender;
    T.Object3D.prototype.onBeforeRender = function (r, s, c, g, m) { if (g && g.attributes && g.attributes.position) list.push([this, g, m]); };
    let info;
    try { info = __game.info(); } finally { T.Object3D.prototype.onBeforeRender = proto; }
    return { list, info };
  }
  function simplified(g, f) {
    const key = g.uuid + ':' + f;
    if (cache.has(key)) return cache.get(key);
    const pos = g.attributes.position, uv = g.attributes.uv, col = g.attributes.color;
    const n = pos.count;
    const map = new Map(), rep = [], wp = [], wa = [];
    const remap = new Uint32Array(n);
    for (let v = 0; v < n; v++) {
      const parts = [pos.getX(v), pos.getY(v), pos.getZ(v), uv.getX(v), uv.getY(v), col.getX(v), col.getY(v), col.getZ(v)];
      const k = parts.map((x) => Math.round(x * 1e5)).join(',');
      let w = map.get(k);
      if (w === undefined) { w = rep.length; map.set(k, w); rep.push(v); wp.push(parts[0], parts[1], parts[2]); wa.push(parts[3], parts[4], parts[5], parts[6], parts[7]); }
      remap[v] = w;
    }
    const idx = Uint32Array.from(g.index.array, (i) => remap[i]);
    const target = Math.floor(idx.length * f / 3) * 3;
    const [out, err] = S.simplifyWithAttributes(idx, Float32Array.from(wp), 3, Float32Array.from(wa), 5, [1, 1, 0.5, 0.5, 0.5], null, target, 0.02, ['Permissive']);
    // A flat copy: three corners a triangle, each with its representative's uv and colour, normals from the face.
    const t = out.length / 3;
    const P = new Float32Array(t * 9), U = new Float32Array(t * 6), C = new Float32Array(t * 9);
    for (let i = 0; i < out.length; i++) {
      const v = rep[out[i]];
      P[i * 3] = pos.getX(v); P[i * 3 + 1] = pos.getY(v); P[i * 3 + 2] = pos.getZ(v);
      U[i * 2] = uv.getX(v); U[i * 2 + 1] = uv.getY(v);
      C[i * 3] = col.getX(v); C[i * 3 + 1] = col.getY(v); C[i * 3 + 2] = col.getZ(v);
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(P, 3));
    geo.setAttribute('uv', new T.BufferAttribute(U, 2));
    geo.setAttribute('color', new T.BufferAttribute(C, 3));
    geo.computeVertexNormals();
    geo.boundingSphere = g.boundingSphere ? g.boundingSphere.clone() : null;
    geo.boundingBox = g.boundingBox ? g.boundingBox.clone() : null;
    const res = { geo, tris: t, from: idx.length / 3, err };
    cache.set(key, res);
    return res;
  }
  return {
    async find() {
      await libs();
      found = [];
      for (const [o, g] of drawn().list) {
        if (!o.isInstancedMesh || !g.index) continue;
        const kind = KINDS[`${g.index.count / 3}:${g.attributes.position.count}`];
        if (kind) { found.push({ o, kind }); if (!shipped.has(o)) shipped.set(o, g); }
      }
      return found.map(({ o, kind }) => ({ kind, n: o.count }));
    },
    async apply(f) {
      await libs();
      if (!found.length) await this.find();
      const rows = [];
      for (const { o, kind } of found) {
        const s = simplified(shipped.get(o), f);
        o.geometry = s.geo;
        rows.push({ kind, n: o.count, from: s.from, tris: s.tris, err: +s.err.toFixed(4) });
      }
      return rows;
    },
    restore() { for (const [o, g] of shipped) o.geometry = g; },
    thin(need) {
      const meshes = drawn().list.filter(([o]) => o.isInstancedMesh && o.userData && o.userData.props && TREES.test(o.userData.props[0].model));
      const all = [];
      for (const [o, g] of meshes) {
        const t = (g.index ? g.index.count : g.attributes.position.count) / 3;
        const m = new T.Matrix4();
        for (let i = 0; i < o.count; i++) {
          o.getMatrixAt(i, m);
          const x = m.elements[12], z = m.elements[14];
          const h = Math.abs(Math.sin(x * 12.9898 + z * 78.233) * 43758.5453) % 1;
          all.push({ o, i, t, h });
        }
      }
      const total = all.reduce((a, b) => a + b.t, 0);
      // Remove the instances with the lowest hash, a share of the drawn trees' triangles just over the need.
      all.sort((a, b) => a.h - b.h);
      let gone = 0, n = 0;
      const drop = new Map();
      for (const e of all) { if (gone >= need) break; gone += e.t; n++; (drop.get(e.o) ?? drop.set(e.o, new Set()).get(e.o)).add(e.i); }
      for (const [o, set] of drop) {
        thinned.push({ o, count: o.count, array: o.instanceMatrix.array.slice() });
        const m = new T.Matrix4(); let k = 0;
        for (let i = 0; i < o.count; i++) { if (set.has(i)) continue; o.getMatrixAt(i, m); o.setMatrixAt(k++, m); }
        o.count = k; o.instanceMatrix.needsUpdate = true;
      }
      return { treeTris: Math.round(total), trees: all.length, removed: n, removedTris: Math.round(gone) };
    },
    unthin() {
      for (const { o, count, array } of thinned) { o.instanceMatrix.array.set(array); o.count = count; o.instanceMatrix.needsUpdate = true; }
      thinned.length = 0;
    },
    /** Where each drawn copy of the heavy kinds sits on the canvas, in its pixels: kind, x, y and its radius there. */
    places() {
      let cam = null;
      const proto = T.Object3D.prototype.onBeforeRender;
      T.Object3D.prototype.onBeforeRender = function (r, s, c) { cam = c; };
      try { __game.info(); } finally { T.Object3D.prototype.onBeforeRender = proto; }
      const cv = document.querySelector('canvas');
      const out = [];
      const m = new T.Matrix4(), p = new T.Vector3(), e = new T.Vector3();
      for (const { o, kind } of found) {
        const g = shipped.get(o);
        if (!g.boundingSphere) g.computeBoundingSphere();
        const bs = g.boundingSphere;
        for (let i = 0; i < o.count; i++) {
          o.getMatrixAt(i, m);
          p.copy(bs.center).applyMatrix4(m).applyMatrix4(o.matrixWorld);
          e.copy(p).add(new T.Vector3(bs.radius * m.getMaxScaleOnAxis(), 0, 0));
          p.project(cam); e.project(cam);
          if (p.z > 1 || Math.abs(p.x) > 1 || Math.abs(p.y) > 1) continue;
          const x = (p.x + 1) / 2 * cv.width, y = (1 - p.y) / 2 * cv.height;
          out.push({ kind, x: Math.round(x), y: Math.round(y), r: Math.round(Math.abs((e.x - p.x) / 2 * cv.width)) });
        }
      }
      return out;
    },
    shot() { __game.info(); return document.querySelector('canvas').toDataURL('image/png'); },
    count() {
      const { list, info } = drawn();
      const g = { trees: 0, things: 0, heavy: 0, all: 0 };
      for (const [o, geo] of list) {
        const n = o.isInstancedMesh ? o.count : 1;
        const t = n * (geo.index ? geo.index.count : geo.attributes.position.count) / 3;
        g.all += t;
        if (o.userData && o.userData.props && TREES.test(o.userData.props[0].model)) g.trees += t;
        if (found.some((e) => e.o === o)) g.heavy += t;
      }
      for (const k in g) g[k] = Math.round(g[k]);
      return { triangles: info.triangles, calls: info.calls, ...g };
    },
  };
})();
