import { mkdir, readFile, writeFile, readdir } from 'node:fs/promises';
import { brotliCompressSync, constants, gzipSync } from 'node:zlib';
import { build, loadEnv } from 'vite';
import Beasties from 'beasties';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import { structuredData } from '../src/data/structuredData.js';
import { crawlerFiles } from './crawler-files.mjs';
import { defaultSiteUrl, getPageMetadata, pageMetadata } from '../src/data/pageMetadata.js';

const env = loadEnv('production', process.cwd(), 'VITE_');
const siteUrl = process.env.VITE_SITE_URL || env.VITE_SITE_URL || defaultSiteUrl;
const origin = new URL(siteUrl);
if (!['https:', 'http:'].includes(origin.protocol) || origin.pathname !== '/' || origin.search || origin.hash || origin.username || origin.password) {
  throw new Error('VITE_SITE_URL must be an HTTP(S) origin without a path, query or credentials.');
}
let template = await readFile('dist/index.html', 'utf8');
// Keep the initial HTML paint independent of the JavaScript module graph.
const stylesheet = template.match(/<link rel="stylesheet" crossorigin href="(\/assets\/[^"]+\.css)">/);
if (!stylesheet) throw new Error('Missing production stylesheet');
const optimizer = new Beasties({ path: 'dist', publicPath: '/', preload: 'media', inlineFonts: false,
  preloadFonts: false, reduceInlineStyles: false, mergeStylesheets: false, logLevel: 'warn' });
const entry = template.match(/<script type="module" crossorigin src="(\/assets\/[^"]+\.js)"><\/script>/);
if (!entry) throw new Error('Missing production entry point');
template = template.replace(entry[0], '').replace(/<link rel="modulepreload"[^>]+>/g, '')
  // Start the interactive bundle after the browser can paint the static page.
  .replace('</body>', `<script type="module">
    const start = () => import('${entry[1]}');
    if (document.visibilityState === 'hidden') start();
    else requestAnimationFrame(() => requestAnimationFrame(start));
  </script></body>`);
const renderDir = path.resolve('node_modules/.cache/pal-prerender');
await build({
  configFile: false, publicDir: false, logLevel: 'warn',
  ssr: { noExternal: [/@mui\//] },
  build: { ssr: 'scripts/render-page.jsx', outDir: renderDir,
    rollupOptions: { onwarn(warning, warn) {
      if (warning.code !== 'MODULE_LEVEL_DIRECTIVE' || !warning.message.includes('use client')) warn(warning);
    }, output: { entryFileNames: 'render.mjs', inlineDynamicImports: true } } },
});
const { renderPage } = await import(pathToFileURL(path.join(renderDir, 'render.mjs')));
const escape = (value) => value.replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
async function render(path) {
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
  const schema = structuredData(path, siteUrl);
  const hero = path === '/' ? 'pal-fresh-home-hero' :
    path === '/about' ? 'farm-landscape' : null;
  const breakpoint = path === '/' ? 600 : 700;
  const preload = path === '/pal-farms' ? '<link rel="preload" as="image" fetchpriority="high" href="/images/pal-fresh-farms-banner.webp">' : hero ? `<link rel="preload" as="image" type="image/avif" fetchpriority="high" media="(max-width: ${breakpoint}px)" href="/images/${hero}-mobile.avif">
    <link rel="preload" as="image" type="image/avif" fetchpriority="high" media="(min-width: ${breakpoint + 1}px)" href="/images/${hero}.avif">` : '';
  if (schema) tags.push(`<script type="application/ld+json" id="page-schema">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script>`);
  const content = await renderPage(path);
  // Extract styles from the rendered route without reserializing React's hydration markers.
  const brand = path.split('/')[2] === 'frozzo' ? 'frozzo' : 'pal-fresh';
  const sample = content.replace(/<style\b[^>]*>[\s\S]*?<\/style>/g, '')
    .replace(/<(header|section) class="([^"]*(?:site-header|hero)[^"]*)"/g, '<$1 data-beasties-container class="$2"');
  const optimized = await optimizer.process(`<html lang="en" data-brand="${brand}"><head>${stylesheet[0]}</head><body><div id="root">${sample}</div></body></html>`);
  const criticalHead = optimized.match(/<head>([\s\S]*?)<\/head>/)[1];
  return template.replace(stylesheet[0], () => criticalHead)
    .replace('<html lang="en">', `<html lang="en" data-brand="${brand}">`)
    .replace(/<meta name="viewport"[^>]*>/, (viewport) => viewport + preload)
    .replace('<div id="root"></div>', () => `<div id="root">${content}</div>`).replace(/<title>.*?<\/title>/s, `<title>${escape(meta.title)}</title>`)
    .replace(/<meta name="description" content="[^"]*"\s*\/>/, `<meta name="description" content="${escape(meta.description)}" />`)
    .replace('</head>', `${tags.join('\n    ')}\n  </head>`);
}
for (const path of Object.keys(pageMetadata)) {
  const directory = path === '/' ? 'dist' : `dist${path}`;
  await mkdir(directory, { recursive: true });
  await writeFile(`${directory}/index.html`, await render(path));
}
await writeFile('dist/404.html', await render('/404'));
for (const [name, content] of Object.entries(crawlerFiles(siteUrl))) {
  await writeFile(path.join('dist', name), content);
}
async function compressDirectory(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) await compressDirectory(file);
    else if (/\.(?:html|css|js|xml|txt|ttf)$/.test(entry.name)) {
      const bytes = await readFile(file);
      await Promise.all([
        writeFile(file + '.br', brotliCompressSync(bytes, { params: { [constants.BROTLI_PARAM_QUALITY]: 6 } })),
        writeFile(file + '.gz', gzipSync(bytes)),
      ]);
    }
  }
}
await compressDirectory('dist');
console.log(`Prerendered ${Object.keys(pageMetadata).length} public routes and 404.html, generated discovery files, and compressed production files.`);
