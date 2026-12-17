import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

/* 100 % lokal eingebundene Schriftarten (DSGVO-konform, kein Google-Fonts-CDN) */
import '@fontsource/anton/400.css';
import '@fontsource/barlow-condensed/500.css';
import '@fontsource/barlow-condensed/600.css';
import '@fontsource/barlow-condensed/700.css';
import '@fontsource/libre-baskerville/400.css';
import '@fontsource/libre-baskerville/400-italic.css';
import '@fontsource/libre-baskerville/700.css';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';

import './styles/tokens.css';
import './styles/base.css';
import './styles/editorial.css';

import App from './App';

document.documentElement.dataset.kmbBuild = '2026-12-17-2';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
