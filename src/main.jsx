import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { CssBaseline, ThemeProvider, createTheme } from '@mui/material';
import App from './App.jsx';
import { MotionConfig } from 'framer-motion';
import './styles/global.css';

const theme = createTheme({
  typography: {
    fontFamily: '"DM Sans", sans-serif',
    button: { textTransform: 'none', fontWeight: 700 },
  },
  shape: { borderRadius: 16 },
  palette: {
    primary: { main: '#8BBA47' },
    secondary: { main: '#2487ac' },
    text: { primary: '#17251d', secondary: '#68756d' },
  },
});

const initialLoadingScreen = document.getElementById('initial-loading-screen');
const initialLoadingStartedAt = performance.now();

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <MotionConfig reducedMotion="user"><App /></MotionConfig>
      </BrowserRouter>
    </ThemeProvider>
  </React.StrictMode>,
);

if (initialLoadingScreen) {
  const minimumVisibleTime = 420;
  const fadeOutTime = 400;
  window.requestAnimationFrame(() => window.requestAnimationFrame(() => {
    const remainingTime = Math.max(0, minimumVisibleTime - (performance.now() - initialLoadingStartedAt));
    window.setTimeout(() => {
      initialLoadingScreen.classList.add('is-hidden');
      window.setTimeout(() => initialLoadingScreen.remove(), fadeOutTime);
    }, remainingTime);
  }));
}
