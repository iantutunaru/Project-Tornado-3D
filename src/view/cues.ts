// The cues (TOR-T12-Q41, Q43) and the goal marker (TOR-T12-Q6), for sheet 3. View only: they read the sim and never
// change it.
//
// - What the beam can lift now is marked on every thing in view: a thing whose class is at most the saucer's step (the
//   sim's lift rule, sim.ts), until the last step, where everything can be lifted and the mark is dropped (TOR-T12-Q70).
//   How it is marked is sheet 3's pick, warm (TOR-T12-Q69); `&cue=` shows the others: none, warm (brighter and warmer,
//   TOR-T13-Q6), outline (a soft pale outline), pulse (warm, breathing).
// - A thing too big yet turns yellow under the beam, with the wobble the view already has (Q41 point 2).
// - Plants bend and rustle in the beam and stay; rocks do nothing (Q41 point 3).
// - A fixed prop under the beam shows a dull grey flicker, once as the beam reaches it (Q43).
// - The goal's things carry the goal marker, sheet 3's pick, `&goal=`: ring (the white ring on the ground under every goal
//   thing), pin (a white marker hovering over each), pillar (a soft column of light rising from each; TOR-T12-Q71's
//   pick, `&goal=pillar`); for the pillar sheet (TOR-T12-Q77, Q78): pillarA (fitted to the model's base, about 25% fainter, its
//   light rising from 25% at the foot to full at the top), pillarB (a flat ring under goal things of classes 1 to 3,
//   pillarA's pillar on 4 and 5).
// - A building that stops the saucer now (TOR-T20-Q5, Q6) wobbles, with the too-big yellow, when the saucer meets it (the
//   sim's `bump`). TOR-T20-Q8 flies that alone, `&wall=none`, against `&wall=ring`: a soft dark ring on the ground round
//   each building that blocks now, gone once the saucer can lift it; the bumping round picks.
//
// Colours are a thing's instance colour: 1 leaves it as drawn, under 1 dims it, and the part over 1 is added as light
// (light.ts, instanceGlow).

import { MAX_STEP } from '../sim/tuning.ts';

export type LiftCue = 'none' | 'warm' | 'outline' | 'pulse';
export type GoalMarker = 'ring' | 'pin' | 'pillar' | 'pillarA' | 'pillarB';
export type Rgb = readonly [number, number, number];

export const LIFT_CUES: readonly LiftCue[] = ['none', 'warm', 'outline', 'pulse'];
export const GOAL_MARKERS: readonly GoalMarker[] = ['ring', 'pin', 'pillar', 'pillarA', 'pillarB'];

/** The picks: warm on what can be lifted (TOR-T12-Q69, sheet 3); B, a ring under goal things of classes 1 to 3 and the
 * fitted pillar on 4 and 5 (Q89, chat 26's sheet, in place of Q71's pillar on every goal thing). */
export const DEFAULT_CUE: LiftCue = 'warm';
export const DEFAULT_GOAL: GoalMarker = 'pillarB';

/** The cue before contact (TOR-T20-Q8): none (the wobble on contact alone) or ring. Nothing until the round's pick. */
export type WallCue = 'none' | 'ring';
export const WALL_CUES: readonly WallCue[] = ['none', 'ring'];
export const DEFAULT_WALL: WallCue = 'none';

export function readWall(v: string | null): WallCue {
  return WALL_CUES.includes(v as WallCue) ? (v as WallCue) : DEFAULT_WALL;
}

/** The ring round a building's walls (`&wall=ring`): from `gap` outside the walls (the sim's, tuning.ts `kindBox`) to
 * `width` further out, its darkness `strength` at the inner edge, fading to nothing at the outer. A starting point for
 * the round: about a step 2 saucer's disc wide, as dark as the blobs. */
export const WALL_RING = { gap: 0.05, width: 0.9, strength: 0.42 };

/** Whether the wall ring shows round a thing: a building (kinds.ts) the beam cannot lift at this step, the sim's
 * `blocks` rule. */
export const ringsWall = (building: boolean, cls: number, step: number): boolean => building && !canLift(cls, step);

export function readCue(v: string | null): LiftCue {
  return LIFT_CUES.includes(v as LiftCue) ? (v as LiftCue) : DEFAULT_CUE;
}

export function readGoal(v: string | null): GoalMarker {
  return GOAL_MARKERS.includes(v as GoalMarker) ? (v as GoalMarker) : DEFAULT_GOAL;
}

/** Whether the beam lifts a thing of class `cls` at size step `step` (the sim's rule: sim.ts, `c <= this.step`). */
export const canLift = (cls: number, step: number): boolean => cls <= step;

/** Whether the lift cue marks a thing of class `cls` at step `step`: it can be lifted, and the saucer is not yet at its last
 * step, where everything can be lifted and a mark on everything says nothing (TOR-T12-Q70). */
export const cueMarks = (cls: number, step: number): boolean => canLift(cls, step) && step < MAX_STEP;

const PLAIN: Rgb = [1, 1, 1];
/** Brighter and warmer (TOR-T13-Q6): warm light added, more red than green. Chat 19's trials (level 6, step 3, once the
 * glow reached the screen): at 1.3 the farmers lose their own colours and a bucket on the sand road fades into it; about
 * 1.15 keeps them and still lifts them, set at red 1.2, green 1.14 (TOR-T12-Q69). */
export const WARM: Rgb = [1.2, 1.14, 1.0];
/** The pulse's period, seconds, and the share of WARM's lift at its low point. */
export const PULSE_SECONDS = 1.1;
export const PULSE_LOW = 0.35;

/** A thing's colour multiplier for the lift cue at `time` seconds: plain unless it can be lifted now and the cue colours
 * it (the outline cue draws a hull instead, so it leaves the colour plain). */
export function liftTint(cue: LiftCue, liftable: boolean, time: number): Rgb {
  if (!liftable || cue === 'none' || cue === 'outline') return PLAIN;
  if (cue === 'warm') return WARM;
  const k = PULSE_LOW + (1 - PULSE_LOW) * (0.5 - 0.5 * Math.cos((2 * Math.PI * time) / PULSE_SECONDS));
  return mix(PLAIN, WARM, k);
}

/** "Too big yet": yellow from the first wobble, held while the beam touches the thing (the sim wobbles it again every
 * wobbleTicks, half a second, and each wobble starts the hold again), fading back to its own colour over the hold's
 * last YELLOW_FADE seconds once the beam has left. `t` is seconds since the last wobble. */
// Chat 19, once the glow reached the screen: at 1.7 a barn turned flat lemon with no shading; at 1.35 its blue-grey roof
// went olive; 1.5 keeps the shading and still reads yellow.
export const TOO_BIG: Rgb = [1.5, 1.42, 0.55];
export const YELLOW_HOLD = 0.6;
export const YELLOW_FADE = 0.25;
export function tooBigTint(t: number): Rgb {
  if (t < 0 || t >= YELLOW_HOLD + YELLOW_FADE) return PLAIN;
  return mix(PLAIN, TOO_BIG, t <= YELLOW_HOLD ? 1 : 1 - (t - YELLOW_HOLD) / YELLOW_FADE);
}

/** The grey flicker on a fixed prop the beam reaches (Q43): FLICKER_SECONDS long, dimmed toward a cool grey in
 * FLICKER_BLINKS blinks, plain at its end. */
export const FLICKER_SECONDS = 0.55;
export const FLICKER_BLINKS = 3;
export const FLICKER_GREY: Rgb = [0.5, 0.53, 0.6];
export function flickerTint(t: number): Rgb {
  if (t < 0 || t >= FLICKER_SECONDS) return PLAIN;
  const p = t / FLICKER_SECONDS;
  const blink = 0.5 - 0.5 * Math.cos(2 * Math.PI * FLICKER_BLINKS * p);
  return mix(PLAIN, FLICKER_GREY, blink * (1 - p * 0.5));
}

/** A plant's bend in the beam, radians about its foot: `amp` (0 to 1) is how far the beam's hold has built up, `phase`
 * the plant's own, so a clump does not move as one. Trees bend less than grass (`stiff`). */
export const SWAY_RAD = 0.22;
export const SWAY_HZ = 2.2;
export function swayTilt(time: number, amp: number, phase: number, stiff: number): number {
  return SWAY_RAD * clamp01(amp) * (1 - stiff) * Math.sin(2 * Math.PI * SWAY_HZ * time + phase);
}
/** How fast the sway builds while the beam is on a plant and dies once it leaves, share a second. */
export const SWAY_RISE = 4;
export const SWAY_FALL = 1.6;

/** The pin's size and the pillar's height against the camera's view radius, so they read the same at every step. */
export const PIN_SIZE = 0.18; // chat 19: 0.11 was a speck at step 3; at 0.2 it floated up the screen past its barn
export const PIN_GAP = 0.015;
export const PILLAR_HEIGHT = 0.42;
/** The fitted pillar (TOR-T12-Q77 A, Q78): its strength, today's 0.55 about 25% fainter; its light at the foot as a share
 * of the top's; how far it reaches past the model's walls (its box's half sides, so the box's corners show a little);
 * and the largest class that gets pillarB's ring in its place. */
export const FITTED = { strength: 0.41, foot: 0.25, reach: 1.25, ringUpTo: 3 };

/** Whether goal marker `g` puts a ring (not a pillar) under a goal thing of class `cls`. */
export const ringFor = (g: GoalMarker, cls: number): boolean => g === 'ring' || (g === 'pillarB' && cls <= FITTED.ringUpTo);
/** Whether goal marker `g` raises a pillar or pin over a goal thing of class `cls`. */
export const markFor = (g: GoalMarker, cls: number): boolean => g !== 'ring' && !ringFor(g, cls);

function mix(a: Rgb, b: Rgb, k: number): Rgb {
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
}

function clamp01(v: number): number {
  return Math.min(1, Math.max(0, v));
}
