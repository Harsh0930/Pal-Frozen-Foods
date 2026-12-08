import './HomeBrandSwitch.css';
import React, { useEffect, useState } from 'react';
import ArrowForwardRounded from '@mui/icons-material/ArrowForwardRounded';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import AgricultureOutlined from '@mui/icons-material/AgricultureOutlined';
import AcUnitRounded from '@mui/icons-material/AcUnitRounded';
import ArrowDownwardRounded from '@mui/icons-material/ArrowDownwardRounded';
import ArrowOutwardRounded from '@mui/icons-material/ArrowOutwardRounded';
import LocalShippingOutlined from '@mui/icons-material/LocalShippingOutlined';
import VerifiedOutlined from '@mui/icons-material/VerifiedOutlined';
import { Link } from 'react-router-dom';
import BrandLogo from '../components/common/BrandLogo.jsx';
import { faqs } from '../data/faqs.js';
import { imageUrl } from '../utils/imageUrl.js';
import ScrollStoryEmbed from '../components/home/ScrollStoryEmbed.jsx';
import BrandRibbons from '../components/home/BrandRibbons.jsx';
import DishOrbit from '../components/home/DishOrbit.jsx';
import SupplyNetwork from '../components/home/SupplyNetwork.jsx';
import JourneyExplorer from '../components/home/JourneyExplorer.jsx';
import { useBrand } from '../context/BrandThemeContext.jsx';

const facts = [
  ['2013', 'Started', 'A venture of SM Pal Group'],
  ['Haldwani', 'Home base', 'Our own freezing plant in Uttarakhand'],
  ['2 Brands', 'Pal Fresh + Frozzo', 'Vegetables and ready-to-cook snacks'],
  ['30+', 'Products', 'From shop packs to kitchen and bulk orders'],
  ['Across India', 'Depot network', 'Lucknow, Bengaluru, Dehradun, Kochi and other metro cities'],
  ['Global', 'Overseas supply', 'Handled through Pal Fresh Global Trading LLC'],
];

const journey = [
  { label: 'Grow', title: 'In the fields', frame: '001', Icon: AgricultureOutlined, description: 'Our farming partners raise vegetables to quality standards agreed before planting.' },
  { label: 'Harvest', title: 'At harvest time', frame: '076', Icon: VerifiedOutlined, description: 'Crops are picked when ready and sent to our plant without long waits.' },
  { label: 'Freeze', title: 'Inside the freezing plant', frame: '175', Icon: AcUnitRounded, description: 'At our Haldwani plant, vegetables are cleaned, cut and IQF-frozen so pieces stay loose.' },
  { label: 'Deliver', title: 'On the road', frame: '250', Icon: LocalShippingOutlined, description: 'Packs travel through our depots to shops, kitchens and distribution partners.' },
];

const reasons = [
  ['Less waste', 'Take out only what you need and keep the rest frozen.'],
  ['Less prep', 'Vegetables arrive cleaned and cut, so cooking starts at the pan.'],
  ['Steady supply', 'Planning with our farming partners helps smooth out seasonal gaps.'],
  ['Even quality', 'Uniform pieces cook the same way, time after time.'],
  ['Simple ingredients', 'Our vegetables are frozen without added preservatives or synthetic colours.'],
  ['Pack sizes that fit', 'Choose shop packs, larger kitchen packs or bulk supply.'],
];

const heroBrands = [
  {
    key: 'pal-fresh',
    name: 'Pal Fresh',
    category: 'Frozen Vegetables',
    descriptor: 'FARM TO FREEZER',
    title: 'Everyday goodness.',
    slides: [
      { image: '/images/pal-fresh-home-hero.webp', mobileImage: '/images/pal-fresh-home-hero-mobile.webp' },
      { image: imageUrl('photo-1518843875459-f738682238a6', 1800) },
    ],
    alt: 'A vibrant bowl of fresh vegetables',
  },
  {
    key: 'frozzo',
    name: 'Frozzo',
    category: 'Frozen Snacks',
    descriptor: 'READY TO COOK',
    title: 'Good times, made easy.',
    slides: [
      { image: '/images/frozzo-home-hero.webp', mobileImage: '/images/frozzo-home-hero-mobile.webp' },
      { image: imageUrl('photo-1573080496219-bb080dd4f877', 1800) },
    ],
    alt: 'Golden crispy potato snacks ready to share',
  },
];

export default function Home() {
  const { brand, setBrand } = useBrand();
  const prefersReducedMotion = useReducedMotion();
  const [heroSlideIndex, setHeroSlideIndex] = useState(0);
  const foundHeroIndex = heroBrands.findIndex((heroBrand) => heroBrand.key === brand);
  const activeHeroIndex = foundHeroIndex < 0 ? 0 : foundHeroIndex;
  const activeHero = heroBrands[activeHeroIndex];
  const activeBackground = activeHero.slides[heroSlideIndex % activeHero.slides.length];

  useEffect(() => {
    setHeroSlideIndex(0);
  }, [activeHeroIndex]);

  useEffect(() => {
    if (prefersReducedMotion) return undefined;
    const intervalId = window.setInterval(() => {
      setHeroSlideIndex((index) => (index + 1) % activeHero.slides.length);
    }, 7500);
    return () => window.clearInterval(intervalId);
  }, [activeHeroIndex, activeHero.slides.length, prefersReducedMotion]);

  return <main className="home-page">
    <section className="home-hero" aria-labelledby="home-hero-heading">
      <div className="home-hero-background" aria-hidden="true">
        <AnimatePresence initial={false}>
          <motion.div
            key={`${activeHero.key}-${heroSlideIndex}`}
            className="home-hero-background-slide"
            initial={{ opacity: 0, scale: prefersReducedMotion ? 1 : 1.035 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={prefersReducedMotion ? { duration: 0 } : {
              opacity: { duration: 1.6, ease: 'easeInOut' },
              scale: { duration: 7.5, ease: 'linear' },
            }}
          >
            <picture>
              {activeBackground.mobileImage && <>
                <source type="image/avif" media="(max-width: 600px)" srcSet={activeBackground.mobileImage.replace('.webp', '.avif')} />
                <source type="image/avif" media="(min-width: 601px)" srcSet={activeBackground.image.replace('.webp', '.avif')} />
              </>}
              {activeBackground.mobileImage && <source media="(max-width: 600px)" srcSet={activeBackground.mobileImage} />}
              <img src={activeBackground.image} alt="" fetchpriority="high" />
            </picture>
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="hero-overlay" aria-hidden="true" />
      <div className="home-hero-copy">
        <span className="eyebrow"><i /> GOOD FOOD FROM UTTARAKHAND</span>
        <h1 id="home-hero-heading">Good food.<br /><em>Ready when you are.</em></h1>
        <p>Farm-grown vegetables and feel-good snacks, frozen fresh in Uttarakhand.</p>
        <div className="home-hero-actions">
          <Link to="/products" className="button-primary">Explore the range <ArrowOutwardRounded aria-hidden="true" /></Link>
          <Link className="home-hero-partner-link" to="/contact?tab=distributor">Partner with us <span aria-hidden="true" className="inline-icon"><ArrowOutwardRounded fontSize="inherit" /></span></Link>
        </div>
        <div className="hero-range-switch" data-range={activeHero.key} role="group" aria-label="Choose a product range">
          {heroBrands.map((brand, index) => <button
            aria-pressed={activeHeroIndex === index}
            className="hero-range-choice"
            key={brand.key}
            onClick={() => setBrand(brand.key)}
            type="button"
          >
            <BrandLogo brand={brand.key} alt="" />
            <span className="hero-range-label"><strong>{brand.name}</strong><small>{brand.category}</small></span>
          </button>)}
        </div>
      </div>
    </section>

    <section className="home-facts section-pad" aria-labelledby="home-facts-heading">
      <div className="home-section-intro">
        <span className="eyebrow">A QUICK INTRODUCTION</span>
        <h2 id="home-facts-heading">Pal Frozen Foods<br />at a <em>glance.</em></h2>
      </div>
      <div className="home-facts-grid">
        {facts.map(([value, label, detail]) => <article className="home-fact reveal" key={label}>
          <strong>{value}</strong><h3>{label}</h3><p>{detail}</p>
        </article>)}
      </div>
    </section>

    <BrandRibbons />

    <ScrollStoryEmbed />

    <section className="home-journey section-pad" aria-labelledby="home-journey-heading">
      <div className="home-journey-heading">
        <span className="eyebrow">FROM THE FIELD TO YOUR FREEZER</span>
        <h2 id="home-journey-heading">How do vegetables get from our farms to your freezer?</h2>
        <p>It starts on the farm, not in the factory. We work with farming partners under contract, so we know what’s growing, when it will be ready and how it’s been looked after. That planning helps us freeze crops at their peak and keep supply steady through the year.</p>
      </div>
      <JourneyExplorer steps={journey} />
    </section>

    <DishOrbit />

    <section className="home-reasons section-pad" aria-labelledby="home-reasons-heading">
      <div className="home-section-intro">
        <span className="eyebrow">GOOD FOOD, MADE PRACTICAL</span>
        <h2 id="home-reasons-heading">Why choose<br />Pal Frozen <em>Foods?</em></h2>
        <p>Thoughtful sourcing and freezing can make everyday cooking simpler.</p>
      </div>
      <div className="home-reasons-grid">
        {reasons.map(([title, detail], index) => <article className="home-reason reveal" key={title}>
          <span>0{index + 1}</span><h3>{title}</h3><p>{detail}</p>
        </article>)}
      </div>
    </section>

    <section className="home-buyers section-pad" aria-labelledby="home-buyers-heading">
      <div className="home-section-intro">
        <span className="eyebrow">MADE FOR MORE THAN ONE KIND OF KITCHEN</span>
        <h2 id="home-buyers-heading">Who do<br />we <em>supply?</em></h2>
        <p>From a quick meal at home to a kitchen serving hundreds, we have a range for different needs.</p>
      </div>
      <div className="home-buyer-list">
        <article className="home-buyer reveal"><span>01</span><div><h3>Households and retail shelves</h3><p>Pal Fresh and Frozzo are made for everyday cooking and are sold through stores. If you’re a shopper, ask your local retailer. If you run a store, we’d love to hear from you.</p></div><Link to="/contact">Get in touch <ArrowOutwardRounded aria-hidden="true" /></Link></article>
        <article className="home-buyer reveal"><span>02</span><div><h3>Hotels, restaurants and caterers</h3><p>Institutional packs are larger and built for kitchens that cook at scale. Consistent size, texture and taste make menus easier to plan.</p></div><Link to="/contact?tab=distributor">Discuss supply <ArrowOutwardRounded aria-hidden="true" /></Link></article>
        <article className="home-buyer reveal"><span>03</span><div><h3>Distributors, wholesalers and overseas buyers</h3><p>Bulk orders move through our depots, and international enquiries are handled through Pal Fresh Global Trading LLC. We also showcased our range at Gulfood 2025 in Dubai.</p></div><Link to="/contact?tab=distributor">Start a conversation <ArrowOutwardRounded aria-hidden="true" /></Link></article>
      </div>
    </section>

    <SupplyNetwork />

    <section className="home-group section-pad" aria-labelledby="home-group-heading">
      <div className="home-group-image"><img src="/images/factory.webp" width="1536" height="1024" alt="Exterior of the Pal Frozen Foods factory in Uttarakhand" loading="lazy" /></div>
      <div className="home-group-copy">
        <span className="eyebrow">ROOTED IN UTTARAKHAND</span><h2 id="home-group-heading">Part of <em>SM Pal Group.</em></h2>
        <p>Pal Frozen Foods grew out of SM Pal Group, a Haldwani-based business group working in Uttarakhand since 1982. Food is one chapter of that story. The group also works in stone, real estate, car dealerships, healthcare and education.</p>
        <p>For a buyer, that history means you’re dealing with a supplier that plans for the long run.</p>
        <Link className="underlined-link" to="/about">More about our story <span className="inline-icon"><ArrowForwardRounded fontSize="inherit" /></span></Link>
      </div>
    </section>

    <section className="home-faqs section-pad" id="faqs" aria-labelledby="home-faq-heading">
      <div className="home-faq-heading">
        <span className="eyebrow">A FEW THINGS YOU MAY BE WONDERING</span><h2 id="home-faq-heading">Frequently asked<br /><em>questions.</em></h2>
        <Link className="underlined-link" to="/contact?tab=faq">Browse all FAQs <span className="inline-icon"><ArrowForwardRounded fontSize="inherit" /></span></Link>
      </div>
      <div className="home-faq-list">
        {faqs.map((faq, index) => <details className="home-faq-item" key={faq.question}>
          <summary id={`home-faq-question-${index}`} aria-controls={`home-faq-answer-${index}`}>
            <span className="home-faq-question">{faq.question}</span>
            <ArrowDownwardRounded aria-hidden="true" />
          </summary>
          <div className="home-faq-answer" id={`home-faq-answer-${index}`}>{faq.answer}</div>
        </details>)}
      </div>
    </section>

    <section className="home-contact section-pad" aria-labelledby="contact">
      <div className="home-contact-copy">
        <span className="eyebrow">LET’S TALK SUPPLY</span><h2 id="contact">Talk to Pal<br />Frozen Foods.</h2>
        <p>Want to stock our range, supply your kitchen or become a distribution partner? Tell us what you need, how much and where, and our team will get back to you.</p>
        <Link to="/contact" className="button-light">Send an enquiry <span className="inline-icon"><ArrowOutwardRounded fontSize="inherit" /></span></Link>
      </div>
      <div className="home-contact-address"><span className="home-contact-pin"><LocalShippingOutlined aria-hidden="true" /></span><span className="eyebrow">OUR HOME BASE</span><address>Pal Frozen Foods<br />Palam City, Devalchaur, Rampur Road<br />Haldwani - <a href="https://www.wikidata.org/wiki/Q1499" target="_blank" rel="noreferrer">Uttarakhand</a> 263139</address></div>
    </section>
  </main>;
}
