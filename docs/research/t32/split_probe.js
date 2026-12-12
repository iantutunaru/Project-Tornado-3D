// TOR-T32 chat 2: per-layer split of what one frame draws, on the dev server (pasted into the page; no game code changed).
// Hooks three's Object3D.prototype.onBeforeRender for one __game.info() frame, then restores it. For each drawn object:
// class (scenery = has userData.props; farmer = geometry with skinIndex; hull = instanced ShaderMaterial; thing = other
// instanced; other), instances drawn, instances whose bounding sphere meets the camera frustum, triangles and vertices.
const T = await import('/node_modules/.vite/deps/three.js?v=d053de96');
const EMPTY = function () {};
window.__split = function () {
  let cam = null; const objs = []; let info;
  T.Object3D.prototype.onBeforeRender = function (r, s, c, g, m) {
    if (!g || !g.attributes || !g.attributes.position) return; cam = c; objs.push([this, g, m]);
  };
  try { info = __game.info(); } finally { T.Object3D.prototype.onBeforeRender = EMPTY; }
  const fr = new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
  const mtx = new T.Matrix4(), sph = new T.Sphere(); const a = {};
  for (const [o, g, m] of objs) {
    const idx = g.index ? g.index.count : g.attributes.position.count;
    const cls = o.userData.props ? 'scenery' : (g.attributes.skinIndex ? 'farmer' : (o.isInstancedMesh ? (m.type === 'ShaderMaterial' ? 'hull' : 'thing') : 'other'));
    if (!g.boundingSphere) g.computeBoundingSphere();
    const n = o.isInstancedMesh ? o.count : 1; let vis = n;
    if (o.isInstancedMesh) { vis = 0; for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, mtx); mtx.premultiply(o.matrixWorld); sph.copy(g.boundingSphere).applyMatrix4(mtx); if (fr.intersectsSphere(sph)) vis++; } }
    const k = cls; a[k] = a[k] || { calls: 0, n: 0, vis: 0, tri: 0, triVis: 0, vtx: 0, vtxVis: 0 };
    const t = idx / 3, v = g.attributes.position.count;
    Object.assign(a[k], { calls: a[k].calls + 1, n: a[k].n + n, vis: a[k].vis + vis, tri: a[k].tri + n * t, triVis: a[k].triVis + vis * t, vtx: a[k].vtx + n * v, vtxVis: a[k].vtxVis + vis * v });
  }
  return { calls: info.calls, tri: info.triangles, a };
};
await new Promise((r) => setTimeout(r, 8000));
__split();
