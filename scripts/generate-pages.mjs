import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { loadEnv } from 'vite';
import { defaultSiteUrl, getPageMetadata, pageMetadata } from '../src/data/pageMetadata.js';

const env = loadEnv('production', process.cwd(), 'VITE_');
const siteUrl = process.env.VITE_SITE_URL || env.VITE_SITE_URL || defaultSiteUrl;
const origin = new URL(siteUrl);
if (!['https:', 'http:'].includes(origin.protocol) || origin.pathname !== '/' || origin.search || origin.hash || origin.username || origin.password) {
  throw new Error('VITE_SITE_URL must be an HTTP(S) origin without a path, query or credentials.');
}
const template = await readFile('dist/index.html', 'utf8');
const escape = (value) => value.replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
function render(path) {
  const meta = getPageMetadata(path, siteUrl);
  const tags = [
    `<meta name="robots" content="${meta.robots}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:title" content="${escape(meta.title)}" />`,
    `<meta property="og:description" content="${escape(meta.description)}" />`,
    `<meta property="og:image" content="${escape(meta.image)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escape(meta.title)}" />`,
    `<meta name="twitter:description" content="${escape(meta.description)}" />`,
    `<meta name="twitter:image" content="${escape(meta.image)}" />`,
    ...(meta.canonical ? [`<link rel="canonical" href="${escape(meta.canonical)}" />`, `<meta property="og:url" content="${escape(meta.canonical)}" />`] : []),
  ];
  return template.replace(/<title>.*?<\/title>/s, `<title>${escape(meta.title)}</title>`)
    .replace(/<meta name="description" content="[^"]*"\s*\/>/, `<meta name="description" content="${escape(meta.description)}" />`)
    .replace('</head>', `${tags.join('\n    ')}\n  </head>`);
}
for (const path of Object.keys(pageMetadata)) {
  const directory = path === '/' ? 'dist' : `dist${path}`;
  await mkdir(directory, { recursive: true });
  await writeFile(`${directory}/index.html`, render(path));
}
await writeFile('dist/404.html', render('/404'));
const urls = Object.keys(pageMetadata).map((path) => `  <url><loc>${escape(new URL(path, siteUrl).href)}</loc></url>`);
await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);
await writeFile('dist/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${new URL('/sitemap.xml', siteUrl).href}\n`);
console.log('Generated metadata for 7 routes, 404.html, sitemap.xml and robots.txt.');
