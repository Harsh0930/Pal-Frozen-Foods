import test from 'node:test';
import assert from 'node:assert/strict';
import { access } from 'node:fs/promises';
import { createEmailDraft, contactEmail } from '../src/utils/emailDraft.js';
import { getPageMetadata, pageMetadata } from '../src/data/pageMetadata.js';
import { products } from '../src/data/products.js';
import { productFilters } from '../src/data/productFilters.js';
import { crawlerFiles } from '../scripts/crawler-files.mjs';
import { structuredData } from '../src/data/structuredData.js';
import { legacyRoutes } from '../server/legacyRoutes.js';
import { faqs } from '../src/data/faqs.js';

test('crawler files, redirects and structured data resolve to the public catalogue', () => {
  const origin = 'https://example.com';
  const files = crawlerFiles(origin);
  assert.ok(files['robots.txt'].includes('Sitemap: ' + origin + '/sitemap.xml'));
  const sitemap = [...files['sitemap.xml'].matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  assert.deepEqual(sitemap, Object.keys(pageMetadata).map((path) => origin + path));
  for (const product of products) {
    assert.ok(files['llms-full.txt'].includes(origin + product.path));
    const graph = structuredData(product.path, origin)['@graph'];
    assert.equal(graph.find((item) => item.mainEntity)?.mainEntity.name, product.name);
  }
  const faqPage = structuredData('/contact/faq', origin)['@graph'].find((item) => item['@type'] === 'FAQPage');
  assert.deepEqual(faqPage.mainEntity.map((item) => item.acceptedAnswer.text), faqs.map((faq) => faq.answer));
  for (const destination of legacyRoutes.values()) {
    if (destination.startsWith('/')) assert.ok(Object.hasOwn(pageMetadata, destination), destination);
  }
});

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

test('product breadcrumbs and Pal Farms metadata use the correct destinations', () => {
  const origin = 'https://example.com';
  const product = products.find((item) => item.brand === 'frozzo');
  const graph = structuredData(product.path, origin)['@graph'];
  const breadcrumb = graph.find((item) => item['@type'] === 'BreadcrumbList');
  assert.deepEqual(breadcrumb.itemListElement.map((item) => item.item), [
    `${origin}/`, `${origin}/products`, `${origin}/products/frozzo`, `${origin}${product.path}`,
  ]);
  assert.equal(getPageMetadata('/pal-farms', origin).image, `${origin}/images/pal-fresh-farms-banner.webp`);
});
