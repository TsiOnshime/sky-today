import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: { name: 'Sky Today', short_name: 'Sky', display: 'standalone', start_url: '/', description: 'Daily weather', theme_color: '#2B5C8A', background_color: '#FAF7F2',
        icons: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
        ] },
      workbox: { globPatterns: ['**/*.{js,css,html,json,mp3,png,svg,woff2}'] },
    }),
  ],
  server: { proxy: { '/api': 'http://localhost:8000' } },
});
