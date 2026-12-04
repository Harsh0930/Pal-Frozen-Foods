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
- Deep-linkable contact tabs, FAQ search, distributor enquiries, and careers email drafts.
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

The site has no submission API or database. Each form prepares a draft addressed to marketing@smpalgroup.com in the visitor's email app. Visitors must send the email themselves; the website never claims delivery. Input stays on the current form after preparing the draft. A copyable draft is available if no email handler is configured. Careers applicants attach their resume in their email app. Navigating away or reloading does not save form input.

Direct web submission and resume uploads require a deployed backend with delivery, validation, abuse protection, and an agreed retention policy. Do not replace the email flow with a success message unless a server has actually accepted the submission.

## Product information

The catalogue currently contains 32 products. Pack sizes, nutrition, cooking directions and shelf life are not available as structured, verified data in this repository. Product dialogs direct visitors to the pack label or team. Add verified specifications before implementing pack-size filters. The requirements document describes the broader target experience; it is not a list of implemented features.

## Production deployment

Deploy the complete `dist/` directory. The build creates a separate HTML entry for each known route with its own title, description, canonical URL and social metadata, plus `404.html`, `robots.txt` and `sitemap.xml`. Page content still renders in React; these HTML entries provide metadata, not full server-rendered content.

Set `VITE_SITE_URL` in `.env.local` or the build environment to the production origin, without a path. The default is https://palfrozenfoods.in, matching the existing privacy-policy content. See `.env.example`. Rebuild after changing this value.

Configure the host to serve real assets first, map known paths such as `/products` to `/products/index.html`, and use `/404.html` with HTTP status 404 for unknown paths. Do not rewrite every request to the homepage: that loses per-route metadata and can serve HTML for missing assets. Query strings must not change this mapping. The Vite preview server is a development verification tool, not the production hosting configuration.

For Nginx, a typical static configuration is:

```nginx
location / {
    try_files $uri $uri/index.html =404;
}
error_page 404 /404.html;
```

## Scroll story

The frame loader fetches a window around the current scroll position with up to four requests at once and releases completed images outside that window, retaining a visible fallback. The homepage shows a single still image for reduced-motion visitors instead of a long pinned animation. No full-sequence preload is required.
