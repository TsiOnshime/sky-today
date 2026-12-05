import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './app/App.jsx';
import { SessionProvider } from './app/session.jsx';
// Latin subsets only, bundled for offline use. Ethiopic script falls back to Noto Sans Ethiopic.
import '@fontsource/playfair/latin-600.css';
import '@fontsource/poppins/latin-400.css';
import '@fontsource/poppins/latin-500.css';
import '@fontsource/poppins/latin-600.css';
import '@fontsource/spline-sans-mono/latin-500.css';
import '@fontsource/noto-sans-ethiopic/400.css';
import '@fontsource/noto-sans-ethiopic/500.css';
import '@fontsource/noto-sans-ethiopic/600.css';
import './app/tokens.css';
import './app/styles.css';

createRoot(document.getElementById('root')).render(
  <SessionProvider><App /></SessionProvider>,
);
