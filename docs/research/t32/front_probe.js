// TOR-T32 chat 2: does back-face culling (FrontSide) change the picture? Pasted into the dev page after a stand settles.
// Shots by drawing a frame (__game.info) and copying the canvas at once. Pass case: the same shot twice differs 0%.
// Fail case: hiding the thing mesh with the most instances must differ. Then FrontSide on every opaque Lambert material,
// and on the alpha-tested ones too; then the sides restored (must be 0% again). A pixel counts if R+G+B differ by > 24.
const T = await import('/node_modules/.vite/deps/three.js?v=d053de96');
await new Promise((r) => setTimeout(r, 9000));
const EMPTY = function () {}; const objs = [];
T.Object3D.prototype.onBeforeRender = function (r, s, c, g, m) { if (!g || !g.attributes || !g.attributes.position) return; objs.push([this, g, m]); };
try { __game.info(); } finally { T.Object3D.prototype.onBeforeRender = EMPTY; }
__game.pause && __game.pause();
const cv = document.querySelector('canvas');
function shot() { __game.info(); const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; const x = c.getContext('2d'); x.drawImage(cv, 0, 0); return x.getImageData(0, 0, c.width, c.height).data; }
function diff(a, b) { let n = 0; for (let i = 0; i < a.length; i += 4) { if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 24) n++; } return +(100 * n / (a.length / 4)).toFixed(3); }
const A = shot(); const A2 = shot();
const big = objs.filter(([o, g, m]) => o.isInstancedMesh && !o.userData.props && m.type === 'MeshLambertMaterial').sort((p, q) => q[0].count - p[0].count)[0][0];
big.visible = false; const H = shot(); big.visible = true;
const mats = new Set(objs.filter(([o, g, m]) => m.type === 'MeshLambertMaterial' && !m.transparent && m.alphaTest === 0).map(([o, g, m]) => m));
const sides = [...mats].map((m) => m.side);
for (const m of mats) { m.side = T.FrontSide; m.needsUpdate = true; }
const F = shot();
const matsAT = new Set(objs.filter(([o, g, m]) => m.type === 'MeshLambertMaterial' && m.alphaTest > 0).map(([o, g, m]) => m));
for (const m of matsAT) { m.side = T.FrontSide; m.needsUpdate = true; }
const F2 = shot();
[...mats].forEach((m, i) => { m.side = sides[i]; m.needsUpdate = true; }); for (const m of matsAT) { m.side = T.DoubleSide; m.needsUpdate = true; }
const B = shot();
({ w: cv.width, h: cv.height, same: diff(A, A2), hideBig: diff(A, H), frontOpaque: diff(A, F), frontAll: diff(A, F2), restored: diff(A, B), nOpaque: mats.size, nAT: matsAT.size });
