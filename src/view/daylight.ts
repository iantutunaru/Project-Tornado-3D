// The parts of the light that a level can change (TOR-T23-Q19, the day going on across levels 11 to 20): the sky fill, the
// sun, its direction, the slope the things' shadows fall at, the sky and the haze. All are uniforms, so a level sets them
// as it loads; what is compiled into the shaders (the baked shade, the ramp, the blobs, the cast shadows) stays the look
// the page loaded with (light.ts). View only.
import * as THREE from 'three';
import { sunSlope } from './cast.ts';
import type { Look } from './light.ts';

/** The haze's near edge when a level has none: past the camera's far plane (600 m), so nothing is hazed. */
const NO_FOG = 1e8;

export class Daylight {
  readonly hemi: THREE.HemisphereLight;
  readonly sun: THREE.DirectionalLight;
  /** The sun's direction toward the light, unit length. */
  readonly dir = new THREE.Vector3();
  /** The slope the things' shadows fall at (cast.ts); the cast material holds this vector, so it follows. */
  readonly slope = new THREE.Vector2();
  /** The haze, or null while no level has needed one. */
  fog: THREE.Fog | null = null;
  private now: Look;
  private readonly scene: THREE.Scene;

  constructor(scene: THREE.Scene, look: Look) {
    this.scene = scene;
    this.hemi = new THREE.HemisphereLight();
    this.sun = new THREE.DirectionalLight();
    scene.add(this.hemi, this.sun, this.sun.target);
    this.now = look;
    this.set(look);
  }

  /** The light drawn now. */
  get look(): Look { return this.now; }

  /** Keeps a haze in the scene from now on, none while a level's light has none: whether a scene has fog is compiled into
   * its materials, so a page whose levels change light keeps it on all of them, and no level's first frame compiles them
   * again. */
  keepFog(): void {
    if (this.fog) return;
    this.fog = new THREE.Fog(this.now.fog?.color ?? 0xffffff, NO_FOG, NO_FOG * 2);
    this.scene.fog = this.fog;
  }

  /** Draws a look's light: its colours, strengths, sun and haze. */
  set(look: Look): void {
    this.now = look;
    this.hemi.color.set(look.hemi.sky);
    this.hemi.groundColor.set(look.hemi.ground);
    this.hemi.intensity = look.hemi.intensity;
    this.sun.color.set(look.sun.color);
    this.sun.intensity = look.sun.intensity;
    this.dir.set(...look.sun.from).normalize();
    this.sun.position.copy(this.dir).multiplyScalar(80);
    this.sun.target.position.set(0, 0, 0);
    this.slope.copy(sunSlope(look.sun.from));
    this.scene.background = new THREE.Color(look.sky);
    if (look.fog) this.keepFog();
    if (this.fog && look.fog) this.fog.color.set(look.fog.color);
  }

  /** The haze's distances for a camera `dist` from the saucer (the look's are times it), or none. */
  frame(dist: number): void {
    if (!this.fog) return;
    const f = this.now.fog;
    this.fog.near = f ? f.near * dist : NO_FOG;
    this.fog.far = f ? f.far * dist : NO_FOG * 2;
  }
}
