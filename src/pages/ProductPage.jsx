import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { products } from '../data/products.js';
import { productDetails } from '../data/productDetails.js';
import { brandNames } from '../data/brands.js';
import NotFound from './NotFound.jsx';

export default function ProductPage() {
  const { brand, id } = useParams();
  const product = products.find((item) => item.id === id && item.brand === brand);
  if (!product) return <NotFound />;
  return <main className={`product-page product-dialog-${brand}`}>
    <nav className="product-breadcrumb" aria-label="Breadcrumb">
      <Link to="/">Home</Link><span aria-hidden="true">/</span><Link to="/products">Products</Link><span aria-hidden="true">/</span><Link to={`/products/${brand}`}>{brandNames[brand]}</Link><span aria-hidden="true">/</span><span aria-current="page">{product.name}</span>
    </nav>
    <section className="product-page-detail">
      <div className="dialog-photo"><picture><source media="(max-width: 700px)" srcSet={product.browseImage} />
        <img src={product.detailImage || product.image} alt={product.name} fetchPriority="high" /></picture></div>
      <div className="dialog-copy">
        <Link className="eyebrow" to={`/products/${brand}`}>{brandNames[brand]} · {brand === 'frozzo' ? 'Frozen snacks' : 'Frozen vegetables'}</Link>
        <h1>{product.name}</h1>
        <p>{product.description}</p>
        <p>For current pack sizes, ingredients and cooking directions, check the product label or contact our team.</p>
        <div className="dialog-actions"><Link className="button-primary" to="/contact/distributor">Enquire about bulk supply</Link>
          <Link className="underlined-link" to={`/products/${brand}`}>Explore {brandNames[brand]} products</Link></div>
      </div>
    </section>
    {productDetails[product.id] && <section className="product-more" aria-labelledby="product-more-title">
      <div><span className="eyebrow">MORE TO ENJOY</span><h2 id="product-more-title">{productDetails[product.id][0]}</h2></div>
      <div><p>{productDetails[product.id][1]}</p><p className="product-more-note">For preparation and storage guidance, follow the instructions on your pack.</p></div>
    </section>}
  </main>;
}
