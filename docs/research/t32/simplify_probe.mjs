// TOR-T32 chat 9 (TOR-T32-Q18): what meshoptimizer reaches on the five heavy kinds of farm_kinds.glb.
// Welds each mesh on position + uv + colour (normals left out, rebuilt flat after), then simplifyWithAttributes at
// several targets; prints the triangles kept, the error reached (relative to the mesh's size), and how many of the
// original vertices had a normal off their face's (smooth shading that a flat rebuild would change).
// node docs/research/t32/simplify_probe.mjs art/synty-converted/farm_kinds.glb [--permissive] [--pos-only] [--write out.json]
// Without --permissive the seams hold every model at 87 to 95% of its triangles at a 2% error (the probe's fail case: a target not
// reached is printed as reached); with it, half at an error under 1% of the model's size (TOR-T32 chat 9).
import { readFileSync, writeFileSync } from 'node:fs';
import { MeshoptSimplifier as S } from 'meshoptimizer';

const NAMES = ['SM_Bld_Farmhouse_01', 'SM_Veh_TractorOld_01', 'SM_Bld_Shelter_01:props', 'SM_Veh_Attach_Trailer_Tank_01',
  'SM_Prop_Scarecrow_01', 'SM_Bld_Farmhouse_01:props', 'SM_Bld_Barn_03'];
const TARGETS = [0.5, 0.25];
const MAX_ERR = [0.01, 0.02, 0.04];
const FLAGS = process.argv.includes('--permissive') ? ['Permissive'] : [];
const POSONLY = process.argv.includes('--pos-only');

const buf = readFileSync(process.argv[2]);
const jlen = buf.readUInt32LE(12);
const g = JSON.parse(buf.subarray(20, 20 + jlen).toString('utf8'));
const binStart = 20 + jlen + 8;
const bin = buf.subarray(binStart);

function read(ai) {
  const a = g.accessors[ai];
  const bv = g.bufferViews[a.bufferView];
  const n = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[a.type];
  const T = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }[a.componentType];
  const size = T.BYTES_PER_ELEMENT;
  const stride = bv.byteStride || n * size;
  const base = (bv.byteOffset || 0) + (a.byteOffset || 0);
  const div = a.normalized ? { 5120: 127, 5121: 255, 5122: 32767, 5123: 65535 }[a.componentType] : 1;
  const out = new Float32Array(a.count * n);
  const dv = new DataView(bin.buffer, bin.byteOffset);
  const get = { 5120: 'getInt8', 5121: 'getUint8', 5122: 'getInt16', 5123: 'getUint16', 5125: 'getUint32', 5126: 'getFloat32' }[a.componentType];
  for (let i = 0; i < a.count; i++) for (let k = 0; k < n; k++) {
    let v = dv[get](base + i * stride + k * size, true);
    out[i * n + k] = a.normalized ? Math.max(v / div, -1) : v;
  }
  return { data: out, n, count: a.count };
}

await S.ready;
const results = [];
for (const name of NAMES) {
  const mi = g.meshes.findIndex((m) => m.name === name);
  if (mi < 0) { console.log('missing', name); continue; }
  for (const prim of g.meshes[mi].primitives) {
    const pos = read(prim.attributes.POSITION).data;
    const nor = read(prim.attributes.NORMAL).data;
    const uv = read(prim.attributes.TEXCOORD_0).data;
    const col = prim.attributes.COLOR_0 != null ? read(prim.attributes.COLOR_0) : null;
    const idx = Uint32Array.from(read(prim.indices).data);
    const count = pos.length / 3;
    // smooth share: vertex normal against its face normal
    let off = 0, seen = 0;
    for (let t = 0; t < idx.length; t += 3) {
      const [a, b, c] = [idx[t], idx[t + 1], idx[t + 2]];
      const ux = pos[b * 3] - pos[a * 3], uy = pos[b * 3 + 1] - pos[a * 3 + 1], uz = pos[b * 3 + 2] - pos[a * 3 + 2];
      const vx = pos[c * 3] - pos[a * 3], vy = pos[c * 3 + 1] - pos[a * 3 + 1], vz = pos[c * 3 + 2] - pos[a * 3 + 2];
      let fx = uy * vz - uz * vy, fy = uz * vx - ux * vz, fz = ux * vy - uy * vx;
      const fl = Math.hypot(fx, fy, fz) || 1; fx /= fl; fy /= fl; fz /= fl;
      for (const v of [a, b, c]) {
        const nl = Math.hypot(nor[v * 3], nor[v * 3 + 1], nor[v * 3 + 2]) || 1;
        const dot = (nor[v * 3] * fx + nor[v * 3 + 1] * fy + nor[v * 3 + 2] * fz) / nl;
        seen++; if (dot < Math.cos(10 * Math.PI / 180)) off++;
      }
    }
    // weld on position + uv + colour
    const key = new Map();
    const remap = new Uint32Array(count);
    const wpos = [], watt = [];
    for (let v = 0; v < count; v++) {
      const parts = [pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2], uv[v * 2], uv[v * 2 + 1]];
      if (col) for (let k = 0; k < 3; k++) parts.push(col.data[v * col.n + k]);
      const k = (POSONLY ? parts.slice(0, 3) : parts).map((x) => Math.round(x * 1e5)).join(',');
      let w = key.get(k);
      if (w == null) {
        w = wpos.length / 3; key.set(k, w);
        wpos.push(pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2]);
        watt.push(uv[v * 2], uv[v * 2 + 1]); if (col) for (let kk = 0; kk < 3; kk++) watt.push(col.data[v * col.n + kk]); else watt.push(0, 0, 0);
      }
      remap[v] = w;
    }
    const widx = idx.map((i) => remap[i]);
    const P = Float32Array.from(wpos), A = Float32Array.from(watt);
    const tris = idx.length / 3;
    const row = { name, tris, verts: count, welded: P.length / 3, smoothShare: +(off / seen).toFixed(3), runs: [] };
    for (const e of MAX_ERR) for (const t of TARGETS) {
      const target = Math.floor(widx.length * t / 3) * 3;
      const [out, err] = S.simplifyWithAttributes(widx, P, 3, A, 5, [1, 1, 0.5, 0.5, 0.5], null, target, e, FLAGS);
      row.runs.push({ maxErr: e, target: t, tris: out.length / 3, kept: +(out.length / widx.length).toFixed(3), err: +err.toFixed(4) });
    }
    results.push(row);
    console.log(`${name}: ${tris} tris, ${count} verts, welded ${row.welded}, smooth-normal share ${row.smoothShare}`);
    for (const r of row.runs) console.log(`   maxErr ${r.maxErr}  target ${r.target}  -> ${r.tris} tris (${r.kept})  err ${r.err}`);
  }
}
const wi = process.argv.indexOf('--write');
if (wi > 0) writeFileSync(process.argv[wi + 1], JSON.stringify(results, null, 1));
