import React, { lazy, Suspense, useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { BrandProvider } from './context/BrandThemeContext.jsx';
import Navbar from './components/common/Navbar.jsx';
import Footer from './components/common/Footer.jsx';
import BrandGreeting from './components/common/BrandGreeting.jsx';
import ContactBot from './components/common/ContactBot.jsx';
import ScrollReveal from './components/common/ScrollReveal.jsx';
import Home from './pages/Home.jsx';
import NotFound from './pages/NotFound.jsx';
import PageMetadata from './components/common/PageMetadata.jsx';
import PageErrorBoundary from './components/common/PageErrorBoundary.jsx';
const About = lazy(() => import('./pages/About.jsx'));
const PalFarms = lazy(() => import('./pages/PalFarms.jsx'));
const ProductsPage = lazy(() => import('./pages/ProductsPage.jsx'));
const ContactPage = lazy(() => import('./pages/ContactPage.jsx'));
const GalleryPage = lazy(() => import('./pages/GalleryPage.jsx'));
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy.jsx'));
export default function App() {
  const location = useLocation();

  const section = location.pathname.startsWith('/products/') ? '/products' : location.pathname;
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, [section]);

  return <BrandProvider>
    <PageMetadata />
    <ScrollReveal />
    <Navbar />
    <PageErrorBoundary key={section}>
    <Suspense fallback={<main className="status-page" role="status">Loading page…</main>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/pal-farms" element={<PalFarms />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/products/pal-fresh" element={<ProductsPage range="pal-fresh" />} />
          <Route path="/products/frozzo" element={<ProductsPage range="frozzo" />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/gallery" element={<GalleryPage />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
    </Suspense>
    </PageErrorBoundary>
    <Footer />
    <BrandGreeting />
    <ContactBot />
  </BrandProvider>;
}
