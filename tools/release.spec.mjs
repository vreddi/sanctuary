import assert from 'node:assert/strict';
import { test } from 'node:test';
import { unbumped } from './release.mjs';

const app = (name, version) => ({
  file: `apps/${name}/package.json`,
  name,
  version,
});
const onMain = {
  'apps/food/package.json': '0.1.0',
  'apps/web/package.json': '0.1.0',
};

test('flags an affected app that kept its version, and nothing else', () => {
  const manifests = [
    app('food', '0.1.0'),
    app('web', '0.1.0'),
    app('tasks', '0.1.0'),
  ];
  assert.deepEqual(
    unbumped(manifests, ['food'], (file) => onMain[file]),
    [manifests[0]],
  );
});

test('accepts a bumped app and a new app', () => {
  assert.deepEqual(
    unbumped(
      [app('food', '0.2.0'), app('new', '0.1.0')],
      ['food', 'new'],
      (file) => onMain[file],
    ),
    [],
  );
});
