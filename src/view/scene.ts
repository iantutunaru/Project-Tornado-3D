// The grey box's 3D view (TOR-T04-Q1, Q2): reads a Sim each frame and draws it with primitives. It never changes the
// sim: the saucer is built in code with the cat in its dome (saucer.ts, TOR-T03), the beam a cone whose ground radius is Sim.beamRadius, the ring meter lies on the ground
// round the beam, objects are the kinds' Synty models (models.ts, TOR-T12), one InstancedMesh a model part, each
// baked at its kind's footprint; the goal's things carry the goal marker (cues.ts, TOR-T12-Q89); the
// ground cover and the backdrop come from scenery.ts, the plants and yard props inside the world from
// dressing.ts at the `&dress` density; the cues and the goal marker from cues.ts (`&cue=`, `&goal=`, sheet 3); the light, the fog, the blob shadows, the L3 shadow and the L4
// beam disc come from the look (light.ts, TOR-T12's sheet 2), its light set again at each level's load when the page gives each level
// its own (lightFor, daylight.ts, TOR-T23-Q19). Spins,
// tips and the reactions to the beam (react.ts) are view animation only (TOR-T04-Q2). Under the pull (TOR-Q25) a thing's slide and
// rise are the sim's; the view draws them between ticks with a tip, sway and spin, the take at the top as a short
// shrink into the saucer, a thing that sank back as a small bounce (TOR-T19-Q4, Q8). The camera frames the sim's eased view
// radius (Sim.view, TOR-T10-Q21), the one the bot's seat and the arrow use. The saucer, beam, ring and camera are drawn
// between the sim's last two ticks by the share of a tick owed (TOR-T07-Q10, src/platform/smooth.ts), so the 0/2 ticks a frame now and then
// runs never show as a stall and a jump; lifted things follow the drawn saucer. The farmers play the clips of farm_clips.bin when the
// checkout has it (clips.ts, TOR-T14-Q3): they work, wave while they see the saucer and flail in the beam, still one draw call a character.
import * as THREE from 'three';
import { MAX_STEP, TICKS_PER_SECOND } from '../sim/tuning.ts';
import { between } from '../platform/smooth.ts';
import type { Sim, SimEvent } from '../sim/sim.ts';
import { CAMERA } from '../sim/sight.ts';
import type { Layout } from '../sim/place.ts';
import { GROUND_PAINT, groundMasks, groundMaterial, type GroundDetail } from './groundPaint.ts';
import { GOAL_COLOR, type GroundTints } from './look.ts';
import { blobSlots, blobTexture, faced, lookMaterial, type BlobTexId, type Look } from './light.ts';
import { parseBundle, wallsBox, type KindModels, type Part, type MaterialFor } from './models.ts';
import { STALL_MS, download, failTries, fetchOnce } from '../platform/download.ts';
import { KINDS } from '../sim/kinds.ts';
import { castMaterial, castsStill, keptHull, stillShadows, sunSlope } from './cast.ts';
import { PAST_LIGHT, ROAD_PAST } from './ground.ts';
import { Daylight } from './daylight.ts';
import { planScenery, sceneryMeshes } from './scenery.ts';
import type { Layer } from './layers.ts';
import { WALL } from './wall.ts';
import { SEE } from './seeThrough.ts';
import { planEdge, planFixed, planGreen, type Dress } from './dressing.ts';
import { rankProps, Thinning, type RankedProp } from './thinning.ts';
import { spotMask } from './spots.ts';
import { cueMarks, DEFAULT_CUE, DEFAULT_GOAL, FITTED, flickerTint, FLICKER_SECONDS, liftTint, markFor, PILLAR_HEIGHT, PIN_GAP, PIN_SIZE, ringFor,
  swayTilt, SWAY_FALL, SWAY_RISE, tooBigTint, YELLOW_FADE, YELLOW_HOLD, type GoalMarker, type LiftCue, type Rgb } from './cues.ts';
import { depthOf, SAUCER, Saucer, type SaucerLook } from './saucer.ts';
import { dressPoses, type Hat, type HatSheet } from '../ui/hats.ts';
import { Motion } from './motion.ts';
import { BELLY, SAUCER_HEIGHT, stillFalling, suckedIn, swallowed } from './rise.ts';
import { Beam } from './beam.ts';
import { groundTint, Puffs } from './puffs.ts';
import { Grow } from './grow.ts';
import { Bump, HARD } from './bump.ts';
import { JOLT, REACT, Reactions, shiftOf } from './react.ts';
import type { Mood } from '../ui/pilot.ts';
import { pixelRatio, readRender, type RenderOpts } from './render.ts';
import { outlineGeometry, outlineMaterial, pillarGeometry, pillarMaterial, pinGeometry, pinMaterial } from './cueMeshes.ts';
import type { Prop } from './scenery.ts';
import { wearMask, type Walls } from './wear.ts';
import kindsUrl from '../../art/synty-converted/farm_kinds.glb?url';
import posesUrl from './pilot_poses.webp';
import meadowAUrl from '../../art/synty-converted/meadow_a_pack.webp?url';
import meadowBUrl from '../../art/synty-converted/meadow_b_pack.webp?url';
import meadowCUrl from '../../art/synty-converted/meadow_c_pack.webp?url';
import type { GpuTimer } from '../platform/gpuTimer.ts';
import { CLIP_GROW, Packed, partsSphere, type Cull } from './cull.ts';
import { LiteSwap } from './lite.ts';
import { CLIP_TIME, ClipPlayer, clipGeometry, clipMaterial, gameClips, momentClips, parseClips, type Clips } from './clips.ts';

/** The farmers' clips (TOR-T14), git-ignored like the models: a checkout without the bake keeps them standing still. */
const CLIP_URLS = import.meta.glob('../../art/synty-converted/farm_clips.bin', { query: '?url', import: 'default', eager: true }) as Record<string, string>;

/** The clips, or null when the checkout has none or they do not load (the farmers then stand still, as before TOR-T14).
 * One try with the models' stall timer: the level waits for this, so a download that stops sending must end too
 * (the read of TOR-T28's diff). */
async function loadClips(): Promise<Clips | null> {
  const url = Object.values(CLIP_URLS)[0];
  if (!url) return null;
  try {
    return gameClips(parseClips(await fetchOnce(url, STALL_MS)));
  } catch (err) {
    console.warn('farm_clips.bin: the farmers stand still:', err);
    return null;
  }
}

/** A downloaded picture as an image the page can draw (the cat's poses). */
async function imageFrom(bytes: ArrayBuffer): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(new Blob([bytes], { type: 'image/webp' }));
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    return img;
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** The camera's field of view and pitch, from the sight module the test bot and the arrow read (TOR-T10-Q2). */
const FOV = CAMERA.fov;
const PITCH = CAMERA.pitch;
/** Under the pull: the take at the top of the rise, and the bounce of a thing that sank back (TOR-T19-Q8, Q4). */
const TAKE_SECONDS = 0.15;
const DROP_SECONDS = 0.3;
/** The dust a wall gives off as the saucer hits it. */
const WALL_DUST = 0xcdbb9c;
/** What the ring meter blinks toward as a thing is in (TOR-T23-Q4). */
const BLINK = new THREE.Color(0x59e0ff);
/** The kinds that get a soil skirt and a worn path (TOR-T12-Q33): the buildings (kinds.ts). */
const BUILDINGS = new Set(KINDS.filter((k) => k.building).map((k) => k.id));

interface Anim { i: number; t: number }
/** A take under the pull: from where the thing was last drawn, at the scale up and across it had there, into the saucer. */
interface Take extends Anim { x: number; z: number; y: number; s: number; w: number }

/** A plant or fixed prop the beam can reach (cues.ts): its meshes (one a part) and slot, where it stands and how it is
 * turned and scaled, and its cue's state. */
interface Reach {
  meshes: THREE.InstancedMesh[];
  k: number;
  p: Prop;
  /** Plants: how stiff (trees bend less), and their own phase; fixed props: stiff is -1. */
  stiff: number;
  phase: number;
  /** Plants: the sway's build-up, 0 to 1; fixed props: seconds since the flicker began, -1 while ready for the next. */
  amp: number;
  inside: boolean;
  active: boolean;
}
/** The reach grid's cell, metres. */
const REACH_CELL = 8;

/** The belly BELLY was set for: today's saucer's depth (rise.ts). */
const S2_DEPTH = depthOf(SAUCER);

export class GameView {
  readonly renderer: THREE.WebGLRenderer;
  readonly camera: THREE.PerspectiveCamera;
  private readonly scene = new THREE.Scene();
  private readonly ground: THREE.Mesh;
  /** The ground patterns (Synty's Meadow terrain textures, groundPaint.ts), loaded once. */
  private groundDetail: GroundDetail | undefined;
  private readonly ship = new Saucer();
  private readonly saucer = this.ship.group;
  /** The dome's poses as loaded, and the hat drawn on each (TOR-T27). */
  private poses: HTMLImageElement | null = null;
  private hat: { hat: Hat; sheets: readonly HatSheet[] } | null = null;
  /** What the cat in the dome shows (main.ts sets it, src/ui/pilot.ts). */
  mood: Mood = 'idle';
  /** How open its eyes are, 0 to 1. */
  eyes = 1;
  private readonly motion = new Motion();
  private readonly beam = new Beam();
  private readonly puffs = new Puffs();
  /** The size-up moment, the bump and what the things near the beam do (TOR-T23-Q6, Q7). */
  private readonly grow = new Grow();
  private shownStep = 0;
  private stepped = false;
  private readonly bump = new Bump();
  private react = new Reactions(0);
  /** The level's end (TOR-T23-Q8): how far up each thing still in the air is as it falls, the sim having stopped; null before the end. */
  private falling: Map<number, number> | null = null;
  /** 1 for a thing that has thrown its puff since it last stood on the ground. */
  private puffed = new Uint8Array(0);
  private readonly tip = new THREE.Vector3();
  private readonly tipQ = new THREE.Quaternion();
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
  /** The farmers' clips (null: they stand still), their materials by the model's own, this level's clip geometries (made at each
   * build, so freed at the next) and who plays what. */
  private clips: Clips | null = null;
  private readonly clipMats = new Map<THREE.Material, THREE.Material>();
  private clipGeos: THREE.BufferGeometry[] = [];
  private readonly player = new ClipPlayer(); // the flail's fast blend, FLAIL_BLEND (TOR-T14-Q14)
  /** Every kind's loaded models, null until the bundle is in: the goals' pictures are drawn from them (kindPictures.ts). */
  get kindModels(): KindModels | null { return this.models; }
  /** The scenery's models by name (scenery.ts), and this level's scenery meshes. */
  private sceneryModels = new Map<string, Part[]>();
  private scenery: THREE.InstancedMesh[] = [];
  /** The dressing thinned as the camera pulls back (thinning.ts, TOR-T12-Q84); null before the scenery is built. */
  private thinning: Thinning | null = null;
  /** Everything a level builds (its things, marks, blobs and scenery), hidden while the warm-up compiles it. */
  private readonly level = new THREE.Group();
  /** The layout the ground and the scenery were last built for: a retry of the same level keeps them (TOR-T12-Q82). */
  private builtFor: Pick<Layout, 'patches' | 'lanes'> | null = null;
  private sceneryFor: Pick<Layout, 'patches' | 'lanes'> | null = null;
  /** True once the models are in and the level, if one is loaded, is built with them (the test hook's ready). */
  modelsReady = false;
  /** A round's GPU timer (gpuTimer.ts, TOR-T32-Q7): each frame's draw is timed when main.ts sets one. */
  gpuTimer: GpuTimer | null = null;
  /** A round's start-up marks (main.ts): called with a step's name as it ends, so a phone's slow step can be found. */
  onMark: ((what: string) => void) | null = null;
  /** The dome's poses are in (posesPicture): the looks' saucer pictures can be drawn now (main.ts, TOR-T27). */
  onPoses: (() => void) | null = null;
  /** The bundle or the cat's poses did not arrive after every try (TOR-T28-Q1): the page shows its message, whose Try again
   * calls `loadModels`. */
  onLoadFailed: ((err: unknown) => void) | null = null;
  /** Each failed try of a download, `bundle` or `poses`, with its number (main.ts logs it). */
  onLoadTry: ((what: string, tryNo: number, err: unknown) => void) | null = null;
  /** The bundle's bytes between their download and their parse; kept when the cat's poses fail, so a Try again fetches only
   * what is missing. */
  private bundleBytes: ArrayBuffer | null = null;
  private bundleMaterial: MaterialFor;
  private texMax: number;
  private see: boolean;
  /** `?test&failloads=N` (TOR-T28-Q1): each download's first N tries fail on purpose. */
  private failBundle: () => boolean;
  private failPoses: () => boolean;
  private clipsLoad: Promise<Clips | null>;
  private takes: Take[] = [];
  private drops: Anim[] = [];
  /** Where each thing was last drawn: place, height and scale (a take starts there; the goal's pins follow it). */
  private drawnX = new Float32Array(0);
  private drawnZ = new Float32Array(0);
  private drawnY = new Float32Array(0);
  private drawnS = new Float32Array(0);
  private drawnW = new Float32Array(0);
  /** Each rising thing's spin so far, radians. */
  private spins = new Float32Array(0);
  /** Too-big things' yellow (cues.ts): seconds since each one's last wobble. */
  private yellows = new Map<number, number>();
  private sim: Sim | null = null;
  /** The layout's patches and lanes, for the scenery, the dressing and the wear. */
  private layout: Pick<Layout, 'patches' | 'lanes'> = { patches: [], lanes: [] };
  /** Each object's turn on the ground, radians (the sim's, src/sim/turn.ts); a spin adds to it. */
  private yaw: number[] = [];
  private spin = 0;
  private readonly m = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly v = new THREE.Vector3();
  private readonly s = new THREE.Vector3();
  private readonly e = new THREE.Euler();

  /** The cues and the goal marker (cues.ts, sheet 3). */
  readonly cue: LiftCue;
  readonly goal: GoalMarker;
  private clock = 0;
  /** Outline hulls (cue "outline"): one a model in use, shown while its class can be lifted. */
  private outlines: { mesh: THREE.InstancedMesh; cls: number }[] = [];
  /** The goal's pins or pillars (goal "pin", "pillar"), slot ringOf[i]; each model's height without its props. */
  private marks: THREE.InstancedMesh | null = null;
  private height: number[] = [];
  /** Each object's model walls, half sides along its own x and z (the fitted pillar, TOR-T12-Q77). */
  private walls: { hx: number; hz: number }[] = [];
  /** The plants and fixed props the beam can reach, by REACH_CELL cell, and those animating now. */
  private reach = new Map<string, Reach[]>();
  private reaching = new Set<Reach>();
  private readonly palette: GroundTints;
  /** The look drawn now: the page's, its light (daylight.ts) that of the level loaded when `lightFor` is set. */
  private lit: Look;
  get look(): Look { return this.lit; }
  /** Each level's light (TOR-T23-Q19), or null for the look the page loaded with on every level. Set before the first load. */
  private lightFor: ((level: number) => Look) | null = null;
  /** The dressing's density (dressing.ts, TOR-T12-Q36). */
  readonly dress: Dress;
  /** The dressing thinned and its spots painted (TOR-T12-Q84, Q85, the default by Q87), or every prop (`&thin=0`). */
  readonly thin: boolean;
  /** The spots' darker middle in place of SPOT.dark (`&spotdark=`, a sheet's switch), or null for SPOT.dark. */
  spotDark: number | null = null;
  /** The sky fill, the sun, its direction, the shadows' slope and the haze (daylight.ts). */
  private readonly day: Daylight;
  /** The darker ground past the world's edge, tinted by the look. */
  private readonly outsideMat: THREE.MeshBasicMaterial;
  private readonly outside: THREE.Mesh;
  /** The parts a round's link leaves out (`&hide=`, layers.ts, TOR-T32); empty in the game. */
  private readonly hide: ReadonlySet<Layer>;
  /** How the things off screen are left out (`&cull=`, cull.ts, TOR-T32-Q3, Q12): `whole` draws each model's mesh whole, as before. */
  private readonly cull: Cull;
  /** Under `list`: each model's packed draw meshes (cull.ts). */
  private packs: Packed[] = [];
  /** Whether the heavy kinds are drawn lighter at the biggest size (lite.ts; `&lite=0` turns it off, TOR-T32-Q19, Q20). */
  private readonly lite: boolean;
  /** The drawn meshes of the heavy kinds with their lighter copies, swapped in at the biggest size (lite.ts). */
  private liteSwap = new LiteSwap([]);
  /** The things drawn into the scene: the parts' meshes, or their packed draw meshes under `list`. */
  private drawn: THREE.InstancedMesh[] = [];
  private readonly frustum = new THREE.Frustum();
  private readonly viewProj = new THREE.Matrix4();
  /** Blob shadows (look.blobs): slot i for object i, the last slot the saucer's; with `things` off the saucer's alone. */
  private blobs: THREE.InstancedMesh | null = null;
  /** L3: the plane that shows only the saucer's real shadow (ShadowMaterial over the unlit ground). */
  private shadowPlane: THREE.Mesh | null = null;
  /** L4: the beam's lit disc at exactly the lifting reach. */
  private disc: THREE.Mesh | null = null;

  constructor(canvas: HTMLCanvasElement, palette: GroundTints, look: Look, dress: Dress = 2, cue: LiftCue = DEFAULT_CUE,
    goal: GoalMarker = DEFAULT_GOAL, texMax = 0, render: RenderOpts = readRender(null, null), thin = true,
    hide: ReadonlySet<Layer> = new Set(), cull: Cull = 'whole', front = false, lite = true, failLoads = 0) {
    this.thin = thin;
    this.lite = lite;
    this.hide = hide;
    this.cull = cull;
    this.cue = cue;
    this.goal = goal;
    this.palette = palette;
    this.lit = look;
    this.dress = dress;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: render.aa, powerPreference: 'high-performance' });
    // A phone may drop the page's graphics context in the background: three brings back all it holds a copy of, but a
    // picture drawn on the GPU comes back empty, so the still shadows are drawn again (after three's own listener).
    canvas.addEventListener('webglcontextrestored', () => { if (this.scenery.length) this.drawStill(); });
    this.renderer.setPixelRatio(pixelRatio(render, devicePixelRatio));
    this.day = new Daylight(this.scene, look);
    this.castMat = castMaterial(this.day.slope);
    this.scene.add(this.level);
    this.camera = new THREE.PerspectiveCamera(FOV, 1, 0.5, 600);

    // The grass and the ground past the edge are flat and unlit, like the tints on them (ground.ts); the look's tint
    // multiplies all three (the time of day, L4).
    const tint = new THREE.Color(look.groundTint);
    this.ground = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: new THREE.Color(palette.grass).multiply(tint) }));
    this.ground.rotation.x = -Math.PI / 2;
    this.scene.add(this.ground);
    // Darker ground past the world's edge, so the sky never shows below the horizon at the edge (chat 2's check).
    this.outsideMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(palette.outside).multiply(tint).multiplyScalar(PAST_LIGHT) });
    const outside = (this.outside = new THREE.Mesh(new THREE.PlaneGeometry(1200, 1200), this.outsideMat));
    outside.rotation.x = -Math.PI / 2;
    outside.position.y = -0.05;
    this.scene.add(outside);

    this.scene.add(this.saucer);
    this.scene.add(this.beam.group, this.puffs.mesh, this.puffs.flash, this.grow.ring);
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
      this.day.sun.castShadow = true;
      this.day.sun.shadow.mapSize.set(1024, 1024);
      this.day.sun.shadow.bias = -0.002;
      this.ship.hull.castShadow = true;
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

    this.bundleMaterial = (src) => faced(lookMaterial(look, src), front);
    this.texMax = texMax;
    this.see = look.see;
    this.failBundle = failTries(failLoads);
    this.failPoses = failTries(failLoads);
    this.clipsLoad = loadClips();
    void this.loadModels();
  }

  /** Downloads what is not in yet, the bundle and the cat's poses (each retried, platform/download.ts), then builds and warms
   * the level. A download that failed every try calls `onLoadFailed`, whose Try again calls this again (TOR-T28-Q1). The
   * cat's poses come with the models, so the warm-up draws them too. */
  async loadModels(): Promise<void> {
    await Promise.resolve(); // the page sets its hooks first
    if (this.models) return;
    const opts = (what: string, failNow: () => boolean) => ({ failNow, onFail: (n: number, err: unknown) => this.onLoadTry?.(what, n, err) });
    const [bundle, poses] = await Promise.allSettled([
      this.bundleBytes ? null : download(kindsUrl, opts('bundle', this.failBundle)).then((b) => { this.bundleBytes = b; }),
      this.poses ? null : download(posesUrl, opts('poses', this.failPoses)).then(imageFrom).then((img) => {
        this.poses = img;
        this.dressPoses();
        this.onPoses?.();
      }),
    ]);
    const failed = [bundle, poses].find((r) => r.status === 'rejected');
    if (failed) { this.onLoadFailed?.(failed.reason); return; }
    let parsed: Awaited<ReturnType<typeof parseBundle>>;
    try {
      parsed = await parseBundle(this.bundleBytes!, this.bundleMaterial, this.texMax, this.see);
    } catch (err) {
      // Bytes that arrived but are not the bundle: the same message, and Try again fetches them afresh.
      this.bundleBytes = null;
      this.onLoadFailed?.(err);
      return;
    }
    try {
      this.bundleBytes = null;
      this.onMark?.('bundle');
      this.clips = await this.clipsLoad;
      this.models = parsed.kinds;
      this.sceneryModels = parsed.scenery;
      if (this.sim) this.build();
      this.onMark?.('built');
      await this.warm();
      this.onMark?.('warm');
      this.modelsReady = true;
    } catch (err) {
      console.error('models:', err);
    }
  }

  /** The first full draw before the level is playable (TOR-T12-Q82): the level hidden while every program its materials
   * need is compiled (three's compileAsync, which walks hidden objects too), every texture sent to the GPU, then one
   * frame drawn with the level shown. Round 4 on the phone: a frame of 228 to 337 ms after the build, and frames of 103
   * to 136 ms in the first 7 s, where things first came into view (on the PC, 7 programs were still linked after the
   * level was marked ready, chat 25). */
  private async warm(): Promise<void> {
    if (!this.sim) return;
    const lite = this.liteStandIns();
    this.level.visible = false;
    try {
      await this.renderer.compileAsync(this.scene, this.camera);
    } catch (err) {
      console.warn('warm-up compile:', err);
    }
    for (const t of this.sceneTextures()) this.renderer.initTexture(t);
    this.level.visible = true;
    this.frame(0);
    for (const m of lite) { this.level.remove(m); m.dispose(); }
  }

  /** One stand-in for each lighter copy (lite.ts), drawn by the warm-up's frame so the copy's vertices are on the GPU before
   * the first step to the biggest size, not sent in that frame: an instance scaled to nothing, so it shows nothing, with the
   * part's material and an instance colour, so it uses the things' program. */
  private liteStandIns(): THREE.InstancedMesh[] {
    if (!this.lite || !this.models) return [];
    const out: THREE.InstancedMesh[] = [];
    for (const model of this.models.flat()) {
      for (const p of model) {
        if (!p.lite) continue;
        const m = new THREE.InstancedMesh(p.lite, p.material, 1);
        m.setMatrixAt(0, new THREE.Matrix4().makeScale(0, 0, 0));
        m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(3).fill(1), 3);
        m.frustumCulled = false;
        this.level.add(m);
        out.push(m);
      }
    }
    return out;
  }

  /** Every texture the scene's materials hold, the ground's uniforms and pictures included. */
  private sceneTextures(): Set<THREE.Texture> {
    const seen = new Set<THREE.Texture>();
    const add = (v: unknown) => { if (v instanceof THREE.Texture) seen.add(v); };
    this.scene.traverse((o) => {
      const m = (o as THREE.Mesh).material;
      for (const mat of Array.isArray(m) ? m : m ? [m] : []) {
        Object.values(mat).forEach(add);
        ((mat.userData.textures ?? []) as unknown[]).forEach(add);
        add((mat.userData.cast as { value: unknown } | undefined)?.value);
        if (mat instanceof THREE.ShaderMaterial) Object.values(mat.uniforms).forEach((u) => add(u.value));
      }
    });
    if (this.groundDetail) Object.values(this.groundDetail).forEach(add);
    return seen;
  }

  /** Every texture the scene's materials hold (the ground's uniforms too), with its size and its video memory (4 bytes a
   * pixel, 1 for a one-channel mask, a third more with mipmaps); for the texture sheet (TOR-T12 chat 21). */
  textureSizes(): { name: string; w: number; h: number; mb: number }[] {
    return [...this.sceneTextures()].map((t) => {
      const img = t.image as { width?: number; height?: number } | null;
      const w = img?.width ?? 0;
      const h = img?.height ?? 0;
      const mips = t.generateMipmaps || t.mipmaps.length > 0 ? 4 / 3 : 1;
      const bytes = t.format === THREE.RedFormat ? 1 : 4;
      return { name: t.name, w, h, mb: +((w * h * bytes * mips) / 2 ** 20).toFixed(1) };
    });
  }

  /** Builds the level's objects for a new sim (a new level or a retry), and the ground tints from its layout's patches
   * and lanes. */
  load(sim: Sim, ground: Pick<Layout, 'patches' | 'lanes'>): void {
    this.sim = sim;
    if (this.lightFor) this.setLight(this.lightFor(sim.row.id));
    // A retry of the level just played (main.ts hands over the same layout): its ground and scenery stand as built, and
    // only its things are built again (TOR-T12-Q82; round 4's restarts spent about 50 ms on the masks and 55 to 60 on
    // the build on the phone). Anything that drew on the ground (the wear) is redrawn by build() all the same.
    const same = ground === this.builtFor;
    this.layout = ground;
    if (!same) {
      const old = this.ground.material as THREE.MeshBasicMaterial;
      // The painted ground (groundPaint.ts): one material a level, its masks drawn from this layout.
      if (!this.groundDetail) this.groundDetail = loadDetail(this.renderer);
      // The crops, for the fields' furrows (fields.ts, TOR-T12-Q63).
      const crop = KINDS.findIndex((k) => k.id === 'crop');
      const crops = Array.from(sim.kind).flatMap((k, i) => (k === crop ? [{ x: sim.ox[i], z: sim.oz[i] }] : []));
      const masks = groundMasks(ground, sim.row.half, crops);
      this.onMark?.('masks');
      this.ground.material = groundMaterial(masks, sim.row.half, this.palette, GROUND_PAINT,
        this.look.groundTint, sim.row.seed, this.groundDetail);
      this.onMark?.('paint');
      // The next level paints anew: the last level's material and its pictures go.
      for (const t of (old.userData.textures ?? []) as THREE.Texture[]) t.dispose();
      if (old.userData.textures) old.dispose();
      this.builtFor = ground;
      this.sceneryFor = null;
    }
    this.takes = [];
    this.drops = [];
    this.yellows.clear();
    this.motion.reset();
    this.bump.reset();
    this.react = new Reactions(sim.kind.length);
    this.falling = null;
    this.shownStep = 0;
    this.stepped = false;
    this.puffs.clear();
    this.puffed = new Uint8Array(sim.kind.length);
    if (this.models) this.build();
    const size = sim.row.half * 2;
    this.ground.scale.set(size, size, 1);
  }

  /** Gives each level its own light from now on (TOR-T23-Q19): `light(level)` is read at each load. A haze is kept in the
   * scene on every level (Daylight.keepFog), so call it before the first load and the warm-up compile the shaders with it. */
  lightByLevel(light: (level: number) => Look): void {
    this.lightFor = light;
    this.day.keepFog();
  }

  /** Draws a look's light (colours, strengths, the sun, the haze, the ground's tint at the next paint); what is compiled into the
   * materials stays the page's look. */
  private setLight(look: Look): void {
    const { hemi, sun, fog, groundTint, sky, id } = look;
    this.lit = { ...this.lit, id, hemi, sun, fog, groundTint, sky };
    this.day.set(this.lit);
    this.outsideMat.color.set(this.palette.outside).multiply(new THREE.Color(groundTint)).multiplyScalar(PAST_LIGHT);
  }

  /** Builds the level's objects from the models: one InstancedMesh per part of each model in use, the farmer's
   * characters taken in turn by object index (TOR-T12-Q5), and the goal rings. */
  private build(): void {
    const sim = this.sim!;
    const models = this.models!;
    // The shipped geometry back first: a packed draw mesh frees a geometry that is not its source's (cull.ts), and the copies
    // are kept for every level.
    this.liteSwap.set(false);
    for (const mesh of this.meshes) { this.level.remove(mesh); mesh.dispose(); }
    for (const p of this.packs) { for (const d of p.draw) this.level.remove(d); p.dispose(); }
    this.packs = [];
    this.drawn = [];
    for (const o of this.outlines) { this.level.remove(o.mesh); o.mesh.geometry.dispose(); }
    this.outlines = [];
    if (this.rings) { this.level.remove(this.rings); this.rings.dispose(); }
    // An InstancedMesh's dispose frees its instance buffers only: the marks' geometry (and the pin's own material) are
    // made anew at each build, so they go too, or every level and retry kept one (TOR-T12 chat 27, the fresh read).
    if (this.marks) {
      this.level.remove(this.marks);
      this.marks.geometry.dispose();
      if (this.marks.material !== this.fittedMat && this.marks.material !== this.pillarMat) {
        (this.marks.material as THREE.Material).dispose();
      }
      this.marks.dispose();
      this.marks = null;
    }
    for (const m of this.casts) { this.level.remove(m); m.dispose(); }
    this.casts = [];
    for (const g of this.clipGeos) g.dispose();
    this.clipGeos = [];
    this.player.clear();
    const n = sim.kind.length;
    const variant = (i: number) => i % models[sim.kind[i]].length;
    const key = (i: number) => `${sim.kind[i]}:${variant(i)}`;
    const count = new Map<string, number>();
    for (let i = 0; i < n; i++) count.set(key(i), (count.get(key(i)) ?? 0) + 1);
    const byKey = new Map<string, THREE.InstancedMesh[]>();
    /** The keys whose model plays clips: a farmer's character, drawn whole (its tool joined) by one clip mesh. */
    const clipsOf = new Map<string, ReturnType<typeof momentClips>>();
    this.meshes = [];
    /** Each group's parts, the meshes that follow its matrix (its moving shadow, its outline hull) and its model's sphere. */
    const groups: { parts: THREE.InstancedMesh[]; casts: THREE.InstancedMesh[]; hulls: THREE.InstancedMesh[]; sphere: THREE.Sphere }[] = [];
    /** The parts that have a lighter copy (lite.ts), by their source mesh. */
    const liteOf = new Map<THREE.InstancedMesh, THREE.BufferGeometry>();
    for (const [k, c] of count) {
      const [kind, v] = k.split(':').map(Number);
      const model = models[kind][v];
      const character = KINDS[kind].person ? this.clips?.characters.find((ch) => ch.model === model[0].model) : undefined;
      let parts: THREE.InstancedMesh[];
      if (character) {
        const g = clipGeometry(character, c);
        this.clipGeos.push(g);
        let mat = this.clipMats.get(model[0].material);
        if (!mat) this.clipMats.set(model[0].material, (mat = clipMaterial(model[0].material, this.clips!.texture)));
        parts = [new THREE.InstancedMesh(g, mat, c)];
        clipsOf.set(k, momentClips(character));
      } else {
        parts = model.map((p) => new THREE.InstancedMesh(p.geometry, p.material, c));
        if (this.lite) model.forEach((p, j) => { if (p.lite) liteOf.set(parts[j], p.lite); });
      }
      for (const m of parts) {
        m.count = 0;
        // Every thing has an instance colour from the start, so the cues' shader is compiled as the level loads.
        m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(c * 3).fill(1), 3);
        this.meshes.push(m);
      }
      byKey.set(k, parts);
      const group = { parts, casts: [] as THREE.InstancedMesh[], hulls: [] as THREE.InstancedMesh[], sphere: partsSphere(parts.map((m) => m.geometry), character ? CLIP_GROW : 1) };
      groups.push(group);
      if (this.look.cast) {
        const shade = new THREE.InstancedMesh(keptHull(models[kind][v]), this.castMat, c);
        shade.instanceMatrix = parts[0].instanceMatrix;
        shade.frustumCulled = false;
        shade.renderOrder = -2;
        this.casts.push(shade);
        this.level.add(shade);
        group.casts.push(shade);
      }
      if (this.cue === 'outline') {
        const hull = new THREE.InstancedMesh(outlineGeometry(models[kind][v]), this.outlineMat, c);
        hull.instanceMatrix = parts[0].instanceMatrix;
        hull.frustumCulled = false;
        this.outlines.push({ mesh: hull, cls: KINDS[kind].cls });
        hull.userData.of = parts[0];
        group.hulls.push(hull);
      }
    }
    const goalKinds = new Set(sim.goal.map((g) => g.kind));
    let goals = 0;
    for (let i = 0; i < n; i++) if (goalKinds.has(sim.kind[i])) goals++;
    this.rings = new THREE.InstancedMesh(this.ringGeo, this.ringMat, Math.max(1, goals));
    this.rings.count = 0;
    this.rings.visible = this.goal === 'ring' || this.goal === 'pillarB';
    if (this.goal !== 'ring') {
      const fitted = this.goal === 'pillarA' || this.goal === 'pillarB';
      this.marks = this.goal === 'pin'
        ? new THREE.InstancedMesh(pinGeometry(), pinMaterial(GOAL_COLOR), Math.max(1, goals))
        : new THREE.InstancedMesh(pillarGeometry(), fitted ? this.fittedMat : this.pillarMat, Math.max(1, goals));
      this.marks.frustumCulled = false;
      this.marks.count = goals;
    }
    const boxes = Array.from(sim.kind, (kd, i) => wallsBox(models[kd][i % models[kd].length]));
    this.height = boxes.map((b) => b.max.y);
    this.walls = boxes.map((b) => ({ hx: (b.max.x - b.min.x) / 2, hz: (b.max.z - b.min.z) / 2 }));
    // The blob quad is shared (blobGeometry), its material made at each build.
    if (this.blobs) {
      this.level.remove(this.blobs);
      (this.blobs.material as THREE.Material).dispose();
      this.blobs.dispose();
      this.blobs = null;
    }
    if (this.look.blobs) {
      this.blobs = new THREE.InstancedMesh(blobGeometry(), blobMaterial(this.look.blobs.opacity, this.look.blobs.tex), blobSlots(this.look, n));
      this.blobs.renderOrder = -1;
      this.blobs.frustumCulled = false;
    }
    this.slot = [];
    this.ringOf = [];
    this.yaw = Array.from(sim.yaw);
    this.drawnX = Float32Array.from(sim.ox);
    this.drawnZ = Float32Array.from(sim.oz);
    this.drawnY = new Float32Array(n);
    this.drawnS = new Float32Array(n).fill(1);
    this.drawnW = new Float32Array(n).fill(1);
    this.spins = new Float32Array(n);
    this.paintWear();
    for (let i = 0; i < n; i++) {
      const parts = byKey.get(key(i))!;
      const k = parts[0].count;
      for (const m of parts) m.count++;
      this.slot.push({ meshes: parts, k });
      const clips = clipsOf.get(key(i));
      if (clips) this.player.add(i, parts[0].geometry, k, clips);
      this.react.hopless[i] = clips ? 1 : 0;
      this.ringOf.push(goalKinds.has(sim.kind[i]) ? this.rings.count++ : -1);
      this.place(i, 1, 0, 0);
    }
    for (const mesh of [...this.meshes, this.rings]) mesh.instanceMatrix.needsUpdate = true;
    for (const o of this.outlines) o.mesh.count = (o.mesh.userData.of as THREE.InstancedMesh).count;
    if (this.cull === 'list') {
      // The parts stay out of the scene as the instances' store; their packed copies are drawn (cull.ts).
      for (const g of groups) {
        const p = new Packed(g.parts, g.sphere);
        for (const f of [...g.casts, ...g.hulls]) p.follow(f);
        this.packs.push(p);
        this.drawn.push(...p.draw);
      }
    } else {
      this.drawn = this.meshes;
    }
    // A drawn mesh swaps when it draws its source's own geometry (a packed copy of a farmer's clip mesh does not, cull.ts).
    const sourceOf = (m: THREE.InstancedMesh) => (m.userData.packedFrom as THREE.InstancedMesh | undefined) ?? m;
    this.liteSwap = new LiteSwap(this.drawn.filter((m) => liteOf.has(sourceOf(m)) && m.geometry === sourceOf(m).geometry)
      .map((m) => ({ mesh: m, lite: liteOf.get(sourceOf(m))! })));
    for (const mesh of [...this.drawn, this.rings]) this.level.add(mesh);
    for (const o of this.outlines) this.level.add(o.mesh);
    if (this.marks) this.level.add(this.marks);
    this.tintDirty = true;
    if (this.blobs) {
      this.blobs.instanceMatrix.needsUpdate = true;
      this.level.add(this.blobs);
    }
    if (this.sceneryFor !== this.layout) this.buildScenery();
    else this.resetReach();
  }

  /** The buildings' soil skirts and worn paths (wear.ts, TOR-T12-Q33) into the ground's wear mask: each building's walls
   * from its model's box, turned as it is drawn; its props (TOR-T12-Q34) left out of the box. */
  private paintWear(): void {
    const sim = this.sim!;
    const models = this.models!;
    const tex = (this.ground.material as THREE.MeshBasicMaterial).userData.wear as THREE.DataTexture | undefined;
    if (!tex) return;
    const walls: Walls[] = [];
    for (let i = 0; i < sim.kind.length; i++) {
      if (!BUILDINGS.has(KINDS[sim.kind[i]].id)) continue;
      const box = wallsBox(models[sim.kind[i]][i % models[sim.kind[i]].length]);
      walls.push({ x: sim.ox[i], z: sim.oz[i], hx: (box.max.x - box.min.x) / 2, hz: (box.max.z - box.min.z) / 2, yaw: this.yaw[i] });
    }
    (tex.image.data as Uint8Array).set(wearMask(walls, this.layout, sim.row.half, tex.image.width));
    tex.needsUpdate = true;
  }

  /** The level's ground cover and backdrop (scenery.ts) and its dressing (dressing.ts): seeded by the row, clear of the
   * patches, lanes and things. */
  private buildScenery(): void {
    const sim = this.sim!;
    for (const mesh of this.scenery) { this.level.remove(mesh); mesh.dispose(); }
    // The edge model's long side and the turn that lays it along x.
    const edge = this.sceneryModels.get(WALL);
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
    const things = Array.from(sim.kind, (_, i) => ({ x: sim.ox[i], z: sim.oz[i], r: sim.radius(i) }));
    const plan = planScenery(sim.row.seed, sim.row.half, this.layout, things, wallLength, edgeTurn,
      GROUND_PAINT.border);
    const green = planGreen(sim.row.seed, sim.row.half, this.layout, things, this.dress);
    const fixed = planFixed(sim.row.seed, sim.row.half, this.layout, things, this.dress);
    const tufts = planEdge(sim.row.seed, sim.row.half, this.layout, things, this.dress);
    // Ranked and thinned (thinning.ts): with `&thin=0` every prop stays, at rank 0.
    const props = rankProps([...plan.cover, ...plan.backdrop, ...green, ...tufts, ...fixed], this.thin);
    this.scenery = sceneryMeshes(props, this.sceneryModels);
    for (const mesh of this.scenery) this.level.add(mesh);
    this.thinning = new Thinning(this.scenery, sim.tuning.viewRadius, undefined, (p, share, out) =>
      out.compose(this.v.set(p.x, 0, p.z), this.q.setFromAxisAngle(this.up, p.yaw), this.s.setScalar(p.scale * share)));
    this.paintSpots(props);
    this.drawStill();
    this.buildReach(new Set([...green, ...tufts].map((p) => p.model)),
      new Set(fixed.map((p) => p.model)));
    this.sceneryFor = this.layout;
  }

  /** The still shadows' picture (cast.ts) from the scenery as it stands, into the ground's shader. */
  private drawStill(): void {
    if (!this.look.cast) return;
    const { half } = this.sim!.row;
    this.still?.dispose();
    this.still = stillShadows(this.renderer, this.scenery.filter((m) => castsStill((m.userData.props as Prop[])[0].model)),
      half, half + ROAD_PAST, sunSlope(this.look.sun.from));
    ((this.ground.material as THREE.MeshBasicMaterial).userData.cast as { value: THREE.Texture | null }).value = this.still.texture;
  }

  /** The low dressing's painted spots (spots.ts, TOR-T12-Q85) into the ground's spot mask: each kept plant's spot, its
   * radius from its model's widest half across x and z. None with `&thin=0`. */
  private paintSpots(props: readonly RankedProp[]): void {
    const tex = (this.ground.material as THREE.MeshBasicMaterial).userData.spots as THREE.DataTexture | undefined;
    if (!tex || !this.thin) return;
    const radius = new Map<string, number>();
    const of = (model: string) => {
      let r = radius.get(model);
      if (r === undefined) {
        const box = new THREE.Box3();
        for (const p of this.sceneryModels.get(model) ?? []) { p.geometry.computeBoundingBox(); box.union(p.geometry.boundingBox!); }
        r = box.isEmpty() ? 0 : Math.max(box.max.x - box.min.x, box.max.z - box.min.z) / 2;
        radius.set(model, r);
      }
      return r;
    };
    const half = this.sim!.row.half;
    (tex.image.data as Uint8Array).set(spotMask(props, half, tex.image.width, of));
    tex.needsUpdate = true;
  }

  /** A retry on the scenery as built: every plant and fixed prop back at rest, its matrix and colour as placed. */
  private resetReach(): void {
    for (const e of this.reaching) {
      if (e.stiff < 0) this.tintAt(e.meshes, e.k, [1, 1, 1]);
      else {
        this.q.setFromAxisAngle(this.up, e.p.yaw);
        this.m.compose(this.v.set(e.p.x, 0, e.p.z), this.q, this.s.setScalar(e.p.scale * (this.thinning?.scaleOf(e.p) ?? 1)));
        for (const mesh of e.meshes) { mesh.setMatrixAt(e.k, this.m); mesh.instanceMatrix.needsUpdate = true; }
      }
      e.amp = e.stiff < 0 ? -1 : 0;
      e.active = false;
      e.inside = false;
    }
    this.reaching.clear();
  }

  /** The reach grid (cues.ts): every plant (its model in `plants`) and fixed prop (in `fixed`) inside the world, with its
   * meshes and slot; the backdrop's trees, past the edge, stay out. A fixed prop's meshes get an instance colour. */
  private buildReach(plants: ReadonlySet<string>, fixed: ReadonlySet<string>): void {
    this.reach.clear();
    this.reaching.clear();
    const half = this.sim!.row.half;
    const groups = new Map<readonly Prop[], THREE.InstancedMesh[]>();
    for (const mesh of this.scenery) {
      const g = mesh.userData.props as readonly Prop[];
      const model = g[0].model;
      if (!plants.has(model) && !fixed.has(model)) continue;
      if (fixed.has(model)) mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(g.length * 3).fill(1), 3);
      const list = groups.get(g);
      if (list) list.push(mesh); else groups.set(g, [mesh]);
    }
    let n = 0;
    for (const [g, meshes] of groups) {
      const isFixed = fixed.has(g[0].model);
      const stiff = isFixed ? -1 : /Tree/.test(g[0].model) ? 0.75 : 0;
      g.forEach((p, k) => {
        if (Math.max(Math.abs(p.x), Math.abs(p.z)) > half) return;
        const cell = `${Math.floor(p.x / REACH_CELL)},${Math.floor(p.z / REACH_CELL)}`;
        let list = this.reach.get(cell);
        if (!list) this.reach.set(cell, (list = []));
        list.push({ meshes, k, p, stiff, phase: (n++ * 2.39996) % (Math.PI * 2), amp: stiff < 0 ? -1 : 0, inside: false, active: false });
      });
    }
  }

  /** The plants' sway and the fixed props' flicker under the beam at (sx, sz), radius `beam` (cues.ts). */
  private animateReach(sx: number, sz: number, beam: number, dt: number): void {
    const r = beam + 0.4;
    const c0 = Math.floor((sx - r) / REACH_CELL);
    const c1 = Math.floor((sx + r) / REACH_CELL);
    const d0 = Math.floor((sz - r) / REACH_CELL);
    const d1 = Math.floor((sz + r) / REACH_CELL);
    for (const e of this.reaching) e.inside = false;
    for (let cx = c0; cx <= c1; cx++) {
      for (let cz = d0; cz <= d1; cz++) {
        for (const e of this.reach.get(`${cx},${cz}`) ?? []) {
          const dx = e.p.x - sx;
          const dz = e.p.z - sz;
          if (dx * dx + dz * dz > r * r) continue;
          e.inside = true;
          if (!e.active) {
            // A fixed prop flickers as the beam reaches it, and again only after the beam has left it.
            if (e.stiff >= 0 || e.amp < 0) { e.active = true; if (e.stiff < 0) e.amp = 0; this.reaching.add(e); }
          }
        }
      }
    }
    for (const e of this.reaching) {
      if (e.stiff < 0) {
        e.amp += dt;
        this.tintAt(e.meshes, e.k, flickerTint(e.amp));
        if (e.amp >= FLICKER_SECONDS && !e.inside) { e.amp = -1; e.active = false; this.reaching.delete(e); }
        else if (e.amp >= FLICKER_SECONDS) e.amp = FLICKER_SECONDS; // done, held until the beam leaves
        continue;
      }
      e.amp = Math.max(0, Math.min(1, e.amp + (e.inside ? SWAY_RISE : -SWAY_FALL) * dt));
      const tilt = swayTilt(this.clock, e.amp, e.phase, e.stiff);
      this.q.setFromEuler(this.e.set(tilt, e.p.yaw, tilt * 0.6));
      this.m.compose(this.v.set(e.p.x, 0, e.p.z), this.q, this.s.setScalar(e.p.scale * (this.thinning?.scaleOf(e.p) ?? 1)));
      for (const mesh of e.meshes) { mesh.setMatrixAt(e.k, this.m); mesh.instanceMatrix.needsUpdate = true; }
      if (e.amp === 0 && !e.inside) { e.active = false; this.reaching.delete(e); }
    }
  }

  private tintAt(meshes: readonly THREE.InstancedMesh[], k: number, c: Rgb): void {
    for (const mesh of meshes) {
      const a = mesh.instanceColor;
      if (!a) continue;
      a.setXYZ(k, c[0], c[1], c[2]);
      a.needsUpdate = true;
    }
  }

  /** Every thing's colour: the lift cue on what can be lifted now, and a too-big thing's yellow while it wobbles. */
  private tintDirty = true;
  private tintStep = 0;
  private paintTints(): void {
    const sim = this.sim!;
    if (this.slot.length !== sim.kind.length) return; // the models are not in yet
    const wobbling = this.yellows.size > 0;
    if (!this.tintDirty && !wobbling && !this.wobbled && this.cue !== 'pulse' && this.tintStep === sim.step) return;
    for (let i = 0; i < sim.kind.length; i++) {
      this.tintAt(this.slot[i].meshes, this.slot[i].k, liftTint(this.cue, cueMarks(sim.cls(i), sim.step), this.clock));
    }
    for (const [i, t] of this.yellows) {
      this.tintAt(this.slot[i].meshes, this.slot[i].k, tooBigTint(t));
      if (t >= YELLOW_HOLD + YELLOW_FADE || !sim.alive[i]) this.yellows.delete(i);
    }
    this.wobbled = wobbling;
    this.tintDirty = false;
    this.tintStep = sim.step;
  }
  private wobbled = false;

  /** The goal's pins (hovering over each goal thing, bobbing) or pillars (rising from it), sized by the view radius so
   * they read alike at every step; gone once the thing is lifted. */
  private placeMarks(view: number): void {
    const sim = this.sim!;
    const marks = this.marks!;
    for (let i = 0; i < sim.kind.length; i++) {
      const k = this.ringOf[i];
      if (k < 0) continue;
      if (!sim.alive[i]) {
        this.m.makeScale(0, 0, 0);
      } else if (this.goal === 'pin') {
        const size = view * PIN_SIZE;
        const bob = Math.sin(this.clock * 3 + i) * 0.12 * size;
        this.q.setFromAxisAngle(this.up, this.clock * 1.5 + i);
        this.m.compose(this.v.set(this.drawnX[i], this.drawnY[i] + this.height[i] + view * PIN_GAP + bob, this.drawnZ[i]), this.q,
          this.s.setScalar(size));
      } else if (!markFor(this.goal, sim.cls(i)) || sim.rise[i] > 0 || this.drawnY[i] > 0) {
        this.m.makeScale(0, 0, 0);
      } else if (this.goal === 'pillarA' || this.goal === 'pillarB') {
        // Fitted to the model's walls, turned with it (TOR-T12-Q77).
        const w = this.walls[i];
        this.q.setFromAxisAngle(this.up, this.yaw[i]);
        this.m.compose(this.v.set(sim.ox[i], 0.05, sim.oz[i]), this.q,
          this.s.set(w.hx * FITTED.reach, view * PILLAR_HEIGHT, w.hz * FITTED.reach));
      } else {
        const r = sim.radius(i) * 0.75;
        this.q.identity();
        this.m.compose(this.v.set(sim.ox[i], 0.05, sim.oz[i]), this.q, this.s.set(r, view * PILLAR_HEIGHT, r));
      }
      marks.setMatrixAt(k, this.m);
    }
    marks.instanceMatrix.needsUpdate = true;
  }

  /** The goal ring: a flat white ring of unit outer radius, unlit, drawn under the goal's things; above the blobs
   * (0.033), not at the ground's own height, where it striped (sheet 2's first shots). */
  private readonly ringGeo = new THREE.RingGeometry(0.82, 1, 32).rotateX(-Math.PI / 2).translate(0, 0.036, 0);
  private readonly ringMat = new THREE.MeshBasicMaterial({ color: GOAL_COLOR, transparent: true, opacity: 0.85, depthWrite: false });
  /** The pillars: today's (TOR-T12-Q71) and the fitted one with its light rising (Q77 A, Q78). */
  private readonly pillarMat = pillarMaterial(GOAL_COLOR, 0.55);
  private readonly fittedMat = pillarMaterial(GOAL_COLOR, FITTED.strength, FITTED.foot);
  /** The outline's colour and width (cue "outline"): a soft warm white, about 2 CSS pixels at the phone's size. */
  private readonly outlineMat = outlineMaterial(0xfff1c8, 0.0026);

  /** Takes what the sim did since the last frame (its drained events). */
  onEvents(events: readonly SimEvent[]): void {
    for (const e of events) {
      if (e.t === 'lift') {
        this.takes.push({ i: e.i, t: 0, x: this.drawnX[e.i], z: this.drawnZ[e.i], y: this.drawnY[e.i], s: this.drawnS[e.i], w: this.drawnW[e.i] });
        this.puffOnce(e.i); // one that went up between two frames
        this.puffs.take(this.sim!.radius(e.i) / this.sim!.beamRadius);
      } else if (e.t === 'drop') { this.drops.push({ i: e.i, t: 0 }); this.puffed[e.i] = 0; }
      else if (e.t === 'wobble') {
        this.react.strain(this.sim!, e.i, REACT.strain);
        this.yellows.set(e.i, 0);
      } else if (e.t === 'step') this.stepped = true;
      else if (e.t === 'won' || e.t === 'failed') {
        // What hangs in the air falls (TOR-T23-Q8); the thing that won the level goes in with a bigger flash.
        this.falling = new Map(this.sim!.rising.map((i) => [i, this.sim!.rise[i]]));
        if (e.t === 'won') this.puffs.win();
      }
      // The saucer met a building's walls (TOR-T20-Q8): it shakes and shows its too-big yellow, as under the beam.
      else if (e.t === 'bump') {
        this.ship.flinch();
        if (e.hit) this.bumped(e.i, e.hit);
      }
    }
  }

  /** The saucer and building i answer a hit (the thud, TOR-T23-Q7, Q15): it tips into the wall, the building shakes away, and a hard hit
   * throws dust where the hull met the wall and shakes the camera (Q13). */
  private bumped(i: number, hit: { x: number; z: number; hard: number }): void {
    const sim = this.sim!;
    this.bump.hit(hit.x, hit.z, hit.hard);
    this.react.jolt(i, hit.x, hit.z, JOLT * (0.35 + 0.65 * hit.hard));
    this.yellows.set(i, 0);
    if (hit.hard >= HARD) {
      const x = sim.x + hit.x * sim.saucerRadius;
      const z = sim.z + hit.z * sim.saucerRadius;
      this.puffs.puff(x, z, sim.saucerRadius * 1.4, sim.beamRadius, WALL_DUST, Math.min(this.grow.height, this.height[i]) * 0.6, 1.4);
    }
  }

  /** The dust and grass thing i throws up as it leaves the ground, once until it lands again (TOR-T23-Q4). */
  private puffOnce(i: number): void {
    if (this.puffed[i]) return;
    this.puffed[i] = 1;
    const x = this.drawnX[i];
    const z = this.drawnZ[i];
    this.puffs.puff(x, z, this.sim!.radius(i), this.sim!.beamRadius, groundTint(x, z, this.layout, this.palette));
  }

  resize(w: number, h: number): void {
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  /** The saucer's look (TOR-T27). */
  wearSaucer(look: SaucerLook): void { this.ship.setLook(look); }

  /** The cat's hat in the dome (TOR-T27), or none: drawn onto each cell of the poses' picture. */
  wearHat(hat: { hat: Hat; sheets: readonly HatSheet[] } | null): void {
    this.hat = hat;
    this.dressPoses();
  }

  /** The poses' picture with the hat on every cell; the cells hold the cat at an eighth of its square (hats.ts). */
  private dressPoses(): void {
    if (this.poses) this.ship.setPoses(new THREE.CanvasTexture(dressPoses(this.poses, this.hat)));
  }

  /** The dome's poses as loaded (for the looks' pictures, saucerPicture.ts); null until the models are in. */
  get posesPicture(): HTMLImageElement | null { return this.poses; }

  /** Draws a frame `dt` seconds after the last, the saucer between the last two ticks (TOR-T07-Q15). */
  frame(dt: number): void {
    const sim = this.sim;
    if (!sim) return;
    if (this.falling && !stillFalling(sim.phase)) this.falling = null;
    const sx = between(sim.px, sim.x, sim.owed);
    const sz = between(sim.pz, sim.z, sim.owed);
    const step = sim.step;
    // The size drawn: the step's, run out to from the last one's at a size step (TOR-T23-Q6).
    if (this.shownStep !== step) {
      if (this.stepped && this.shownStep > 0) this.grow.pop();
      else this.grow.set(sim.beamRadius, SAUCER_HEIGHT[step - 1]);
      this.shownStep = step;
      this.liteSwap.set(step >= MAX_STEP);
    }
    this.stepped = false;
    const zoom = between(sim.pview, sim.view, sim.owed);
    this.grow.frame(dt, sim.beamRadius, SAUCER_HEIGHT[step - 1], sx, sz, zoom);
    const beam = this.grow.beam;
    const hull = this.grow.saucer;
    this.spin += dt * 2.5;
    this.clock += dt;

    // The saucer's own motion (TOR-T23-Q1): it tips about the level axis across its lean, and bobs. The flight is what the last tick
    // really moved, so a wall levels it.
    const full = sim.speedNow / TICKS_PER_SECOND;
    this.motion.frame(dt, (sim.x - sim.px) / full, (sim.z - sim.pz) / full);
    this.bump.frame(dt);
    const lean = this.motion.lean();
    lean.x += this.bump.x;
    lean.z += this.bump.z;
    const angle = Math.hypot(lean.x, lean.z);
    this.saucer.quaternion.setFromAxisAngle(this.tip.set(lean.z, 0, -lean.x).divideScalar(angle || 1), angle);
    const hgt = this.grow.height + this.motion.up * hull;
    const belly = hgt - BELLY * 2 * hull * (this.ship.depth / S2_DEPTH);
    this.saucer.position.set(sx + this.bump.bx * hull, hgt, sz + this.bump.bz * hull);
    SEE.value.set(sx, sz, beam, hgt);
    this.saucer.scale.setScalar(hull);
    this.ship.turn.rotation.y = this.spin;
    this.ship.frame(dt, this.mood, this.eyes, lean.x);
    this.beam.frame(dt, sx, sz, beam, hgt);
    this.puffs.frame(dt, sx, hgt, sz, beam);
    this.ring.position.x = sx;
    this.ring.position.z = sz;
    // The ring blinks as a thing is in: a little wider, toward the beam's blue (TOR-T23-Q4).
    this.ring.scale.setScalar(beam * (1 + 0.08 * this.puffs.blink));
    (this.ring.material as THREE.MeshBasicMaterial).color.setHex(0xffffff).lerp(BLINK, this.puffs.blink);
    const share = step >= MAX_STEP ? 1 : sim.meter;
    this.ring.geometry.setDrawRange(0, 6 * Math.round(share * this.ringSegs));
    if (this.disc) {
      this.disc.position.x = sx;
      this.disc.position.z = sz;
      this.disc.scale.setScalar(beam);
    }
    // The saucer's blob (none in L3, where its real shadow falls).
    if (this.blobs) this.setBlob(this.blobs.count - 1, sx, sz, this.shadowPlane ? 0 : beam * 0.55);

    if (this.slot.length === sim.kind.length) this.react.frame(dt, sim, zoom, REACT);

    // Under the pull (TOR-T19-Q8): rising things between the sim's last two ticks, tipping, swaying and spinning, a
    // bigger one slower; the take shrinks into the saucer; a thing that sank back bounces once (TOR-T19-Q4).
    for (const i of this.falling ? [...this.falling.keys()] : sim.rising) {
      const r = this.falling ? this.fall(i, dt) : between(sim.prise[i], sim.rise[i], sim.owed);
      const k = 1 / (1 + 0.5 * sim.radius(i));
      this.spins[i] += dt * 6 * k * r;
      const w = this.clock * 3 * k + i;
      this.puffOnce(i);
      const tiltX = (0.22 + 0.12 * Math.sin(w)) * r;
      const tiltZ = 0.18 * Math.sin(w * 0.77 + 1.7) * r;
      // Sucked in (TOR-T23-Q5): its top stays under the belly, and it ends upright, tall and thin.
      const s = suckedIn(r, this.height[i], sim.radius(i), Math.hypot(tiltX, tiltZ), hgt, belly);
      this.placeAt(i, between(sim.pox[i], sim.ox[i], sim.owed), between(sim.poz[i], sim.oz[i], sim.owed), s.tall,
        s.y, this.spins[i], tiltX * s.loose, tiltZ * s.loose, false, s.wide);
    }
    this.takes = this.takes.filter((a) => {
      a.t += dt;
      const p = Math.min(1, a.t / TAKE_SECONDS);
      const left = swallowed(p, a.s);
      const y = a.y + (belly - a.y) * p;
      const tall = Math.min(a.s * left.tall, Math.max(0, belly - y) / this.height[a.i]); // its top under the belly
      this.placeAt(a.i, a.x + (sx - a.x) * p, a.z + (sz - a.z) * p, tall, y, this.spins[a.i], 0, 0, true, a.w * left.wide);
      return p < 1;
    });
    this.drops = this.drops.filter((a) => {
      a.t += dt;
      const p = Math.min(1, a.t / DROP_SECONDS);
      if (!sim.alive[a.i] || this.aloft(a.i)) return false;
      const size = Math.min(1, sim.radius(a.i));
      const bounce = Math.sin(p * Math.PI);
      this.placeAt(a.i, sim.ox[a.i], sim.oz[a.i], 1, bounce * 0.35 * size, this.spins[a.i], bounce * 0.12 * (1 - p), 0);
      if (p >= 1) {
        // Landed: the spin it picked up becomes its turn on the ground.
        this.yaw[a.i] += this.spins[a.i];
        this.react.spun[a.i] += this.spins[a.i];
        this.spins[a.i] = 0;
        this.place(a.i, 1, 0, 0);
      }
      return p < 1;
    });

    // What reacts where it stands: the rising, falling and bouncing things above carry theirs already (placeAt).
    for (const i of this.react.active) {
      if (sim.alive[i] && !this.aloft(i) && !this.drops.some((a) => a.i === i)) this.place(i, 1, 0, 0);
    }

    // The farmers' clips: lifted ones flail, those who see the saucer wave, the rest work (TOR-T14-Q1, Q6).
    CLIP_TIME.value = this.clock;
    for (const i of this.player.things) {
      if (sim.alive[i]) this.player.update(i, this.clock, this.aloft(i), this.react.near[i] === 1);
    }

    for (const [i, t] of this.yellows) this.yellows.set(i, t + dt);
    this.paintTints();
    for (const o of this.outlines) o.mesh.visible = cueMarks(o.cls, step);
    this.animateReach(sx, sz, beam, dt);

    // Camera: follows the saucer and frames the sim's view radius across the screen's narrow side; the sim eases it out
    // after a step up (TOR-T10-Q21), and it is drawn between the last two ticks like the saucer.
    if (this.marks) this.placeMarks(zoom);
    if (this.thinning) {
      this.thinning.update(zoom, this.m);
      const spot = (this.ground.material as THREE.MeshBasicMaterial).userData.spot as { value: number } | undefined;
      if (spot) spot.value = this.thin ? 1 - this.thinning.lowShare : 0;
      const dark = (this.ground.material as THREE.MeshBasicMaterial).userData.spotDark as { value: number } | undefined;
      if (dark && this.spotDark !== null) dark.value = this.spotDark;
    }
    const vHalf = THREE.MathUtils.degToRad(FOV / 2);
    const hHalf = Math.atan(Math.tan(vHalf) * this.camera.aspect);
    const dist = zoom / Math.tan(Math.min(vHalf, hHalf));
    const pitch = THREE.MathUtils.degToRad(PITCH);
    // A hard bump shakes it (TOR-T23-Q13): the whole picture shifts, the saucer stays where it is on the ground.
    const cx = sx + this.bump.sx * zoom;
    const cz = sz + this.bump.sz * zoom;
    this.camera.position.set(cx, Math.sin(pitch) * dist, cz + Math.cos(pitch) * dist);
    this.camera.lookAt(cx, 0, cz);
    this.day.frame(dist);
    if (this.shadowPlane) {
      // The shadow box: centred on the saucer, wide enough for its shadow at this height (L3).
      const reach = beam * 1.2 + hgt;
      const sun = this.day.sun;
      sun.target.position.set(sx, 0, sz);
      sun.position.copy(this.day.dir).multiplyScalar(hgt + 40).add(sun.target.position);
      const cam = sun.shadow.camera;
      cam.left = cam.bottom = -reach;
      cam.right = cam.top = reach;
      cam.near = 1;
      cam.far = hgt + 80;
      cam.updateProjectionMatrix();
      this.shadowPlane.position.x = sx;
      this.shadowPlane.position.z = sz;
      this.shadowPlane.scale.set(reach * 3, 1, reach * 3);
    }

    if (this.hide.size) this.hideLayers();
    this.cullThings();
    this.gpuTimer?.begin();
    this.renderer.render(this.scene, this.camera);
    this.gpuTimer?.end();
  }

  /** Leaves out what `&hide=` names (layers.ts), set again each frame, since a level's build makes its meshes anew. */
  private hideLayers(): void {
    const h = this.hide;
    this.ground.visible = !h.has('ground');
    this.outside.visible = !h.has('outside');
    for (const m of this.scenery) m.visible = !h.has('scenery');
    for (const m of this.drawn) m.visible = !h.has('things');
    for (const m of this.casts) m.visible = !h.has('moving');
    this.saucer.visible = this.beam.group.visible = !h.has('saucer');
  }

  /** Leaves out the things off screen (`&cull=`, cull.ts): under `list` packs each model's instances in view. */
  private cullThings(): void {
    if (this.cull === 'whole') return;
    this.camera.updateMatrixWorld();
    this.frustum.setFromProjectionMatrix(this.viewProj.multiplyMatrices(this.camera.projectionMatrix, this.camera.matrixWorldInverse));
    const slope = this.day.slope.length();
    for (const p of this.packs) p.pack(this.frustum, slope);
  }

  /** Whether thing i is off the ground now: rising, or falling after the level's end. */
  private aloft(i: number): boolean { return this.falling ? this.falling.has(i) : this.sim!.rise[i] > 0; }

  /** How far up thing i still is, `dt` later, the level over: it falls as fast as out of the beam, and lands with its bounce. */
  private fall(i: number, dt: number): number {
    const sim = this.sim!;
    const r = Math.max(0, this.falling!.get(i)! - (dt * sim.tuning.pull.fall) / Math.max(0.1, sim.riseTime(i)));
    if (r > 0) this.falling!.set(i, r);
    else { this.falling!.delete(i); this.drops.push({ i, t: 0 }); }
    return r;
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

  /** Sets blob slot k: a shadow of radius r at (x, z), lengthened away from the sun by the look's stretch. */
  private setBlob(k: number, x: number, z: number, r: number): void {
    const blobs = this.blobs!;
    const stretch = this.look.blobs?.stretch ?? 1;
    // Away from the sun on the ground, and the turn that lays the blob's long side (x) along it.
    const ax = -this.day.dir.x;
    const az = -this.day.dir.z;
    const len = Math.hypot(ax, az) || 1;
    const off = r * (stretch - 1) * 0.6;
    this.q.setFromAxisAngle(this.up, Math.atan2(-az / len, ax / len));
    this.m.compose(this.v.set(x + (ax / len) * off, 0.033, z + (az / len) * off), this.q, this.s.set(r * stretch, 1, r));
    blobs.setMatrixAt(k, this.m);
    blobs.instanceMatrix.needsUpdate = true;
  }

  private readonly up = new THREE.Vector3(0, 1, 0);
  /** The shadows (cast.ts, TOR-T21-Q10): one mesh a model for what the beam lifts, and the picture of what never moves. */
  private casts: THREE.InstancedMesh[] = [];
  private castMat!: THREE.ShaderMaterial;
  private still: THREE.WebGLRenderTarget | null = null;

  /** Sets object i's instance where it stands: scale share, height and spin. The model is baked at its
   * footprint, so a share of 1 draws it at its kind's size. */
  private place(i: number, scale: number, y: number, spin: number): void {
    const sim = this.sim!;
    this.placeAt(i, sim.ox[i], sim.oz[i], scale, y, spin, 0, 0);
  }

  /** Sets object i's instance at a point: scale share (`wide` across, the same unless given), height, spin and tilts; `leaving` hides
   * its goal ring. */
  private placeAt(i: number, x: number, z: number, scale: number, y: number, spin: number, tiltX: number, tiltZ: number,
    leaving = false, wide = scale): void {
    const sim = this.sim!;
    const sc = Math.max(0, scale);
    const sw = Math.max(0, wide);
    this.drawnX[i] = x;
    this.drawnZ[i] = z;
    this.drawnY[i] = y;
    this.drawnS[i] = sc;
    this.drawnW[i] = sw;
    // Its reaction to the beam is laid on (react.ts): a turn, a lean over its foot and a hop, which leave its marks where they are.
    const lx = this.react.x[i];
    const lz = this.react.z[i];
    this.q.setFromEuler(this.e.set(tiltX, spin + this.yaw[i] + this.react.turn[i], tiltZ));
    const tip = Math.hypot(lx, lz);
    if (tip > 0) this.q.premultiply(this.tipQ.setFromAxisAngle(this.tip.set(lz / tip, 0, -lx / tip), tip));
    const r = sim.radius(i);
    this.m.compose(this.v.set(x + shiftOf(lx, r), y + this.react.up[i], z + shiftOf(lz, r)), this.q, this.s.set(sw, sc, sw));
    const slot = this.slot[i];
    for (const mesh of slot.meshes) {
      mesh.setMatrixAt(slot.k, this.m);
      mesh.instanceMatrix.needsUpdate = true;
    }
    if (this.blobs && this.look.blobs?.things) {
      // The blob stays on the ground under a lifted thing, shrinking as it rises (L2's height cue).
      const r = sim.radius(i) * sw * Math.max(0.3, 1 - y / 8);
      this.setBlob(i, x, z, r);
    }
    const ring = this.ringOf[i];
    if (ring >= 0 && this.rings) {
      const r = sim.radius(i) * 1.25 * (leaving || y > 0 || !ringFor(this.goal, sim.cls(i)) ? 0 : 1);
      this.q.identity();
      this.m.compose(this.v.set(x, 0, z), this.q, this.s.set(r, 1, r));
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

/** A blob shadow: black, its alpha from the look's picture (light.ts, BLOB_TEX; TOR-T15-Q2). */
function blobMaterial(opacity: number, tex: BlobTexId): THREE.MeshBasicMaterial {
  return new THREE.MeshBasicMaterial({ color: 0x000000, map: blobTexture(tex), transparent: true, opacity, depthWrite: false });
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
