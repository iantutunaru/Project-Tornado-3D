// TOR-T03's candidate saucers (Done when 2, TOR-T03-Q4): each a profile spun round its axis, with parts added and a
// see-through dome, all from numbers. Made for sheet 1 only; the build chat writes src/view/saucer.ts from the pick.
// Units: the rim's radius is 1, the hull's seat for the dome is at y = 0; the page scales it by half the beam's radius.
import * as THREE from 'three';

export type ShapeId = 'S1' | 'S2' | 'S3';
export interface Colors { hull: number; under: number; trim: number; light: number }
export const COLORS: Record<string, Colors> = {
  silver: { hull: 0xd8dde6, under: 0x8e98a8, trim: 0x7d8798, light: 0x8fefff },
  teal: { hull: 0x1fa6b8, under: 0x12687c, trim: 0xe6edf4, light: 0xfff2c0 },
  navy: { hull: 0x3a4a6b, under: 0x22304a, trim: 0xc9d2de, light: 0x6fe9ff },
  red: { hull: 0xe2574c, under: 0x9a3038, trim: 0xf6ead2, light: 0xfff2c0 },
};

/** A profile as [radius, height] from the top's middle out and back under. */
const PROFILE: Record<ShapeId, { hull: [number, number][]; under: [number, number][]; trim: [number, number, number] }> = {
  // S1, the sketch: one low dome of a hull, about six times wider than tall, a flat foot, a thin lip.
  S1: {
    hull: [[0, 0.02], [0.45, 0], [0.7, -0.07], [0.88, -0.16], [1, -0.27]],
    under: [[1, -0.27], [0.97, -0.33], [0.6, -0.35], [0, -0.35]],
    trim: [0.985, -0.285, 0.035],
  },
  // S2, the fifties film saucer: a wide thin brim, a raised collar under the dome, a bowl below, three ball legs.
  S2: {
    hull: [[0, 0.02], [0.5, 0], [0.56, -0.13], [0.62, -0.17], [1, -0.27]],
    under: [[1, -0.27], [0.6, -0.36], [0.45, -0.52], [0, -0.56]],
    trim: [0.55, -0.06, 0.05],
  },
  // S3, the toy: a thick round tube for a rim, a sunk seat, big lamps, a band round its waist.
  S3: {
    hull: [[0, 0.02], [0.5, 0], [0.62, 0.02], [0.8, 0.04], [0.93, -0.03], [1, -0.16]],
    under: [[1, -0.16], [0.95, -0.3], [0.8, -0.4], [0.5, -0.42], [0, -0.42]],
    trim: [0.6, 0.03, 0.06],
  },
};

const SEGS = 28;
const lathe = (pts: [number, number][]) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(Math.max(r, 1e-4), y)).reverse(), SEGS);

/** The dome: clear in its middle and brighter at its edge, with one drawn glint, from the view's angle. */
function domeMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { tint: { value: new THREE.Color(0xbdf3ff) } },
    vertexShader: `varying vec3 n; void main() { n = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `varying vec3 n; uniform vec3 tint; void main() { vec3 m = normalize(n); float e = 1.0 - clamp(m.z, 0.0, 1.0);
      float g = smoothstep(0.19, 0.12, distance(m.xy * vec2(1.0, 1.4), vec2(-0.5, 0.86)));
      gl_FragColor = vec4(mix(tint, vec3(1.0), max(g, e * 0.6)), max(0.14 + 0.62 * pow(e, 2.2), g * 0.85)); #include <colorspace_fragment>
      }`.replace('#include', '\n#include'),
  });
}

/** Builds a saucer. `dome` is the dome's width as a share of the saucer's; `tall` its height over its radius. */
export function buildSaucer(shape: ShapeId, color: string, dome: number, cat: THREE.Texture | null, catSize = 1, floorColor = 0x16243a): THREE.Group {
  const c = COLORS[color];
  const p = PROFILE[shape];
  const g = new THREE.Group();
  const flat = (hex: number) => new THREE.MeshLambertMaterial({ color: hex, flatShading: true });
  const glow = new THREE.MeshBasicMaterial({ color: c.light });
  const turn = new THREE.Group(); // what spins: the hull and its parts, not the cat
  turn.name = 'turn';
  g.add(turn);
  // The collar follows the dome: the seat's radius is at least the dome's.
  const seat = Math.max(0, dome - 0.46);
  const wide = (pts: [number, number][]) => pts.map(([r, y]): [number, number] => [r > 0.3 && r < 0.9 ? r + seat * (1 - r) / 0.5 : r, y]);
  turn.add(new THREE.Mesh(lathe(wide(p.hull)), flat(c.hull)), new THREE.Mesh(lathe(p.under), flat(c.under)));
  const [tr, ty, tw] = p.trim;
  const trim = new THREE.Mesh(new THREE.TorusGeometry(tr > 0.9 ? tr : tr + seat, tw, 6, SEGS), flat(c.trim));
  trim.rotation.x = Math.PI / 2;
  trim.position.y = ty;
  turn.add(trim);
  const ring = (n: number, r: number, y: number, geo: THREE.BufferGeometry, mat: THREE.Material) => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const m = new THREE.Mesh(geo, mat);
      m.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
      m.rotation.y = -a;
      turn.add(m);
    }
  };
  const bulb = (r: number) => new THREE.IcosahedronGeometry(r, 1);
  if (shape === 'S1') ring(8, 0.84, -0.12, bulb(0.06), glow);
  if (shape === 'S2') { ring(10, 0.84, -0.2, bulb(0.055), glow); ring(3, 0.62, -0.52, bulb(0.12), flat(c.trim)); }
  if (shape === 'S3') {
    ring(6, 0.9, 0.0, bulb(0.085), glow);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.985, 0.045, 6, SEGS), flat(c.trim));
    band.rotation.x = Math.PI / 2;
    band.position.y = -0.2;
    turn.add(band);
  }
  const ball = new THREE.Mesh(new THREE.SphereGeometry(dome, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), domeMaterial());
  ball.position.y = -0.01;
  ball.renderOrder = 6;
  g.add(ball);
  // The floor under the dome: dark, so the pale cat stands out on every hull colour; a thin collar round the glass.
  const floor = new THREE.Mesh(new THREE.CircleGeometry(dome, SEGS).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: floorColor }));
  floor.position.y = 0.035;
  const collar = new THREE.Mesh(new THREE.TorusGeometry(dome, 0.03, 6, SEGS).rotateX(Math.PI / 2), flat(c.trim));
  collar.position.y = 0.03;
  g.add(floor, collar);
  if (cat) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: cat, transparent: true, depthWrite: false }));
    const size = dome * 1.5 * catSize;
    s.scale.set(size, size, 1);
    s.position.y = dome * 0.36;
    s.renderOrder = 5;
    s.name = 'cat';
    g.add(s);
  }
  return g;
}
