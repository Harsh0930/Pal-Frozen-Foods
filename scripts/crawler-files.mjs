import { pageMetadata } from '../src/data/pageMetadata.js';
import { brandNames } from '../src/data/brands.js';
import { products } from '../src/data/products.js';
import { faqs } from '../src/data/faqs.js';
import { contactEmail } from '../src/utils/emailDraft.js';

export function crawlerFiles(origin) {
  const url = (path) => new URL(path, origin).href;
  const pages = Object.entries(pageMetadata);
  const summary = faqs[0].answer;
  const directory = pages.filter(([path]) => !products.some((product) => product.path === path)).map(([path, [title, description]]) =>
    `- [${title.split(' | ')[0]}](${url(path)}): ${description}`);
  const catalogue = Object.entries(brandNames).flatMap(([brand, name]) => [
    `## ${name}`, '', `Source: ${url('/products/' + brand)}`, '',
    ...products.filter((product) => product.brand === brand).map((product) => `- [${product.name}](${url(product.path)}): ${product.description}`), '',
  ]);
  return {
    'robots.txt': `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${url('/sitemap.xml')}\n`,
    'sitemap.xml': ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...pages.map(([path]) => `  <url><loc>${url(path).replaceAll('&', '&amp;')}</loc></url>`), '</urlset>', ''].join('\n'),
    'llms.txt': ['# Pal Frozen Foods', '', '> ' + summary, '', '## Website', '', ...directory, '',
      '## Reference', '', `- [Catalogue and answers](${url('/llms-full.txt')}): Product descriptions, FAQs and contact details in plain text.`, ''].join('\n'),
    'llms-full.txt': ['# Pal Frozen Foods', '', summary, '', ...catalogue, '## Frequently asked questions', '',
      `Source: ${url('/contact/faq')}`, '', ...faqs.flatMap(({ question, answer }) => [`### ${question}`, '', answer, '']),
      '## Contact', '', `Source: ${url('/contact')}`, '', contactEmail, '+91 9520890048',
      'Palam City, Devalchaur, Rampur Road, Haldwani, Uttarakhand 263139, India', ''].join('\n'),
  };
}
