// The saucer, built when the page loads (TOR-T03-Q4, Q8): the old film saucer S2, a profile spun round its axis with lamps,
// legs and a trim, a see-through dome 60% of its width, and the cat's picture inside (TOR-Q44). All from numbers: a saucer
// look (TOR-T27) is another SaucerLook, worn with setLook. The rim's radius is 1 and the dome's seat is at height 0; the scene
// scales it. Two meshes, the dome and the cat: four draws whatever the look. Hull and lamps spin, the cat and the glass do not.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { SHUT, type Mood } from '../ui/pilot.ts';

type Profile = readonly (readonly [radius: number, height: number])[];
/** A ring of balls round the axis: how many, their size, the ring's radius and height. */
export interface Ring { n: number; size: number; r: number; y: number }
export interface SaucerLook {
  hull: number;
  under: number;
  trim: number;
  lamp: number;
  /** The floor under the glass: dark, so the pale cat stands out on every hull. */
  floor: number;
  /** The dome's width as a share of the saucer's. */
  dome: number;
  /** From the dome's seat out to the rim, and from the rim back under. */
  top: Profile;
  bottom: Profile;
  /** The glowing lamps, and the balls in the trim's colour (S2's legs). */
  lamps: Ring;
  legs: Ring;
  /** Hoops in the trim's colour: radius, height, thickness, and whether the radius counts from the dome's edge or the axis. */
  hoops: readonly (readonly [radius: number, y: number, thick: number, from: 'dome' | 'axis'])[];
}

export const SAUCER: SaucerLook = {
  hull: 0x1fa6b8, under: 0x12687c, trim: 0xe6edf4, lamp: 0xfff2c0, floor: 0x16243a,
  dome: 0.6,
  top: [[0, 0.02], [0.64, 0], [0.683, -0.13], [0.726, -0.17], [1, -0.27]],
  bottom: [[1, -0.27], [0.6, -0.36], [0.45, -0.52], [0, -0.56]],
  lamps: { n: 10, size: 0.055, r: 0.84, y: -0.2 },
  legs: { n: 3, size: 0.12, r: 0.62, y: -0.52 },
  hoops: [[0.09, -0.06, 0.05, 'dome'], [0, 0.03, 0.03, 'dome']],
};

// TOR-T27's three looks (TOR-T27-Q6, Q11): sheet 1's S1 (the user's sketch) and S3 (the toy) and a new S4 (the bell: a stepped
// hull over three round pods); red stays out (the last seconds and the barns, TOR-T03-Q8). Their names and star counts are
// src/meta/looks.ts.
// The profiles are sheet 1's (art/sheets/TOR-T03-saucer.ts) with the seat widened for the 60% dome as that page did.
const S1 = { dome: 0.6, floor: 0x16243a,
  top: [[0, 0.02], [0.604, 0], [0.784, -0.07], [0.914, -0.16], [1, -0.27]],
  bottom: [[1, -0.27], [0.97, -0.33], [0.6, -0.35], [0, -0.35]],
  lamps: { n: 8, size: 0.06, r: 0.84, y: -0.115 },
  legs: { n: 0, size: 0, r: 0, y: 0 },
  hoops: [[0.985, -0.285, 0.035, 'axis'], [0, 0.03, 0.03, 'dome']] } as const;
const S3 = { dome: 0.6, floor: 0x16243a,
  top: [[0, 0.02], [0.64, 0], [0.726, 0.02], [0.856, 0.04], [0.93, -0.03], [1, -0.16]],
  bottom: [[1, -0.16], [0.95, -0.3], [0.8, -0.4], [0.5, -0.42], [0, -0.42]],
  lamps: { n: 6, size: 0.085, r: 0.9, y: 0.0 },
  legs: { n: 0, size: 0, r: 0, y: 0 },
  hoops: [[0.14, 0.03, 0.06, 'dome'], [0.985, -0.2, 0.045, 'axis']] } as const;
const S4 = { dome: 0.6, floor: 0x16243a,
  top: [[0, 0.02], [0.64, 0], [0.66, -0.1], [0.8, -0.12], [0.82, -0.2], [1, -0.26]],
  bottom: [[1, -0.26], [0.96, -0.31], [0.5, -0.36], [0, -0.36]],
  lamps: { n: 12, size: 0.045, r: 0.91, y: -0.235 },
  legs: { n: 3, size: 0.16, r: 0.55, y: -0.42 },
  hoops: [[0.09, -0.06, 0.04, 'dome'], [0, 0.03, 0.03, 'dome'], [0.81, -0.16, 0.035, 'axis']] } as const;

// TOR-T27-Q11: the user swapped the colours of sheet 1's S1 violet and S4 pink, so S1 is pink and S4 violet; the unpicked silver,
// navy and gold left with TOR-T27 chat 3 (sheet 1 keeps their pictures).
export const SAUCER_LOOKS: Record<string, SaucerLook> = {
  teal: SAUCER,
  'S1-pink': { ...S1, hull: 0xf4a7c8, under: 0xb8648e, trim: 0xffffff, lamp: 0xfff2c0 },
  'S3-sun': { ...S3, hull: 0xf2c230, under: 0xb07a1c, trim: 0xfff4d6, lamp: 0xff8a3d },
  'S4-violet': { ...S4, hull: 0x8a5cd6, under: 0x553a8f, trim: 0xe9e2ff, lamp: 0x9dff8a },
};

/** How far the hull reaches under the dome's seat, as a share of the rim's radius: the belly the rising things go into. */
export const depthOf = (look: SaucerLook): number => -Math.min(...look.bottom.map(([, y]) => y));

/** The poses in their picture (art/hero/pack.py), three to a row and two rows: each one's column and its row from the top;
 * a row's third is its blink, the calm cat's above, the sulk's below. */
export const POSE_CELL: Record<Mood, readonly [number, number]> = { idle: [0, 0], cheer: [1, 0], alarm: [0, 1], sulk: [1, 1] };

/** What is drawn last and in which order: the cat, then the glass over it. */
export const CAT_ORDER = 5;
export const DOME_ORDER = 6;

const SEGS = 28;
const FLINCH = 0.45;
/** A still picture's moment in the calm pose, s: the bob (sin of t π 0.84, in frame) back at its middle, the squash at 2e-5. */
const REST_T = 1 / 0.84;

/** One colour for a whole shape, its faces flat. */
function painted(geo: THREE.BufferGeometry, color: number): THREE.BufferGeometry {
  const g = geo.index ? geo.toNonIndexed() : geo;
  g.deleteAttribute('uv');
  g.computeVertexNormals(); // no shared corners, so each face gets its own
  const n = g.getAttribute('position').count;
  const c = new THREE.Color(color);
  const colors = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) colors.set([c.r, c.g, c.b], i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return g;
}

const lathe = (p: Profile): THREE.BufferGeometry =>
  new THREE.LatheGeometry(p.map(([r, y]) => new THREE.Vector2(Math.max(r, 1e-4), y)).reverse(), SEGS);
const hoop = (r: number, thick: number, y: number): THREE.BufferGeometry =>
  new THREE.TorusGeometry(r, thick, 6, SEGS).rotateX(Math.PI / 2).translate(0, y, 0);
/** A ring's balls. */
const balls = ({ n, size, r, y }: Ring): THREE.BufferGeometry[] => Array.from({ length: n }, (_, i) => {
  const a = (i / n) * Math.PI * 2;
  return new THREE.IcosahedronGeometry(size, 1).translate(Math.cos(a) * r, y, Math.sin(a) * r);
});

/** The lit parts and the glowing ones, each one mesh's shape. */
export function saucerShapes(look: SaucerLook): { lit: THREE.BufferGeometry; glow: THREE.BufferGeometry } {
  return {
    lit: mergeGeometries([
      painted(lathe(look.top), look.hull),
      painted(lathe(look.bottom), look.under),
      ...look.hoops.map(([r, y, thick, from]) => painted(hoop(from === 'dome' ? look.dome + r : r, thick, y), look.trim)),
      ...balls(look.legs).map((b) => painted(b, look.trim)),
    ]),
    glow: mergeGeometries([
      ...balls(look.lamps).map((b) => painted(b, look.lamp)),
      painted(new THREE.CircleGeometry(look.dome, SEGS).rotateX(-Math.PI / 2).translate(0, 0.035, 0), look.floor),
    ]),
  };
}

/** The glass: clear in its middle, brighter at its edge, with one drawn glint, from the view's angle. */
function glass(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { tint: { value: new THREE.Color(0xbdf3ff) } },
    vertexShader: `varying vec3 n;
      void main() { n = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `varying vec3 n; uniform vec3 tint;
      void main() {
        vec3 m = normalize(n);
        float e = 1.0 - clamp(m.z, 0.0, 1.0);
        float g = smoothstep(0.19, 0.12, distance(m.xy * vec2(1.0, 1.4), vec2(-0.5, 0.86)));
        gl_FragColor = vec4(mix(tint, vec3(1.0), max(g, e * 0.6)), max(0.14 + 0.62 * pow(e, 2.2), g * 0.85));
        #include <colorspace_fragment>
      }`,
  });
}

export class Saucer {
  readonly group = new THREE.Group();
  /** What spins. */
  readonly turn = new THREE.Group();
  /** What casts the one real shadow of the look L3. */
  readonly hull: THREE.Mesh;
  private readonly glow: THREE.Mesh;
  private readonly dome: THREE.Mesh;
  private readonly cat: THREE.Sprite;
  private size = 1;
  private seat = 0;
  /** How far the hull reaches under the dome's seat (depthOf), for the scene's belly. */
  depth = 0;
  private mood: Mood = 'idle';
  private shut = false;
  private t = 0;
  private hit = FLINCH;

  constructor(look: SaucerLook = SAUCER) {
    this.hull = new THREE.Mesh(undefined, new THREE.MeshLambertMaterial({ vertexColors: true }));
    this.glow = new THREE.Mesh(undefined, new THREE.MeshBasicMaterial({ vertexColors: true }));
    this.turn.add(this.hull, this.glow);
    this.dome = new THREE.Mesh(undefined, glass());
    this.dome.position.y = -0.01;
    this.dome.renderOrder = DOME_ORDER;
    // The cat always faces the camera; the floor and the hull cut it off below. Unseen until its picture is in.
    this.cat = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false }));
    this.cat.renderOrder = CAT_ORDER;
    this.cat.visible = false;
    this.group.add(this.turn, this.dome, this.cat);
    this.setLook(look);
    this.frame(0, 'idle');
  }

  /** Wears a look (TOR-T27): the same meshes with new shapes, so the draws stay four. */
  setLook(look: SaucerLook): void {
    const { lit, glow } = saucerShapes(look);
    for (const m of [this.hull, this.glow, this.dome]) m.geometry.dispose();
    this.hull.geometry = lit;
    this.glow.geometry = glow;
    this.dome.geometry = new THREE.SphereGeometry(look.dome, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2);
    this.size = look.dome * 1.5;
    this.seat = look.dome * 0.36;
    this.depth = depthOf(look);
  }

  /** The poses' picture, once loaded. */
  setPoses(tex: THREE.Texture): void {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.repeat.set(1 / 3, 0.5);
    if (this.cat.material.map !== tex) this.cat.material.map?.dispose();
    this.cat.material.map = tex;
    this.cat.material.needsUpdate = true;
    this.cat.visible = true;
    this.showPose();
  }

  /** A bump against a building: the cat is jolted in its dome (TOR-T03-Q3). */
  flinch(): void { this.hit = 0; }

  /** The cat as a still picture shows it (saucerPicture.ts): calm, its pose-change squash died away, at the middle of its bob,
   * not jolted. A pose's first frame (t 0) is the squash's peak, 8% wider and 12% shorter (TOR-T27 chat 4, the read of the diff). */
  rest(): void {
    this.frame(0, 'idle');
    this.t = REST_T;
    this.hit = FLINCH;
    this.frame(0, 'idle');
  }

  private showPose(): void {
    const [col, row] = POSE_CELL[this.mood];
    this.cat.material.map?.offset.set((this.shut ? 2 : col) / 3, row === 0 ? 0.5 : 0); // a texture's rows count from its bottom
  }

  /** Each drawn frame: the mood's picture with the eyes `open` 0 to 1, and its small move in code; `lean` is how far the saucer
   * tips to the screen's right, radians: the cat, a picture that faces the camera, is turned by it (TOR-T23-Q1). */
  frame(dt: number, mood: Mood, open = 1, lean = 0): void {
    const shut = open < SHUT && (mood === 'idle' || mood === 'sulk');
    if (mood !== this.mood || shut !== this.shut) {
      if (mood !== this.mood) this.t = 0;
      this.mood = mood;
      this.shut = shut;
      this.showPose();
    }
    this.t += dt;
    this.hit = Math.min(FLINCH, this.hit + dt);
    const t = this.t;
    const pop = Math.exp(-t * 9) * Math.cos(t * 24); // a squash as the pose changes
    const hop = mood === 'cheer' ? Math.abs(Math.sin(t * Math.PI * 2.3)) : 0;
    const bob = mood === 'idle' ? Math.sin(t * Math.PI * 0.84) : 0;
    const jolt = (1 - this.hit / FLINCH) ** 2 * Math.sin(this.hit * 56);
    const shake = jolt + (mood === 'alarm' ? 0.18 * Math.sin(t * 82) : 0);
    this.cat.position.set(shake * 0.07 * this.size, this.seat + (hop * 0.07 + bob * 0.012) * this.size, 0);
    this.cat.scale.set(this.size * (1 + 0.08 * pop), this.size * (1 - 0.12 * pop), 1);
    this.cat.material.rotation = jolt * 0.25 - lean;
  }
}
