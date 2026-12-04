import React from 'react';
import { PassThrough } from 'node:stream';
import { renderToPipeableStream } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import App from '../src/App.jsx';
import SiteTheme from '../src/SiteTheme.jsx';

export function renderPage(pathname) {
  return new Promise((resolve, reject) => {
    const output = new PassThrough();
    const chunks = [];
    output.on('data', (chunk) => chunks.push(chunk));
    output.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    output.on('error', reject);
    const stream = renderToPipeableStream(
      <SiteTheme><StaticRouter location={pathname}><App /></StaticRouter></SiteTheme>,
      { onAllReady: () => stream.pipe(output), onError: reject },
    );
  });
}
