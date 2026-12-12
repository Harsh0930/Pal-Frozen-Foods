import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApplicationsHandler } from './applications.js';
import { createEnquiriesHandler } from './enquiries.js';
import { pageMetadata } from '../src/data/pageMetadata.js';
import { contactTopics } from '../src/data/contactTopics.js';
import { isBrand } from '../src/data/brands.js';
import { legacyRoutes } from './legacyRoutes.js';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.ttf': 'font/ttf',
  '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8', '.json': 'application/json',
  '.woff2': 'font/woff2',
  '.avif': 'image/avif',
};

export function createWebsiteServer(options) {
  const applications = createApplicationsHandler(options);
  const enquiries = createEnquiriesHandler(options);
  const server = createServer((request, response) => {
    enquiries(request, response, () => applications(request, response, async () => {
      try {
        if (!['GET', 'HEAD'].includes(request.method)) {
          response.writeHead(405, { Allow: 'GET, HEAD' });
          response.end();
          return;
        }
        const url = new URL(request.url, 'http://localhost');
        const pathname = decodeURIComponent(url.pathname);
        const route = pathname.replace(/\/+$/, '') || '/';
        if (legacyRoutes.has(route)) {
          response.writeHead(301, { Location: legacyRoutes.get(route) + url.search });
          response.end();
          return;
        }
        const topic = route === '/contact' && contactTopics.find(({ id }) => id === url.searchParams.get('tab'));
        const brand = route === '/products' && url.searchParams.get('brand');
        const cleanPath = route.replace(/\/index\.html$/, '') || '/';
        if (topic || isBrand(brand) || (Object.hasOwn(pageMetadata, cleanPath) && pathname !== cleanPath)) {
          let destination = cleanPath;
          if (topic) { destination = topic.path; url.searchParams.delete('tab'); }
          if (isBrand(brand)) { destination = '/products/' + brand; url.searchParams.delete('brand'); }
          response.writeHead(301, { Location: destination + url.search });
          response.end();
          return;
        }
        const relativePath = Object.hasOwn(pageMetadata, route) ? `${route.slice(1)}/index.html` : pathname.slice(1);
        const target = path.resolve(dist, relativePath.replace(/^\//, ''));
        const relative = path.relative(dist, target);
        if (relative.startsWith('..') || path.isAbsolute(relative) || pathname.includes('\\')) {
          response.writeHead(404); response.end(); return;
        }
        let file = target;
        let status = pathname === '/404.html' ? 404 : 200;
        try {
          if (!(await stat(file)).isFile()) throw new Error('Not a file');
        } catch {
          file = path.join(dist, '404.html');
          status = 404;
        }
        let encoding;
        let content;
        if (/\.(html|css|js|xml|txt|ttf)$/.test(file)) {
          const accepted = (request.headers['accept-encoding'] || '').toLowerCase().split(',').map((token) => token.trim());
          for (const [name, suffix] of [['br', '.br'], ['gzip', '.gz']]) {
            const token = accepted.find((item) => item.split(';')[0].trim() === name);
            if (!token || /;\s*q=0(?:\.0*)?$/.test(token)) continue;
            try { content = await readFile(file + suffix); encoding = name; break; }
            catch (error) { if (error.code !== 'ENOENT') throw error; }
          }
        }
        content ??= await readFile(file);
        response.writeHead(status, {
          'Content-Type': types[path.extname(file)] || 'application/octet-stream',
          'Content-Length': content.length,
          Vary: 'Accept-Encoding',
          ...(encoding && { 'Content-Encoding': encoding }),
          'X-Content-Type-Options': 'nosniff',
          'Cache-Control': status === 200 && pathname.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache',
        });
        response.end(request.method === 'HEAD' ? undefined : content);
      } catch {
        if (!response.headersSent) response.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
        response.end('The website could not be loaded. Please try again later.');
      }
    }));
  });
  server.requestTimeout = 60000;
  server.headersTimeout = 15000;
  return server;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT || 3000);
  const host = process.env.HOST || '127.0.0.1';
  createWebsiteServer().listen(port, host, () => console.log(`Pal Frozen Foods is running at http://${host}:${port}`));
}
