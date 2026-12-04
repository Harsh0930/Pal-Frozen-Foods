import React from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import SiteTheme from './SiteTheme.jsx';
import App from './App.jsx';
import './styles/global.css';
import './styles/component-updates.css';

const root = document.getElementById('root');
const app = <React.StrictMode><SiteTheme><BrowserRouter><App /></BrowserRouter></SiteTheme></React.StrictMode>;
if (root.hasChildNodes() && !location.search) {
  hydrateRoot(root, app);
} else {
  createRoot(root).render(app);
}
