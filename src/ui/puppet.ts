// The cat as a puppet with faces (TOR-T03-Q9): the painted cat's parts, each moved by a spring that chases its mood's
// numbers, with the eyes and the mouth swapped for each mood. The parts and their places are art/hero/pack.py's; a new
// reaction is a face and a row of POSE, a hat one more part on the head. Drawn on a 2D canvas by catView.ts.
import { drawHat, type Hat, type HatSheet } from './hats.ts';
import { SHUT, type Mood } from './pilot.ts';
import { PARTS, type PartName } from './pilot/parts.ts';

/** The cat stands on its own 1024 square with a margin of an eighth all round, for what swings out. */
export const CAT = 1024;
export const STAGE = 1280;

/** What moves: the head's height and tilt, the body's squash, the ears and antennae (degrees outward), a paw's place, turn
 * and size (the left one's; the right is its mirror), the cheer's arms (turned out, and how far up), the eyes. */
const REST = { y: 0, tilt: 0, sq: 1, ear: 0, ant: 0, px: 300, py: 770, pr: -158, ps: 0.66, arm: 0, up: 0.3, eye: 1 };
type Numbers = typeof REST;
const KEYS = Object.keys(REST) as (keyof Numbers)[];
const POSE: Record<Mood, Partial<Numbers>> = {
  idle: {},
  cheer: { y: -14, ear: -7, ant: -5, up: 1 },
  alarm: { y: 4, ear: 24, ant: -14, px: 243, py: 853, pr: 0, ps: 1, eye: 1.1 },
  sulk: { y: 14, ear: 50, ant: 34, px: 262, py: 846, pr: -284, ps: 1.06 },
};
/** Each part's spring: how hard it pulls, how fast it settles. */
const SPRING: Record<keyof Numbers, [number, number]> = {
  y: [260, 17], tilt: [170, 15], sq: [320, 16], ear: [190, 12], ant: [90, 6.5], px: [210, 21], py: [210, 21], pr: [170, 17],
  ps: [210, 22], arm: [200, 14], up: [420, 22], eye: [420, 30],
};
/** The springs' step, seconds: short enough that the stiffest never overshoots away. */
const TICK = 1 / 240;
/** The face changes this long after the body starts, inside the squash. */
const FACE_AFTER = 0.07;
/** The colour of the shadow the chin throws on the chest. */
const CHIN_SHADOW = '#8f909b';
const TAU = Math.PI * 2;
const rad = (d: number): number => (d * Math.PI) / 180;

/** A hat with its pictures (hats.ts). */
export interface WornHat { hat: Hat; sheets: readonly HatSheet[] }
/** The hat the player wears: every puppet that is not given its own shows it (the call, the cards, home, the ad). */
let worn: WornHat | null = null;
export function wearHat(hat: WornHat | null): void { worn = hat; }

/** The parts' picture, made `shrink` times smaller than packed. */
export interface Sheet { picture: CanvasImageSource; shrink: number }

export class Puppet {
  mood: Mood = 'idle';
  /** The face on show: the mood's, a moment late. */
  face: Mood = 'idle';
  /** How open the eyes are, 0 to 1 (the pilot's blink). */
  open = 1;
  /** The hat it wears, with its pictures, or none (TOR-T27); left undefined, the hat the player wears (wearHat). */
  hat: WornHat | null | undefined = undefined;
  readonly at: Numbers = { ...REST };
  private readonly v: Numbers = { ...REST };
  private t = 0;
  private life = 0;
  private hit = 9;

  constructor() { for (const k of KEYS) this.v[k] = 0; }

  set(mood: Mood): void {
    if (mood === this.mood) return;
    this.mood = mood;
    this.t = 0;
    this.v.sq -= 2.6;
  }

  /** A bump against a building: the cat is thrown about, its face stays. */
  bump(): void {
    this.hit = 0;
    this.v.tilt += 190;
    this.v.ear += 260;
    this.v.ant += 420;
    this.v.sq -= 2.2;
  }

  step(dt: number): void {
    for (let left = dt; left > 1e-6; left -= TICK) this.tick(Math.min(left, TICK));
  }

  private tick(dt: number): void {
    this.t += dt;
    this.life += dt;
    this.hit += dt;
    if (this.t > FACE_AFTER) this.face = this.mood;
    const { t, life } = this;
    const to: Numbers = { ...REST, ...POSE[this.mood] };
    if (this.mood === 'idle') {
      const breath = Math.sin(life * TAU * 0.42);
      to.y += 7 * breath;
      to.py += 5 * breath;
      to.ant += 3 * Math.sin(life * TAU * 0.42 - 1);
      to.tilt = 1.6 * Math.sin(life * TAU * 0.21);
      if (life % 3.7 < 0.12) to.ear += 16;
    } else if (this.mood === 'cheer') {
      const swing = Math.sin(t * Math.PI * 2.3);
      const hop = Math.abs(swing);
      to.y -= 46 * hop;
      to.sq = 0.965 + 0.06 * hop;
      to.tilt = 5 * swing;
      to.arm = 9 * Math.sin(t * TAU * 2.3);
      to.ant += 9 * Math.sin(t * TAU * 2.3);
      to.ear += 5 * hop;
    } else if (this.mood === 'alarm') {
      to.ear += 5 * Math.sin(t * TAU * 5);
      to.ant += 6 * Math.sin(t * TAU * 6);
      to.tilt = 3.5 * Math.sin(t * TAU * 0.9);
    } else {
      const sigh = Math.max(0, Math.sin(t * TAU * 0.36));
      to.y += 10 - 14 * sigh;
      to.py -= 8 * sigh;
      to.sq = 1 + 0.018 * sigh;
      to.tilt = -3;
      to.ear += 6 * (1 - sigh);
    }
    for (const k of KEYS) {
      const [pull, damp] = SPRING[k];
      this.v[k] += (pull * (to[k] - this.at[k]) - damp * this.v[k]) * dt;
      this.at[k] += this.v[k] * dt;
    }
  }

  /** Sideways shake, in the cat's own pixels: the alarm's tremble and a bump's jolt. */
  private shake(): number {
    const jolt = this.hit < 0.4 ? 26 * Math.exp(-this.hit * 9) * Math.sin(this.hit * TAU * 9) : 0;
    return jolt + (this.mood === 'alarm' ? 5 * Math.sin(this.t * TAU * 13) : 0);
  }

  /** Draws the cat on a square canvas `size` device pixels wide, its margin included. */
  draw(g: CanvasRenderingContext2D, size: number, sheet: Sheet): void {
    const s = this.at;
    const k = size / STAGE;
    const margin = ((STAGE - CAT) / 2) * k;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, size, size);
    g.setTransform(k, 0, 0, k, margin, margin);
    const put = (n: PartName): void => {
      const [x, y, w, h, X, Y] = PARTS[n];
      const d = sheet.shrink;
      g.drawImage(sheet.picture, x / d, y / d, w / d, h / d, X, Y, w * 2, h * 2);
    };
    /** Draws with the canvas turned and scaled round a point of the cat. */
    const round = (x: number, y: number, turn: number, sx: number, sy: number, draw: () => void): void => {
      g.save();
      g.translate(x, y);
      g.rotate(rad(turn));
      g.scale(sx, sy);
      g.translate(-x, -y);
      draw();
      g.restore();
    };
    const part = (n: PartName, x: number, y: number, turn: number): void => round(x, y, turn, 1, 1, () => put(n));
    // The whole body hops; the head's own height is what is left of it.
    const hop = Math.min(0, s.y) * 0.8;
    g.translate(this.shake(), hop);
    round(512, 960, 0, 1 / Math.sqrt(s.sq), s.sq, () => {
      const head = (draw: () => void): void => {
        g.save();
        g.translate(0, s.y - hop);
        round(512, 780, s.tilt, 1, 1, draw);
        g.restore();
      };
      const paws = (): void => {
        for (const side of [1, -1]) {
          g.save();
          if (side < 0) { g.translate(CAT, 0); g.scale(-1, 1); }
          g.translate(s.px, s.py);
          g.rotate(rad(s.pr));
          g.scale(s.ps, s.ps);
          g.translate(-243, -853);
          put('pawL');
          g.restore();
        }
      };
      head(() => {
        part('antL', 398, 262, -s.ant);
        part('antR', 622, 262, s.ant);
        part('earL', 288, 370, -s.ear);
        part('earR', 736, 370, s.ear);
      });
      const cheer = this.face === 'cheer';
      // The paws go over the face for the alarm and over the chest for the sulk, else behind the head.
      const front = !cheer && (s.pr > -22 || s.pr < -200);
      if (cheer) {
        // Between the lifted arms and the chest a gap stays open beside the chin: filled in the chin's own shadow, under the head.
        g.fillStyle = CHIN_SHADOW;
        g.beginPath();
        g.ellipse(512, 715, 265, 95, 0, 0, TAU);
        g.fill();
        put('chest');
        round(285, 842, -s.arm, 1, s.up, () => put('armL'));
        round(738, 842, s.arm, 1, s.up, () => put('armR'));
      } else {
        put('torso');
        if (!front) paws();
      }
      head(() => {
        put('head');
        this.drawFace(put, round);
        const hat = this.hat === undefined ? worn : this.hat;
        if (hat) drawHat(g, hat.hat, hat.sheets, k * Math.sqrt(s.sq));
      });
      if (front) paws();
    });
  }

  private drawFace(put: (n: PartName) => void, round: (x: number, y: number, turn: number, sx: number, sy: number, draw: () => void) => void): void {
    const face = this.face;
    if (face === 'cheer') {
      put('happyL');
      put('happyR');
      put('laugh');
      return;
    }
    const shut = this.open < SHUT;
    if (shut) {
      put('shutL');
      put('shutR');
    } else {
      const wide = face === 'alarm' ? this.at.eye : 1;
      round(365, 510, 0, wide, wide * this.open, () => put('eyeL'));
      round(658, 510, 0, wide, wide * this.open, () => put('eyeR'));
    }
    if (face === 'sulk' && !shut) { put('lidL'); put('lidR'); }
    put(face === 'alarm' ? 'gasp' : face === 'sulk' ? 'frown' : 'mouth');
  }
}
