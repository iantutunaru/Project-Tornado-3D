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

/** One piece laid: its model, where its pivot goes, its turn about y (radians), its stretch along its own z, its lift. */
export interface Piece {
  model: string;
  kind: PieceKind;
  cls: LaneClass;
  x: number;
  z: number;
  yaw: number;
  along: number;
  y: number;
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
      out.push({ model: modelOf(kind, cls), kind, cls, x, z, yaw, along: 1, y: LIFT.junction });
    if (arms.length === 1) {
      // An end: its road comes in along the arm, its fan opens at the node (a plot's door, or the start).
      const a = n.arms[0];
      const es = scaleOf(a.cls);
      const yaw = yawFor('end', arms)!;
      out.push({ model: modelOf('end', a.cls), kind: 'end', cls: a.cls, x: n.x + a.d[0] * END_EDGE * es,
        z: n.z + a.d[1] * END_EDGE * es, yaw, along: 1, y: LIFT.junction });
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
        m.compose(v.set(p.x, p.y, p.z), q, sc.set(1, 1, p.along));
        mesh.setMatrixAt(i, m);
      });
      mesh.instanceMatrix.needsUpdate = true;
      mesh.computeBoundingSphere();
      out.push(mesh);
    }
  }
  return out;
}
