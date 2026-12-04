import React from 'react';
import { Link } from 'react-router-dom';

export default function NotFound() {
  return <main className="status-page">
    <span className="eyebrow">404 · PAGE NOT FOUND</span>
    <h1>We couldn’t find that page.</h1>
    <p>The link may be outdated, or the address may have a typo.</p>
    <Link className="button-primary" to="/">Back to home</Link>
    <Link className="underlined-link" to="/products">Explore our products</Link>
  </main>;
}
