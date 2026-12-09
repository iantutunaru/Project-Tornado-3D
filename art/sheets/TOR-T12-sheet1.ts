// TOR-T12 sheet 1: the page that draws each panel of the sheet from the sheet bundle (tools/synty_build.py --set sheet).
// Every cell is its own small scene drawn into its rectangle of one full-page canvas (scissor). Kinds are shown at
// the game's size (each model baked at its class's footprint, TOR-T12-Q4) under the game's lights, seen at the game
// camera's pitch; labels say each model's real footprint over its class's. ?panel= kinds-a | kinds-b | kinds-c |
// people | scale | ground | turn | city.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import glbUrl from '../synty-converted/sheet1.glb?url';
import { CAMERA } from '../../src/sim/sight.ts';
import { KINDS } from '../../src/sim/kinds.ts';
import { TUNING } from '../../src/sim/tuning.ts';
import { GROUND } from '../../src/view/look.ts';
import config from '../../tools/synty_models.json';

interface Item { name: string; obj: THREE.Object3D; x: Record<string, string | number>; box: THREE.Box3 }

const panel = new URLSearchParams(location.search).get('panel') ?? 'kinds-a';
const page = document.getElementById('page')!;
const canvas = document.getElementById('gl') as HTMLCanvasElement;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(devicePixelRatio);
renderer.setSize(innerWidth, innerHeight, false);
renderer.setScissorTest(true);
renderer.setClearColor(0xe9edf1);

// A pick may be an object with props (TOR-T12-Q34): this page shows the bare models, by name.
type KindCfg = { pick: (string | { model: string })[]; candidates: string[]; pose?: string };
const kindsCfg = Object.fromEntries(Object.entries(config.kinds as unknown as Record<string, KindCfg>).map(([k, v]) =>
  [k, { ...v, pick: v.pick.map((p) => (typeof p === 'string' ? p : p.model)) }]));
const items = new Map<string, Item>();

function lights(scene: THREE.Scene): void {
  // The game's lights (src/view/scene.ts), so the models read here as they do in play.
  scene.add(new THREE.HemisphereLight(0xffffff, 0x6f8a4e, 1.7));
  const sun = new THREE.DirectionalLight(0xffffff, 1.6);
  sun.position.set(30, 60, 20);
  scene.add(sun);
}

function plane(w: number, d: number, color: number, y = 0): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ color }));
  m.rotation.x = -Math.PI / 2;
  m.position.y = y;
  return m;
}

function put(name: string, x = 0, z = 0, yaw = 0, s = 1): THREE.Object3D {
  const it = items.get(name);
  if (!it) throw new Error(`no model ${name} in the sheet bundle`);
  const o = it.obj.clone();
  o.position.set(x, 0, z);
  o.rotation.y = yaw;
  o.scale.setScalar(s);
  return o;
}

/** A camera at the game's pitch, looking at (x, y, z), far enough to hold a sphere of radius r. */
function pitchCam(aspect: number, x: number, y: number, z: number, r: number, pitch: number = CAMERA.pitch): THREE.PerspectiveCamera {
  const cam = new THREE.PerspectiveCamera(CAMERA.fov, aspect, 0.1, 2000);
  const vHalf = THREE.MathUtils.degToRad(CAMERA.fov / 2);
  const hHalf = Math.atan(Math.tan(vHalf) * aspect);
  const dist = r / Math.sin(Math.min(vHalf, hHalf));
  const p = THREE.MathUtils.degToRad(pitch);
  cam.position.set(x, y + Math.sin(p) * dist, z + Math.cos(p) * dist);
  cam.lookAt(x, y, z);
  return cam;
}

/** The game's camera at a view radius (src/view/scene.ts frame()): it frames the radius across the narrow side. */
function gameCam(aspect: number, x: number, z: number, view: number): THREE.PerspectiveCamera {
  const cam = new THREE.PerspectiveCamera(CAMERA.fov, aspect, 0.5, 600);
  const vHalf = THREE.MathUtils.degToRad(CAMERA.fov / 2);
  const hHalf = Math.atan(Math.tan(vHalf) * aspect);
  const dist = view / Math.tan(Math.min(vHalf, hHalf));
  const p = THREE.MathUtils.degToRad(CAMERA.pitch);
  cam.position.set(x, Math.sin(p) * dist, z + Math.cos(p) * dist);
  cam.lookAt(x, 0, z);
  return cam;
}

interface Cell { el: HTMLElement; draw: (aspect: number) => { scene: THREE.Scene; cam: THREE.Camera } }
const cells: Cell[] = [];

function head(title: string, lead: string): void {
  page.insertAdjacentHTML('beforeend', `<h1>${title}</h1><p class="lead">${lead}</p>`);
}
function row(name?: string, flex = 1): HTMLElement {
  const r = document.createElement('div');
  r.className = 'row';
  r.style.flex = String(flex);
  if (name) r.insertAdjacentHTML('beforeend', `<div class="row-name">${name}</div>`);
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

const LETTERS = 'ABCDEFGH';
const ratio = (it: Item) => (Number(it.x.realRadius) / Number(it.x.radius));
const short = (n: string) => n.replace(/^S[MK]_(Prop_|Bld_|Veh_|Chr_|Env_)?/, '').replace(/_01$/, '').replace(/@.*/, '');

/** How much a cell must hold for a model: its footprint, or over half its height for a tall one. */
const frameOf = (name: string) => { const it = items.get(name)!; return Math.max(Number(it.x.radius), it.box.getSize(new THREE.Vector3()).y * 0.55); };

/** One model on a disc of grass, seen at the game's pitch; the cells of a row share one framing (fr), so they compare. */
function modelCell(r: HTMLElement, name: string, letter: string, rec: boolean, extra = '', fr = frameOf(name)): void {
  const it = items.get(name)!;
  const tag = `<b>${letter}</b> ${short(it.name)} · real ${ratio(it).toFixed(2)}×${extra}`;
  cell(r, tag, rec, (aspect) => {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xdfe7cf);
    lights(scene);
    scene.add(plane(fr * 8, fr * 8, GROUND.grass));
    scene.add(put(name, 0, 0, 0.5));
    return { scene, cam: pitchCam(aspect, 0, fr * 0.5, 0, fr * 1.25) };
  });
}

function kindsPanel(kinds: string[], title: string): void {
  head(title, 'Each model at the game\'s size (its class\'s footprint, TOR-T12-Q4), seen at the game camera\'s pitch. "real 2.4×" is its real footprint over the game\'s: over 1 it shrinks in the game, under 1 it grows.');
  for (const k of kinds) {
    const kind = KINDS.find((x) => x.id === k)!;
    const r = row(`${k} · class ${kind.cls}`);
    const names = kindsCfg[k].candidates.map((m) => (items.has(m) ? m : `${m}@rest`));
    const fr = Math.max(...names.map(frameOf));
    names.forEach((name, i) => modelCell(r, name, LETTERS[i], kindsCfg[k].pick.includes(kindsCfg[k].candidates[i]), '', fr));
  }
}

function peoplePanel(): void {
  head('People: three farmers of five, and the pose', 'TOR-T12-Q5: three characters stand for the farmer. Top two rows: the five, arms lowered by script. Bottom row: the pose. No file holds a standing pose; the track is a range-of-motion test (T-pose, steps, a fall).');
  const all = kindsCfg.farmer.candidates;
  const fr = Math.max(...all.map(frameOf));
  const r1 = row('farmers');
  all.slice(0, 3).forEach((m, i) => modelCell(r1, m, LETTERS[i], kindsCfg.farmer.pick.includes(m), '', fr));
  const r2 = row('farmers');
  all.slice(3).forEach((m, i) => modelCell(r2, m, LETTERS[i + 3], kindsCfg.farmer.pick.includes(m), '', fr));
  const r3 = row('pose');
  const po = config.poses;
  po.options.forEach((p, i) => {
    const name = p === kindsCfg.farmer.pose ? po.model : `${po.model}@${p}`;
    const label = p === 'rest' ? 'T-pose (the file\'s rest)' : p === 'arms-down' ? 'arms lowered by script' : `track ${p.replace(':', ' ')}`;
    modelCell(r3, name, `P${i + 1}`, p === kindsCfg.farmer.pose, ` · ${label}`, fr);
  });
}

function scalePanel(): void {
  head('Scale: real size against the game\'s', 'One of each kind (the recommended model), small to big. Top: as the game draws them, every model at its class\'s footprint (TOR-T12-Q4). Bottom: the same models at their real size, with the same camera.');
  const picks = KINDS.map((k) => kindsCfg[k.id].pick[0]);
  // The real row's width, so both rows share one camera that holds all of it.
  const span = picks.reduce((w, m) => w + 2 * Number(items.get(m)!.x.realRadius) + 0.4, 0);
  for (const real of [false, true]) {
    const r = row(real ? 'real size' : 'in the game');
    const it = (k: string) => items.get(kindsCfg[k].pick[0])!;
    const barnOverFarmer = Number(it('barn').x.realRadius) / Number(it('farmer').x.realRadius);
    const gameRatio = Number(it('barn').x.radius) / Number(it('farmer').x.radius);
    const label = real
      ? `Real sizes: the barn's footprint is ${barnOverFarmer.toFixed(0)}× the farmer's; the silo ${Number(it('silo').x.realHeight).toFixed(1)} m tall`
      : `In the game: the barn ${gameRatio.toFixed(0)}× the farmer; the silo grows to ${Number(it('silo').x.height).toFixed(1)} m tall`;
    cell(r, label, false, (aspect) => {
      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0xdfe7cf);
      lights(scene);
      scene.add(plane(400, 400, GROUND.grass));
      let x = 0;
      for (const m of picks) {
        const it = items.get(m)!;
        const s = real ? ratio(it) : 1;
        const rad = Number(it.x.radius) * s;
        x += rad;
        scene.add(put(m, x, 0, 0.4, s));
        x += rad + 0.4;
      }
      return { scene, cam: pitchCam(aspect, span / 2, 0, 0, span * 0.5, 22) };
    });
  }
}

/** A field patch with its crops on a grid, with or without furrow rows, on the game's ground tint. */
function field(scene: THREE.Scene, cx: number, cz: number, w: number, d: number, rows: boolean, crop: string, aligned = true): void {
  scene.add(plane(w, d, GROUND.patch.field, 0.01).translateX(cx).translateY(-cz));
  if (rows) {
    // Whole tiles across the field, each stretched a little so they meet its edges (the tile's own size is read
    // from the bundle: SM_Env_Dirt_Rows_01).
    const it = items.get('rows:SM_Env_Dirt_Rows_01')!;
    const sz = it.box.getSize(new THREE.Vector3());
    const nx = Math.max(1, Math.round(w / sz.x));
    const nz = Math.max(1, Math.round(d / sz.z));
    const tx = w / nx;
    const tz = d / nz;
    for (let i = 0; i < nx; i++) {
      for (let j = 0; j < nz; j++) {
        const o = put(it.name, cx - w / 2 + tx * (i + 0.5), cz - d / 2 + tz * (j + 0.5));
        o.scale.set(tx / sz.x, 1, tz / sz.z);
        scene.add(o);
      }
    }
  }
  for (let x = cx - w / 2 + 1.2; x < cx + w / 2 - 0.6; x += 1.6) {
    for (let z = cz - d / 2 + 1.2; z < cz + d / 2 - 0.6; z += 1.8) scene.add(put(crop, x, z, aligned ? 0 : Math.random() * 6.3));
  }
}

function scatter(scene: THREE.Scene, names: string[], n: number, x0: number, x1: number, z0: number, z1: number, seed: number, keep: (x: number, z: number) => boolean): void {
  let s = seed;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let k = 0; k < n; k++) {
    const x = x0 + rnd() * (x1 - x0);
    const z = z0 + rnd() * (z1 - z0);
    if (!keep(x, z)) continue;
    scene.add(put(names[k % names.length], x, z, rnd() * 6.3));
  }
}

function groundPanel(): void {
  head('Ground: furrow rows, ground cover, the backdrop', 'At the game camera, step 3. Left field: Synty\'s furrow rows on the field tint; right: the tint only (TOR-T10-Q9). Grass tufts and flowers inside the world read as ground; trees, rocks and a wall stand past its edge (TOR-T12-Q7).');
  const cover = config.scenery.cover.models.map((m) => `cover:${m}`);
  const back = config.scenery.backdrop.models.map((m) => `backdrop:${m}`);
  // Portrait cells, so the game camera frames them as it frames the phone: the middle on top, the world's edge below.
  const views: [boolean, number, string][] = [
    [true, -2, '<b>G1</b> ground cover inside the world'],
    [false, -2, '<b>G2</b> no ground cover'],
    [true, -24, 'G1 at the world\'s edge: the backdrop past it'],
    [false, -24, 'G2 at the world\'s edge'],
  ];
  const rows = [row(), row()];
  views.forEach(([withCover, camZ, tag], i) => {
    const r = rows[i >> 1];
    cell(r, tag, withCover && camZ === -2, (aspect) => {
      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x9cc3df);
      lights(scene);
      scene.add(plane(60, 60, GROUND.grass));
      scene.add(plane(400, 400, GROUND.outside, -0.05));
      field(scene, -7.5, 4, 11, 9, true, 'SM_Prop_Pumpkin_01');
      field(scene, 7.5, 4, 11, 9, false, 'SM_Prop_Pumpkin_01');
      scene.add(put('SM_Bld_Barn_01', 0, -14, 0));
      scene.add(put('SK_Chr_Farmer_Male_01', 0, 3, 0.3));
      scene.add(put('SK_Chr_Farmer_Female_01', -3, -4, 2));
      if (withCover) scatter(scene, cover, 260, -30, 30, -30, 30, 7, (x, z) => !(Math.abs(z - 4) < 5.5 && Math.abs(x) < 13.5) && Math.hypot(x, z + 14) > 7);
      scatter(scene, back, 90, -60, 60, -70, -31, 11, () => true);
      scatter(scene, back, 60, 31, 60, -40, 30, 13, () => true);
      scatter(scene, back, 60, -60, -31, -40, 30, 17, () => true);
      return { scene, cam: gameCam(aspect, 0, camZ, TUNING.viewRadius[2]) };
    });
  });
}

function turnPanel(): void {
  head('How things are turned', 'Top: turned to the patches (fences run along their field\'s edge, buildings and machines square to the lanes). Bottom: each thing turned at random, as the grey box spins its boxes now. View only; the sim is not changed.');
  for (const aligned of [true, false]) {
    const r = row();
    cell(r, aligned ? '<b>T1</b> turned to the patches' : '<b>T2</b> turned at random', aligned, (aspect) => {
      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x9cc3df);
      lights(scene);
      scene.add(plane(200, 200, GROUND.grass));
      let s = 5;
      const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647) * Math.PI * 2;
      const yaw = (a: number) => (aligned ? a : rnd());
      field(scene, -4, 2, 9, 7, true, 'SM_Prop_Cabbage_01_L', aligned);
      const fence = 'SM_Prop_Fence_Wood_01';
      for (let x = -8 + 0.8; x < 0.5; x += 1.6) { scene.add(put(fence, x, -1.8, yaw(0))); scene.add(put(fence, x, 5.8, yaw(0))); }
      for (let z = -1 + 0.8; z < 5.5; z += 1.6) scene.add(put(fence, -8.8, z, yaw(Math.PI / 2)));
      scene.add(put('SM_Bld_Shelter_01', 6, -2, yaw(0)));
      scene.add(put('SM_Veh_Tractor_01', 6, 3, yaw(Math.PI / 2)));
      scene.add(put('SM_Prop_Crate_01', 3, 6, yaw(0)));
      scene.add(put('SM_Prop_Crate_01', 4.8, 6.4, yaw(0)));
      scene.add(put('SM_Bld_Farmhouse_01', -1, -8, yaw(0)));
      return { scene, cam: gameCam(aspect, 0, 0, TUNING.viewRadius[1]) };
    });
  }
}

function cityPanel(): void {
  head('The city packs beside the Farm', 'A small block of each pack, every model at the class beside it in tools/synty_models.json (the town\'s kinds are not settled). Farm on top for comparison.');
  const farm = ['SM_Bld_Barn_01', 'SM_Bld_Farmhouse_01', 'SM_Bld_Shelter_01', 'SM_Veh_Tractor_01', 'SM_Prop_Crate_01', 'SK_Chr_Farmer_Male_01'];
  const blocks: [string, string, string[], boolean][] = [
    ['Farm', 'Farm (as picked so far)', farm, false],
    ['City', '<b>C1</b> POLYGON City', config.city.city.models.map(([m]) => `city:${m}`), false],
    ['Mini City', '<b>C2</b> POLYGON Mini City', config.city.minicity.models.map(([m]) => `minicity:${m}`), true],
  ];
  for (const [name, tag, models, rec] of blocks) {
    const r = row(name);
    cell(r, tag, rec, (aspect) => {
      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0xdfe7cf);
      lights(scene);
      scene.add(plane(300, 300, GROUND.grass));
      let x = 0;
      for (const m of models) {
        const it = items.get(m)!;
        const rad = Number(it.x.radius);
        x += rad;
        scene.add(put(m, x, 0, 0.35));
        x += rad + 0.6;
      }
      const tall = Math.max(...models.map((m) => items.get(m)!.box.getSize(new THREE.Vector3()).y));
      return { scene, cam: pitchCam(aspect, x / 2, tall * 0.3, 0, Math.max(x * 0.42, tall * 0.62), 30) };
    });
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
const lambert = new Map<THREE.Material, THREE.Material>();
for (const node of gltf.scene.children) {
  node.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    const src = mesh.material as THREE.MeshStandardMaterial;
    if (!lambert.has(src)) {
      lambert.set(src, new THREE.MeshLambertMaterial({ map: src.map, color: src.color, alphaTest: src.alphaTest,
        transparent: src.transparent, opacity: src.opacity, side: src.side }));
    }
    mesh.material = lambert.get(src)!;
  });
  // Keyed as the build names them: three.js drops ':' from node names on load, so scenery and city models are keyed
  // again from their extras (role:model).
  const x = node.userData as Item['x'];
  // A posed model (name@pose) is keyed from its extras too: 'frame:30' loses its ':' the same way.
  const key = x.role !== 'kind' ? `${x.role}:${x.model}` : node.name.includes('@') ? `${x.model}@${x.pose}` : node.name;
  items.set(key, { name: key, obj: node, x, box: new THREE.Box3().setFromObject(node) });
}

({
  'kinds-a': () => kindsPanel(['crop', 'bucket', 'fence', 'crate', 'scarecrow'], 'Kinds, classes 1 and 2'),
  'kinds-b': () => kindsPanel(['tractor', 'cart', 'shed', 'house'], 'Kinds, classes 3 and 4'),
  'kinds-c': () => kindsPanel(['greenhouse', 'barn', 'silo'], 'Kinds, classes 4 and 5'),
  people: peoplePanel, scale: scalePanel, ground: groundPanel, turn: turnPanel, city: cityPanel,
} as Record<string, () => void>)[panel]?.();
drawAll();
document.body.dataset.ready = '1';
