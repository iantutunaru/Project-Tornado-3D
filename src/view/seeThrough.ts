// The saucer seen through the trees (TOR-T21, the round check of round 1: the small saucer flies at 3.2 m, the woods' crowns
// stand up to 4.7 m, and a wood hid it whole). A tree's crown between the camera and the saucer, its beam or the ring under
// it thins to a fine screen of dots, so the player never loses them and still sees that a tree stands there. View only.
//
// How: each pixel of a tree is carried along the camera's line onto the upright plane through the saucer's middle. Where
// it lands inside the beam's outline there (the ring on the ground, up to the saucer), it is dropped by a dither.
import * as THREE from 'three';

/** Where the saucer is, for every tree's shader: its x and z, the beam's radius and the saucer's height, metres. Set by
 * the scene each frame. */
export const SEE = { value: new THREE.Vector4(0, 0, 0, 0) };

/** Draws with no saucer anywhere, so nothing is thinned: a kind's picture shows it whole (kindPictures.ts, TOR-T22-Q14). */
export function unseen<T>(draw: () => T): T {
  const was = SEE.value.clone();
  SEE.value.set(0, 1e6, 0, 1e6); // not Infinity, which a phone's shader may not keep
  try { return draw(); } finally { SEE.value.copy(was); }
}

/** The share of a crown's pixels dropped in the middle of the hole, how far past the beam the hole stays whole, and how far
 * beyond that it closes, metres. */
export const HOLE = { most: 0.88, past: 0.4, soft: 1.2 } as const;

/** Kinds the saucer is seen through while it flies under this height, metres, by kind id (TOR-T22-Q14): the windmill, whose wheel,
 * from 5.5 m up, stands between the camera and the open ground behind its legs and hid the two smallest saucers (3.2 and 4.2 m up) there. The bigger ones show over it, and the one that
 * lifts it sees it whole. */
export const SEE_UNDER: Readonly<Record<string, number>> = { windmill: 5.5 };

/** Whether a scenery model is a tree, whose crown the saucer is seen through. */
export const isTree = (model: string): boolean => /Tree_(Apple_|Orange_)?(Grown_)?\d|^TreeCrown$/.test(model);

const VERTEX = `#include <project_vertex>
  vec4 seeAt = vec4( transformed, 1.0 );
  #ifdef USE_INSTANCING
    seeAt = instanceMatrix * seeAt;
  #endif
  vSeeAt = ( modelMatrix * seeAt ).xyz;`;

// cosP: the camera's pitch, from where it stands over the point it looks at, so a height reads as long as it is drawn.
const fragment = (under?: number): string => `#include <clipping_planes_fragment>
  if ( ${under === undefined ? '' : `gSee.w < ${under.toFixed(2)} && `}vSeeAt.z > gSee.y - gSee.z ) {
    vec3 seeRay = vSeeAt - cameraPosition;
    vec3 seeHit = cameraPosition + seeRay * ( ( gSee.y - cameraPosition.z ) / min( seeRay.z, -1e-3 ) );
    float cosP = normalize( vec2( cameraPosition.y, cameraPosition.z - gSee.y ) ).y;
    vec2 seeQ = vec2( seeHit.x - gSee.x, seeHit.y * cosP );
    float seeD = length( seeQ - vec2( 0.0, clamp( seeQ.y, 0.0, gSee.w * cosP ) ) ) - gSee.z - ${HOLE.past.toFixed(2)};
    float seeCut = ${HOLE.most.toFixed(2)} * ( 1.0 - smoothstep( 0.0, ${HOLE.soft.toFixed(2)}, seeD ) );
    if ( fract( 52.9829189 * fract( dot( floor( gl_FragCoord.xy ), vec2( 0.06711056, 0.00583715 ) ) ) ) < seeCut ) discard;
  }`;

/** A copy of a tree's material that lets the saucer be seen through it, with `under` only while the saucer flies lower than that;
 * whatever the material patches itself stays. */
export function seeThrough(base: THREE.Material, under?: number): THREE.Material {
  const m = base.clone();
  m.onBeforeCompile = (sh, renderer) => {
    base.onBeforeCompile(sh, renderer);
    sh.uniforms.gSee = SEE;
    for (const [key, from, to] of [['vertexShader', '#include <project_vertex>', VERTEX],
      ['fragmentShader', '#include <clipping_planes_fragment>', fragment(under)]] as const) {
      if (!sh[key].includes(from)) throw new Error(`seeThrough: the ${key} has no ${from}`);
      sh[key] = sh[key].replace(from, to);
    }
    sh.vertexShader = `varying vec3 vSeeAt;\n${sh.vertexShader}`;
    sh.fragmentShader = `varying vec3 vSeeAt;\nuniform vec4 gSee;\n${sh.fragmentShader}`;
  };
  m.customProgramCacheKey = () => `see-through ${under ?? ''}`;
  return m;
}
