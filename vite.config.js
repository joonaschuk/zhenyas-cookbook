import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// Published to GitHub Pages under a sub-path, which is also why the app routes
// with HashRouter.
const BASE = '/zhenyas-cookbook/';

export default defineConfig({
  base: BASE,
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/favicon.svg', 'fonts/*.woff2', 'fonts/fonts.css'],
      manifest: {
        name: "Zhenya's CookBook",
        short_name: 'CookBook',
        description: 'Henkilökohtainen reseptikirja, joka toimii ilman verkkoa.',
        lang: 'fi',
        dir: 'ltr',
        start_url: BASE,
        scope: BASE,
        display: 'standalone',
        orientation: 'portrait',
        theme_color: '#7A4B2A',
        background_color: '#F7EAD0',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          {
            src: 'icons/icon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        // The whole app shell — markup, JS, CSS, fonts and icons — is precached,
        // so a recipe opens with no network at all.
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        navigateFallback: `${BASE}index.html`,
        cleanupOutdatedCaches: true,
      },
    }),
  ],
});
