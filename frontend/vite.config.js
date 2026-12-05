import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: { name: 'Tilla', short_name: 'Tilla', display: 'standalone', start_url: '/', description: 'Ethiopian home recipes', theme_color: '#FAF3E7', background_color: '#FAF3E7',
        icons: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
        ] },
      workbox: { globPatterns: ['**/*.{js,css,html,json,mp3,png,jpg,svg,woff2}'] },
    }),
  ],
  server: { proxy: { '/api': 'http://localhost:8000' } },
});
