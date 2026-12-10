import React from 'react';
import CloseRounded from '@mui/icons-material/CloseRounded';
import { Link } from 'react-router-dom';
import { Button, Dialog, DialogContent, IconButton } from '@mui/material';
import { brandNames } from '../../data/brands.js';
import { productBrandInfo } from '../../data/products.js';
export default function ProductDialog({ product, onClose }) {
  const brandInfo = product ? productBrandInfo[product.brand] : null;
  return <Dialog aria-labelledby="product-dialog-title" open={Boolean(product)} onClose={onClose} maxWidth="md" fullWidth PaperProps={{ className: `product-dialog product-dialog-${product?.brand || ''}` }}>
    {product && <DialogContent className="dialog-content">
      <IconButton className="dialog-close" aria-label="Close product details" onClick={onClose}><CloseRounded fontSize="inherit" /></IconButton>
      <div className={`dialog-photo${product.detailImage ? '' : ' dialog-photo-overview'}`}><img src={product.detailImage || product.image} alt={product.name} /></div>
      <div className="dialog-copy">
        <span className="eyebrow">{brandInfo.title}</span>
        <h2 id="product-dialog-title">{product.name}</h2>
        <p>{product.description}</p>
        <p>For current pack sizes, ingredients, nutrition, cooking directions and shelf life, check the product label or contact our team.</p>
        <div className="dialog-actions">
          <Link className="official-product-link" to={product.path} onClick={onClose}>Open product page ↗</Link>
          <Link className="official-product-link" to={`/products/${product.brand}`} onClick={onClose}>See all {brandNames[product.brand]} products ↗</Link>
          <Button component={Link} to="/contact/distributor" variant="contained" className="button-primary" onClick={onClose}>Bulk / distributor inquiry ↗</Button>
        </div>
      </div>
    </DialogContent>}
  </Dialog>;
}
