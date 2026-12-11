import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FALL, landing, spring, step } from './motion.ts';

test('a spring reaches its target and then reports rest', () => {
  const s = spring(0, 46, 7.5);
  s.to = 1;
  let frames = 0;
  while (step(s, 1 / 60)) assert.ok(++frames < 600, 'never settled');
  assert.ok(Math.abs(s.x - 1) < 0.01);
});

test('a dropped piece starts in the air and ends exactly at rest', () => {
  assert.equal(landing(0).lift, 8);
  assert.equal(landing(FALL).lift, 0);
  assert.ok(landing(FALL).stretch < 1, 'squashes on impact');
  assert.deepEqual(landing(FALL + 2), { lift: 0, stretch: 1, moving: false });
});
