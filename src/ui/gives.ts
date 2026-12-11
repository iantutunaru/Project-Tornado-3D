// What an upgrade gives, in the Upgrades screen's words (TOR-T25-Q6); pure, so it is tested without a page.
import { UPGRADE_TOP, type UpgradeId } from '../meta/economy.ts';
import { TUNING } from '../sim/tuning.ts';

const GIVES: Record<UpgradeId, (n: number) => string> = {
  startSize: (n) => `+${Math.round(n * TUNING.upgrade.startFill * 100)}%`,
  speed: (n) => `+${Math.round(n * TUNING.upgrade.speed * 100)}%`,
  time: (n) => `+${n * TUNING.upgrade.time} s`,
};

/** What an upgrade owned to level `n` gives now and at the next level. */
export function givesText(id: UpgradeId, n: number): string {
  const gives = GIVES[id];
  if (n >= UPGRADE_TOP) return gives(UPGRADE_TOP);
  return n === 0 ? `Next ${gives(1)}` : `${gives(n)}, next ${gives(n + 1)}`;
}
