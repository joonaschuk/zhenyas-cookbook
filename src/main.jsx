import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import { registerSW } from 'virtual:pwa-register';
import App from './App.jsx';
import { LanguageProvider } from './i18n/LanguageContext.jsx';
import './styles.css';

// HashRouter, not BrowserRouter: GitHub Pages serves this from a sub-path and
// has no rewrite rule, so a reload on /r/<id> would 404 without the hash.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <LanguageProvider>
      <HashRouter>
        <App />
      </HashRouter>
    </LanguageProvider>
  </StrictMode>
);

// registerType: 'autoUpdate' — a new build takes over on its own, no prompt.
registerSW({ immediate: true });
