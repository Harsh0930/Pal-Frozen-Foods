import { contactEmail } from '../utils/emailDraft.js';
import { getPageMetadata } from './pageMetadata.js';
import { brandNames, isBrand } from './brands.js';
import { products } from './products.js';
import { faqs } from './faqs.js';

export function structuredData(pathname, origin) {
  const path = pathname.replace(/\/+$/, '') || '/';
  const meta = getPageMetadata(path, origin);
  if (!meta.canonical) return null;
  const url = (relative) => new URL(relative, origin).href;
  const org = { '@id': url('/#organization') };
  const site = { '@id': url('/#website') };
  const page = {
    '@id': meta.canonical + '#page', '@type': 'WebPage', url: meta.canonical,
    name: meta.title, description: meta.description, inLanguage: 'en', isPartOf: site, publisher: org,
  };
  const graph = [
    { ...org, '@type': 'Organization', name: 'Pal Frozen Foods', url: url('/'),
      logo: url('/pal-frozen-mark.png'), email: contactEmail, telephone: '+91 9520890048',
      address: { '@type': 'PostalAddress', streetAddress: 'Palam City, Devalchaur, Rampur Road',
        addressLocality: 'Haldwani', addressRegion: 'Uttarakhand', postalCode: '263139', addressCountry: 'IN' },
      brand: Object.values(brandNames).map((name) => ({ '@type': 'Brand', name })) },
    { ...site, '@type': 'WebSite', name: 'Pal Frozen Foods', url: url('/'), publisher: org }, page,
  ];
  const crumbs = [{ name: 'Home', path: '/' }];
  const segments = path.split('/').filter(Boolean);
  let current = '';
  for (const segment of segments) {
    current += `/${segment}`;
    const entry = getPageMetadata(current, origin);
    if (entry.canonical) {
      const itemProduct = products.find((item) => item.path === current);
      crumbs.push({ name: itemProduct?.name || (isBrand(segment) ? brandNames[segment] : current === '/products' ? 'Products' : entry.title.split(' | ')[0]), path: current });
    }
  }
  if (products.some((item) => item.path === path)) {
    page.breadcrumb = { '@id': `${meta.canonical}#breadcrumb` };
    graph.push({ '@id': `${meta.canonical}#breadcrumb`, '@type': 'BreadcrumbList',
      itemListElement: crumbs.map((crumb, index) => ({ '@type': 'ListItem', position: index + 1, name: crumb.name, item: url(crumb.path) })) });
  }
  if (path === '/about') page['@type'] = 'AboutPage';
  if (path === '/contact') page['@type'] = 'ContactPage';
  if (path === '/contact/faq') {
    page['@type'] = 'FAQPage';
    page.mainEntity = faqs.map(({ question, answer }) => ({
      '@type': 'Question', name: question, acceptedAnswer: { '@type': 'Answer', text: answer },
    }));
  }
  if (path === '/gallery') page['@type'] = 'ImageGallery';
  const brand = path.split('/')[2];
  const product = products.find((item) => item.path === path);
  if (product) {
    page.mainEntity = { '@type': 'Product', '@id': meta.canonical + '#product', name: product.name,
      description: product.description, image: meta.image, url: meta.canonical,
      brand: { '@type': 'Brand', name: brandNames[brand] }, manufacturer: org };
  } else if (path.startsWith('/products')) {
    page['@type'] = 'CollectionPage';
    if (isBrand(brand)) page.mainEntity = { '@type': 'ItemList',
      itemListElement: products.filter((p) => p.brand === brand).map((p, index) => ({
        '@type': 'ListItem', position: index + 1, name: p.name, url: url(p.path),
      })) };
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}
