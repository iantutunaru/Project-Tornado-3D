// TOR-T01: the test scene in Babylon.js. Loads the Farm patch GLB with the stock glTF loader (registered by
// registerBuiltInLoaders; by default it turns a mesh used by several nodes into instances), in a right-handed
// scene so the coordinates match glTF's and the Three.js page's, lights it, adds the cone and moves the lifted
// props as spikes/shared/plan.ts says. Timing and reporting: spikes/shared/run.ts.
import { Engine } from '@babylonjs/core/Engines/engine';
import { Scene } from '@babylonjs/core/scene';
import { FreeCamera } from '@babylonjs/core/Cameras/freeCamera';
import { HemisphericLight } from '@babylonjs/core/Lights/hemisphericLight';
import { DirectionalLight } from '@babylonjs/core/Lights/directionalLight';
import { Color3, Color4 } from '@babylonjs/core/Maths/math.color';
import { Vector3 } from '@babylonjs/core/Maths/math.vector';
import { Mesh } from '@babylonjs/core/Meshes/mesh';
import { CreateCylinder } from '@babylonjs/core/Meshes/Builders/cylinderBuilder';
import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial';
import { SceneInstrumentation } from '@babylonjs/core/Instrumentation/sceneInstrumentation';
import { ImportMeshAsync } from '@babylonjs/core/Loading/sceneLoader';
import type { TransformNode } from '@babylonjs/core/Meshes/transformNode';
import { registerBuiltInLoaders } from '@babylonjs/loaders/dynamic';
import glbUrl from '../../art/synty-converted/farm_patch.glb?url';
import { CAMERA_FOV_DEG, CONE, cameraAt, liftPose, planLifts, tornadoAt, type Lift, type PropInfo } from '../shared/plan';
import { start, type Spike } from '../shared/run';

let engine: Engine;
let scene: Scene;
let camera: FreeCamera;
let cone: Mesh;
let inst: SceneInstrumentation;
let props: { node: TransformNode; pos: Vector3; rotY: number; scale: Vector3 }[] = [];
let lifts: Lift[] = [];

const spike: Spike & { lifts(): string[] } = {
  lib: 'babylon',
  version: Engine.Version,
  async load(canvas) {
    engine = new Engine(canvas, true, { powerPreference: 'high-performance', stencil: false }, false);
    scene = new Scene(engine);
    scene.useRightHandedSystem = true;
    scene.clearColor = new Color4(0x9c / 255, 0xc3 / 255, 0xdf / 255, 1);
    camera = new FreeCamera('camera', new Vector3(0, 20, 15), scene);
    camera.fov = (CAMERA_FOV_DEG * Math.PI) / 180;
    camera.minZ = 0.5;
    camera.maxZ = 300;
    const hemi = new HemisphericLight('sky', new Vector3(0, 1, 0), scene);
    hemi.intensity = 1.6;
    hemi.groundColor = new Color3(0x7a / 255, 0x8f / 255, 0x5a / 255);
    const sun = new DirectionalLight('sun', new Vector3(-20, -40, -10).normalize(), scene);
    sun.intensity = 1.8;
    addEventListener('resize', () => engine.resize());
    inst = new SceneInstrumentation(scene);

    registerBuiltInLoaders();
    const res = await ImportMeshAsync(glbUrl, scene, { pluginExtension: '.glb' });
    const root = res.meshes.find((m) => m.name === '__root__');
    const nodes = (root ? root.getChildren() : []) as TransformNode[];
    const infos: PropInfo[] = [];
    for (const node of nodes) {
      const extras = (node.metadata as { gltf?: { extras?: { role?: string; radius?: number } } } | null)?.gltf?.extras;
      if (extras?.role !== 'prop') continue;
      const rotY = node.rotationQuaternion ? node.rotationQuaternion.toEulerAngles().y : node.rotation.y;
      node.rotationQuaternion = null;
      node.rotation.set(0, rotY, 0);
      props.push({ node, pos: node.position.clone(), rotY, scale: node.scaling.clone() });
      infos.push({ name: node.name, x: node.position.x, y: node.position.y, z: node.position.z, radius: Number(extras.radius) });
    }
    lifts = planLifts(infos);

    const c = CONE;
    cone = CreateCylinder('cone', { diameterTop: 2 * c.topRadius, diameterBottom: 2 * c.bottomRadius, height: c.height, tessellation: 24, cap: Mesh.NO_CAP }, scene);
    const mat = new StandardMaterial('cone', scene);
    mat.disableLighting = true;
    mat.emissiveColor = new Color3(...(c.color as [number, number, number]));
    mat.alpha = c.alpha;
    mat.backFaceCulling = false;
    cone.material = mat;
    await scene.whenReadyAsync();
  },
  setPixelRatio(ratio) {
    engine.setHardwareScalingLevel(1 / ratio);
    engine.resize();
  },
  frame(t) {
    const rt = Math.max(0, t);
    const p = tornadoAt(rt);
    cone.position.set(p.x, CONE.height / 2, p.z);
    cone.rotation.y = rt * CONE.spin;
    const cam = cameraAt(rt);
    camera.position.set(cam.pos.x, cam.pos.y, cam.pos.z);
    camera.setTarget(new Vector3(cam.target.x, cam.target.y, cam.target.z));
    if (t >= 0) {
      for (const lift of lifts) {
        const pr = props[lift.index];
        const pose = liftPose(lift, pr.pos, t);
        if (pose === null) continue;
        if (pose === 'gone') { pr.node.setEnabled(false); continue; }
        pr.node.position.set(pose.pos.x, pose.pos.y, pose.pos.z);
        pr.node.rotation.y = pr.rotY + pose.spin;
        pr.node.scaling.copyFrom(pr.scale).scaleInPlace(pose.scale);
      }
    }
    engine.beginFrame();
    scene.render();
    engine.endFrame();
  },
  stats: () => ({ draws: inst ? inst.drawCallsCounter.current : 0, triangles: scene ? Math.round(scene.getActiveIndices() / 3) : 0 }),
  reset() {
    for (const pr of props) {
      pr.node.setEnabled(true);
      pr.node.position.copyFrom(pr.pos);
      pr.node.rotation.set(0, pr.rotY, 0);
      pr.node.scaling.copyFrom(pr.scale);
    }
  },
  lifts: () => lifts.map((l) => props[l.index].node.name),
};

(window as unknown as { __lifts: () => string[] }).__lifts = spike.lifts;
void start(spike);
