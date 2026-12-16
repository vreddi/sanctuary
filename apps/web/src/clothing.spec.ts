import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  BRAND_MAX,
  IMAGE_MAX_BYTES,
  NOTES_MAX,
  brandProblem,
  clothingProblems,
} from '../convex/clothing.ts';

const tee = { name: 'Grey tee', category: 'tops', type: 'T-Shirts' } as const;
const photo = { contentType: 'image/webp', size: 1000 };

test('clothingProblems finds nothing wrong with a complete piece', () => {
  assert.deepEqual(clothingProblems(tee, photo), {});
  assert.deepEqual(
    clothingProblems(
      {
        ...tee,
        purchasePrice: 0,
        purchaseDate: '2026-02-28',
        link: 'https://shop.example/tees/grey?size=m',
        materials: [{ name: 'Cotton', percent: 60 }, { name: 'Polyester' }],
        notes: 'x'.repeat(NOTES_MAX),
      },
      { ...photo, size: IMAGE_MAX_BYTES },
    ),
    {},
  );
});

test('clothingProblems names the field that is wrong', () => {
  const wrong: [string, Partial<Parameters<typeof clothingProblems>[0]>][] = [
    ['name', { name: '  ' }],
    // A type from another category.
    ['type', { type: 'Sneakers' }],
    ['type', { type: '' }],
    ['purchasePrice', { purchasePrice: -1 }],
    ['purchasePrice', { purchasePrice: Number.NaN }],
    ['purchaseDate', { purchaseDate: 'last week' }],
    ['purchaseDate', { purchaseDate: '2026-13-01' }],
    ['link', { link: 'shop.example/tee' }],
    ['link', { link: 'javascript:alert(1)' }],
    ['link', { link: `https://shop.example/${'x'.repeat(2000)}` }],
    ['materials', { materials: [{ name: ' ', percent: 50 }] }],
    ['materials', { materials: [{ name: 'Cotton', percent: 0 }] }],
    ['materials', { materials: [{ name: 'Cotton', percent: 59.5 }] }],
    [
      'materials',
      {
        materials: [
          { name: 'Cotton', percent: 60 },
          { name: 'Polyester', percent: 41 },
        ],
      },
    ],
    ['notes', { notes: 'x'.repeat(NOTES_MAX + 1) }],
  ];
  for (const [field, bad] of wrong)
    assert.deepEqual(
      Object.keys(clothingProblems({ ...tee, ...bad }, photo)),
      [field],
      JSON.stringify(bad),
    );
});

test('clothingProblems reports every wrong field at once, and holds the photo to an image within the size limit', () => {
  assert.deepEqual(
    Object.keys(clothingProblems({ ...tee, name: '', link: 'x' }, null)),
    ['name', 'photo', 'link'],
  );
  for (const image of [
    null,
    { size: 1000 },
    { contentType: 'text/html', size: 1000 },
    { ...photo, size: IMAGE_MAX_BYTES + 1 },
  ])
    assert.ok(clothingProblems(tee, image).photo, JSON.stringify(image));
});

test('brandProblem wants a name, and an image when a logo is sent', () => {
  assert.equal(brandProblem('Acme'), undefined);
  assert.equal(brandProblem('Acme', photo), undefined);
  assert.ok(brandProblem('  '));
  assert.ok(brandProblem('x'.repeat(BRAND_MAX + 1)));
  // A logo id that storage does not know.
  assert.ok(brandProblem('Acme', null));
  assert.ok(brandProblem('Acme', { contentType: 'text/html', size: 10 }));
  assert.ok(brandProblem('Acme', { ...photo, size: IMAGE_MAX_BYTES + 1 }));
});
