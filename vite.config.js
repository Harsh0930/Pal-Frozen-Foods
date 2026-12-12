import { defineConfig, loadEnv } from 'vite';
import { crawlerFiles } from './scripts/crawler-files.mjs';
import { defaultSiteUrl } from './src/data/pageMetadata.js';
import react from '@vitejs/plugin-react';
import { createApplicationsHandler } from './server/applications.js';
import { createEnquiriesHandler } from './server/enquiries.js';

export default defineConfig({
  plugins: [react(), {
    name: 'career-applications',
    configureServer(server) {
      const env = loadEnv(server.config.mode, server.config.root, 'VITE_');
      const files = crawlerFiles(process.env.VITE_SITE_URL || env.VITE_SITE_URL || defaultSiteUrl);
      server.middlewares.use((req, res, next) => {
        const name = req.url.split('?')[0].slice(1);
        if (!['GET', 'HEAD'].includes(req.method) || !Object.hasOwn(files, name)) return next();
        res.setHeader('Content-Type', name.endsWith('.xml') ? 'application/xml' : 'text/plain; charset=utf-8');
        res.end(req.method === 'HEAD' ? undefined : files[name]);
      });
      server.middlewares.use(createApplicationsHandler());
      server.middlewares.use(createEnquiriesHandler());
    },
    configurePreviewServer(server) { server.middlewares.use(createApplicationsHandler()); server.middlewares.use(createEnquiriesHandler()); },
  }],
  build: {
    cssCodeSplit: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined;
          if (id.includes('/framer-motion/')) return 'motion-vendor';
          if (id.includes('/gsap/') || id.includes('/animejs/')) return 'animation-vendor';
          if (id.includes('/react-router')) return 'router-vendor';
          if (id.includes('/react/') || id.includes('/react-dom/') || id.includes('/scheduler/')) return 'react-vendor';
          return undefined;
        },
      },
    },
  },
});
