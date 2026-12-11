// The beam with light that rises in it (TOR-T23-Q3): pale blue bands run in over the ground from the beam's circle and up to the saucer, over
// a soft pool of light that ends where the beam does. Two draws, unlit, no texture. The reach is the sim's beam radius at the ground.
import * as THREE from 'three';

/** How strong the bands, the body between them and the pool's edge are, by version. */
export const BEAMS = {
  soft: { band: 0.3, body: 0.16, pool: 0.2 },
  strong: { band: 0.46, body: 0.18, pool: 0.27 },
} as const;
export type BeamId = keyof typeof BEAMS;

/** The beam's colour: today's pale blue (white is the goal's, yellow the too-big things'). */
export const BEAM_COLOR = 0xbff4ff;
/** Bands in the beam's height and across the pool, and how many run past a point a second. */
const BANDS = 3;
const POOL_BANDS = 1.5;
const PACE = 1.5;

const VERT = `varying float vAt;
void main() { vAt = AT; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }`;
// A band: sharp in front, trailing off behind it, so it reads as moving one way.
const WAVE = `float wave( float p ) { float f = fract( p ); return smoothstep( 0.0, 0.55, f ) * ( 1.0 - smoothstep( 0.8, 1.0, f ) ); }`;

export class Beam {
  readonly group = new THREE.Group();
  private readonly cone: THREE.Mesh;
  private readonly pool: THREE.Mesh;
  private readonly u = {
    tint: { value: new THREE.Color(BEAM_COLOR) }, run: { value: 0 },
    band: { value: 0 }, body: { value: 0 }, edge: { value: 0 },
  };

  constructor() {
    const material = (at: string, frag: string) => new THREE.ShaderMaterial({
      uniforms: this.u, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: VERT.replace('AT', at),
      fragmentShader: `varying float vAt; uniform vec3 tint; uniform float run, band, body, edge;
${WAVE}
void main() { ${frag} gl_FragColor = vec4( tint, a );
  #include <colorspace_fragment>
}`,
    });
    // The unit cone of today's beam: radius 1 at the ground, a quarter at the saucer, height 1.
    const cone = new THREE.CylinderGeometry(0.25, 1, 1, 32, 1, true).translate(0, 0.5, 0);
    this.cone = new THREE.Mesh(cone, material('position.y',
      `float a = ( body * mix( 0.6, 1.5, vAt ) + band * wave( vAt * ${BANDS.toFixed(1)} - run ) ) * smoothstep( 0.0, 0.06, vAt );`));
    // The pool: its middle stays clear, where the saucer's shadow lies.
    const disc = new THREE.CircleGeometry(1, 48).rotateX(-Math.PI / 2);
    this.pool = new THREE.Mesh(disc, material('length( position.xz )',
      `float a = ( edge * ( 0.35 + 0.65 * smoothstep( 0.3, 1.0, vAt ) ) + band * 0.6 * wave( vAt * -${POOL_BANDS.toFixed(1)} - run ) * smoothstep( 0.35, 0.8, vAt ) ) * ( 1.0 - smoothstep( 0.97, 1.0, vAt ) );`));
    this.pool.position.y = 0.037; // over the saucer's shadow (0.033), under the ring meter (0.04)
    this.group.add(this.pool, this.cone);
  }

  /** Each drawn frame: the beam of radius `r` from the ground at (x, z) up to `height`. */
  frame(id: BeamId, dt: number, x: number, z: number, r: number, height: number): void {
    const s = BEAMS[id];
    this.u.band.value = s.band;
    this.u.body.value = s.body;
    this.u.edge.value = s.pool;
    this.u.run.value = (this.u.run.value + dt * PACE) % 2; // whole bands, so the wrap never shows
    this.group.position.set(x, 0, z);
    this.cone.scale.set(r, height, r);
    this.pool.scale.setScalar(r);
  }
}
