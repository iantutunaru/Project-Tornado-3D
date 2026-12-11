// When a level's card may open (TOR-T23-Q8): a win's card waits about a second while the saucer takes the last thing with its big
// flash (scene.ts, Puffs.win), so the win is seen before the card covers it; a fail's card opens at once (TOR-T23-Q21), while what
// hangs in the air drops under it. The wait counts the frames' time, so a pause holds it. View timing only: the sim has ended the level already.

/** Seconds a win's card waits: the last take's 0.15 s and the big flash with room after them, the user's pick on the phone (TOR-T23-Q8, Q20). */
export const WIN_CARD_WAIT = 1;

export class CardWait {
  private won = 0;

  /** One frame of `dt` seconds in phase `phase`: whether the level's card may open now. */
  frame(phase: string, dt: number): boolean {
    this.won = phase === 'won' ? this.won + dt : 0;
    return phase === 'failed' || (phase === 'won' && this.won >= WIN_CARD_WAIT);
  }
}
