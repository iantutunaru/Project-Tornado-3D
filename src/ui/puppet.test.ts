// The puppet's springs (puppet.ts): every mood settles, and the cheer's arms are up only in the cheer. Run: npm test.
import assert from 'node:assert/strict';
import test from 'node:test';
import type { Mood } from './pilot.ts';
import { Puppet } from './puppet.ts';

test('every mood stays in bounds for a minute, at 60 frames a second and through a long frame', () => {
  for (const mood of ['idle', 'cheer', 'alarm', 'sulk'] as Mood[]) {
    const cat = new Puppet();
    cat.set(mood);
    for (let i = 0; i < 3600; i++) cat.step(i === 100 ? 0.1 : 1 / 60);
    for (const [k, v] of Object.entries(cat.at)) assert.ok(Number.isFinite(v) && Math.abs(v) < 1000, `${mood} ${k} ${v}`);
    assert.ok(cat.at.sq > 0.8 && cat.at.sq < 1.2, `${mood} ${cat.at.sq}`);
    assert.equal(cat.at.up > 0.9, mood === 'cheer');
  }
});

test('the face follows its body a moment later; a bump throws the cat and keeps its face', () => {
  const cat = new Puppet();
  cat.set('cheer');
  cat.step(0.03);
  assert.equal(cat.face, 'idle');
  cat.step(0.1);
  assert.equal(cat.face, 'cheer');
  const calm = cat.at.ant;
  cat.bump();
  cat.step(0.05);
  assert.ok(cat.at.ant > calm + 5);
  assert.equal(cat.face, 'cheer');
});
