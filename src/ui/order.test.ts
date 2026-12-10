import { test } from 'node:test';
import assert from 'node:assert/strict';
import { kindIndex } from '../sim/kinds.ts';
import { clockText, failLine, orderItems, orderShare } from './order.ts';

test('a goal shows what is left, a padlock while it is too big, and no number on a landmark', () => {
  const goal = [{ kind: kindIndex('house'), n: 3, got: 1 }, { kind: kindIndex('cart'), n: 4, got: 4 }, { kind: kindIndex('barn'), n: 1, got: 0 }];
  assert.deepEqual(orderItems(goal, 3), [
    { kind: 'house', left: 2, landmark: false, locked: true },
    { kind: 'cart', left: 0, landmark: false, locked: false },
    { kind: 'barn', left: 1, landmark: true, locked: true },
  ]);
  assert.equal(orderItems(goal, 4)[0].locked, false); // the padlock pops off at the house's own step
});

test('a goal taken past its count is done, not negative', () => {
  assert.equal(orderItems([{ kind: kindIndex('crop'), n: 2, got: 5 }], 1)[0].left, 0);
  assert.equal(orderShare([{ kind: kindIndex('crop'), n: 2, got: 5 }]), 1);
});

test('the fail line follows the order: nothing, less than half, half or more', () => {
  const at = (a: number, b: number) => failLine(orderShare([{ kind: kindIndex('crop'), n: 12, got: a }, { kind: kindIndex('fence'), n: 8, got: b }]));
  assert.match(at(0, 0), /still open/);
  assert.match(at(11, 0), /Half an order/); // 46 %: by count alone it would read "So close"
  assert.match(at(12, 0), /So close/);
  assert.match(at(6, 4), /So close/);
});

test('the dial turns from minutes to the bare second at 5 s', () => {
  assert.equal(clockText(65), '1:05');
  assert.equal(clockText(6), '0:06');
  assert.equal(clockText(5), '5');
  assert.equal(clockText(0), '0');
});
