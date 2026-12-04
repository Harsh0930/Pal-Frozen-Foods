import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { defaultSiteUrl, getPageMetadata } from '../../data/pageMetadata.js';
import { structuredData } from '../../data/structuredData.js';

export default function PageMetadata() {
  const { pathname } = useLocation();
  useEffect(() => {
    const origin = import.meta.env.VITE_SITE_URL || defaultSiteUrl;
    const meta = getPageMetadata(pathname, origin);
    const schema = structuredData(pathname, origin);
    const json = document.getElementById('page-schema') || document.createElement('script');
    if (schema) {
      json.id = 'page-schema';
      json.type = 'application/ld+json';
      json.textContent = JSON.stringify(schema);
      if (!json.isConnected) document.head.appendChild(json);
    } else json.remove();
    document.title = meta.title;
    const setMeta = (attribute, name, content) => {
      let element = document.head.querySelector(`meta[${attribute}="${name}"]`);
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attribute, name);
        document.head.appendChild(element);
      }
      element.content = content;
    };
    setMeta('name', 'description', meta.description);
    setMeta('name', 'robots', meta.robots);
    setMeta('property', 'og:title', meta.title);
    setMeta('property', 'og:description', meta.description);
    setMeta('property', 'og:type', 'website');
    setMeta('property', 'og:image', meta.image);
    setMeta('name', 'twitter:card', 'summary_large_image');
    setMeta('name', 'twitter:title', meta.title);
    setMeta('name', 'twitter:description', meta.description);
    setMeta('name', 'twitter:image', meta.image);
    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (meta.canonical) {
      if (!canonical) {
        canonical = document.createElement('link');
        canonical.rel = 'canonical';
        document.head.appendChild(canonical);
      }
      canonical.href = meta.canonical;
      setMeta('property', 'og:url', meta.canonical);
    } else {
      canonical?.remove();
      document.head.querySelector('meta[property="og:url"]')?.remove();
    }
  }, [pathname]);
  return null;
}
