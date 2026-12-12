// The looks' ladder (TOR-T27, Done when 3): each look unlocks at its star count and not one star earlier; a win's rise unlocks
// what it crosses and nothing else; a saved pick that is locked or unknown is worn as the free look. Run: npm test.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { HATS } from '../ui/hats.ts';
import { SAUCER_LOOKS } from '../view/saucer.ts';
import { FREE, isOpen, LADDER, looksOf, newlyOpen, openLooks, unseenLooks, wornId } from './looks.ts';

test('the ladder is the one decided: hat 5, saucer 12, hat 20, saucer 28, hat 38, saucer 50', () => {
  assert.deepEqual(LADDER.map((l) => `${l.kind} ${l.id} ${l.at}`), [
    'hat straw 5', 'saucer S1-pink 12', 'hat propeller 20', 'saucer S3-sun 28', 'hat crown 38', 'saucer S4-violet 50']);
  assert.deepEqual(looksOf('saucer').map((l) => l.id), ['teal', 'S1-pink', 'S3-sun', 'S4-violet']);
  assert.deepEqual(looksOf('hat').map((l) => l.id), ['none', 'straw', 'propeller', 'crown']);
});

test('each look unlocks at its star count and not one star earlier', () => {
  for (const look of LADDER) {
    assert.equal(isOpen(look, look.at), true, `${look.id} at ${look.at}`);
    assert.equal(isOpen(look, look.at - 1), false, `${look.id} at ${look.at - 1}`);
    assert.equal(wornId(look.kind, look.id, look.at), look.id);
    assert.equal(wornId(look.kind, look.id, look.at - 1), FREE[look.kind].id);
  }
  assert.deepEqual(openLooks(0), []);
  assert.deepEqual(openLooks(60).length, 6);
});

test('a win unlocks what its stars cross, and nothing on a rise that crosses no step', () => {
  assert.deepEqual(newlyOpen(4, 5).map((l) => l.id), ['straw']);
  assert.deepEqual(newlyOpen(10, 13).map((l) => l.id), ['S1-pink']);
  assert.deepEqual(newlyOpen(5, 11), []);
  assert.deepEqual(newlyOpen(12, 12), []);
  assert.deepEqual(newlyOpen(0, 60).length, 6);
});

test('a worn id the game does not have, or of the other kind, is the free look', () => {
  assert.equal(wornId('saucer', 'S4-gold', 60), 'teal');
  assert.equal(wornId('hat', 'S1-pink', 60), 'none');
  assert.equal(wornId('hat', 42, 60), 'none');
  assert.equal(wornId('saucer', 'teal', 0), 'teal');
});

test('the open looks not yet seen carry the mark', () => {
  assert.deepEqual(unseenLooks(13, []).map((l) => l.id), ['straw', 'S1-pink']);
  assert.deepEqual(unseenLooks(13, ['straw']).map((l) => l.id), ['S1-pink']);
  assert.deepEqual(unseenLooks(4, []), []);
});

test('every look on the ladder is one the game can draw: a saucer of SAUCER_LOOKS, a hat of HATS with its picture loaded', () => {
  // A misspelt id fails without a word in the page (the saucer falls back to teal, the hat to none), so the four lists are held here.
  const pictures = readFileSync(new URL('../ui/hatPictures.ts', import.meta.url), 'utf8');
  for (const look of looksOf('saucer')) assert.ok(look.id in SAUCER_LOOKS, `saucer ${look.id}`);
  for (const look of looksOf('hat').filter((l) => l.id !== FREE.hat.id)) {
    assert.ok(look.id in HATS, `hat ${look.id}`);
    assert.match(pictures, new RegExp(`import ${look.id} from './pilot/hat_${look.id}\\.webp'`), `hat ${look.id}'s picture`);
    assert.match(pictures, new RegExp(`URLS[^\\n]*\\b${look.id}\\b`), `hat ${look.id} in URLS`);
  }
  assert.deepEqual(Object.keys(HATS).sort(), looksOf('hat').filter((l) => l.id !== FREE.hat.id).map((l) => l.id).sort());
});
