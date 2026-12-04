import React, { useCallback, useEffect, useMemo, useState } from 'react';
import ArrowBackRounded from '@mui/icons-material/ArrowBackRounded';
import ArrowDownwardRounded from '@mui/icons-material/ArrowDownwardRounded';
import ArrowForwardRounded from '@mui/icons-material/ArrowForwardRounded';
import ArrowOutwardRounded from '@mui/icons-material/ArrowOutwardRounded';
import CloseRounded from '@mui/icons-material/CloseRounded';
import { Dialog, IconButton } from '@mui/material';
import { gallery } from '../data/gallery.js';
import { imageUrl } from '../utils/imageUrl.js';
export default function GalleryPage() {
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
        <picture><source type="image/avif" media="(max-width: 700px)" srcSet="/images/farm-landscape-mobile.avif" /><source type="image/avif" srcSet="/images/farm-landscape.avif" /><img src="/images/farm-landscape.webp" srcSet="/images/farm-landscape-mobile.webp 740w, /images/farm-landscape.webp 1600w" sizes="(max-width: 700px) 90vw, 48vw" fetchpriority="high" alt={gallery[0].title} /></picture>
        <span className="gallery-hero-tag"><i /> Grown with care</span>
        <div className="gallery-hero-caption"><small>FIELD NOTES · 01</small><b>Goodness starts in the fields</b></div>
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
      <div className="gallery-grid">{items.map((item, index) => <button className={`gallery-tile gallery-tile-${index % 5} reveal`} key={item.index} onClick={() => setActive(item)} aria-label={`View photo: ${item.title}`}>
        <img src={imageUrl(item.image, 1000)} alt={item.title} loading="lazy" /><span className="gallery-overlay"><small>{item.category}</small><b>{item.title}</b><i><ArrowOutwardRounded fontSize="inherit" /></i></span>
      </button>)}</div>
    </section>
    <Dialog aria-labelledby="gallery-dialog-title" open={Boolean(active)} onClose={() => setActive(null)} maxWidth="lg" fullWidth PaperProps={{ className: 'gallery-dialog' }}>
      {active && <div className="lightbox">
        <IconButton className="lightbox-close" aria-label="Close gallery image" onClick={() => setActive(null)}><CloseRounded fontSize="inherit" /></IconButton>
        <div className="lightbox-image-stage">
          <button className="lightbox-nav lightbox-prev" aria-label="Previous image" onClick={() => move(-1)}><ArrowBackRounded fontSize="inherit" /></button>
          <img src={imageUrl(active.image, 1800)} alt={active.title} />
          <button className="lightbox-nav lightbox-next" aria-label="Next image" onClick={() => move(1)}><ArrowForwardRounded fontSize="inherit" /></button>
        </div>
        <div className="lightbox-caption">
          <span>{active.category}</span>
          <h2 id="gallery-dialog-title">{active.title}</h2>
          <small>{String(selectedIndex + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}</small>
        </div>
      </div>}
    </Dialog>
  </main>;
}
