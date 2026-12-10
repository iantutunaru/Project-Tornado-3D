// TOR-T20's sheet: the four scales (TOR-T20-Q1) and the shed's candidates with their props (TOR-T20-Q3, Q4), drawn at
// game size from the sheet's bundle (art/sheets/TOR-T20-sheet-models.json, built as a game set so the models carry
// the game's graded atlas and baked shade). Each model is baked at its class's footprint; this page scales it to an
// option's size from its real footprint (the bundle's realRadius). ?panel= court4-ab | court4-cd | court2-ab | court2-cd |
// line | shed. A court panel holds two options, each the phone's full width, so a scene is at the game's own scale.
//   A today: one size a class (TOR-T12-Q4), today's outhouse; B, C and D draw the Shelter (TOR-T20-Q3's recommendation).
//   B each kind its own size, halfway (in proportion) between today's and its real share inside its class.
//   C the same at its full real share inside its class.
//   B and C keep the ladder: no kind bigger than the smallest of the class above (the bigger ones are cut to it).
//   D real proportions everywhere: every kind at its real size, Farmhouse_02 and Barn_01 so the barn stays bigger than
//     the house; the beam, the saucer's size and height and the camera at each step grow by that step's class's growth.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import glbUrl from '../synty-converted/TOR-T20-sheet.glb?url';
import { CAMERA } from '../../src/sim/sight.ts';
import { KINDS } from '../../src/sim/kinds.ts';
import { TUNING } from '../../src/sim/tuning.ts';
import { GROUND } from '../../src/view/look.ts';
import { DEFAULT_LOOK, LOOKS, lookMaterial } from '../../src/view/light.ts';

const panel = new URLSearchParams(location.search).get('panel') ?? 'court4-ab';
const page = document.getElementById('page')!;
const canvas = document.getElementById('gl') as HTMLCanvasElement;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(devicePixelRatio);
renderer.setSize(innerWidth, innerHeight, false);
renderer.setScissorTest(true);
renderer.setClearColor(0xe9edf1);

const LOOK = LOOKS[DEFAULT_LOOK];
const SAUCER_HEIGHT = [3.2, 4.2, 6, 9, 13]; // src/view/scene.ts
const C = [0.35, 0.8, 1.6, 3.0, 5.0]; // each class's one size before TOR-T20-Q9 (option A)

interface Item { name: string; obj: THREE.Object3D; realR: number; realH: number; radius: number; cls: number; kind: string }
const items = new Map<string, Item>();

// ---- the options' sizes ----------------------------------------------------------------------------------------

type OptionId = 'A' | 'B' | 'C' | 'D';
interface Option {
  id: OptionId;
  title: string;
  /** Model name by kind. */
  model: Record<string, string>;
  /** Footprint radius by kind, metres. */
  r: Record<string, number>;
  /** The beam's radius, the camera's view radius and the saucer's height at each step. */
  beam: number[];
  view: number[];
  height: number[];
}

const BASE: Record<string, string> = {
  farmer: 'SK_Chr_Farmer_Male_Old_01', crop: 'SM_Prop_Pumpkin_01', bucket: 'SM_Prop_Tool_Bucket_01',
  fence: 'SM_Prop_Fence_Painted_01', crate: 'SM_Prop_Crate_01', scarecrow: 'SM_Prop_Scarecrow_01',
  tractor: 'SM_Veh_TractorOld_01', cart: 'SM_Veh_Attach_Trailer_Tank_01', shed: 'SM_Bld_Shelter_01',
  house: 'SM_Bld_Farmhouse_01', greenhouse: 'SM_Bld_Greenhouse_01', barn: 'SM_Bld_Barn_03', silo: 'SM_Bld_Silo_01*2',
};
const clsOf = (k: string) => KINDS.find((x) => x.id === k)!.cls;
const geoMean = (xs: number[]) => Math.exp(xs.reduce((a, x) => a + Math.log(x), 0) / xs.length);

/** Each kind's real share inside its class, to the power t (0 today, 1 full), times the class's size; then the ladder. */
function inClass(model: Record<string, string>, t: number): Record<string, number> {
  const r: Record<string, number> = {};
  const kinds = Object.keys(model);
  for (let c = 1; c <= 5; c++) {
    const ks = kinds.filter((k) => clsOf(k) === c);
    const g = geoMean(ks.map((k) => items.get(model[k])!.realR));
    for (const k of ks) r[k] = C[c - 1] * (items.get(model[k])!.realR / g) ** t;
  }
  for (let c = 4; c >= 1; c--) {
    const cap = Math.min(...kinds.filter((k) => clsOf(k) === c + 1).map((k) => r[k]));
    for (const k of kinds) if (clsOf(k) === c && r[k] > cap) r[k] = cap;
  }
  return r;
}

function options(): Option[] {
  const today = { beam: [...TUNING.beamRadius], view: [...TUNING.viewRadius], height: [...SAUCER_HEIGHT] };
  // A is the game as it is: today's outhouse, every kind at its class's size.
  const A: Option = { id: 'A', title: 'today', model: { ...BASE, shed: 'SM_Bld_Outhouse_01' }, r: Object.fromEntries(Object.keys(BASE).map((k) => [k, C[clsOf(k) - 1]])), ...today };
  const B: Option = { id: 'B', title: 'per kind, halfway', model: BASE, r: inClass(BASE, 0.5), ...today };
  const Cc: Option = { id: 'C', title: 'per kind, full', model: BASE, r: inClass(BASE, 1), ...today };
  const dModel = { ...BASE, house: 'SM_Bld_Farmhouse_02', barn: 'SM_Bld_Barn_01' };
  const dr = Object.fromEntries(Object.entries(dModel).map(([k, m]) => [k, items.get(m)!.realR]));
  // Each step grows by its class's growth: the real sizes' mean over today's class size, never below today's.
  const grow = [1, 2, 3, 4, 5].map((c) => Math.max(1, geoMean(Object.keys(dModel).filter((k) => clsOf(k) === c).map((k) => dr[k])) / C[c - 1]));
  const D: Option = { id: 'D', title: 'real everywhere', model: dModel, r: dr,
    beam: today.beam.map((b, i) => b * grow[i]), view: today.view.map((v, i) => v * grow[i]), height: today.height.map((h, i) => h * grow[i]) };
  return [A, B, Cc, D];
}

// ---- drawing ---------------------------------------------------------------------------------------------------

function lights(scene: THREE.Scene): void {
  scene.add(new THREE.HemisphereLight(LOOK.hemi.sky, LOOK.hemi.ground, LOOK.hemi.intensity));
  const sun = new THREE.DirectionalLight(LOOK.sun.color, LOOK.sun.intensity);
  sun.position.set(...LOOK.sun.from);
  scene.add(sun);
}

function ground(scene: THREE.Scene, size: number): void {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ color: GROUND.grass }));
  m.rotation.x = -Math.PI / 2;
  scene.add(m);
}

/** A kind's model at an option's size, its footprint centre at (x, z). */
function put(o: Option, kind: string, x: number, z: number, yaw = 0): THREE.Object3D {
  const it = items.get(o.model[kind]);
  if (!it) throw new Error(`no model ${o.model[kind]} in the sheet bundle`);
  const n = it.obj.clone();
  n.position.set(x, 0, z);
  n.rotation.y = yaw;
  n.scale.setScalar(o.r[kind] / it.radius);
  return n;
}

const height = (o: Option, kind: string) => { const it = items.get(o.model[kind])!; return it.realH * o.r[kind] / it.realR; };

/** The saucer, its beam and its ring as the game draws them at a step (src/view/scene.ts frame()). */
function saucer(scene: THREE.Scene, o: Option, step: number, x: number, z: number): void {
  const beam = o.beam[step - 1];
  const hgt = o.height[step - 1];
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(1, 0.7, 0.35, 32), new THREE.MeshLambertMaterial({ color: 0xd8dde6 }));
  disc.position.set(x, hgt, z);
  disc.scale.set(beam * 0.5, 1 + step * 0.25, beam * 0.5);
  scene.add(disc);
  const cone = new THREE.CylinderGeometry(0.25, 1, 1, 32, 1, true);
  cone.translate(0, 0.5, 0);
  const b = new THREE.Mesh(cone, new THREE.MeshBasicMaterial({ color: 0xbff4ff, transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false }));
  b.position.set(x, 0, z);
  b.scale.set(beam, hgt, beam);
  scene.add(b);
  const ring = new THREE.Mesh(new THREE.RingGeometry(1.06, 1.22, 64).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false }));
  ring.position.set(x, 0.04, z);
  ring.scale.setScalar(beam);
  scene.add(ring);
}

/** The game's camera at a view radius, looking at (x, z) (src/view/scene.ts). */
function gameCam(aspect: number, x: number, z: number, view: number): THREE.PerspectiveCamera {
  const cam = new THREE.PerspectiveCamera(CAMERA.fov, aspect, 0.5, 900);
  const vHalf = THREE.MathUtils.degToRad(CAMERA.fov / 2);
  const hHalf = Math.atan(Math.tan(vHalf) * aspect);
  const dist = view / Math.tan(Math.min(vHalf, hHalf));
  const p = THREE.MathUtils.degToRad(CAMERA.pitch);
  cam.position.set(x, Math.sin(p) * dist, z + Math.cos(p) * dist);
  cam.lookAt(x, 0, z);
  return cam;
}

/** A small farmstead at an option's sizes: the house, barn and silo at the back, the greenhouse, shed, tractor and cart
 * across the yard, fences, crates, the scarecrow, crops, buckets and farmers in front. Gaps are fixed metres, so the
 * sizes alone change the picture. */
function court(scene: THREE.Scene, o: Option): { farmers: [number, number]; front: number; mid: number } {
  const r = o.r;
  const backR = Math.max(r.house, r.barn, r.silo);
  const zb = 0;
  const xb = -(r.house + r.barn + 3);
  scene.add(put(o, 'house', xb, zb));
  scene.add(put(o, 'barn', 0, zb));
  scene.add(put(o, 'silo', r.barn + r.silo + 3, zb));
  const midR = Math.max(r.greenhouse, r.shed, r.tractor, r.cart);
  const zm = zb + backR + 4 + midR;
  let x = xb - r.house;
  const at: Record<string, number> = {};
  for (const k of ['greenhouse', 'shed', 'tractor', 'cart']) {
    x += r[k];
    at[k] = x;
    scene.add(put(o, k, x, zm + (midR - r[k]), k === 'tractor' ? 0.5 : 0));
    x += r[k] + 3;
  }
  const zf = zm + midR + 4;
  let xf = at.shed - r.shed;
  for (let i = 0; i < 5; i++) { scene.add(put(o, 'fence', xf + r.fence * 0.95, zf)); xf += r.fence * 1.9; }
  xf += 2;
  for (let i = 0; i < 3; i++) scene.add(put(o, 'crate', xf + r.crate, zf + i * (r.crate * 2.1) - r.crate * 2, i * 0.4));
  xf += r.crate * 2 + 2;
  scene.add(put(o, 'scarecrow', xf + r.scarecrow, zf + 3));
  const zc = zf + Math.max(3, r.fence + 2);
  let xc = at.shed - r.shed;
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) scene.add(put(o, 'crop', xc + i * r.crop * 2.6, zc + j * r.crop * 2.6));
  xc += r.crop * 2.6 * 3 + 1.5;
  for (let i = 0; i < 3; i++) scene.add(put(o, 'farmer', xc + i * 1.4, zc + 0.6 * (i % 2), 0.3 - i * 0.5));
  scene.add(put(o, 'bucket', xc + 4.6, zc + 0.3));
  scene.add(put(o, 'bucket', xc + 5.3, zc + 0.9));
  return { farmers: [xc + 1.4, zc], front: zc + r.crop * 2.6 * 3, mid: xb / 2 + (r.barn + r.silo + 3) / 2 };
}

interface Cell { el: HTMLElement; draw: (aspect: number) => { scene: THREE.Scene; cam: THREE.Camera } }
const cells: Cell[] = [];

function head(title: string, lead: string): void {
  page.insertAdjacentHTML('beforeend', `<h1>${title}</h1><p class="lead">${lead}</p>`);
}
function row(): HTMLElement {
  const r = document.createElement('div');
  r.className = 'row';
  page.append(r);
  return r;
}
function cell(r: HTMLElement, tag: string, rec: boolean, draw: Cell['draw']): void {
  const el = document.createElement('div');
  el.className = 'cell';
  el.innerHTML = `<div class="tag">${tag}</div>${rec ? '<div class="rec">rec</div>' : ''}`;
  r.append(el);
  cells.push({ el, draw });
}

const m = (n: number) => n.toFixed(1);
const heights = (o: Option) => `shed ${m(height(o, 'shed'))}, house ${m(height(o, 'house'))}, farmer ${m(height(o, 'farmer'))} m tall`;

function courtPanel(step: number, ids: OptionId[]): void {
  const opts = options().filter((o) => ids.includes(o.id));
  head(`The scales at step ${step}, as the game frames it`,
    `The same farmstead at each option's sizes, the saucer at step ${step} and the camera at its view radius (D's grows with it). Today the shed is as tall as the house.`);
  for (const o of opts) {
    const r = row();
    {
      cell(r, `<b>${o.id}</b> ${o.title} · ${heights(o)} · view ${m(o.view[step - 1])} m`, o.id === 'C', (aspect) => {
        const scene = new THREE.Scene();
        scene.background = new THREE.Color(LOOK.sky);
        lights(scene);
        ground(scene, 600);
        const at = court(scene, o);
        // The saucer in front of the farmstead, as the camera follows it up toward the buildings.
        const [x, z] = step <= 2 ? [at.farmers[0] + 1, at.farmers[1] + 3] : [at.mid, at.front + o.beam[step - 1] * 0.4];
        saucer(scene, o, step, x, z);
        return { scene, cam: gameCam(aspect, x, z, o.view[step - 1]) };
      });
    }
  }
}

function linePanel(): void {
  const opts = options();
  head('The kinds side by side, small to big', 'One of each kind on a line, each row framed to hold its own line, so it shows the proportions inside an option. Heights in metres under each row\'s name.');
  const order = KINDS.map((k) => k.id);
  for (const o of opts) {
    const r = row();
    const tall = (k: string) => `${k} ${m(height(o, k))}`;
    cell(r, `<b>${o.id}</b> ${o.title} · ${['farmer', 'crate', 'tractor', 'shed', 'house', 'barn'].map(tall).join(', ')}`, o.id === 'C', (aspect) => {
      const scene = new THREE.Scene();
      scene.background = new THREE.Color(LOOK.sky);
      lights(scene);
      ground(scene, 800);
      let x = 0;
      for (const k of order) { x += o.r[k]; scene.add(put(o, k, x, 0, 0.35)); x += o.r[k] + 0.4; }
      const span = x;
      const cam = new THREE.PerspectiveCamera(CAMERA.fov, aspect, 0.5, 900);
      const hHalf = Math.atan(Math.tan(THREE.MathUtils.degToRad(CAMERA.fov / 2)) * aspect);
      // Wide enough for the line, and far enough that the tallest (the silo) fits above the middle.
      const tallest = Math.max(...order.map((k) => height(o, k)));
      const vHalf = THREE.MathUtils.degToRad(CAMERA.fov / 2);
      const dist = Math.max((span / 2) / Math.tan(hHalf) * 1.02, tallest / Math.tan(vHalf) * 1.1);
      const p = THREE.MathUtils.degToRad(14);
      cam.position.set(span / 2, Math.sin(p) * dist + tallest * 0.45, Math.cos(p) * dist);
      cam.lookAt(span / 2, tallest * 0.45, 0);
      return { scene, cam };
    });
  }
}

const SHEDS: [string, string][] = [
  ['SM_Bld_Shelter_01', 'Shelter: open front and sides, props under the roof'],
  ['SM_Prop_Chicken_Coop_01', 'Chicken coop: raised, feed under and in front'],
  ['SM_Bld_Garage_01', 'Garage: one closed bay, two open bays with props'],
  ['SM_Bld_Outhouse_01', 'Outhouse (today\'s model): tools at the sides'],
];

function shedPanel(): void {
  head('The shed: four candidates with their props', 'Each candidate as scale C would draw it if it were the shed (its own share inside class 3), with a farmer and the tractor at C\'s sizes beside it, at the game camera\'s pitch.');
  for (const [name, what] of SHEDS) {
    const r = row();
    {
      const model = { ...BASE, shed: name };
      const o: Option = { ...options()[2], model, r: inClass(model, 1) };
      cell(r, `<b>${'ABCD'[SHEDS.findIndex((s) => s[0] === name)]}</b> ${what} · ${m(height(o, 'shed'))} m tall`, name === 'SM_Bld_Shelter_01', (aspect) => {
        const scene = new THREE.Scene();
        scene.background = new THREE.Color(LOOK.sky);
        lights(scene);
        ground(scene, 200);
        scene.add(put(o, 'shed', 0, 0));
        scene.add(put(o, 'farmer', o.r.shed + 1.2, o.r.shed * 0.6, -0.4));
        scene.add(put(o, 'tractor', -(o.r.shed + o.r.tractor + 1), o.r.shed * 0.4, 0.4));
        const fr = o.r.shed + o.r.tractor + 1.5;
        const cam = new THREE.PerspectiveCamera(CAMERA.fov, aspect, 0.1, 400);
        const vHalf = THREE.MathUtils.degToRad(CAMERA.fov / 2);
        const hHalf = Math.atan(Math.tan(vHalf) * aspect);
        const dist = Math.max(fr / Math.tan(hHalf), 3.2 / Math.tan(vHalf));
        const p = THREE.MathUtils.degToRad(CAMERA.pitch);
        cam.position.set(-o.r.tractor * 0.5, Math.sin(p) * dist + 0.6, Math.cos(p) * dist);
        cam.lookAt(-o.r.tractor * 0.5, 0.6, 0);
        return { scene, cam };
      });
    }
  }
}

function drawAll(): void {
  renderer.setScissorTest(false);
  renderer.clear();
  renderer.setScissorTest(true);
  for (const c of cells) {
    const r = c.el.getBoundingClientRect();
    const y = innerHeight - r.bottom;
    renderer.setViewport(r.left, y, r.width, r.height);
    renderer.setScissor(r.left, y, r.width, r.height);
    const { scene, cam } = c.draw(r.width / r.height);
    renderer.render(scene, cam);
  }
}

const gltf = await new GLTFLoader().loadAsync(glbUrl);
const mats = new Map<THREE.Material, THREE.Material>();
for (const node of gltf.scene.children) {
  node.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    const src = mesh.material as THREE.Material;
    if (!mats.has(src)) mats.set(src, lookMaterial(LOOK, src));
    mesh.material = mats.get(src)!;
  });
  const x = node.userData as Record<string, string | number>;
  if (x.role !== 'kind') continue;
  // Keyed by the model's name from its extras: three.js drops '*' and other characters from node names on load.
  items.set(String(x.model), { name: String(x.model), obj: node, realR: Number(x.realRadius), realH: Number(x.realHeight),
    radius: Number(x.radius), cls: Number(x.cls), kind: String(x.kind) });
}

({ 'court4-ab': () => courtPanel(4, ['A', 'B']), 'court4-cd': () => courtPanel(4, ['C', 'D']),
  'court2-ab': () => courtPanel(2, ['A', 'B']), 'court2-cd': () => courtPanel(2, ['C', 'D']), line: linePanel, shed: shedPanel } as Record<string, () => void>)[panel]?.();
drawAll();
document.body.dataset.ready = '1';
