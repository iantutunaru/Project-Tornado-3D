// Our own trees, made in code (TOR-T21-Q11): a clump of faceted crowns on thin trunks, in the colours of the Farm pack's
// clumps, at about a third of their triangles, so the woods past the wall can reach as far as the camera sees. View only.
import * as THREE from 'three';
import { rng } from '../sim/rng.ts';
import type { SceneryPart } from './scenery.ts';

/** The clump's name among the scenery models (models.ts, sceneryModels): inside the world, and past the wall, where it
 * is drawn darker and the saucer is never behind it. */
export const CROWN = 'TreeCrown';
export const CROWN_PAST = 'TreeCrownPast';
/** The clump at scale 1: the radius of its canopy and its height, metres (the pack's clump at the woods' size). */
export const CROWN_SIZE = { r: 2.9, h: 4.3 } as const;
/** The crowns' greens, sRGB, dark to light, and the trunks' brown. */
export const CROWN_GREENS = [0x66743f, 0x728147, 0x7f8f4f] as const;
const TRUNK = 0x4a3a2c;
/** Each crown: where its middle stands, its half width and half height, metres, and whether a trunk stands under it. */
const BALLS: readonly { x: number; y: number; z: number; r: number; h: number; trunk?: true }[] = [
  { x: -0.15, y: 3.2, z: -0.75, r: 1.35, h: 1.05, trunk: true }, { x: 1.4, y: 2.6, z: -0.35, r: 1.2, h: 0.95 },
  { x: -1.5, y: 2.5, z: 0.0, r: 1.25, h: 0.95, trunk: true }, { x: 0.75, y: 2.15, z: 1.15, r: 1.2, h: 0.9, trunk: true },
  { x: -0.6, y: 2.75, z: 0.75, r: 1.0, h: 0.85 }, { x: 0.45, y: 3.45, z: 0.1, r: 0.95, h: 0.8 },
];
/** A face that looks down more than this (its normal's y) is left out: the camera never sees it. */
const DOWN = -0.55;

/** The clump, standing on the ground, with the material `materialFor` makes (light.ts, lookMaterial); its greens are
 * vertex colours times `tint`. */
export function crownParts(materialFor: (src: THREE.Material) => THREE.Material, tint = 1, name: string = CROWN): SceneryPart[] {
  const r = rng(0x7c203);
  const xyz: number[] = [];
  const rgb: number[] = [];
  const face = (p: readonly THREE.Vector3[], c: THREE.Color, down = DOWN) => {
    if (new THREE.Triangle(p[0], p[1], p[2]).getNormal(new THREE.Vector3()).y < down) return;
    for (const v of p) { xyz.push(v.x, v.y, v.z); rgb.push(c.r * tint, c.g * tint, c.b * tint); }
  };
  const ball = new THREE.IcosahedronGeometry(1, 0).getAttribute('position');
  const brown = new THREE.Color(TRUNK);
  BALLS.forEach((b, i) => {
    const green = new THREE.Color(CROWN_GREENS[(i * 2 + 1) % CROWN_GREENS.length]);
    const turn = new THREE.Quaternion().setFromEuler(new THREE.Euler(r() * 6, r() * 6, r() * 6));
    // Each corner pulled in or out a little, the same for every face that shares it.
    const bump = new Map<string, number>();
    const corner = (k: number) => {
      const v = new THREE.Vector3().fromBufferAttribute(ball, k);
      const key = v.toArray().map((n) => n.toFixed(3)).join();
      if (!bump.has(key)) bump.set(key, 0.9 + r() * 0.25);
      return v.applyQuaternion(turn).multiplyScalar(bump.get(key)!).multiply(new THREE.Vector3(b.r, b.h, b.r)).add(new THREE.Vector3(b.x, b.y, b.z));
    };
    for (let k = 0; k < ball.count; k += 3) face([corner(k), corner(k + 1), corner(k + 2)], green);
    if (!b.trunk) return;
    // The trunk: three sides, from the ground into the crown.
    const at = (s: number, y: number) => new THREE.Vector3(b.x + Math.sin((s * Math.PI * 2) / 3) * 0.16, y, b.z + Math.cos((s * Math.PI * 2) / 3) * 0.16);
    for (let s = 0; s < 3; s++) {
      face([at(s, 0), at(s + 1, 0), at(s + 1, b.y)], brown);
      face([at(s, 0), at(s + 1, b.y), at(s, b.y)], brown);
    }
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(xyz, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(rgb, 3));
  geometry.computeVertexNormals();
  const material = materialFor(new THREE.MeshStandardMaterial({ name }));
  material.vertexColors = true;
  return [{ geometry, material }];
}
