import React from 'react';
import frozzoLogo from '../../assets/brands/frozzo-logo.webp';
import palFreshLogo from '../../assets/brands/pal-fresh-logo.webp';
import { brandNames } from '../../data/brands.js';

const logos = { 'pal-fresh': palFreshLogo, frozzo: frozzoLogo };

export default function BrandLogo({ brand, className = '', alt }) {
  return <img className={`brand-logo ${className}`} src={logos[brand]} alt={alt ?? `${brandNames[brand]} logo`} />;
}
