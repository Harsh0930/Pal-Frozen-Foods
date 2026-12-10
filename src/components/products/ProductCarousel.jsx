import React, { useEffect, useMemo, useRef, useState } from 'react';
import ArrowBackRounded from '@mui/icons-material/ArrowBackRounded';
import ArrowForwardRounded from '@mui/icons-material/ArrowForwardRounded';
import ArrowOutwardRounded from '@mui/icons-material/ArrowOutwardRounded';
import PauseRounded from '@mui/icons-material/PauseRounded';
import PlayArrowRounded from '@mui/icons-material/PlayArrowRounded';
import { useReducedMotion } from 'framer-motion';
import { brandNames } from '../../data/brands.js';
import ProductQuickLink from './ProductQuickLink.jsx';
import { edgePath, makeGeo, pose, slatPath } from './conveyorGeometry';
import './ProductConveyor.css';

const wrap = (value, length) => ((value % length) + length) % length;
const slotCount = 6;

export default function ProductCarousel({ brand, products, onOpen, dialogOpen, expanded }) {
  const stage = useRef(null);
  const pointer = useRef(null);
  const dragged = useRef(false);
  const reduced = useReducedMotion();
  const [width, setWidth] = useState(600);
  const [visible, setVisible] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [position, setPosition] = useState(0);
  const [destination, setDestination] = useState(null);
  const count = products.length;
  const active = wrap(Math.round(position), count);
  const product = products[active];
  const geo = useMemo(() => {
    const size = expanded ? Math.min(260, width / 3.85) : Math.min(198, width / 4.3);
    return makeGeo(width, slotCount, size, .68);
  }, [width, expanded]);
  const belt = useMemo(() => edgePath(geo, geo.band * .46) + edgePath(geo, -geo.band * .46), [geo]);
  const spacing = slotCount / Math.min(slotCount, count);
  const running = count > 1 && playing && visible && !hovered && !dialogOpen;

  useEffect(() => {
    const element = stage.current;
    const resize = new ResizeObserver(([entry]) => setWidth(Math.max(1, entry.contentRect.width)));
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    resize.observe(element);
    observer.observe(element);
    return () => { resize.disconnect(); observer.disconnect(); };
  }, []);

  useEffect(() => { setPlaying(!reduced); }, [reduced]);

  useEffect(() => {
    if (destination === null && !running) return;
    let frame;
    let last = performance.now();
    function tick(now) {
      const delta = Math.min(now - last, 80);
      last = now;
      setPosition((value) => destination === null ? wrap(value + delta / 3600, count)
        : value + (destination - value) * (1 - Math.exp(-delta / 85)));
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [count, destination, running]);

  useEffect(() => {
    if (destination !== null && Math.abs(destination - position) < .008) {
      setPosition(wrap(destination, count));
      setDestination(null);
    }
  }, [count, destination, position]);

  function move(step) {
    setPlaying(false);
    const next = (destination ?? Math.round(position)) + step;
    if (reduced) setPosition(wrap(next, count));
    else setDestination(next);
  }

  function finishDrag(event) {
    if (pointer.current?.id !== event.pointerId) return;
    pointer.current = null;
    if (dragged.current && !reduced) setDestination(Math.round(position));
  }

  return <section className={expanded ? 'product-conveyor conveyor-expanded' : 'product-conveyor'} aria-roledescription="carousel" aria-label={`${brandNames[brand]} products`}
    onKeyDown={(event) => {
      if (count > 1 && ['ArrowLeft', 'ArrowRight'].includes(event.key)) {
        event.preventDefault();
        move(event.key === 'ArrowLeft' ? -1 : 1);
      }
    }}>
    <div ref={stage} className="conveyor-stage" style={{ height: geo.height }}
      onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      onPointerDown={(event) => {
        if (!event.isPrimary || event.button !== 0) return;
        dragged.current = false;
        pointer.current = { x: event.clientX, start: position, id: event.pointerId };
      }}
      onPointerMove={(event) => {
        const origin = pointer.current;
        if (!origin || origin.id !== event.pointerId || count < 2) return;
        const delta = event.clientX - origin.x;
        if (!dragged.current && Math.abs(delta) < 7) return;
        if (!dragged.current) event.currentTarget.setPointerCapture(event.pointerId);
        dragged.current = true;
        setPlaying(false);
        setDestination(null);
        setPosition(origin.start - delta / geo.pitch);
      }}
      onPointerUp={finishDrag} onPointerCancel={finishDrag}
      onPointerLeave={(event) => { if (!dragged.current) finishDrag(event); }}
      onClickCapture={(event) => { if (dragged.current && event.detail) event.stopPropagation(); }}>
      <svg viewBox={`0 0 ${geo.width} ${geo.height}`} className="conveyor-belt" aria-hidden="true">
        <path className="conveyor-rim" d={belt} fillRule="evenodd" transform={`translate(0 ${geo.side * .55})`} />
        <path d={belt} fillRule="evenodd" />
        <path className="conveyor-slats" d={slatPath(geo, position * spacing * geo.pitch)} />
      </svg>
      {products.map((item, index) => {
        const distance = wrap(index - position + count / 2, count) - count / 2;
        if (Math.abs(distance) > slotCount / 2) return null;
        const point = pose(geo, geo.s / 2 - distance * spacing * geo.pitch, 0);
        const fade = count > slotCount ? Math.min(1, (slotCount / 2 - Math.abs(distance)) * 3) : 1;
        return <button key={item.id} type="button" className="conveyor-pack" tabIndex={-1}
          aria-label={`View information about ${item.name}`} onClick={() => onOpen(item)}
          style={{ width: geo.packSize, height: geo.packSize, left: point.x, bottom: geo.height - point.y,
            transform: `translateX(-50%) scale(${point.scale})`, zIndex: Math.round(point.scale * 1000), opacity: fade }}>
          <img src={item.browseImage} loading="lazy" alt="" draggable={false} />
        </button>;
      })}
    </div>
    <div className="conveyor-footer">
      <ProductQuickLink className="conveyor-detail" onFocus={() => setPlaying(false)} product={product} onOpen={onOpen}>
        <small>{brandNames[brand]} · {active + 1} / {count}</small>
        <strong>{product.name} <span aria-hidden="true" className="inline-icon"><ArrowOutwardRounded fontSize="inherit" /></span></strong>
      </ProductQuickLink>
      {count > 1 && <div className="conveyor-controls" role="group" aria-label="Browse products">
        <button type="button" aria-label="Previous product" onClick={() => move(-1)}><ArrowBackRounded fontSize="inherit" /></button>
        <button type="button" aria-label={playing ? 'Pause conveyor' : 'Play conveyor'} onClick={() => setPlaying(!playing)}>{playing ? <PauseRounded fontSize="inherit" /> : <PlayArrowRounded fontSize="inherit" />}</button>
        <button type="button" aria-label="Next product" onClick={() => move(1)}><ArrowForwardRounded fontSize="inherit" /></button>
      </div>}
    </div>
  </section>;
}
