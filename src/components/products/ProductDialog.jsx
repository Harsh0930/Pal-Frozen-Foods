import React from 'react';
import { Link } from 'react-router-dom';
import { Button, Dialog, DialogContent, IconButton } from '@mui/material';
import { brandNames } from '../../context/BrandThemeContext.jsx';
import { productBrandInfo } from '../../data/products.js';
export default function ProductDialog({ product, onClose }) {
  const brandInfo = product ? productBrandInfo[product.brand] : null;
  return <Dialog open={Boolean(product)} onClose={onClose} maxWidth="md" fullWidth PaperProps={{ className: `product-dialog product-dialog-${product?.brand || ''}` }}>
    {product && <DialogContent className="dialog-content">
      <IconButton className="dialog-close" aria-label="Close product details" onClick={onClose}>×</IconButton>
      <div className={`dialog-photo${product.detailImage ? '' : ' dialog-photo-overview'}`}><img src={product.detailImage || product.image} alt={product.name} /></div>
      <div className="dialog-copy">
        <span className="eyebrow">{brandInfo.title}</span>
        <h2>{product.name}</h2>
        <span className="dialog-range-label">About {brandNames[product.brand]}</span>
        <p>{brandInfo.description}</p>
        <div className="dialog-actions">
          <Link className="official-product-link" to={`/products?brand=${product.brand}`} onClick={onClose}>See all {brandNames[product.brand]} products ↗</Link>
          <Button component={Link} to="/contact?tab=distributor" variant="contained" className="button-primary" onClick={onClose}>Bulk / distributor inquiry ↗</Button>
        </div>
      </div>
    </DialogContent>}
  </Dialog>;
}
