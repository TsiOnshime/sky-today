import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './app/App.jsx';
import { SessionProvider } from './app/session.jsx';
import '@fontsource/noto-sans/400.css';
import '@fontsource/noto-sans/600.css';
import '@fontsource/noto-sans-ethiopic/400.css';
import '@fontsource/noto-sans-ethiopic/600.css';
import './app/tokens.css';
import './app/styles.css';

createRoot(document.getElementById('root')).render(
  <SessionProvider><App /></SessionProvider>,
);
