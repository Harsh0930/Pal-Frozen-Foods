import React from 'react';
import CloseRounded from '@mui/icons-material/CloseRounded';
import ArrowOutwardRounded from '@mui/icons-material/ArrowOutwardRounded';
import { Link } from 'react-router-dom';
import { Dialog, DialogContent, IconButton } from '@mui/material';
import { brandNames } from '../../data/brands.js';
import './ProductDialog.css';

export default function ProductDialog({ product, onClose }) {
  return <Dialog aria-labelledby="product-dialog-title" open={Boolean(product)} onClose={onClose} maxWidth="md" fullWidth PaperProps={{ className: `product-dialog product-dialog-${product?.brand || ''}` }}>
    {product && <DialogContent className="dialog-content">
      <IconButton className="dialog-close" aria-label="Close product details" onClick={onClose}><CloseRounded fontSize="inherit" /></IconButton>
      <div className={`dialog-photo${product.detailImage ? '' : ' dialog-photo-overview'}`}>
        <span className="dialog-photo-label">{brandNames[product.brand]}</span>
        <img src={product.detailImage || product.image} alt={product.name} />
      </div>
      <div className="dialog-copy">
        <span className="dialog-kicker">{product.brand === 'frozzo' ? 'A little joy, ready to enjoy' : 'From the farm to your table'}</span>
        <h2 id="product-dialog-title">{product.name}</h2>
        <p className="dialog-description">{product.description}</p>
        <div className="dialog-product-note"><strong>Good to know</strong><p>For pack sizes, ingredients, nutrition, cooking directions and shelf life, check the product label or contact our team.</p></div>
        <div className="dialog-actions">
          <Link className="dialog-enquire" to="/contact/distributor"><span>Enquire about bulk supply</span><i><ArrowOutwardRounded fontSize="small" /></i></Link>
          <Link className="dialog-detail-link" to={product.path}><span>View product page</span><i><ArrowOutwardRounded fontSize="small" /></i></Link>
        </div>
      </div>
    </DialogContent>}
  </Dialog>;
}
