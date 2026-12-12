import React, { useCallback, useEffect, useMemo, useState } from 'react';
import ArrowBackRounded from '@mui/icons-material/ArrowBackRounded';
import ArrowDownwardRounded from '@mui/icons-material/ArrowDownwardRounded';
import ArrowForwardRounded from '@mui/icons-material/ArrowForwardRounded';
import ArrowOutwardRounded from '@mui/icons-material/ArrowOutwardRounded';
import CloseRounded from '@mui/icons-material/CloseRounded';
import { Dialog, IconButton } from '@mui/material';
import { gallery } from '../data/gallery.js';
import { imageUrl } from '../utils/imageUrl.js';
import { useBrand } from '../context/BrandThemeContext.jsx';
import './GalleryLightbox.css';

function galleryImage(item, width) {
  return item.image.startsWith('/') ? item.image : imageUrl(item.image, width);
}

export default function GalleryPage() {
  const { brand } = useBrand();
  const [filter, setFilter] = useState('All');
  const [active, setActive] = useState(null);
  const categories = useMemo(() => ['All', ...new Set(gallery.map((item) => item.category))], []);
  const items = useMemo(() => gallery
    .map((item, index) => ({ ...item, index }))
    .filter((item) => filter === 'All' || item.category === filter), [filter]);
  const selectedIndex = active ? items.findIndex((item) => item.index === active.index) : -1;
  const move = useCallback((delta) => {
    if (!items.length) return;
    const next = (selectedIndex + delta + items.length) % items.length;
    setActive(items[next]);
  }, [items, selectedIndex]);
  useEffect(() => {
    if (!active) return undefined;
    const onKey = (event) => {
      if (event.key === 'ArrowRight') move(1);
      if (event.key === 'ArrowLeft') move(-1);
      if (event.key === 'Escape') setActive(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active, move]);
  return <main className="gallery-page">
    <section className="gallery-hero">
      <div className="gallery-hero-copy">
        <span className="eyebrow"><i /> LIFE, WITH A LITTLE MORE FLAVOUR</span>
        <h1>Goodness looks<br /><em>good on you.</em></h1>
        <p>Little glimpses of where the good stuff begins—and where it takes us.</p>
        <a className="gallery-hero-link" href="#gallery-collection">Explore the collection <span className="inline-icon"><ArrowDownwardRounded fontSize="inherit" /></span></a>
      </div>
      <button className="gallery-hero-visual" type="button" aria-label={`Open photo: ${gallery[0].title}`} onClick={() => { setFilter('All'); setActive({ ...gallery[0], index: 0 }); }}>
        <picture><img src={galleryImage(gallery[0], 1000)} width="918" height="516" fetchpriority="high" alt={gallery[0].alt} /></picture>
        <span className="gallery-hero-tag"><i /> Grown with care</span>
        <div className="gallery-hero-caption"><small>FIELD NOTES · 01</small><b>{gallery[0].title}</b></div>
      </button>
    </section>
    <section className="gallery-collection" id="gallery-collection">
      <div className="gallery-collection-heading">
        <div><span className="eyebrow">THE GOOD STUFF, UP CLOSE</span><h2>A little closer.</h2></div>
        <div className="gallery-collection-count"><b>{String(items.length).padStart(2, '0')}</b><span>PHOTOS<br />IN VIEW</span></div>
      </div>
      <div className="gallery-toolbar">
        <span className="gallery-filter-label">EXPLORE BY</span>
        <div className="gallery-filters" role="group" aria-label="Filter gallery">{categories.map((item) => <button key={item} className={filter === item ? 'filter-active' : ''} aria-pressed={filter === item} onClick={() => setFilter(item)}>{item}</button>)}</div>
      </div>
      <div className="gallery-grid">{items.map((item, index) => <button className={`gallery-tile gallery-tile-${index % 5}${item.image.includes('PAL FRESH RANGE IMAGE -04.webp') ? ' gallery-tile-portrait' : ''} reveal`} key={item.index} onClick={() => setActive(item)} aria-label={`View photo: ${item.title}`}>
        <img src={galleryImage(item, 1000)} alt={item.alt || item.title} loading="lazy" /><span className="gallery-overlay"><small>{item.category}</small><b>{item.title}</b><i><ArrowOutwardRounded fontSize="inherit" /></i></span>
      </button>)}</div>
    </section>
    <Dialog aria-labelledby="gallery-dialog-title" open={Boolean(active)} onClose={() => setActive(null)} maxWidth="lg" fullWidth PaperProps={{ className: 'gallery-dialog' }}>
      {active && <div className={`lightbox lightbox-${active.category === 'Frozzo Culinary' ? 'frozzo' : active.category === 'Pal Fresh Range' ? 'pal-fresh' : brand}`}>
        <IconButton className="lightbox-close" aria-label="Close gallery image" onClick={() => setActive(null)}><CloseRounded fontSize="inherit" /></IconButton>
        <div className="lightbox-image-stage">
          <img src={galleryImage(active, 1800)} alt={active.alt || active.title} />
        </div>
        <div className="lightbox-caption">
          <span>{active.category}</span>
          <h2 id="gallery-dialog-title">{active.title}</h2>
          <div className="lightbox-controls">
            <small>{String(selectedIndex + 1).padStart(2, '0')} <span>/ {String(items.length).padStart(2, '0')}</span></small>
            <div className="lightbox-arrows">
              <button className="lightbox-nav" aria-label="Previous image" onClick={() => move(-1)}><ArrowBackRounded fontSize="inherit" /></button>
              <button className="lightbox-nav" aria-label="Next image" onClick={() => move(1)}><ArrowForwardRounded fontSize="inherit" /></button>
            </div>
          </div>
        </div>
      </div>}
    </Dialog>
  </main>;
}
