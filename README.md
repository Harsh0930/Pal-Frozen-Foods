# Pal Frozen Foods

A responsive React experience for Pal Frozen Foods, with two distinct product worlds: Pal Fresh vegetables and Frozzo frozen snacks.

## Run locally

```sh
npm install
npm run dev
```

Create a production build with `npm run build`, or serve the generated `dist/` folder with `npm run preview`.

## What’s included

- Home, About, Pal Farms, Products, Get In Touch, Gallery, Privacy Policy, and a not-found page.
- Brand-aware product catalogue with search and category filters, and product quick views.
- Deep-linkable contact tabs, FAQ search, distributor enquiries, and careers applications with PDF and Word resume uploads.
- Responsive navigation, keyboard-accessible gallery lightbox, reduced-motion support, and scroll/micro-interactions.

Product, FAQ, career, gallery, and privacy content lives in `src/data/`; `src/App.jsx` defines the route shell.

## Project layout

- `src/pages/` contains the routed page views.
- `src/components/common/` and `src/components/products/` contain shared UI.
- `src/context/` manages the active brand; `src/data/` holds catalog and page content.
- `src/assets/brands/` contains the Pal Fresh and Frozzo logos; `public/` contains the corporate mark and other static assets.
- `public/scroll-story/` keeps the standalone scroll-story page, its scripts and styles, and its frame sequence together.
- `src/styles/global.css` contains global and responsive styling.
- `docs/` contains project reference documents and UI/UX requirements.

## Brand typography

- Pal Fresh uses Eczar for display text and Quicksand for supporting text.
- Frozzo uses bundled Altair Thin and Bold trial TTF files in `src/assets/fonts/`. Confirm web-use licensing or replace them with licensed webfonts before production use.
## Checks

Run `npm test` for email-draft encoding, route metadata, catalogue asset integrity, and scroll-story loading regressions. Run `npm run build` for the production bundle and generated route metadata. On Windows PowerShell with script execution disabled, use `npm.cmd`.

## Enquiries and applications

General enquiries go to **Contact Form 2** in Wix Forms & Submissions. Distributor enquiries go to **Request Form 1**, with business details labeled in the request description. The browser obtains its own Wix visitor token using the public Headless client ID. It displays a receipt only after Wix confirms the entry. On error it keeps the entered details available for retry.

Careers applications submit to `POST /api/applications`. The server validates one PDF, DOC or DOCX (up to 5 MB) and saves a private copy with an application reference. It checks the protected `resume` upload field on **Contact Form 3**, uploads the validated document, and submits its file ID alongside the applicant, job, experience and reference. The server needs outbound HTTPS access to www.wixapis.com and upload.wixmp.com. Wix dashboard automations control any notifications.

Confirmed Wix deliveries have a `wix-receipt.json` beside the local application. If Wix is unavailable, the local application and résumé are still received. The server logs the reference for review. For a directory missing its Wix receipt, check Contact Form 3 for that reference before recording the application manually, to avoid duplicating a submission with a lost acknowledgement.

Application files are stored outside the public site at `.data/applications/<reference>/resume.<extension>` and `application.json`. This directory is ignored by Git and is never served by the website. Authorized server operators can retrieve applications there; there is no public download or admin endpoint. Set `APPLICATIONS_DIR` in the server environment to use a private persistent storage volume. Keep backups and apply your organization's applicant-data retention policy. Document signature and format-marker checks do not fully parse documents or scan for malware.

The upload handler runs automatically with `npm run dev` and `npm run preview`. Production requires Node.js 22 or newer:

```sh
npm ci
npm run build
npm start
```

`npm start` serves the built website and upload API together on 127.0.0.1:3000. Configure `HOST`, `PORT` and `APPLICATIONS_DIR` through the process environment for your host. Use a persistent disk; an ephemeral server filesystem will lose applications on redeployment. For a separate frontend host, proxy `/api/applications` to this server. An upload will report a failure on static-only hosting rather than claim it was received.

General enquiries are saved via `/api/general-enquiries` to the `generalqueries` MySQL table. Set `MYSQL_HOST`, `MYSQL_PORT`, `MYSQL_DATABASE`, `MYSQL_USER` and `MYSQL_PASSWORD` in the Node server environment; do not expose these as Vite variables or commit credentials. The `Phone` column must permit NULL and store text (for example `VARCHAR(30)`). The MySQL host must be reachable from the Node server; 127.0.0.1 works only when MySQL is local to it. Proxy this API path to the Node server if the frontend is hosted separately. Configure per-client rate limits at the reverse proxy. A static-only deployment cannot process enquiries without a backend.

For PHP-enabled Hostinger file uploads, `dist/general-enquiry.php` provides the enquiry endpoint. PHP needs PDO MySQL and mbstring. For the `public_html/demo` layout, copy `docs/pal-enquiries-config.example.php` to `pal-enquiries-config.php` in the parent of `public_html`, provided that directory is outside every public web root. Set its password privately on the server, restrict file permissions, and never upload it to the public site or commit it. Configure host-level rate limiting for the endpoint. Verify the document root and PHP execution before deployment; a static-only host cannot execute it. This PHP endpoint covers general enquiries only, not the Node-based careers upload API.

The handler limits request size and allows ten submission attempts per remote address per 15 minutes. When using a reverse proxy, configure rate limits at that proxy for individual clients; the application deliberately does not trust arbitrary forwarded IP headers.

## Product information

The catalogue currently contains 32 products. Pack sizes, nutrition, cooking directions and shelf life are not available as structured, verified data in this repository. Product dialogs direct visitors to the pack label or team. Add verified specifications before implementing pack-size filters. The requirements document describes the broader target experience; it is not a list of implemented features.

## Production deployment

Run the Node server above to serve the complete `dist/` directory, permanent redirects for former Wix URLs, and the upload API. The build prerenders public pages with their content, metadata and structured data. It also generates `404.html`, `robots.txt`, `sitemap.xml`, `llms.txt` and `llms-full.txt`. A static-only host needs equivalent redirect rules and a separate application API.

Set `VITE_SITE_URL` in `.env.local` or the build environment to the production origin, without a path. The default is https://www.palfrozenfoods.in. Rebuild after changing this value.

Configure the host to serve real assets first, map known paths such as `/products` to `/products/index.html`, and use `/404.html` with HTTP status 404 for unknown paths. Do not rewrite every request to the homepage: that loses per-route metadata and can serve HTML for missing assets. Query strings must not change this mapping. The Vite preview server is a development verification tool, not the production hosting configuration.

For a separate Nginx frontend, proxy the upload endpoint to the Node server and serve static files as follows:

```nginx
location = /api/applications {
    client_max_body_size 6m;
    proxy_set_header Host $http_host;
    proxy_pass http://127.0.0.1:3000;
}
location / {
    try_files $uri $uri/index.html =404;
}
error_page 404 /404.html;
```

## Scroll story

The frame loader fetches a window around the current scroll position with up to four requests at once and releases completed images outside that window, retaining a visible fallback. The homepage shows a single still image for reduced-motion visitors instead of a long pinned animation. No full-sequence preload is required.
