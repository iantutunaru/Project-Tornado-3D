// The level's shadows (TOR-T21-Q10): each with the thing's own shape, falling away from the sun. View only.
//
// What never moves (the trees, the hedges, the wall, the corn, the yards' fixed props) is drawn once a level, flattened
// along the sun's rays, into one picture that the ground's shader reads: no triangles in play, one texture read.
// What the beam lifts has a shadow that goes with it: the hull round its model (a few dozen triangles, not its
// thousands), flattened onto the ground in the vertex shader and placed by the thing's own instance matrices, so it
// turns, tips, slides away as the thing rises and shrinks with it, with no work a frame.
import * as THREE from 'three';
import { ConvexGeometry } from 'three/addons/geometries/ConvexGeometry.js';
import { CROWN, CROWN_PAST } from './crowns.ts';
import { CORN } from './fillers.ts';
import { HEDGE } from './hedges.ts';
import { isTree } from './seeThrough.ts';
import { WALL } from './wall.ts';

/** How much of the light a shadow takes, a share. */
export const CAST_DARK = 0.6;
/** How high the moving shadows lie over the ground, metres: under the saucer's disc (0.033) and the goal rings. */
const CAST_Y = 0.03;

/** Where a point one metre up throws its shadow: metres along x and z, from where the sun stands. */
export function sunSlope(from: readonly [number, number, number]): THREE.Vector2 {
  return new THREE.Vector2(-from[0] / from[1], -from[2] / from[1]);
}

/** The picture's share for the world and its near rim (CAST_RIM metres past the edge); the rest holds the land past it, about
 * an eighth as sharp. The rim takes what the smallest saucer sees past the wall to the left, the right and below: a shadow
 * there in the coarse part stood as a stair beside its sharp half (round 2's check). */
export const CAST_IN = 0.84;
export const CAST_RIM = 18;
/** The picture's side, pixels. */
export const CAST_SIZE = 2048;

/** Where a ground point lies in the picture, 0 to 1, the same on both axes: straight inside the world and its rim (ext.x
 * metres from the middle), where the picture is sharp, and squeezed past it, out to ext.y. */
export const CAST_GLSL = `
vec2 castAt( vec2 g, vec2 ext ) {
  vec2 a = abs( g );
  vec2 u = mix( a / ext.x * ${CAST_IN.toFixed(2)}, ${CAST_IN.toFixed(2)} + ( a - ext.x ) / ( ext.y - ext.x ) * ${(1 - CAST_IN).toFixed(2)}, step( ext.x, a ) );
  return 0.5 + sign( g ) * u * 0.5;
}`;

/** Whether a scenery model that never moves throws a shadow into the picture: what stands, not what lies flat or thins
 * out as the camera pulls back (thinning.ts). */
export const castsStill = (model: string): boolean =>
  isTree(model) || model === CROWN || model === CROWN_PAST || model === HEDGE || model === WALL || model === CORN || /^SM_Prop_/.test(model);

/** The scenery's shadows in one picture: 1 in the shade, 0 in the light; `far` metres from the middle to its edge. */
export function stillShadows(renderer: THREE.WebGLRenderer, meshes: readonly THREE.InstancedMesh[], half: number, far: number,
  slope: THREE.Vector2): THREE.WebGLRenderTarget {
  const target = new THREE.WebGLRenderTarget(CAST_SIZE, CAST_SIZE, { format: THREE.RedFormat, type: THREE.UnsignedByteType,
    minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, depthBuffer: false, samples: 4 });
  const material = new THREE.ShaderMaterial({
    uniforms: { slope: { value: slope }, ext: { value: new THREE.Vector2(half + CAST_RIM, far) } },
    vertexShader: `uniform vec2 slope, ext;${CAST_GLSL}
void main() {
  vec4 p = modelMatrix * instanceMatrix * vec4( position, 1.0 );
  gl_Position = vec4( castAt( p.xz + slope * p.y, ext ) * 2.0 - 1.0, 0.0, 1.0 );
}`,
    fragmentShader: 'void main() { gl_FragColor = vec4( 1.0 ); }',
    side: THREE.DoubleSide, depthTest: false, depthWrite: false,
  });
  // Stand-ins that share the meshes' geometry and matrices, so the level's own meshes stay as they are.
  const scene = new THREE.Scene();
  for (const mesh of meshes) {
    const m = new THREE.InstancedMesh(mesh.geometry, material, mesh.count);
    m.instanceMatrix = mesh.instanceMatrix;
    m.frustumCulled = false;
    scene.add(m);
  }
  const was = renderer.getRenderTarget();
  const clear = renderer.getClearColor(new THREE.Color());
  const alpha = renderer.getClearAlpha();
  renderer.setRenderTarget(target);
  renderer.setClearColor(0x000000, 1);
  renderer.clear();
  renderer.render(scene, new THREE.Camera());
  renderer.setRenderTarget(was);
  renderer.setClearColor(clear, alpha);
  material.dispose();
  target.texture.name = 'still shadows';
  return target;
}

/** The directions a hull's corners are looked for in: the points furthest out along each. */
const DIRECTIONS = 48;

/** The hull round some points with at most DIRECTIONS corners, as a geometry. */
export function roughHull(points: readonly THREE.Vector3[]): THREE.BufferGeometry {
  const corners = new Set<THREE.Vector3>();
  for (let k = 0; k < DIRECTIONS; k++) {
    // Evenly spread over the ball (the golden angle).
    const y = 1 - (2 * (k + 0.5)) / DIRECTIONS;
    const a = k * 2.39996;
    const d = new THREE.Vector3(Math.cos(a) * Math.sqrt(1 - y * y), y, Math.sin(a) * Math.sqrt(1 - y * y));
    let best = points[0];
    for (const p of points) if (p.dot(d) > best.dot(d) + 1e-9) best = p;
    corners.add(best);
  }
  const g = new ConvexGeometry([...corners]);
  g.deleteAttribute('normal');
  return g;
}

/** Kinds one hull would fill out: the windmill is a thin tower with a wheel before it and a tail behind it, and the hull
 * round all three threw a black wedge (TOR-T22). Each piece takes the corners its test keeps, in game metres, and has a
 * hull of its own; where two pieces' shadows cross, the crossing is darker, so the pieces meet as little as they can. */
export const CAST_PIECES: Record<string, ((p: THREE.Vector3) => boolean)[]> = {
  windmill: [(p) => p.y < 5.5, (p) => p.y > 5.5 && p.z > 3.3, (p) => p.y > 7 && p.z < 3],
};

/** A thing's shadow caster: one rough hull round the model (one a piece for a kind in CAST_PIECES), without a building's loose props (models.ts): one hull round
 * the house and the chair in its yard would shade the sunny ground between them. */
export function castHull(parts: readonly { geometry: THREE.BufferGeometry; prop?: boolean; pieces?: string }[]): THREE.BufferGeometry {
  const points: THREE.Vector3[] = [];
  for (const { geometry, prop } of parts) {
    if (prop) continue;
    const at = geometry.getAttribute('position');
    for (let k = 0; k < at.count; k++) points.push(new THREE.Vector3().fromBufferAttribute(at, k));
  }
  const pieces = CAST_PIECES[parts[0]?.pieces ?? ''];
  if (!pieces) return roughHull(points);
  const corners = pieces.flatMap((keep) => {
    const at = roughHull(points.filter(keep)).getAttribute('position');
    return Array.from({ length: at.count }, (_, k) => new THREE.Vector3().fromBufferAttribute(at, k));
  });
  return new THREE.BufferGeometry().setFromPoints(corners);
}

/** The hulls made, one a model: a level's start and a retry build their meshes anew, the hulls stay (14 to 23 ms a build on
 * the PC). Never disposed, as the models are not. */
const HULLS = new WeakMap<object, THREE.BufferGeometry>();
export function keptHull(parts: Parameters<typeof castHull>[0]): THREE.BufferGeometry {
  let g = HULLS.get(parts);
  if (!g) HULLS.set(parts, (g = castHull(parts)));
  return g;
}

/** The moving shadows' material: the hull flattened along the sun's rays. A hull's sunward faces cover its shadow once,
 * so only those are drawn and no spot of one shadow is darkened twice. It is blended in the screen's own values, where the
 * ground's shader works in linear light: the opacity is the one that looks the same. */
export function castMaterial(slope: THREE.Vector2): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: { slope: { value: slope }, dark: { value: 1 - (1 - CAST_DARK) ** (1 / 2.2) } },
    vertexShader: `uniform vec2 slope;
void main() {
  vec4 p = modelMatrix * instanceMatrix * vec4( position, 1.0 );
  gl_Position = projectionMatrix * viewMatrix * vec4( p.x + slope.x * p.y, ${CAST_Y.toFixed(3)}, p.z + slope.y * p.y, 1.0 );
}`,
    fragmentShader: 'uniform float dark; void main() { gl_FragColor = vec4( 0.0, 0.0, 0.0, dark ); }',
    transparent: true, depthWrite: false, name: 'cast',
  });
}
