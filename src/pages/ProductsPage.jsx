import React, { useEffect, useRef, useState } from 'react';
import ArrowDownwardRounded from '@mui/icons-material/ArrowDownwardRounded';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import AcUnitRounded from '@mui/icons-material/AcUnitRounded';
import ArrowOutwardRounded from '@mui/icons-material/ArrowOutwardRounded';
import SearchRounded from '@mui/icons-material/SearchRounded';
import CloseRounded from '@mui/icons-material/CloseRounded';
import GridViewRounded from '@mui/icons-material/GridViewRounded';
import ViewCarouselOutlined from '@mui/icons-material/ViewCarouselOutlined';
import { isBrand } from '../data/brands.js';
import { productFilters } from '../data/productFilters.js';
import { useBrand } from '../context/BrandThemeContext.jsx';
import BrandLogo from '../components/common/BrandLogo.jsx';
import BrandToggle from '../components/products/BrandToggle.jsx';
import ProductCarousel from '../components/products/ProductCarousel.jsx';
import MomoStory from '../components/products/MomoStory.jsx';
import BurgerStory from '../components/products/BurgerStory.jsx';
import '../styles/pal-fresh-hero.css';
import ProductDialog from '../components/products/ProductDialog.jsx';
import ProductTile from '../components/products/ProductTile.jsx';
import { products, productBrandInfo } from '../data/products.js';

export default function ProductsPage({ range }) {
  const { brand: themeBrand, setBrand } = useBrand();
  const brand = range || themeBrand;
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const [nameFilter, setNameFilter] = useState('all');
  const selected = products.find((item) => item.brand === brand && item.id === searchParams.get('product')) || null;
  const setSelected = (product) => {
    const next = new URLSearchParams(searchParams);
    if (product) next.set('product', product.id);
    else next.delete('product');
    setSearchParams(next, { preventScrollReset: true });
  };
  const [view, setView] = useState('carousel');
  const brandHeading = useRef(null);
  const switchedBrand = useRef(false);
  const requestedBrand = searchParams.get('brand');
  useEffect(() => {
    if (!switchedBrand.current) return;
    switchedBrand.current = false;
    brandHeading.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [range]);
  useEffect(() => {
    if (range || isBrand(requestedBrand)) {
      setBrand(range || requestedBrand);
      if (!range) navigate(`/products/${requestedBrand}`, { replace: true });
      setQuery('');
      setNameFilter('all');
    }
  }, [requestedBrand, range, navigate, setBrand]);
  const filters = productFilters[brand];
  const activeFilter = filters.find(({ id }) => id === nameFilter) || filters[0];
  const normalizedQuery = query.trim().toLowerCase();
  const listing = products.filter((item) => item.brand === brand)
    .filter((item) => item.name.toLowerCase().includes(normalizedQuery))
    .filter((item) => activeFilter.category === null || item.category === activeFilter.category);
  const switchBrand = (value) => {
    switchedBrand.current = value !== brand;
    setBrand(value);
    setQuery('');
    setNameFilter('all');
    navigate(`/products/${value}`);
  };
  return <main className={`products-page products-${brand}`}>
    {brand === 'pal-fresh' ? <section className="fresh-range-hero">
      <div className="fresh-range-inner">
        <div className="fresh-range-copy">
          <span className="fresh-range-eyebrow"><i /> FROM OUR FARMS TO YOUR FREEZER</span>
          <h1 ref={brandHeading} tabIndex={-1}>Pal Fresh.<br /><em>Ready when you are.</em></h1>
          <p>Frozen vegetables for the meals you make and the moments you share.</p>
          <a href="#catalog" className="fresh-range-action">Explore the range <span aria-hidden="true">↗</span></a>
          <div className="fresh-range-caption"><span>PAL FRESH</span><i /><span>FROZEN VEGETABLES</span></div>
        </div>
        <div className="fresh-range-art">
          <div className="fresh-range-image"><img src="/pal-fresh-products/thumbnails/Green-Peas.webp" alt="Pal Fresh frozen green peas" fetchPriority="high" /></div>
          <div className="fresh-range-label"><span>EXPLORE OUR RANGE</span><strong>Everyday goodness.</strong></div>
        </div>
      </div>
    </section> : <section className="products-hero">
      <div className="products-hero-copy"><span className="eyebrow">A GOOD PLACE TO START</span><h1 ref={brandHeading} tabIndex={-1}>{range ? <>{range === 'frozzo' ? 'Frozzo' : 'Pal Fresh'}<br /><em>{range === 'frozzo' ? 'Frozen snacks' : 'Frozen vegetables'}</em></> : <>Meet your<br /><em>new favourites.</em></>}</h1><p>Good things for the everyday, the together, and everything in between.</p><a className="products-hero-action" href="#catalog">Browse the range <span aria-hidden="true" className="inline-icon"><ArrowDownwardRounded fontSize="inherit" /></span></a></div>
      <div className="products-hero-deco"><BrandLogo brand={brand} className="products-hero-logo" /><small>{brand === 'pal-fresh' ? 'NATURE, READY WHEN YOU ARE' : 'GOOD TIMES, STRAIGHT FROM THE FREEZER'}</small></div>
    </section>}
    {brand === 'pal-fresh' && <BurgerStory />}
    {range === 'frozzo' && <MomoStory />}
    <div className="catalog" id="catalog">
      <div className="catalog-switch"><BrandToggle brand={brand} onChange={switchBrand} /><span>Two little worlds, one very good freezer.</span></div>
      <section className="catalog-intro">
        <span className="eyebrow">{productBrandInfo[brand].title}</span>
        <p>{productBrandInfo[brand].description}</p>
      </section>
      <noscript><ul>{listing.map((item) => <li key={item.id}><Link to={item.path}>{item.name}</Link> — {item.description}</li>)}</ul></noscript>
      <div className="catalog-toolbar">
        <div className="search-field"><SearchRounded aria-hidden="true" /><input aria-label="Search products" placeholder="Find your next favourite..." value={query} onChange={(event) => setQuery(event.target.value)} />{query && <button type="button" className="search-clear" aria-label="Clear product search" onClick={() => setQuery('')}><CloseRounded /></button>}</div>
        <div className="catalog-view-switch" role="group" aria-label="Catalogue layout">
          <button type="button" aria-pressed={view === 'carousel'} onClick={() => setView('carousel')}><ViewCarouselOutlined aria-hidden="true" /><span>Browse</span></button>
          <button type="button" aria-pressed={view === 'grid'} onClick={() => setView('grid')}><GridViewRounded aria-hidden="true" /><span>Grid</span></button>
        </div>
      </div>
      <div className="catalog-name-filters" role="group" aria-label="Filter products by category">
        <span>Filter by category</span>
        {filters.map((filter) => <button
          key={filter.id}
          type="button"
          className={nameFilter === filter.id ? 'filter-active' : ''}
          aria-pressed={nameFilter === filter.id}
          onClick={() => setNameFilter(filter.id)}
        >{filter.label}<span className="filter-count" aria-hidden="true">{products.filter((item) => item.brand === brand && (filter.category === null || item.category === filter.category)).length}</span></button>)}
      </div>
      <div className="catalog-result"><span role="status">{listing.length} {listing.length === 1 ? 'product' : 'products'} to discover</span>{(query || nameFilter !== 'all') && <button className="catalog-reset" onClick={() => { setQuery(''); setNameFilter('all'); }}>Reset filters</button>}</div>
      {listing.length > 0 ? (view === 'grid' ? <div className="catalog-product-grid">{listing.map((product) => <ProductTile key={product.id} product={product} onOpen={setSelected} />)}</div> : <ProductCarousel key={listing.map((item) => item.id).join('|')} dialogOpen={Boolean(selected)} expanded={activeFilter.id === 'all'} brand={brand} products={listing} onOpen={setSelected} />) : <div className="empty-results"><SearchRounded aria-hidden="true" /><h2>No matches just yet.</h2><p>Try another search to find your next favourite.</p><button className="text-link" onClick={() => { setQuery(''); setNameFilter('all'); }}>Clear filters</button></div>}
    </div>
    <section className="catalog-note"><AcUnitRounded aria-hidden="true" /><p>Looking for product or packaging details?<br /><b>Contact our team for current specifications.</b></p><Link to="/contact">Get in touch <i><ArrowOutwardRounded aria-hidden="true" /></i></Link></section>
    <ProductDialog product={selected} onClose={() => setSelected(null)} />
  </main>;
}
