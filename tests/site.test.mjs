import test from 'node:test';
import assert from 'node:assert/strict';
import { access } from 'node:fs/promises';
import { createEmailDraft, contactEmail } from '../src/utils/emailDraft.js';
import { getPageMetadata, pageMetadata } from '../src/data/pageMetadata.js';
import { products } from '../src/data/products.js';
import { productFilters } from '../src/data/productFilters.js';

test('email drafts preserve Unicode, line breaks and URL punctuation without adding recipients', () => {
  const draft = createEmailDraft([
    ['name', '  R&D + Foods  '], ['email', 'buyer+sales@example.com'],
    ['message', 'Résumé & prices?\nPlease send #1 = 50% stock.'], ['phone', ''],
  ], 'Enquiry & bulk? #1');
  const url = new URL(draft.url);
  assert.equal(url.protocol, 'mailto:');
  assert.equal(url.pathname, contactEmail);
  assert.equal(url.searchParams.get('subject'), 'Enquiry & bulk? #1');
  assert.equal(url.searchParams.get('body'), draft.body);
  assert.match(draft.body, /Name: R&D \+ Foods/);
  assert.match(draft.body, /Résumé & prices\?\nPlease send #1 = 50% stock\./);
  assert.doesNotMatch(draft.body, /Phone:/);
  assert.equal(url.searchParams.size, 2);
});

test('all known pages have distinct metadata and unknown paths are not indexable', () => {
  assert.equal(new Set(Object.values(pageMetadata).map(([title]) => title)).size, Object.keys(pageMetadata).length);
  for (const path of Object.keys(pageMetadata)) {
    const result = getPageMetadata(path, 'https://example.com');
    assert.equal(result.canonical, `https://example.com${path}`);
    assert.equal(result.robots, 'index, follow');
  }
  assert.equal(getPageMetadata('/products/').title, getPageMetadata('/products').title);
  for (const path of ['/missing', '/constructor', '/__proto__']) {
    assert.equal(getPageMetadata(path).canonical, null);
    assert.equal(getPageMetadata(path).robots, 'noindex, follow');
  }
});

test('every catalogue image exists and every product belongs to an available filter', async () => {
  assert.equal(new Set(products.map(({ id }) => id)).size, products.length);
  for (const product of products) {
    assert.ok(productFilters[product.brand].some(({ category }) => category === product.category), product.id);
    for (const url of [product.image, product.browseImage, product.detailImage].filter(Boolean)) {
      await access(new URL(`../public${decodeURIComponent(url)}`, import.meta.url));
    }
  }
});
