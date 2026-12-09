// The grey box's 3D view (TOR-T04-Q1, Q2): reads a Sim each frame and draws it with primitives. It never changes the
// sim: the saucer is a disc, the beam a cone whose ground radius is Sim.beamRadius, the ring meter lies on the ground
// round the beam, objects are the kinds' Synty models (models.ts, TOR-T12), one InstancedMesh a model part, each
// baked at its class's footprint; a white ring on the ground marks the goal's things until sheet 3 (look.ts); the
// ground cover and the backdrop come from scenery.ts; the light, the fog, the blob shadows, the L3 shadow and the L4
// beam disc come from the look (light.ts, TOR-T12's sheet 2). Lifts,
// spins and a too-big thing's wobble are view animation only (TOR-T04-Q2). The camera frames the sim's eased view
// radius (Sim.view, TOR-T10-Q21), the one the bot's seat and the arrow use. The saucer, beam, ring and camera are drawn
// between the sim's last two ticks by the share of a tick owed (TOR-T07-Q10, src/platform/smooth.ts), so the 0/2 ticks a frame now and then
// runs never show as a stall and a jump; lifted things follow the drawn saucer.
import * as THREE from 'three';
import { MAX_STEP } from '../sim/tuning.ts';
import { between } from '../platform/smooth.ts';
import type { Sim, SimEvent } from '../sim/sim.ts';
import { CAMERA } from '../sim/sight.ts';
import type { Layout } from '../sim/place.ts';
import { GROUND_PAINT, groundMasks, groundMaterial, type GroundDetail } from './groundPaint.ts';
import { GOAL_COLOR, type GroundTints } from './look.ts';
import { lookMaterial, type Look } from './light.ts';
import { loadBundle, type KindModels, type Part } from './models.ts';
import { fitPieces, planRoads, roadMeshes, type Box } from './roadPieces.ts';
import { dimsOf, GROUND_MODELS, mergeChunks, planTerrain, roadPlace, type Dims } from './terrain.ts';
import { KINDS } from '../sim/kinds.ts';
import { FARM_TREES, planScenery, sceneryMeshes } from './scenery.ts';
import { yaws } from './turn.ts';
import kindsUrl from '../../art/synty-converted/farm_kinds.glb?url';
import meadowAUrl from '../../art/synty-converted/meadow_a_pack.png?url';
import meadowBUrl from '../../art/synty-converted/meadow_b_pack.png?url';
import meadowCUrl from '../../art/synty-converted/meadow_c_pack.png?url';

/** The camera's field of view and pitch, from the sight module the test bot and the arrow read (TOR-T10-Q2). */
const FOV = CAMERA.fov;
const PITCH = CAMERA.pitch;
const LIFT_SECONDS = 0.45;
const WOBBLE_SECONDS = 0.35;
const SAUCER_HEIGHT = [3.2, 4.2, 6, 9, 13];

interface Anim { i: number; t: number }

/** How the roads are drawn (the road sheet, TOR-T12-Q37): painted into the ground, or Synty's road pieces on it. */
export type RoadStyle = 'paint' | 'synty';
/** How the ground is drawn (the terrain sheet, TOR-T12-Q49 to Q61): painted, or Synty's terrain T1 (terrain.ts), which
 * brings Synty's road pieces with it. */
export type TerrainStyle = 'paint' | 'synty';

export class GameView {
  readonly renderer: THREE.WebGLRenderer;
  readonly camera: THREE.PerspectiveCamera;
  private readonly scene = new THREE.Scene();
  private readonly ground: THREE.Mesh;
  /** The ground patterns (Synty's Meadow terrain textures, groundPaint.ts), loaded once. */
  private groundDetail: GroundDetail | undefined;
  private readonly saucer: THREE.Mesh;
  private readonly beam: THREE.Mesh;
  private readonly ring: THREE.Mesh;
  private readonly ringSegs = 64;
  /** One InstancedMesh per model part in this level (a kind's model, or one of its variants). */
  private meshes: THREE.InstancedMesh[] = [];
  /** Per object: its parts' meshes and its instance slot in them (the same slot in each part of its model). */
  private slot: { meshes: THREE.InstancedMesh[]; k: number }[] = [];
  /** The goal rings: one instance per goal thing; ringOf[i] is object i's slot, or -1. */
  private rings: THREE.InstancedMesh | null = null;
  private ringOf: number[] = [];
  private models: KindModels | null = null;
  /** The scenery's models by name (scenery.ts), and this level's scenery meshes. */
  private sceneryModels = new Map<string, Part[]>();
  private scenery: THREE.InstancedMesh[] = [];
  /** This level's road pieces (the Synty style only, roadPieces.ts). */
  private roadPieces: THREE.InstancedMesh[] = [];
  readonly roads: RoadStyle;
  readonly terrain: TerrainStyle;
  /** This level's Synty terrain, one mesh a chunk (terrain.ts), and the ground pieces' sizes, measured once. */
  private terrainMeshes: THREE.Mesh[] = [];
  private groundDims: Map<string, Dims> | null = null;
  /** True once the models are in and the level, if one is loaded, is built with them (the test hook's ready). */
  modelsReady = false;
  private lifts: Anim[] = [];
  private wobbles: Anim[] = [];
  private sim: Sim | null = null;
  /** The layout's patches and lanes, for how things are turned (turn.ts, TOR-T12-Q16). */
  private layout: Pick<Layout, 'patches' | 'lanes'> = { patches: [], lanes: [] };
  /** Each object's turn on the ground, radians (turn.ts). */
  private yaw: number[] = [];
  private spin = 0;
  private readonly m = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly v = new THREE.Vector3();
  private readonly s = new THREE.Vector3();
  private readonly e = new THREE.Euler();

  private readonly palette: GroundTints;
  readonly look: Look;
  private readonly sun: THREE.DirectionalLight;
  /** The sun's direction toward the light, unit length. */
  private readonly sunDir: THREE.Vector3;
  /** Blob shadows (look.blobs): slot i for object i, the last slot the saucer's. */
  private blobs: THREE.InstancedMesh | null = null;
  /** L3: the plane that shows only the saucer's real shadow (ShadowMaterial over the unlit ground). */
  private shadowPlane: THREE.Mesh | null = null;
  /** L4: the beam's lit disc at exactly the lifting reach. */
  private disc: THREE.Mesh | null = null;

  constructor(canvas: HTMLCanvasElement, palette: GroundTints, look: Look, roads: RoadStyle = 'paint',
    terrain: TerrainStyle = 'paint') {
    this.palette = palette;
    this.look = look;
    this.terrain = terrain;
    this.roads = terrain === 'synty' ? 'synty' : roads;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(2, devicePixelRatio));
    this.scene.background = new THREE.Color(look.sky);
    this.camera = new THREE.PerspectiveCamera(FOV, 1, 0.5, 600);
    this.scene.add(new THREE.HemisphereLight(look.hemi.sky, look.hemi.ground, look.hemi.intensity));
    this.sun = new THREE.DirectionalLight(look.sun.color, look.sun.intensity);
    this.sunDir = new THREE.Vector3(...look.sun.from).normalize();
    this.sun.position.copy(this.sunDir).multiplyScalar(80);
    this.scene.add(this.sun, this.sun.target);
    if (look.fog) this.scene.fog = new THREE.Fog(look.fog.color, 1, 2);

    // The grass and the ground past the edge are flat and unlit, like the tints on them (ground.ts); the look's tint
    // multiplies all three (the time of day, L4).
    const tint = new THREE.Color(look.groundTint);
    this.ground = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: new THREE.Color(palette.grass).multiply(tint) }));
    this.ground.rotation.x = -Math.PI / 2;
    this.scene.add(this.ground);
    // Darker ground past the world's edge, so the sky never shows below the horizon at the edge (chat 2's check).
    const outside = new THREE.Mesh(new THREE.PlaneGeometry(1200, 1200),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(palette.outside).multiply(tint) }));
    outside.rotation.x = -Math.PI / 2;
    // Under Synty's terrain the slabs past the edge keep their 0.46 m relief (TOR-T12-Q57): the plane goes below them.
    outside.position.y = terrain === 'synty' ? -0.6 : -0.05;
    this.scene.add(outside);

    this.saucer = new THREE.Mesh(new THREE.CylinderGeometry(1, 0.7, 0.35, 32), new THREE.MeshLambertMaterial({ color: 0xd8dde6 }));
    this.scene.add(this.saucer);
    // Unit cone: radius 1 at the ground, a quarter at the saucer, height 1; scaled each frame.
    const cone = new THREE.CylinderGeometry(0.25, 1, 1, 32, 1, true);
    cone.translate(0, 0.5, 0);
    this.beam = new THREE.Mesh(cone, new THREE.MeshBasicMaterial({ color: 0xbff4ff, transparent: true, opacity: 0.28,
      side: THREE.DoubleSide, depthWrite: false }));
    this.scene.add(this.beam);
    // The ring meter: a flat ring of unit inner radius; its draw range shows the meter's share. The negative arc fills
    // it clockwise from the top but turns its faces down, so it is drawn from both sides (chat 4's round check: with
    // one side the camera above never saw it).
    const ring = new THREE.RingGeometry(1.06, 1.22, this.ringSegs, 1, Math.PI / 2, -Math.PI * 2);
    ring.rotateX(-Math.PI / 2);
    this.ring = new THREE.Mesh(ring, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9,
      side: THREE.DoubleSide, depthWrite: false }));
    this.ring.position.y = 0.04;
    this.scene.add(this.ring);

    if (look.shadow) {
      // L3: the saucer is the only caster; a ShadowMaterial plane under it shows only the shadow it receives, since
      // the ground itself is unlit. The sun's shadow box follows the saucer (frame()).
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFShadowMap;
      this.sun.castShadow = true;
      this.sun.shadow.mapSize.set(1024, 1024);
      this.sun.shadow.bias = -0.002;
      this.saucer.castShadow = true;
      this.shadowPlane = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
        new THREE.ShadowMaterial({ opacity: 0.32, depthWrite: false }));
      this.shadowPlane.position.y = 0.045;
      this.shadowPlane.receiveShadow = true;
      this.scene.add(this.shadowPlane);
    }
    if (look.beamDisc) {
      // L4: warm light added inside the beam's reach, exactly its radius (TOR-T13-Q5), under the ring meter.
      this.disc = new THREE.Mesh(new THREE.CircleGeometry(1, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({
        color: 0xffd890, transparent: true, opacity: 0.32, blending: THREE.AdditiveBlending, depthWrite: false, fog: false,
      }));
      this.disc.position.y = 0.037;
      this.scene.add(this.disc);
    }

    loadBundle(kindsUrl, (src) => lookMaterial(look, src)).then((bundle) => {
      this.models = bundle.kinds;
      this.sceneryModels = bundle.scenery;
      if (this.sim) this.build();
      this.modelsReady = true;
    }, (err: unknown) => console.error('models:', err));
  }

  /** Builds the level's objects for a new sim (a new level or a retry), and the ground tints from its layout's patches
   * and lanes. */
  load(sim: Sim, ground: Pick<Layout, 'patches' | 'lanes'>): void {
    this.sim = sim;
    this.layout = ground;
    const old = this.ground.material as THREE.MeshBasicMaterial;
    // Under Synty's terrain (terrain.ts) the painted ground is neither drawn nor painted.
    this.ground.visible = this.terrain !== 'synty';
    if (this.terrain === 'synty') {
      this.lifts = [];
      this.wobbles = [];
      if (this.models) this.build();
      return;
    }
    // The painted ground (groundPaint.ts): one material a level, its masks drawn from this layout.
    if (!this.groundDetail) this.groundDetail = loadDetail(this.renderer);
    // With Synty's road pieces the ground paints no road under them.
    const painted = this.roads === 'synty' ? { patches: ground.patches, lanes: [] } : ground;
    // The crops, for the fields' furrows (fields.ts, TOR-T12-Q63).
    const crop = KINDS.findIndex((k) => k.id === 'crop');
    const crops = Array.from(sim.kind).flatMap((k, i) => (k === crop ? [{ x: sim.ox[i], z: sim.oz[i] }] : []));
    this.ground.material = groundMaterial(groundMasks(painted, sim.row.half, crops), sim.row.half, this.palette, GROUND_PAINT,
      this.look.groundTint, sim.row.seed, this.groundDetail);
    // A retry or the next level paints anew: the last level's material and its pictures go.
    for (const t of (old.userData.textures ?? []) as THREE.Texture[]) t.dispose();
    if (old.userData.textures) old.dispose();
    this.lifts = [];
    this.wobbles = [];
    if (this.models) this.build();
    const size = sim.row.half * 2;
    this.ground.scale.set(size, size, 1);
  }

  /** Builds the level's objects from the models: one InstancedMesh per part of each model in use, the farmer's
   * characters taken in turn by object index (TOR-T12-Q5), and the goal rings. */
  private build(): void {
    const sim = this.sim!;
    const models = this.models!;
    for (const mesh of this.meshes) { this.scene.remove(mesh); mesh.dispose(); }
    if (this.rings) { this.scene.remove(this.rings); this.rings.dispose(); }
    const n = sim.kind.length;
    const variant = (i: number) => i % models[sim.kind[i]].length;
    const key = (i: number) => `${sim.kind[i]}:${variant(i)}`;
    const count = new Map<string, number>();
    for (let i = 0; i < n; i++) count.set(key(i), (count.get(key(i)) ?? 0) + 1);
    const byKey = new Map<string, THREE.InstancedMesh[]>();
    this.meshes = [];
    for (const [k, c] of count) {
      const [kind, v] = k.split(':').map(Number);
      const parts = models[kind][v].map((p) => new THREE.InstancedMesh(p.geometry, p.material, c));
      for (const m of parts) { m.count = 0; this.meshes.push(m); }
      byKey.set(k, parts);
    }
    const goalKinds = new Set(sim.goal.map((g) => g.kind));
    let goals = 0;
    for (let i = 0; i < n; i++) if (goalKinds.has(sim.kind[i])) goals++;
    this.rings = new THREE.InstancedMesh(this.ringGeo, this.ringMat, Math.max(1, goals));
    this.rings.count = 0;
    if (this.blobs) { this.scene.remove(this.blobs); this.blobs.dispose(); this.blobs = null; }
    if (this.look.blobs) {
      this.blobs = new THREE.InstancedMesh(blobGeometry(), blobMaterial(this.look.blobs.opacity), n + 1);
      this.blobs.renderOrder = -1;
      this.blobs.frustumCulled = false;
    }
    this.slot = [];
    this.ringOf = [];
    this.yaw = yaws(sim.kind, sim.ox, sim.oz, this.layout);
    for (let i = 0; i < n; i++) {
      const parts = byKey.get(key(i))!;
      const k = parts[0].count;
      for (const m of parts) m.count++;
      this.slot.push({ meshes: parts, k });
      this.ringOf.push(goalKinds.has(sim.kind[i]) ? this.rings.count++ : -1);
      this.place(i, 1, 0, 0);
    }
    for (const mesh of [...this.meshes, this.rings]) {
      mesh.instanceMatrix.needsUpdate = true;
      this.scene.add(mesh);
    }
    if (this.blobs) {
      this.blobs.instanceMatrix.needsUpdate = true;
      this.scene.add(this.blobs);
    }
    this.buildScenery();
  }

  /** The level's ground cover and backdrop (scenery.ts): seeded by the row, clear of the patches, lanes and things. */
  private buildScenery(): void {
    const sim = this.sim!;
    for (const mesh of this.scenery) { this.scene.remove(mesh); mesh.dispose(); }
    const set = FARM_TREES;
    // The edge model's long side and the turn that lays it along x.
    const edge = this.sceneryModels.get(set.edge);
    let wallLength = 5;
    let edgeTurn = 0;
    if (edge) {
      const box = new THREE.Box3();
      for (const p of edge) { p.geometry.computeBoundingBox(); box.union(p.geometry.boundingBox!); }
      const dx = box.max.x - box.min.x;
      const dz = box.max.z - box.min.z;
      wallLength = Math.max(dx, dz);
      edgeTurn = dz > dx ? Math.PI / 2 : 0;
    }
    const things = Array.from(sim.kind, (_, i) => ({ x: sim.ox[i], z: sim.oz[i], r: sim.tuning.objRadius[sim.cls(i) - 1] }));
    const plan = planScenery(sim.row.seed, sim.row.half, this.layout, things, wallLength, set, edgeTurn,
      GROUND_PAINT.border);
    this.scenery = sceneryMeshes([...plan.cover, ...plan.backdrop], this.sceneryModels);
    for (const mesh of this.scenery) this.scene.add(mesh);
    // Each level bakes its own copies of the pieces (roadPieces.ts, terrain.ts), so their geometry goes with them.
    for (const mesh of this.roadPieces) { this.scene.remove(mesh); mesh.geometry.dispose(); mesh.dispose(); }
    for (const mesh of this.terrainMeshes) { this.scene.remove(mesh); mesh.geometry.dispose(); }
    this.roadPieces = [];
    this.terrainMeshes = [];
    if (this.terrain === 'synty') this.buildTerrain();
    else if (this.roads === 'synty') this.roadPieces = roadMeshes(planRoads(this.layout.lanes), this.sceneryModels);
    for (const mesh of [...this.roadPieces, ...this.terrainMeshes]) this.scene.add(mesh);
  }

  /** Synty's terrain T1 (terrain.ts): the ground pieces and the road pieces (Q52's fit applied), merged into chunks. */
  private buildTerrain(): void {
    const sim = this.sim!;
    if (!this.groundDims) {
      this.groundDims = new Map();
      for (const [name, parts] of this.sceneryModels) {
        if (GROUND_MODELS.includes(name) || name.startsWith('SM_Env_Road_')) this.groundDims.set(name, dimsOf(parts));
      }
    }
    const dims = this.groundDims;
    const things = Array.from(sim.kind, (k, i) => ({ x: sim.ox[i], z: sim.oz[i], r: sim.tuning.objRadius[sim.cls(i) - 1],
      yaw: this.yaw[i], kind: KINDS[k].id }));
    const ground = planTerrain({ seed: sim.row.seed, half: sim.row.half, patches: this.layout.patches,
      lanes: this.layout.lanes, things, dims });
    const boxes = new Map<string, Box>([...dims].map(([k, d]) => [k, { x0: d.x0, x1: d.x1, z0: d.z0, z1: d.z1 }]));
    const roads = fitPieces(planRoads(this.layout.lanes), this.layout.patches, boxes).map(roadPlace);
    this.terrainMeshes = mergeChunks([...ground, ...roads], this.sceneryModels);
  }

  /** The goal ring: a flat white ring of unit outer radius, unlit, drawn under the goal's things; over the patch tints
   * (0.03) and the blobs (0.033), not at the tints' own height, where it striped (sheet 2's first shots). */
  private readonly ringGeo = new THREE.RingGeometry(0.82, 1, 32).rotateX(-Math.PI / 2).translate(0, 0.036, 0);
  private readonly ringMat = new THREE.MeshBasicMaterial({ color: GOAL_COLOR, transparent: true, opacity: 0.85, depthWrite: false });

  /** Takes what the sim did since the last frame (its drained events). */
  onEvents(events: readonly SimEvent[]): void {
    for (const e of events) {
      if (e.t === 'lift') this.lifts.push({ i: e.i, t: 0 });
      else if (e.t === 'wobble') this.wobbles.push({ i: e.i, t: 0 });
    }
  }

  resize(w: number, h: number): void {
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  /** Draws a frame `dt` seconds after the last, the saucer between the last two ticks (TOR-T07-Q15). */
  frame(dt: number): void {
    const sim = this.sim;
    if (!sim) return;
    const sx = between(sim.px, sim.x, sim.owed);
    const sz = between(sim.pz, sim.z, sim.owed);
    const step = sim.step;
    const beam = sim.beamRadius;
    const hgt = SAUCER_HEIGHT[step - 1];
    this.spin += dt * 2.5;

    this.saucer.position.set(sx, hgt, sz);
    this.saucer.scale.set(beam * 0.5, 1 + step * 0.25, beam * 0.5);
    this.saucer.rotation.y = this.spin;
    this.beam.position.set(sx, 0, sz);
    this.beam.scale.set(beam, hgt, beam);
    this.ring.position.x = sx;
    this.ring.position.z = sz;
    this.ring.scale.setScalar(beam);
    const share = step >= MAX_STEP ? 1 : sim.meter;
    this.ring.geometry.setDrawRange(0, 6 * Math.round(share * this.ringSegs));
    if (this.disc) {
      this.disc.position.x = sx;
      this.disc.position.z = sz;
      this.disc.scale.setScalar(beam);
    }
    // The saucer's blob (none in L3, where its real shadow falls).
    if (this.blobs) this.setBlob(this.blobs.count - 1, sx, sz, this.shadowPlane ? 0 : beam * 0.55);

    // Lifts: rise into the saucer, spin and shrink; then the slot is hidden.
    this.lifts = this.lifts.filter((a) => {
      a.t += dt;
      const p = Math.min(1, a.t / LIFT_SECONDS);
      this.place(a.i, 1 - p, p * hgt, p * 8, sx, sz, p);
      return p < 1;
    });
    this.wobbles = this.wobbles.filter((a) => {
      a.t += dt;
      const p = Math.min(1, a.t / WOBBLE_SECONDS);
      if (!sim.alive[a.i]) return false;
      this.place(a.i, 1, 0, 0, undefined, undefined, 0, Math.sin(p * Math.PI * 4) * 0.12 * (1 - p));
      return p < 1;
    });

    // Camera: follows the saucer and frames the sim's view radius across the screen's narrow side; the sim eases it out
    // after a step up (TOR-T10-Q21), and it is drawn between the last two ticks like the saucer.
    const zoom = between(sim.pview, sim.view, sim.owed);
    const vHalf = THREE.MathUtils.degToRad(FOV / 2);
    const hHalf = Math.atan(Math.tan(vHalf) * this.camera.aspect);
    const dist = zoom / Math.tan(Math.min(vHalf, hHalf));
    const pitch = THREE.MathUtils.degToRad(PITCH);
    this.camera.position.set(sx, Math.sin(pitch) * dist, sz + Math.cos(pitch) * dist);
    this.camera.lookAt(sx, 0, sz);
    const fog = this.look.fog;
    if (fog && this.scene.fog instanceof THREE.Fog) {
      this.scene.fog.near = fog.near * dist;
      this.scene.fog.far = fog.far * dist;
    }
    if (this.shadowPlane) {
      // The shadow box: centred on the saucer, wide enough for its shadow at this height (L3).
      const reach = beam * 1.2 + hgt;
      this.sun.target.position.set(sx, 0, sz);
      this.sun.position.copy(this.sunDir).multiplyScalar(hgt + 40).add(this.sun.target.position);
      const cam = this.sun.shadow.camera;
      cam.left = cam.bottom = -reach;
      cam.right = cam.top = reach;
      cam.near = 1;
      cam.far = hgt + 80;
      cam.updateProjectionMatrix();
      this.shadowPlane.position.x = sx;
      this.shadowPlane.position.z = sz;
      this.shadowPlane.scale.set(reach * 3, 1, reach * 3);
    }

    this.renderer.render(this.scene, this.camera);
  }

  /** Where a world point is on the page, CSS pixels, or null when off screen (the test hook's point()). */
  toPage(x: number, y: number, z: number): { x: number; y: number } | null {
    const p = this.v.set(x, y, z).project(this.camera);
    if (p.z > 1 || Math.abs(p.x) > 1 || Math.abs(p.y) > 1) return null;
    const r = this.renderer.domElement.getBoundingClientRect();
    return { x: r.left + ((p.x + 1) / 2) * r.width, y: r.top + ((1 - p.y) / 2) * r.height };
  }

  /** The ground point under a page point, metres, or null above the horizon (the test hook's ground(), which measures
   * the screen's shape against the sight module, TOR-T10). */
  groundAt(px: number, py: number): { x: number; z: number } | null {
    const r = this.renderer.domElement.getBoundingClientRect();
    const ndc = this.v.set(((px - r.left) / r.width) * 2 - 1, 1 - ((py - r.top) / r.height) * 2, 0.5).unproject(this.camera);
    const o = this.camera.position;
    const dir = ndc.sub(o);
    if (dir.y >= 0) return null;
    const t = -o.y / dir.y;
    return { x: o.x + dir.x * t, z: o.z + dir.z * t };
  }

  /** Sets blob slot k: a soft round shadow of radius r at (x, z), lengthened away from the sun by the look's stretch. */
  private setBlob(k: number, x: number, z: number, r: number): void {
    const blobs = this.blobs!;
    const stretch = this.look.blobs?.stretch ?? 1;
    // Away from the sun on the ground, and the turn that lays the blob's long side (x) along it.
    const ax = -this.sunDir.x;
    const az = -this.sunDir.z;
    const len = Math.hypot(ax, az) || 1;
    const off = r * (stretch - 1) * 0.6;
    this.q.setFromAxisAngle(this.up, Math.atan2(-az / len, ax / len));
    this.m.compose(this.v.set(x + (ax / len) * off, 0.033, z + (az / len) * off), this.q, this.s.set(r * stretch, 1, r));
    blobs.setMatrixAt(k, this.m);
    blobs.instanceMatrix.needsUpdate = true;
  }

  private readonly up = new THREE.Vector3(0, 1, 0);

  /** Sets object i's instance: scale share, lift height, spin, and (while lifting) a pull toward the saucer. The model
   * is baked at its footprint, so a share of 1 draws it at its class's size. A goal thing's ring stays on the ground
   * while it stands and goes as its lift starts. */
  private place(i: number, scale: number, y: number, spin: number, tx?: number, tz?: number, pull = 0, tilt = 0): void {
    const sim = this.sim!;
    let x = sim.ox[i];
    let z = sim.oz[i];
    if (tx !== undefined && tz !== undefined) { x += (tx - x) * pull; z += (tz - z) * pull; }
    const sc = Math.max(0, scale);
    this.q.setFromEuler(this.e.set(tilt, spin + this.yaw[i], tilt * 0.7));
    this.m.compose(this.v.set(x, y, z), this.q, this.s.set(sc, sc, sc));
    const slot = this.slot[i];
    for (const mesh of slot.meshes) {
      mesh.setMatrixAt(slot.k, this.m);
      mesh.instanceMatrix.needsUpdate = true;
    }
    if (this.blobs) {
      // The blob stays on the ground under a lifted thing, shrinking as it rises (L2's height cue).
      const r = sim.tuning.objRadius[sim.cls(i) - 1] * sc * Math.max(0.3, 1 - y / 8);
      this.setBlob(i, x, z, r);
    }
    const ring = this.ringOf[i];
    if (ring >= 0 && this.rings) {
      const r = sim.tuning.objRadius[sim.cls(i) - 1] * 1.25 * (pull > 0 || y > 0 ? 0 : 1);
      this.q.identity();
      this.m.compose(this.v.set(sim.ox[i], 0, sim.oz[i]), this.q, this.s.set(r, 1, r));
      this.rings.setMatrixAt(ring, this.m);
      this.rings.instanceMatrix.needsUpdate = true;
    }
  }
}

/** The blob's quad: 2 m across, flat on the ground, scaled to a thing's radius. */
let blobGeo: THREE.BufferGeometry | null = null;
function blobGeometry(): THREE.BufferGeometry {
  return (blobGeo ??= new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2));
}

/** A soft round shadow: black, its alpha falling smoothly from the centre to nothing at the edge. */
let blobTex: THREE.DataTexture | null = null;
function blobMaterial(opacity: number): THREE.MeshBasicMaterial {
  if (!blobTex) {
    const n = 64;
    const data = new Uint8Array(n * n * 4);
    for (let j = 0; j < n; j++) {
      for (let i = 0; i < n; i++) {
        const r = Math.hypot((i + 0.5) / n * 2 - 1, (j + 0.5) / n * 2 - 1);
        const a = r >= 1 ? 0 : (1 - r * r) ** 1.5;
        data.set([0, 0, 0, Math.round(a * 255)], (j * n + i) * 4);
      }
    }
    blobTex = new THREE.DataTexture(data, n, n);
    blobTex.magFilter = blobTex.minFilter = THREE.LinearFilter;
    blobTex.needsUpdate = true;
  }
  return new THREE.MeshBasicMaterial({ color: 0x000000, map: blobTex, transparent: true, opacity, depthWrite: false });
}

/** The ground patterns' pictures: data multipliers (no sRGB decode), repeating, mipmapped, read at a slant by the
 * camera, so anisotropic filtering up to 4. Three draws them once they arrive; until then the ground is plain. */
function loadDetail(renderer: THREE.WebGLRenderer): GroundDetail {
  const loader = new THREE.TextureLoader();
  const aniso = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  const pic = (url: string) => {
    const t = loader.load(url);
    t.colorSpace = THREE.NoColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = aniso;
    return t;
  };
  return { a: pic(meadowAUrl), b: pic(meadowBUrl), c: pic(meadowCUrl) };
}
