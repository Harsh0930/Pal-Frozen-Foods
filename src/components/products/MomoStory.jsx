import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import ArrowOutwardRounded from '@mui/icons-material/ArrowOutwardRounded';
import './MomoStory.css';

const chapters = [
  { id: 'chop', label: 'Ingredients', title: 'A little colour in every bite.', text: 'Carrots, cabbage and beans are chopped into vibrant little pieces, ready to become something delicious.', alt: 'Carrots, cabbage and green beans with chopped vegetables.' },
  { id: 'mix', label: 'Mix', title: 'Good things come together.', text: 'The vegetables meet in a stainless steel container, creating a colourful filling for every momo.', alt: 'Chopped vegetables mixed in a stainless steel container.' },
  { id: 'roll', label: 'Shape', title: 'Made for the perfect bite.', text: 'A momo machine helps shape the dough, getting it ready to hold all that vibrant vegetable filling.', alt: 'A stainless steel momo machine preparing dough.' },
  { id: 'fill', label: 'Fill', title: 'Full of vegetable goodness.', text: 'A generous spoonful of filling finds its place inside each delicate wrapper.', alt: 'Vegetable filling in the centre of a momo wrapper.' },
  { id: 'pleat', label: 'Seal', title: 'Folded with care.', text: 'Gloved hands bring the edges together, sealing the filling inside those familiar folds.', alt: 'Gloved hands folding a vegetable momo.' },
  { id: 'steam', label: 'Enjoy', title: 'A little moment of joy.', text: 'Steam rises, the aroma fills the air, and a delicious momo moment is ready to share.', alt: 'Steamed vegetable momos in an open steamer.' },
];

const clamp = (value) => Math.max(0, Math.min(1, value));
function smooth(value) {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
}
const replacements = { mix: 'mix-steel.png', roll: 'roll-machine.png', pleat: 'pleat-gloves.png' };
const art = (id, state) => `/images/momo-story/${replacements[id] || `${id}-${state}.webp`}`;

export default function MomoStory() {
  const story = useRef(null);

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const root = story.current;
    const steps = Array.from(root.querySelectorAll('.momo-step'));
    const captions = steps.map((step) => step.querySelector('.momo-caption'));
    const wide = window.matchMedia('(min-width: 850px) and (min-height: 580px)');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let near = false;
    let frame = 0;

    function paint() {
      frame = 0;
      if (!near || reduced.matches) return;
      const pinned = wide.matches;
      const boxes = (pinned ? captions : steps).map((node) => node.getBoundingClientRect());
      const line = window.innerHeight * 0.55;
      let arriving = 0;
      let crossing = 0;
      if (pinned) {
        // Move across the gap between captions; hold the illustration still while its caption is read.
        const starts = boxes.map((box) => box.top - box.height * 0.25);
        arriving = Math.max(0, starts.findLastIndex((start) => start <= line));
        const start = starts[arriving];
        const end = start + boxes[arriving].height * 0.52;
        crossing = smooth((line - start) / (end - start));
        const settle = smooth((line - end) / ((starts[arriving + 1] ?? boxes[arriving].bottom) - end));
        root.style.setProperty('--lane', arriving === 0 ? 0 : arriving % 2 ? crossing : 1 - crossing);
        root.style.setProperty('--drop', `${54 * crossing * (1 - settle)}px`);
      }
      steps.forEach((step, index) => {
        const box = boxes[index];
        const progress = ((pinned ? line : window.innerHeight * 0.72) - box.top) / box.height;
        if (pinned) {
          const opacity = index === arriving ? (index === 0 ? 1 : crossing) : index === arriving - 1 ? 1 - crossing : 0;
          step.style.setProperty('--scene-opacity', opacity);
          step.style.removeProperty('--lane');
          step.style.removeProperty('--drop');
        } else {
          const travel = smooth((window.innerHeight * 0.94 - box.top) / (window.innerHeight * 0.48));
          step.style.setProperty('--lane', index === 0 ? 0 : index % 2 ? travel : 1 - travel);
          step.style.setProperty('--drop', `${18 * travel}px`);
        }
        step.style.setProperty('--mix', smooth((progress - 0.28) / 0.38));
      });
    }
    function schedule() {
      if (near && !reduced.matches && !frame) frame = requestAnimationFrame(paint);
    }
    function configure() {
      root.dataset.layout = reduced.matches ? 'still' : wide.matches ? 'pinned' : 'flow';
      schedule();
    }
    const observer = new IntersectionObserver(([entry]) => {
      near = entry.isIntersecting;
      schedule();
    }, { rootMargin: '300px 0px' });
    observer.observe(root);
    configure();
    wide.addEventListener('change', configure);
    reduced.addEventListener('change', configure);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      wide.removeEventListener('change', configure);
      reduced.removeEventListener('change', configure);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);

  return <section className="momo-story" ref={story} aria-labelledby="momo-story-title">
    <header className="momo-heading">
      <h2 id="momo-story-title">Inside a Frozzo <em>Veg Momo.</em></h2>
      <p>From colourful vegetables to a delicious bite, discover the journey of a Frozzo Veg Momo.</p>
      <nav className="momo-nav" aria-label="Explore the momo story">
        {chapters.map((chapter, index) => <a key={chapter.id} href={`#momo-${chapter.id}`}><span>{String(index + 1).padStart(2, '0')}</span> {chapter.label}</a>)}
      </nav>
    </header>
    <ol className="momo-sequence">
      {chapters.map(({ id, title, text, alt }, index) => <li className={`momo-step momo-${id}`} key={id} style={{ '--row': index + 1 }}>
        <div className="momo-visual">
          <div className="momo-frame">
            <img className="momo-poster" src={art(id, id === 'pleat' ? 'before' : 'after')} alt={alt} width="512" height="512" loading="lazy" decoding="async" />
            <div className="momo-motion" aria-hidden="true">
              <img src={art(id, 'after')} alt="" width="512" height="512" loading="lazy" decoding="async" />
              <img className="momo-before" src={art(id, 'before')} alt="" width="512" height="512" loading="lazy" decoding="async" />
              {id === 'steam' && <span className="momo-vapour" />}
            </div>
          </div>
        </div>
        <div className="momo-caption" id={`momo-${id}`}>
          <div className="momo-step-count" aria-hidden="true"><span>{String(index + 1).padStart(2, '0')}</span><i />06</div>
          <h3>{title}</h3><p>{text}</p>
          {id === 'steam' && <Link className="momo-link" to="/products/frozzo/frozen-veg-momos">Explore Frozzo Veg Momos <ArrowOutwardRounded fontSize="small" /></Link>}
        </div>
      </li>)}
    </ol>
  </section>;
}
