import React from 'react';
import frozzoLogo from '../../assets/brands/frozzo-logo.webp';
import palFreshLogo from '../../assets/brands/pal-fresh-logo.webp';
import frozzoSmall from '../../assets/brands/frozzo-logo-small.webp';
import palFreshSmall from '../../assets/brands/pal-fresh-logo-small.webp';
import { brandNames } from '../../data/brands.js';

const logos = { 'pal-fresh': palFreshLogo, frozzo: frozzoLogo };
const small = { 'pal-fresh': palFreshSmall, frozzo: frozzoSmall };

export default function BrandLogo({ brand, className = '', alt }) {
  return <img className={`brand-logo ${className}`} src={small[brand]}
    srcSet={`${small[brand]} 192w, ${logos[brand]} 600w`}
    sizes={className === 'products-hero-logo' ? '(max-width: 600px) 102px, 190px' : '48px'}
    alt={alt ?? `${brandNames[brand]} logo`} />;
}
