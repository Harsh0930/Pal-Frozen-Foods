import React, { useEffect, useRef, useState } from 'react';
import AddRounded from '@mui/icons-material/AddRounded';
import RemoveRounded from '@mui/icons-material/RemoveRounded';
import { Link, NavLink, useLocation } from 'react-router-dom';
import ArrowOutwardRounded from '@mui/icons-material/ArrowOutwardRounded';
import CloseRounded from '@mui/icons-material/CloseRounded';
import MenuRounded from '@mui/icons-material/MenuRounded';
import BrandMark from './BrandMark.jsx';
import { useBrand } from '../../context/BrandThemeContext.jsx';
import { isBrand } from '../../data/brands.js';
const navItems = [
  { label: 'Home', href: '/' },
  { label: 'About Us', href: '/about', items: [{ label: 'SM Pal Group', href: 'https://smpalgroup.com' }] },
  { label: 'Pal Farms', href: '/pal-farms' },
  { label: 'Products', href: '/products' },
  { label: 'Gallery', href: '/gallery' },
  { label: 'Blog', href: 'https://blog.smpalgroup.com' },
  { label: 'Get In Touch', href: '/contact' },
];

const isDropdown = (item) => Boolean(item.items?.length);
const isExternalLink = (href) => href.startsWith('http');

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const menuButtonRef = useRef(null);
  const progressRef = useRef(null);
  const location = useLocation();
  const { setBrand } = useBrand();
  useEffect(() => {
    setMenuOpen(false);
    setOpenDropdown(null);
    if (location.pathname === '/products') {
      const requested = new URLSearchParams(location.search).get('brand');
      if (isBrand(requested)) setBrand(requested);
    }
  }, [location.pathname, location.search, setBrand]);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setScrolled(window.scrollY > 40);
      const distance = document.documentElement.scrollHeight - window.innerHeight;
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${distance > 0 ? Math.min(1, Math.max(0, window.scrollY / distance)) : 0})`;
    };
    const onScroll = () => { if (!frame) frame = window.requestAnimationFrame(update); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); window.cancelAnimationFrame(frame); };
  }, []);
  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key !== 'Escape') return;
      setMenuOpen(false);
      setOpenDropdown(null);
      menuButtonRef.current?.focus();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);
  return <header className={`site-header${scrolled ? ' scrolled' : ''}`}>
    <span className="reading-progress" ref={progressRef} aria-hidden="true" />
    <div className="nav-wrap">
      <BrandMark />
      <nav className="desktop-nav" aria-label="Main navigation">
        {navItems.map((item) => isDropdown(item) ? (
          <div key={item.href} className="nav-dropdown">
            <NavLink to={item.href} className={({ isActive }) => `${isActive ? 'active ' : ''}nav-link nav-dropdown-trigger`} end>
              {item.label}
            </NavLink>
            <ul className="nav-dropdown-menu">
              {item.items.map(({ label, href }) => <li key={href}>
                {isExternalLink(href) ? (
                  <a href={href} target="_blank" rel="noopener noreferrer" className="nav-dropdown-link">{label}</a>
                ) : (
                  <NavLink to={href} className={({ isActive }) => `${isActive ? 'active ' : ''}nav-dropdown-link`} end>{label}</NavLink>
                )}
              </li>)}
            </ul>
          </div>
        ) : isExternalLink(item.href) ? (
          <a key={item.href} href={item.href} className="nav-link">{item.label}</a>
        ) : (
          <NavLink key={item.href} to={item.href} className={({ isActive }) => `${isActive || (item.href === '/products' && (location.pathname === '/products' || location.pathname.startsWith('/products/'))) ? 'active ' : ''}nav-link`} end>
            {item.label}
          </NavLink>
        ))}
      </nav>
      <Link to="/contact/distributor" className="nav-cta">Become a partner <ArrowOutwardRounded aria-hidden="true" /></Link>
      <button ref={menuButtonRef} aria-controls="mobile-navigation" className={`menu-toggle${menuOpen ? ' menu-open' : ''}`} aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
        {menuOpen ? <CloseRounded /> : <MenuRounded />}
      </button>
    </div>
      {menuOpen && <nav id="mobile-navigation" className="mobile-nav" aria-label="Mobile navigation">
        {navItems.map((item) => {
          if (isDropdown(item)) {
            return (
              <div key={item.label} className={`mobile-dropdown ${openDropdown === item.label ? 'mobile-dropdown-open' : ''}`}>
              <NavLink to={item.href} onClick={() => setMenuOpen(false)}>{item.label}</NavLink>
                <button type="button" className="mobile-submenu-toggle" aria-label={`Related links for ${item.label}`} aria-expanded={openDropdown === item.label} aria-controls="mobile-about-links" onClick={() => setOpenDropdown(openDropdown === item.label ? null : item.label)}>{openDropdown === item.label ? <RemoveRounded fontSize="inherit" /> : <AddRounded fontSize="inherit" />}</button>
                {openDropdown === item.label && (
                  <ul id="mobile-about-links" className="mobile-dropdown-menu">
                  {item.items.map(({ label, href }) => <li key={href}>
                    {isExternalLink(href) ? (
                      <a href={href} target="_blank" rel="noopener noreferrer">{label}</a>
                    ) : (
                      <NavLink to={href} onClick={() => setMenuOpen(false)}>{label}</NavLink>
                    )}
                  </li>)}
                  </ul>
                )}
              </div>
            );
          }
        return <div key={item.href}>
          {isExternalLink(item.href) ? <a href={item.href}>{item.label}<ArrowOutwardRounded aria-hidden="true" /></a> : <NavLink to={item.href} onClick={() => setMenuOpen(false)}>{item.label}<ArrowOutwardRounded aria-hidden="true" /></NavLink>}
          </div>;
        })}
        <Link className="mobile-partner" to="/contact/distributor" onClick={() => setMenuOpen(false)}>Become a partner <ArrowOutwardRounded aria-hidden="true" /></Link>
      </nav>}
  </header>;
}
