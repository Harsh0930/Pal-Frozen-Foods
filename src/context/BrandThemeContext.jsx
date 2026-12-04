import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { brandNames } from '../data/brands.js';
import { useLocation } from 'react-router-dom';

const BrandContext = createContext(null);
export { brandNames };

export function BrandProvider({ children }) {
  const { pathname } = useLocation();
  const [brand, setBrand] = useState(pathname.replace(/\/+$/, '') === '/products/frozzo' ? 'frozzo' : 'pal-fresh');

  useEffect(() => {
    document.documentElement.dataset.brand = brand;
  }, [brand]);

  const value = useMemo(() => ({ brand, setBrand }), [brand]);
  return <BrandContext.Provider value={value}>{children}</BrandContext.Provider>;
}

export function useBrand() {
  const context = useContext(BrandContext);
  if (!context) throw new Error('useBrand must be used within a BrandProvider.');
  return context;
}
