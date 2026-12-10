// What the HUD and the cards say about the client's order (the level's goal); pure, so it is tested without a page.
import { KINDS } from '../sim/kinds.ts';
import type { GoalState } from '../sim/sim.ts';

/** One goal as the bar shows it (TOR-T24-Q19, Q21, Q22). */
export interface OrderItem {
  kind: string;
  /** What is left to take; 0 shows the tick. */
  left: number;
  /** A landmark (size class 5) is one thing: its picture stands without a number. */
  landmark: boolean;
  /** Too big for the saucer yet: the padlock. */
  locked: boolean;
}

export function orderItems(goal: readonly GoalState[], step: number): OrderItem[] {
  return goal.map((g) => {
    const { id, cls } = KINDS[g.kind];
    const left = Math.max(0, g.n - g.got);
    return { kind: id, left, landmark: cls === 5, locked: left > 0 && cls > step };
  });
}

/** How much of the order is filled, 0 to 1: the mean of its goals' shares, so a landmark or a short goal weighs as much
 * as a long one. */
export function orderShare(goal: readonly GoalState[]): number {
  if (goal.length === 0) return 0;
  return goal.reduce((sum, g) => sum + Math.min(1, g.got / g.n), 0) / goal.length;
}

/** The fail card's line by the order's progress (TOR-T18-Q5, TOR-T24-Q5). */
export function failLine(share: number): string {
  if (share <= 0) return 'The order is still open. One more go?';
  return share < 0.5 ? 'Half an order is still no order. Again?' : 'So close. One more go?';
}

/** The clock from this many seconds down is drawn as a warning (TOR-T24-Q24). */
export const LOW_SECONDS = 5;

/** The dial's number: "0:09", and in the last seconds the bare second. */
export const clockText = (s: number): string =>
  s <= LOW_SECONDS ? String(s) : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
