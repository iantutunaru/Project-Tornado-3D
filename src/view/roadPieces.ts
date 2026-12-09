// Synty's road pieces laid along the layout's lanes (TOR-T12-Q37, Q46; the road sheet's Synty option): gravel pieces
// for the main road, dirt for the branches, scaled so each class is drawn at its width. View only.
//
// Laid as Synty lays them in its Farm demo scene (Demo.unity, read in chat 11 with tools/synty_demo/): one straight a
// run, stretched along its length and never across; a junction piece at full size where roads meet (a corner, a T, a
// crossing), the straights running under it by half a piece, so no edge meets an edge; an end piece where a road stops
// (its fan opening at a plot's door); pebble patches over the joints. The pieces sit a few millimetres apart in height
// (the demo's 3 to 4 cm, scaled), so overlapping ones never fight for the same pixels.
// Coordinates as in place.ts: x across the screen, z down it. A piece's local frame is three's (the bundle keeps
// Synty's pivot, tools/synty_build.py): a straight runs along z; a corner's arms go to -x and -z; a T's to -x, +x and -z,
// meeting at z = T_CROSS; an end's road comes in from +z and fans out toward -z.
import * as THREE from 'three';
import type { Lane, LaneClass } from '../sim/roads.ts';
import { LANE_WIDTH, MAIN_WIDTH } from './ground.ts';
import type { Part } from './models.ts';

export type PieceKind = 'straight' | 'corner' | 't' | 'cross' | 'end' | 'pebbles';

/** One piece laid: its model, where its pivot goes, its turn about y (radians), its stretch along its own z (and, after
 * fitPieces, across its own x), its lift; a junction or end piece also keeps the node it was laid for. */
export interface Piece {
  model: string;
  kind: PieceKind;
  cls: LaneClass;
  x: number;
  z: number;
  yaw: number;
  along: number;
  y: number;
  sx?: number;
  node?: { x: number; z: number };
}

const FILE: Record<Exclude<PieceKind, 'pebbles'>, string> = {
  straight: 'Straight_01', corner: 'Corner_01', t: 'T_Section_01', cross: 'Intersection_01', end: 'End_01',
};
export const modelOf = (kind: PieceKind, cls: LaneClass, k = 0): string => kind === 'pebbles'
  ? `SM_Env_Road_Pebbles_0${1 + (k % 2)}`
  : `SM_Env_Road_${cls === 'main' ? 'Gravel' : 'Dirt'}_${FILE[kind]}`;

/** Synty's road widths, metres (each straight's extent across, art/synty-converted/farm_kinds.glb), and the scale that
 * draws each class at its width. */
export const SYNTY_WIDTH: Record<LaneClass, number> = { main: 9.37, branch: 7.1 };
export const ROAD_WIDTH: Record<LaneClass, number> = { main: MAIN_WIDTH, branch: LANE_WIDTH };
export const scaleOf = (cls: LaneClass): number => ROAD_WIDTH[cls] / SYNTY_WIDTH[cls];
/** A straight's length along its z, metres (both classes). */
export const PIECE_LENGTH = 11.92;
/** Where a T's three roads meet, on its local z (the bar's middle; the stem goes to -z). */
export const T_CROSS: Record<LaneClass, number> = { main: 1.37, branch: 1.165 };
/** How far an end piece's fan reaches from its pivot toward -z, metres. */
export const END_EDGE = 8.9;
/** How far a straight runs past a joint with the next straight (a road changing class), metres. */
export const OVERLAP = 1;
/** Pebble patches along a run, one every this many metres (and one at each joint of two straights). */
export const PEBBLE_EVERY = 12;
/** The lifts, metres: branch straights lowest, then main straights, the junctions and ends, the pebbles on top. All stay
 * under the blob shadows (0.033) and the ring meter (0.04). */
export const LIFT = { branch: 0, main: 0.003, junction: 0.006, pebbles: 0.009 };

/** Local arms of each junction kind, as [x, z] unit steps. */
const ARMS: Record<'corner' | 't' | 'cross' | 'end', [number, number][]> = {
  corner: [[-1, 0], [0, -1]], t: [[-1, 0], [1, 0], [0, -1]], cross: [[1, 0], [-1, 0], [0, 1], [0, -1]], end: [[0, 1]],
};

/** A local [x, z] turned by yaw about y, as three turns it. */
export function turn([x, z]: [number, number], yaw: number): [number, number] {
  const c = Math.cos(yaw);
  const s = Math.sin(yaw);
  return [Math.round((x * c + z * s) * 1e9) / 1e9, Math.round((-x * s + z * c) * 1e9) / 1e9];
}

/** The quarter turn that lays a kind's arms on the given world arms, or null when none does. */
export function yawFor(kind: keyof typeof ARMS, arms: readonly [number, number][]): number | null {
  const want = new Set(arms.map(([x, z]) => `${x},${z}`));
  for (let q = 0; q < 4; q++) {
    const yaw = (q * Math.PI) / 2;
    const got = ARMS[kind].map((a) => turn(a, yaw)).map(([x, z]) => `${x + 0},${z + 0}`);
    if (got.length === want.size && got.every((k) => want.has(k))) return yaw;
  }
  return null;
}

const key = (x: number, z: number) => `${x.toFixed(3)},${z.toFixed(3)}`;

/** The pieces for a layout's lanes: a junction or an end at every node but a straight-on joint, a straight a lane. */
export function planRoads(lanes: readonly Lane[]): Piece[] {
  // Each node's arms: the unit step from it along each lane that touches it, and that lane's class.
  const nodes = new Map<string, { x: number; z: number; arms: { d: [number, number]; cls: LaneClass }[] }>();
  const at = (x: number, z: number) => {
    const k = key(x, z);
    let n = nodes.get(k);
    if (!n) nodes.set(k, (n = { x, z, arms: [] }));
    return n;
  };
  const live = lanes.filter((l) => Math.hypot(l.x1 - l.x0, l.z1 - l.z0) > 1e-6);
  for (const l of live) {
    const len = Math.hypot(l.x1 - l.x0, l.z1 - l.z0);
    const d: [number, number] = [Math.sign(l.x1 - l.x0), Math.sign(l.z1 - l.z0)];
    if (Math.abs(Math.abs(d[0]) + Math.abs(d[1]) - 1) > 1e-9 || len <= 0) continue;
    at(l.x0, l.z0).arms.push({ d, cls: l.cls });
    at(l.x1, l.z1).arms.push({ d: [-d[0], -d[1]], cls: l.cls });
  }
  const out: Piece[] = [];
  /** Nodes where two straights meet head on (a class change): the straights overlap there, with pebbles on top. */
  const joints = new Set<string>();
  for (const [k, n] of nodes) {
    const arms = n.arms.map((a) => a.d);
    const cls: LaneClass = n.arms.some((a) => a.cls === 'main') ? 'main' : 'branch';
    const s = scaleOf(cls);
    const lay = (kind: Exclude<PieceKind, 'straight' | 'pebbles'>, yaw: number, x: number, z: number) =>
      out.push({ model: modelOf(kind, cls), kind, cls, x, z, yaw, along: 1, y: LIFT.junction, node: { x: n.x, z: n.z } });
    if (arms.length === 1) {
      // An end: its road comes in along the arm, its fan opens at the node (a plot's door, or the start).
      const a = n.arms[0];
      const es = scaleOf(a.cls);
      const yaw = yawFor('end', arms)!;
      out.push({ model: modelOf('end', a.cls), kind: 'end', cls: a.cls, x: n.x + a.d[0] * END_EDGE * es,
        z: n.z + a.d[1] * END_EDGE * es, yaw, along: 1, y: LIFT.junction, node: { x: n.x, z: n.z } });
    } else if (arms.length === 2 && arms[0][0] === -arms[1][0] && arms[0][1] === -arms[1][1]) {
      joints.add(k);
    } else if (arms.length === 2) {
      lay('corner', yawFor('corner', arms)!, n.x, n.z);
    } else if (arms.length === 3) {
      const yaw = yawFor('t', arms)!;
      const [ox, oz] = turn([0, T_CROSS[cls] * s], yaw);
      lay('t', yaw, n.x - ox, n.z - oz);
    } else if (arms.length === 4) {
      lay('cross', 0, n.x, n.z);
    }
  }
  let pebble = 0;
  for (const l of live) {
    const s = scaleOf(l.cls);
    const dx = Math.sign(l.x1 - l.x0);
    const dz = Math.sign(l.z1 - l.z0);
    // Past a head-on joint the straight runs on by OVERLAP, so the two never meet edge to edge.
    const a = joints.has(key(l.x0, l.z0)) ? OVERLAP : 0;
    const b = joints.has(key(l.x1, l.z1)) ? OVERLAP : 0;
    const x0 = l.x0 - dx * a;
    const z0 = l.z0 - dz * a;
    const x1 = l.x1 + dx * b;
    const z1 = l.z1 + dz * b;
    const len = Math.hypot(x1 - x0, z1 - z0);
    // A straight's own z runs along the lane.
    const yaw = dx !== 0 ? Math.PI / 2 : 0;
    out.push({ model: modelOf('straight', l.cls), kind: 'straight', cls: l.cls, x: (x0 + x1) / 2, z: (z0 + z1) / 2, yaw,
      along: len / (PIECE_LENGTH * s), y: LIFT[l.cls] });
    // Pebbles along a long run, evenly, away from its ends (the junction pieces cover those).
    const n = Math.floor(len / PEBBLE_EVERY);
    for (let i = 1; i <= n; i++) {
      const t = i / (n + 1);
      out.push({ model: modelOf('pebbles', l.cls, pebble++), kind: 'pebbles', cls: l.cls, x: x0 + (x1 - x0) * t,
        z: z0 + (z1 - z0) * t, yaw, along: 1, y: LIFT.pebbles });
    }
  }
  for (const k of joints) {
    const n = nodes.get(k)!;
    const cls: LaneClass = n.arms.some((a) => a.cls === 'main') ? 'main' : 'branch';
    out.push({ model: modelOf('pebbles', cls, pebble++), kind: 'pebbles', cls, x: n.x, z: n.z,
      yaw: n.arms[0].d[0] !== 0 ? Math.PI / 2 : 0, along: 1, y: LIFT.pebbles });
  }
  return out;
}

/** A piece's box in its own frame at Synty's size, metres (from the bundle's geometry). */
export interface Box { x0: number; x1: number; z0: number; z1: number }

/** A piece's box on the ground: its own box scaled (class, sx, along), turned by its quarter turn and moved. */
export function worldBox(p: Piece, b: Box): Box {
  const s = scaleOf(p.model.includes('Gravel') ? 'main' : 'branch');
  const xs: number[] = [];
  const zs: number[] = [];
  for (const [x, z] of [[b.x0, b.z0], [b.x1, b.z0], [b.x0, b.z1], [b.x1, b.z1]] as [number, number][]) {
    const [tx, tz] = turn([x * s * (p.sx ?? 1), z * s * p.along], p.yaw);
    xs.push(p.x + tx);
    zs.push(p.z + tz);
  }
  return { x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs) };
}

/** How far two boxes overlap, metres, on the axis they overlap least (0 when they do not). */
export function overlap(a: Box, b: Box): number {
  return Math.max(0, Math.min(Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0), Math.min(a.z1, b.z1) - Math.max(a.z0, b.z0)));
}

/** How far a piece may reach into a plot that is not its own, metres (a rounding allowance). */
export const FIT_EPS = 0.02;

/** TOR-T12-Q52: a corner, T, crossing or end piece whose box reaches into a plot other than the one its node is in is
 * scaled down about its node along the world axis that frees it with the least cut, never below its road's width
 * across that axis; the scale goes onto its own x (sx) or z (along) by its quarter turn. Straights and pebbles stay. */
export function fitPieces(pieces: readonly Piece[], plots: readonly Box[], boxes: ReadonlyMap<string, Box>): Piece[] {
  return pieces.map((p) => {
    const b = boxes.get(p.model);
    if (!p.node || !b || p.kind === 'straight' || p.kind === 'pebbles') return p;
    const n = p.node;
    const own = (r: Box) => n.x >= r.x0 - 1e-6 && n.x <= r.x1 + 1e-6 && n.z >= r.z0 - 1e-6 && n.z <= r.z1 + 1e-6;
    const w0 = worldBox(p, b);
    let w = { ...w0 };
    let fx = 1;
    let fz = 1;
    for (const r of plots) {
      if (own(r) || overlap(w, r) <= FIT_EPS) continue;
      // The share of the box's reach from the node, on each side, that keeps it out of r.
      const cut = (lo: number, hi: number, r0: number, r1: number, at: number) =>
        r0 >= at ? (hi > at ? (r0 - at) / (hi - at) : 1) : r1 <= at ? (lo < at ? (at - r1) / (at - lo) : 1) : 0;
      const kx = cut(w.x0, w.x1, r.x0, r.x1, n.x);
      const kz = cut(w.z0, w.z1, r.z0, r.z1, n.z);
      if (kx <= 0 && kz <= 0) continue;
      if (kx >= kz) {
        fx *= kx;
        w = { ...w, x0: n.x + (w.x0 - n.x) * kx, x1: n.x + (w.x1 - n.x) * kx };
      } else {
        fz *= kz;
        w = { ...w, z0: n.z + (w.z0 - n.z) * kz, z1: n.z + (w.z1 - n.z) * kz };
      }
    }
    // Never narrower than the road across either axis.
    const width = ROAD_WIDTH[p.cls];
    fx = Math.min(1, Math.max(fx, width / (w0.x1 - w0.x0)));
    fz = Math.min(1, Math.max(fz, width / (w0.z1 - w0.z0)));
    if (fx === 1 && fz === 1) return p;
    const odd = Math.abs(Math.sin(p.yaw)) > 0.5;
    return { ...p, x: n.x + (p.x - n.x) * fx, z: n.z + (p.z - n.z) * fz,
      sx: (p.sx ?? 1) * (odd ? fz : fx), along: p.along * (odd ? fx : fz) };
  });
}

/** Flattens Synty's road relief to this share of its scaled height (its bumps reach 0.32 m), so the road stays under
 * the shadows and the ring meter. */
export const RELIEF = 0.13;

/** A piece's parts baked for laying: scaled to its class and its relief flattened, the normals kept as Synty made them,
 * so the light still shows the ruts and ridges the height no longer has. */
function bake(parts: readonly Part[], s: number): Part[] {
  return parts.map((p) => {
    const g = p.geometry.clone();
    const n = g.getAttribute('normal')?.clone();
    g.applyMatrix4(new THREE.Matrix4().makeScale(s, s * RELIEF, s));
    if (n) g.setAttribute('normal', n);
    g.computeBoundingSphere();
    return { geometry: g, material: p.material };
  });
}

/** The pieces as instanced meshes, one a model part. Throws when the bundle lacks a piece (npm run kinds). */
export function roadMeshes(pieces: readonly Piece[], models: ReadonlyMap<string, Part[]>): THREE.InstancedMesh[] {
  const groups = new Map<string, Piece[]>();
  for (const p of pieces) groups.set(p.model, [...(groups.get(p.model) ?? []), p]);
  const out: THREE.InstancedMesh[] = [];
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const up = new THREE.Vector3(0, 1, 0);
  const v = new THREE.Vector3();
  const sc = new THREE.Vector3();
  for (const [model, ps] of groups) {
    const parts = models.get(model);
    if (!parts) throw new Error(`the Synty bundle has no road piece ${model} (npm run kinds)`);
    // Gravel pieces at the main road's scale, dirt and pebbles at the branches' (the two differ by under 1%).
    for (const part of bake(parts, scaleOf(model.includes('Gravel') ? 'main' : 'branch'))) {
      const mesh = new THREE.InstancedMesh(part.geometry, part.material, ps.length);
      ps.forEach((p, i) => {
        q.setFromAxisAngle(up, p.yaw);
        m.compose(v.set(p.x, p.y, p.z), q, sc.set(p.sx ?? 1, 1, p.along));
        mesh.setMatrixAt(i, m);
      });
      mesh.instanceMatrix.needsUpdate = true;
      mesh.computeBoundingSphere();
      out.push(mesh);
    }
  }
  return out;
}
