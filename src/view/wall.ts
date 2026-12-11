// The stone wall along the world's edge (TOR-T12-Q7's look): a piece of our own made in code (TOR-T21-Q9), in place of the
// Meadow pack's SM_Prop_Stonewall_Long_01, whose 2,674 triangles a piece were a third of a big level's. View only.
import * as THREE from 'three';
import { rng } from '../sim/rng.ts';
import type { SceneryPart } from './scenery.ts';

/** The wall's name among the scenery models (models.ts, sceneryModels). */
export const WALL = 'stonewall';
/** One piece: its length along x and its height, metres (the pack's: 5.38 and 1.24). */
export const WALL_SIZE = { long: 5.4, high: 1.2 } as const;
/** The stones' grey, sRGB, and how far one stone's brightness strays from it, as a share. */
export const STONE_GREY = 0x77706a;
const STRAY = 0.34;
/** How bright the wall is at its foot against its top, a share: little light gets between the stones. */
const FOOT = 0.6;
/** The rows of stones, two at the foot and two on them: how many, where their middles stand (height, and across the
 * wall), and their height and depth, metres. */
const ROWS: readonly { n: number; y: number; z: number; high: number; deep: number }[] = [
  { n: 9, y: 0.34, z: 0.14, high: 0.8, deep: 0.42 }, { n: 8, y: 0.34, z: -0.14, high: 0.8, deep: 0.42 },
  { n: 11, y: 0.88, z: 0.07, high: 0.56, deep: 0.44 }, { n: 9, y: 0.86, z: -0.15, high: 0.5, deep: 0.34 },
];
/** A face that looks down more than this (its normal's y) is left out: the camera never sees it. */
const DOWN = -0.35;

/** The wall's piece, standing on the ground, its length along x, with the material `materialFor` makes (light.ts,
 * lookMaterial). Each stone is a 20-faced ball turned and stretched its own way, its grey its own; the greys are vertex
 * colours, so a piece is one mesh. */
export function wallParts(materialFor: (src: THREE.Material) => THREE.Material): SceneryPart[] {
  const r = rng(0x57043);
  const about = (by: number) => (r() * 2 - 1) * by;
  const ball = new THREE.IcosahedronGeometry(0.56, 0).getAttribute('position');
  const grey = new THREE.Color(STONE_GREY);
  const xyz: number[] = [];
  const rgb: number[] = [];
  for (const row of ROWS) {
    // Uneven lengths that add up to the piece's; the two outer stones end where the piece ends.
    const shares = Array.from({ length: row.n }, () => 1 + about(0.35));
    const unit = WALL_SIZE.long / shares.reduce((a, b) => a + b, 0);
    let x = -WALL_SIZE.long / 2;
    for (const share of shares) {
      const long = share * unit;
      const size = new THREE.Vector3(long * 1.12, row.high * (1 + about(0.16)), row.deep * (1 + about(0.16)));
      const askew = new THREE.Quaternion().setFromEuler(new THREE.Euler(about(0.12), about(0.2), about(0.1)));
      const turn = new THREE.Quaternion().setFromEuler(new THREE.Euler(about(Math.PI), about(Math.PI), about(Math.PI)));
      const light = 1 + about(STRAY);
      const mid = new THREE.Vector3(x + long / 2, row.y, row.z + about(0.05));
      for (let k = 0; k < ball.count; k += 3) {
        const [a, b, c] = [k, k + 1, k + 2].map((i) =>
          new THREE.Vector3().fromBufferAttribute(ball, i).applyQuaternion(turn).multiply(size).applyQuaternion(askew).add(mid));
        if (new THREE.Triangle(a, b, c).getNormal(new THREE.Vector3()).y < DOWN) continue;
        for (const p of [a, b, c]) {
          const shade = light * (FOOT + (1 - FOOT) * Math.min(1, Math.max(0, p.y / WALL_SIZE.high)));
          xyz.push(p.x, p.y, p.z);
          rgb.push(grey.r * shade, grey.g * shade, grey.b * shade);
        }
      }
      x += long;
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(xyz, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(rgb, 3));
  geometry.computeVertexNormals();
  const material = materialFor(new THREE.MeshStandardMaterial({ name: WALL }));
  material.vertexColors = true;
  return [{ geometry, material }];
}
