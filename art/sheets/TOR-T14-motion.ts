// TOR-T14's motion page (Done when 3): the candidate clips (TOR-T14-Q4) on the three farmers, each with its tool
// (TOR-T14-Q5), played by the game's clip player (src/view/clips.ts) in the game's light and material, beside the same
// moments as held poses (the fallback, TOR-T14-Q3). ?size=close | game.
import * as THREE from 'three';
import clipsUrl from '../synty-converted/farm_clips.bin?url';
import kindsUrl from '../synty-converted/farm_kinds.glb?url';
import { CAMERA } from '../../src/sim/sight.ts';
import { KIND_INDEX } from '../../src/sim/kinds.ts';
import { GROUND } from '../../src/view/look.ts';
import { DEFAULT_LOOK, LOOKS, lookMaterial } from '../../src/view/light.ts';
import { loadBundle } from '../../src/view/models.ts';
import { CLIP_POSES, CLIP_TIME, clipGeometry, clipMaterial, parseClips, playClip, type Character } from '../../src/view/clips.ts';

const size = new URLSearchParams(location.search).get('size') === 'game' ? 'game' : 'close';
const POSES = 4; // held poses a second, the fallback's
const page = document.getElementById('page')!;
const canvas = document.getElementById('gl') as HTMLCanvasElement;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(devicePixelRatio);
renderer.setScissorTest(true);
renderer.setClearColor(0xe9edf1);
const LOOK = LOOKS[DEFAULT_LOOK];

const NAME: Record<string, string> = {
  SK_Chr_Farmer_Male_Old_01: 'the old man (spade)', SK_Chr_Farmer_Female_01: 'the woman (can)', SK_Chr_FarmBoy_01: 'the boy',
};
const short = (clip: string) => clip.split('/')[1];

interface Cell { title: string; note: string; who: { c: Character; clip: string }[]; rec?: boolean; halves: HTMLElement[]; scene: THREE.Scene }

function sceneFor(who: { c: Character; clip: string }[], mat: (c: Character) => THREE.Material): THREE.Scene {
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(LOOK.hemi.sky, LOOK.hemi.ground, LOOK.hemi.intensity));
  const sun = new THREE.DirectionalLight(LOOK.sun.color, LOOK.sun.intensity);
  sun.position.set(...LOOK.sun.from);
  scene.add(sun);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: GROUND.grass }));
  scene.add(ground);
  who.forEach(({ c, clip }, j) => {
    const g = clipGeometry(c, 1);
    const info = c.clips.find((k) => k.name === clip);
    if (!info) throw new Error(`${c.model} has no clip ${clip}`);
    playClip(g, 0, info, 0, null);
    const mesh = new THREE.InstancedMesh(g, mat(c), 1);
    mesh.setMatrixAt(0, new THREE.Matrix4().makeTranslation((j - (who.length - 1) / 2) * 1.6, 0, 0));
    mesh.frustumCulled = false;
    scene.add(mesh);
  });
  return scene;
}

function camera(aspect: number, wide: number): THREE.PerspectiveCamera {
  const cam = new THREE.PerspectiveCamera(CAMERA.fov, aspect, 0.1, 200);
  const pitch = (CAMERA.pitch * Math.PI) / 180;
  // close: the group fills the view; game: a farmer about 39 px tall in a view the cell's height.
  const fit = Math.max(2.4, wide) / 2 / Math.tan((CAMERA.fov * Math.PI) / 360) / Math.min(1, aspect) + 1.5;
  return Object.assign(cam, { userData: { pitch, dist: fit } });
}

async function main(): Promise<void> {
  const [buf, bundle] = await Promise.all([fetch(clipsUrl).then((r) => r.arrayBuffer()), loadBundle(kindsUrl, (src) => lookMaterial(LOOK, src))]);
  const clips = parseClips(buf);
  const base = bundle.kinds[KIND_INDEX.farmer][0][0].material;
  const material = clipMaterial(base, clips.texture);
  const byModel = new Map(clips.characters.map((c) => [c.model, c]));
  const all = clips.characters;
  const old = byModel.get('SK_Chr_Farmer_Male_Old_01')!;
  const woman = byModel.get('SK_Chr_Farmer_Female_01')!;
  const boy = byModel.get('SK_Chr_FarmBoy_01')!;
  const shared = (moment: string) => all[0].clips.map((k) => k.name).filter((n) => all.every((c) => c.clips.some((k) => k.name === n)))
    .filter((n) => (moment === 'wave' ? WAVES : FLAILS).includes(n));
  const WAVES = ['Soccer Game Pack/goalkeeper directing', 'Gestures Pack Basic/happy hand gesture', 'Male Injured Pack/injured wave idle'];
  const FLAILS = ['Action Adventure Pack/falling idle', 'Pro Longbow Pack/fall a loop'];
  const rows: { name: string; cells: Omit<Cell, 'halves' | 'scene'>[] }[] = [
    { name: 'Work', cells: [
      { title: short(old.clips[0].name), note: NAME[old.model], who: [{ c: old, clip: old.clips[0].name }] },
      { title: short(woman.clips[0].name), note: NAME[woman.model], who: [{ c: woman, clip: woman.clips[0].name }] },
      { title: short(boy.clips[0].name), note: NAME[boy.model], who: [{ c: boy, clip: boy.clips[0].name }] },
      { title: short(boy.clips[1].name), note: NAME[boy.model], who: [{ c: boy, clip: boy.clips[1].name }] },
    ] },
    { name: 'Wave (saucer near)', cells: shared('wave').map((n) => ({ title: short(n), note: 'the three farmers', who: all.map((c) => ({ c, clip: n })) })) },
    { name: 'Flail (in the beam)', cells: shared('flail').map((n) => ({ title: short(n), note: 'the three farmers', who: all.map((c) => ({ c, clip: n })) })) },
  ];
  page.innerHTML = `<h1>TOR-T14 motion: the farmers' clips${size === 'game' ? ', at game size' : ''}</h1>
<p class="lead">Each cell plays one Mixamo clip carried onto the Synty farmers, by the game's own player. <b>Left: the clip</b> (smooth, 30 frames a
second). <b>Right: the same moments as held poses</b>, ${POSES} a second, the fallback if the clips cost too much on the phone. Pick one work clip for the
boy, one wave and one flail, and clips or poses. <a href="?size=${size === 'game' ? 'close' : 'game'}">${size === 'game' ? 'Close up' : 'At game size (about 39 px a farmer)'}</a></p>`;
  const cells: Cell[] = [];
  for (const r of rows) {
    const row = document.createElement('div');
    row.className = 'row';
    row.innerHTML = `<div class="row-name">${r.name}</div>`;
    for (const c of r.cells) {
      const el = document.createElement('div');
      el.className = 'cell';
      el.innerHTML = `<div class="tag"><b>${c.title}</b>, ${c.note}</div><div class="half"><span class="sub">clip</span></div><div class="half"><span class="sub">poses, ${POSES} a second</span></div>`;
      row.appendChild(el);
      cells.push({ ...c, halves: [...el.querySelectorAll<HTMLElement>('.half')], scene: sceneFor(c.who, () => material) });
    }
    page.appendChild(row);
  }
  const t0 = performance.now();
  const draw = () => {
    renderer.setSize(innerWidth, innerHeight, false);
    CLIP_TIME.value = (performance.now() - t0) / 1000;
    renderer.setScissor(0, 0, innerWidth, innerHeight);
    renderer.setViewport(0, 0, innerWidth, innerHeight);
    renderer.clear();
    for (const c of cells) {
      c.halves.forEach((h, k) => {
        const b = h.getBoundingClientRect();
        if (b.bottom < 0 || b.top > innerHeight) return;
        const y = innerHeight - b.bottom;
        renderer.setScissor(b.left, y, b.width, b.height);
        renderer.setViewport(b.left, y, b.width, b.height);
        const wide = c.who.length * 1.6;
        const cam = camera(b.width / b.height, wide);
        let dist = cam.userData.dist as number;
        // At game size a farmer (1.83 m) is about 39 px tall, as on the iPhone 13 at step 1 (the ticket's facts).
        if (size === 'game') dist = (1.83 * (b.height / 2)) / (39 * Math.tan((CAMERA.fov * Math.PI) / 360));
        const pitch = cam.userData.pitch as number;
        cam.position.set(0, 0.9 + dist * Math.sin(pitch), dist * Math.cos(pitch));
        cam.lookAt(0, 0.9, 0);
        CLIP_POSES.value = k === 0 ? 0 : POSES;
        renderer.setClearColor(0xdfe5ea);
        renderer.clear();
        renderer.render(c.scene, cam);
      });
    }
    requestAnimationFrame(draw);
  };
  draw();
}

main().catch((err: unknown) => {
  console.error(err);
  page.textContent = `motion page: ${String(err)}`;
});
