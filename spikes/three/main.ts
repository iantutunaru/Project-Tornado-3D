// TOR-T01: the test scene in Three.js. Loads the Farm patch GLB with the stock GLTFLoader (shared meshes stay
// separate Mesh objects, one draw each: no instancing or merging, the loader's default), lights it, adds the cone
// and moves the lifted props as spikes/shared/plan.ts says. Timing and reporting: spikes/shared/run.ts.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import glbUrl from '../../art/synty-converted/farm_patch.glb?url';
import { CAMERA_FOV_DEG, CONE, cameraAt, liftPose, planLifts, tornadoAt, type Lift, type PropInfo } from '../shared/plan';
import { start, type Spike } from '../shared/run';

let renderer: THREE.WebGLRenderer;
let scene: THREE.Scene;
let camera: THREE.PerspectiveCamera;
let cone: THREE.Mesh;
let props: { obj: THREE.Object3D; pos: THREE.Vector3; rot: THREE.Euler; scale: THREE.Vector3 }[] = [];
let lifts: Lift[] = [];
const last = { draws: 0, triangles: 0 };

const spike: Spike & { lifts(): string[] } = {
  lib: 'three',
  version: `r${THREE.REVISION}`,
  async load(canvas) {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x9cc3df);
    camera = new THREE.PerspectiveCamera(CAMERA_FOV_DEG, innerWidth / innerHeight, 0.5, 300);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x7a8f5a, 1.6));
    const sun = new THREE.DirectionalLight(0xffffff, 1.8);
    sun.position.set(20, 40, 10);
    scene.add(sun);
    const resize = () => {
      renderer.setSize(innerWidth, innerHeight, false);
      camera.aspect = innerWidth / innerHeight;
      camera.updateProjectionMatrix();
    };
    addEventListener('resize', resize);
    resize();

    const gltf = await new GLTFLoader().loadAsync(glbUrl);
    scene.add(gltf.scene);
    const infos: PropInfo[] = [];
    for (const obj of gltf.scene.children) {
      if (obj.userData.role !== 'prop') continue;
      props.push({ obj, pos: obj.position.clone(), rot: obj.rotation.clone(), scale: obj.scale.clone() });
      infos.push({ name: obj.name, x: obj.position.x, y: obj.position.y, z: obj.position.z, radius: Number(obj.userData.radius) });
    }
    lifts = planLifts(infos);

    const c = CONE;
    cone = new THREE.Mesh(
      new THREE.CylinderGeometry(c.topRadius, c.bottomRadius, c.height, 24, 1, true),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(...c.color), transparent: true, opacity: c.alpha, side: THREE.DoubleSide, depthWrite: false }),
    );
    scene.add(cone);
  },
  setPixelRatio(ratio) {
    renderer.setPixelRatio(ratio);
    renderer.setSize(innerWidth, innerHeight, false);
  },
  frame(t) {
    const rt = Math.max(0, t);
    const p = tornadoAt(rt);
    cone.position.set(p.x, CONE.height / 2, p.z);
    cone.rotation.y = rt * CONE.spin;
    const cam = cameraAt(rt);
    camera.position.set(cam.pos.x, cam.pos.y, cam.pos.z);
    camera.lookAt(cam.target.x, cam.target.y, cam.target.z);
    if (t >= 0) {
      for (const lift of lifts) {
        const pr = props[lift.index];
        const pose = liftPose(lift, pr.pos, t);
        if (pose === null) continue;
        if (pose === 'gone') { pr.obj.visible = false; continue; }
        pr.obj.position.set(pose.pos.x, pose.pos.y, pose.pos.z);
        pr.obj.rotation.set(pr.rot.x, pr.rot.y + pose.spin, pr.rot.z);
        pr.obj.scale.copy(pr.scale).multiplyScalar(pose.scale);
      }
    }
    renderer.render(scene, camera);
    last.draws = renderer.info.render.calls;
    last.triangles = renderer.info.render.triangles;
  },
  stats: () => ({ ...last }),
  reset() {
    for (const pr of props) {
      pr.obj.visible = true;
      pr.obj.position.copy(pr.pos);
      pr.obj.rotation.copy(pr.rot);
      pr.obj.scale.copy(pr.scale);
    }
  },
  lifts: () => lifts.map((l) => props[l.index].obj.name),
};

(window as unknown as { __lifts: () => string[] }).__lifts = spike.lifts;
void start(spike);
