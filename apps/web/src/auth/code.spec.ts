import assert from 'node:assert/strict';
import { test } from 'node:test';
import { digits } from './code.ts';

test('digits keeps the first six digits of typed or pasted text', () => {
  assert.equal(digits('481 516'), '481516');
  assert.equal(digits('Your code: 481516.'), '481516');
  assert.equal(digits('4815167'), '481516');
  assert.equal(digits('abc'), '');
});
