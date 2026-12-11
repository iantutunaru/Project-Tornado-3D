// The size-up moment (TOR-T23-Q6): the saucer swells past its new size and settles, its height and its beam run out to their new reach,
// and a ring of light runs out over the ground. Drawn only: the sim's reach is the new one from the step's tick.
import * as THREE from 'three';

/** The whole pop, seconds; the beam is at its new reach well before that, so it never lies about what it lifts for long. */
export const POP = 0.42;
const REACH = 0.14;
/** How far past its new size the saucer swells, as a share of it. */
export const SWELL = 0.3;
/** The ring of light: how long it runs, and how far, as a share of the view's radius. */
export const RING_SECONDS = 0.65;
const RING_FAR = 0.95;

/** The saucer's share of the way from its old size to its new one, `t` seconds in, and what it swells past that (a share of the new size). */
export function popAt(t: number): { way: number; swell: number } {
  const p = Math.min(1, Math.max(0, t / POP));
  const way = 1 - (1 - Math.min(1, p / 0.4)) ** 3;
  return { way, swell: SWELL * Math.sin(Math.PI * Math.min(1, p / 0.78) ** 0.9) * (1 - p * 0.35) - 0.04 * Math.sin(Math.PI * Math.max(0, (p - 0.78) / 0.22)) };
}

export class Grow {
  /** The beam's radius, the saucer's (half the beam's at rest) and its height as drawn now, metres. */
  beam = 0;
  saucer = 0;
  height = 0;
  readonly ring: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  private from = { beam: 0, height: 0 };
  private t = POP;
  private lit = RING_SECONDS;

  constructor() {
    // A flat square the ring runs out in, soft on both sides, with a faint wash of light behind it.
    this.ring = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { at: { value: 0 }, strong: { value: 0 }, tint: { value: new THREE.Color(0x9fefff) } },
      vertexShader: 'varying vec2 p; void main() { p = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }',
      fragmentShader: `varying vec2 p; uniform float at, strong; uniform vec3 tint;
void main() {
  float r = length( p );
  float w = 0.05 + 0.1 * at;
  float a = smoothstep( at - w, at, r ) * ( 1.0 - smoothstep( at, at + w * 0.35, r ) ) + 0.22 * ( 1.0 - smoothstep( at - w, at, r ) );
  gl_FragColor = vec4( tint, a * strong );
  #include <colorspace_fragment>
}`,
    }));
    this.ring.position.y = 0.06; // over the ring meter (0.04)
    this.ring.visible = false;
  }

  /** At once at a size: a new level, a saucer put there. */
  set(beam: number, height: number): void {
    this.from = { beam, height };
    this.t = POP;
    this.lit = RING_SECONDS;
    this.beam = beam;
    this.saucer = beam / 2;
    this.height = height;
  }

  /** The saucer grows from what is drawn now; `frame` gets the new size. */
  pop(): void {
    this.from = { beam: this.beam, height: this.height };
    this.t = 0;
    this.lit = 0;
  }

  /** Each drawn frame: the step's beam radius and height, the saucer at (x, z), `view` the view's radius. */
  frame(dt: number, beam: number, height: number, x: number, z: number, view: number): void {
    this.t = Math.min(POP, this.t + dt);
    const { way, swell } = popAt(this.t);
    const out = 1 - (1 - Math.min(1, this.t / REACH)) ** 2;
    this.beam = this.from.beam + (beam - this.from.beam) * out;
    this.saucer = (this.from.beam + (beam - this.from.beam) * way + beam * swell) / 2;
    this.height = this.from.height + (height - this.from.height) * way;
    this.lit = Math.min(RING_SECONDS, this.lit + dt);
    const p = this.lit / RING_SECONDS;
    this.ring.visible = p < 1;
    if (p < 1) {
      this.ring.position.x = x;
      this.ring.position.z = z;
      this.ring.scale.setScalar(view * RING_FAR * 1.2);
      this.ring.material.uniforms.at.value = (beam / (view * RING_FAR * 1.2)) * (1 - p) + (1 - (1 - p) ** 2) / 1.2;
      this.ring.material.uniforms.strong.value = 0.85 * (1 - p) ** 1.2;
    }
  }
}
