import React, { useCallback, useEffect, useRef, useState } from 'react';
import ArrowBackRounded from '@mui/icons-material/ArrowBackRounded';
import ArrowForwardRounded from '@mui/icons-material/ArrowForwardRounded';
import ArrowOutwardRounded from '@mui/icons-material/ArrowOutwardRounded';
import PauseRounded from '@mui/icons-material/PauseRounded';
import PlayArrowRounded from '@mui/icons-material/PlayArrowRounded';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { brandNames } from '../../data/brands.js';
import './DishOrbit.css';

const dishes = [
  { image: 'corn', brand: 'pal-fresh', name: 'Sweet Corn', copy: 'Toss warm, golden kernels with lime and a pinch of chilli for a quick corn chaat.' },
  { image: 'tikki', brand: 'frozzo', name: 'Crispy Aloo Tikki', copy: 'Serve these golden potato patties with mint chutney, or tuck one into a soft bun.' },
  { image: 'peas', brand: 'pal-fresh', name: 'Green Peas', copy: 'Fold a handful into buttery rice or let the peas simmer in your favourite matar paneer.' },
  { image: 'momos', brand: 'frozzo', name: 'Veg Momos', copy: 'Bring a plate of steaming vegetable momos to the table with a bright chilli dip.' },
];

const imagePath = (dish) => `/images/dishes/${dish.image}.webp`;
const swing = {
  enter: (direction) => ({ rotate: -48 * direction, opacity: 0 }),
  rest: { rotate: 0, opacity: 1 },
  leave: (direction) => ({ rotate: 48 * direction, opacity: 0 }),
};

export default function DishOrbit() {
  const [[index, direction], setSlide] = useState([0, 1]);
  const touch = useRef(null);
  const stage = useRef(null);
  const reduced = useReducedMotion();
  const [playing, setPlaying] = useState(false);
  const [visible, setVisible] = useState(false);
  const [linkFocused, setLinkFocused] = useState(false);
  const dish = dishes[index];
  const brand = brandNames[dish.brand];
  const move = useCallback((step) => {
    setSlide(([current]) => [(current + step + dishes.length) % dishes.length, Math.sign(step)]);
  }, []);
  useEffect(() => { setPlaying(!reduced); }, [reduced]);
  useEffect(() => {
    let inView = !('IntersectionObserver' in window);
    const update = () => setVisible(inView && !document.hidden);
    const observer = inView ? null : new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      update();
    });
    observer?.observe(stage.current);
    document.addEventListener('visibilitychange', update);
    update();
    return () => { observer?.disconnect(); document.removeEventListener('visibilitychange', update); };
  }, []);
  const rotating = playing && visible && !linkFocused;
  useEffect(() => {
    if (!rotating) return;
    const timer = window.setTimeout(() => move(1), 3000);
    return () => window.clearTimeout(timer);
  }, [index, rotating, move]);
  return <section className={`dish-orbit section-pad dish-orbit-${dish.brand}`} aria-labelledby="our-range"
    onKeyDown={(event) => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        move(event.key === 'ArrowLeft' ? -1 : 1);
      }
    }}>
    <div className="orbit-copy">
      <h2 id="our-range">Meet Pal Fresh<br />and <em>Frozzo.</em></h2>
      <div aria-live={rotating ? 'off' : 'polite'} aria-atomic="true">
        <span className="eyebrow">{brand} · {dish.brand === 'frozzo' ? 'Frozen snacks' : 'Frozen vegetables'}</span>
        <h3>{dish.name}</h3>
        <p>{dish.copy}</p>
      </div>
      <Link className="orbit-link" to={`/products/${dish.brand}`} onFocus={() => setLinkFocused(true)} onBlur={() => setLinkFocused(false)}>Explore {brand} <span aria-hidden="true" className="inline-icon"><ArrowOutwardRounded fontSize="inherit" /></span></Link>
    </div>
    <div className="orbit-display">
      <div className="orbit-stage" ref={stage} onTouchStart={(event) => { touch.current = event.touches[0]; }}
        onTouchCancel={() => { touch.current = null; }}
        onTouchEnd={(event) => {
          if (!touch.current) return;
          const end = event.changedTouches[0];
          const dx = end.clientX - touch.current.clientX;
          if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(end.clientY - touch.current.clientY)) move(dx < 0 ? 1 : -1);
          touch.current = null;
        }}>
        <AnimatePresence initial={false} custom={direction}>
          <motion.img key={dish.image} className="orbit-dish" loading="lazy" src={imagePath(dish)} alt={`Serving suggestion for ${dish.name}`}
            custom={direction} variants={swing} initial="enter" animate="rest" exit="leave" draggable={false}
            transition={{ duration: reduced ? 0 : 0.55, ease: [0.22, 0.72, 0.28, 1] }} />
        </AnimatePresence>
      </div>
      <button type="button" className="orbit-playback" aria-label={playing ? 'Pause dish slideshow' : 'Play dish slideshow'} onClick={() => setPlaying((value) => !value)}>
        {playing ? <PauseRounded fontSize="inherit" /> : <PlayArrowRounded fontSize="inherit" />}
      </button>
      <div className="orbit-picker" role="group" aria-label="Choose a featured dish">
        <button type="button" className="orbit-arrow" onClick={() => move(-1)} aria-label="Previous dish"><ArrowBackRounded fontSize="inherit" /></button>
        {dishes.map((item, i) => <button type="button" className="orbit-thumb" key={item.image}
          aria-label={`${brandNames[item.brand]} ${item.name}`} aria-pressed={index === i}
          onClick={() => {
            const forward = (i - index + dishes.length) % dishes.length;
            if (forward) move(forward > dishes.length / 2 ? forward - dishes.length : forward);
          }}><img src={imagePath(item)} alt="" loading="lazy" /></button>)}
        <button type="button" className="orbit-arrow" onClick={() => move(1)} aria-label="Next dish"><ArrowForwardRounded fontSize="inherit" /></button>
      </div>
    </div>
  </section>;
}
