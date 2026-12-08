import { readJson } from '@nx/devkit';
import { createTreeWithEmptyWorkspace } from '@nx/devkit/testing';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { reactComponentGenerator } from './generator.ts';

test('generates a react component package', async () => {
  const tree = createTreeWithEmptyWorkspace();
  await reactComponentGenerator(tree, { name: 'mood-ring' });

  const root = 'packages/react-components/mood-ring';
  assert.equal(
    readJson(tree, `${root}/package.json`).name,
    '@sanctuary/react-mood-ring',
  );
  assert.equal(
    readJson(tree, `${root}/project.json`).name,
    '@sanctuary/react-mood-ring',
  );
  for (const file of [
    'README.md',
    'CHANGELOG.md',
    'src/index.ts',
    'src/components/MoodRing/MoodRing.tsx',
    'src/components/MoodRing/MoodRing.stories.tsx',
  ]) {
    assert.ok(tree.exists(`${root}/${file}`), file);
  }
  assert.match(
    tree.read(`${root}/src/index.ts`, 'utf-8')!,
    /export \{ MoodRing/,
  );
});

test('refuses to overwrite an existing package', async () => {
  const tree = createTreeWithEmptyWorkspace();
  await reactComponentGenerator(tree, { name: 'feeling' });
  await assert.rejects(
    reactComponentGenerator(tree, { name: 'feeling' }),
    /already exists/,
  );
});
