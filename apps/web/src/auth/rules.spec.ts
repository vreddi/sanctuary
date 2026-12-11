import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PASSWORD_MIN, emailProblem, passwordProblem } from './rules.ts';

test('emailProblem accepts an address and rejects anything without its shape', () => {
  assert.equal(emailProblem('ada@example.com'), undefined);
  assert.equal(emailProblem('  ada@example.com '), undefined);
  for (const bad of [
    '',
    'ada',
    'ada@',
    'ada@example',
    '@example.com',
    'a b@c.d',
  ])
    assert.ok(emailProblem(bad), `accepted "${bad}"`);
});

test('passwordProblem holds the minimum length', () => {
  assert.ok(passwordProblem(''));
  assert.ok(passwordProblem('x'.repeat(PASSWORD_MIN - 1)));
  assert.equal(passwordProblem('x'.repeat(PASSWORD_MIN)), undefined);
});
