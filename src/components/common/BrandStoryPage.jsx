import React from 'react';
import ArrowForwardRounded from '@mui/icons-material/ArrowForwardRounded';
import ArrowOutwardRounded from '@mui/icons-material/ArrowOutwardRounded';
import { Link } from 'react-router-dom';
import SectionHeading from './SectionHeading.jsx';
import { imageUrl } from '../../utils/imageUrl.js';

const iqfSteps = [
  { number: '01', title: 'Picked at their best', description: 'It starts with ingredients at their natural peak.' },
  { number: '02', title: 'Frozen in a flash', description: 'Individual pieces freeze quickly at -40°C.' },
  { number: '03', title: 'Easy to portion', description: 'Just the food you love, ready for whenever.' },
];

const certifications = ['FSSAI', 'ISO 22000', 'HACCP', 'GMP'];

export default function BrandStoryPage({
  heroImage,
  heroEyebrow,
  heroTitle,
  heroCopy,
  heroAction,
  storyTitle,
  storyParagraphs,
  storyAction,
  metricsEyebrow,
  metrics,
}) {
  return <main className="about-page">
    <section className={`page-hero about-hero${heroImage ? ' page-hero-custom' : ''}`}>
      <picture className={`story-hero-photo${heroImage ? ' story-hero-custom' : ''}`}>{heroImage ? <img src={heroImage} alt="" fetchPriority="high" /> : <><source type="image/avif" media="(max-width: 700px)" srcSet="/images/farm-landscape-mobile.avif" /><source type="image/avif" srcSet="/images/farm-landscape.avif" /><source media="(max-width: 700px)" srcSet="/images/farm-landscape-mobile.webp" /><img src="/images/farm-landscape.webp" alt="" fetchPriority="high" /></>}</picture>
      <div className="hero-overlay" aria-hidden="true" />
      <div className="page-hero-copy">
        <span className="eyebrow">{heroEyebrow}</span>
        <h1>{heroTitle}</h1>
        <p>{heroCopy}</p>
        <Link className="page-hero-action" to="/products">{heroAction} <span aria-hidden="true" className="inline-icon"><ArrowOutwardRounded fontSize="inherit" /></span></Link>
      </div>
    </section>

    <section className="story-section section-pad">
      <div className="story-image reveal">
        <img src={imageUrl('photo-1464226184884-fa280b87c399', 1100)} alt="Fresh vegetables gathered from the farm" loading="lazy" />
      </div>
      <div className="story-copy reveal">
        <span className="eyebrow">ROOTED IN THE GOOD STUFF</span>
        <h2>{storyTitle}</h2>
        {storyParagraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        <Link className="underlined-link" to="/products">{storyAction} <span className="inline-icon"><ArrowForwardRounded fontSize="inherit" /></span></Link>
      </div>
    </section>

    <section className="iqf-section">
      <div className="iqf-copy reveal">
        <span className="eyebrow">THE MAGIC OF IQF</span>
        <h2>Freshness, with<br />a little <em>freeze-frame.</em></h2>
        <p>Individually Quick Frozen means each piece freezes on its own, in a flash. It helps keep the colour, texture, and goodness you expect—without artificial preservatives.</p>
        <Link className="underlined-link" to="/products">Taste the difference <span className="inline-icon"><ArrowForwardRounded fontSize="inherit" /></span></Link>
      </div>
      <div className="iqf-steps">
        {iqfSteps.map(({ number, title, description }) => <div key={number} className="iqf-step reveal">
          <span>{number}</span>
          <div><h3>{title}</h3><p>{description}</p></div>
          <b className="inline-icon"><ArrowOutwardRounded fontSize="inherit" /></b>
        </div>)}
      </div>
    </section>

    <section className="metrics-section section-pad">
      <SectionHeading eyebrow={metricsEyebrow} title="A little care goes a long way." />
      <div className="metrics-grid">
        {metrics.map(({ value, label }) => <div className="metric reveal" key={label}>
          <strong>{value}</strong>
          <span>{label}</span>
        </div>)}
      </div>
    </section>

    <section className="quality-strip">
      <span>OUR PROMISE, IN EVERY PACK</span>
      <div>{certifications.map((certification) => <b key={certification}>{certification}</b>)}</div>
    </section>
  </main>;
}
