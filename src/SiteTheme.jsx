import React from 'react';
import { CssBaseline, ThemeProvider, createTheme } from '@mui/material';
import { MotionConfig } from 'framer-motion';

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

export default function SiteTheme({ children }) {
  return <ThemeProvider theme={theme}><CssBaseline /><MotionConfig reducedMotion="user">{children}</MotionConfig></ThemeProvider>;
}
