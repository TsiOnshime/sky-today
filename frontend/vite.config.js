import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: { name: 'Sky Today', short_name: 'Sky', display: 'standalone', start_url: '/', icons: [] },
      workbox: { globPatterns: ['**/*.{js,css,html,json,mp3,png,svg,woff2}'] },
    }),
  ],
  server: { proxy: { '/api': 'http://localhost:8000' } },
});
