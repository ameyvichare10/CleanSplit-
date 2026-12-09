import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'icons/favicon-32.png', 'icons/icon-64.png', 'icons/apple-touch-icon.png', 'sounds/*.wav'],
      manifest: {
        name: 'CleanSplit: split the bill',
        short_name: 'CleanSplit',
        description: 'Split the bill, clean and fair. Snap the receipt, say who had what, share what everyone owes.',
        theme_color: '#0E0A08',
        background_color: '#0E0A08',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Precache fonts, icons and sounds too, so the app looks and sounds right offline.
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2,wav}'],
        // Big marketing/landing images aren't needed offline.
        globIgnores: ['landing/**'],
        // Never cache API calls: parsing must always hit the server.
        navigateFallbackDenylist: [/^\/api/, /^\/landing/],
      },
    }),
  ],
  server: {
    port: 5173,
    proxy: { '/api': 'http://localhost:8787' },
  },
  preview: {
    port: 4173,
    proxy: { '/api': 'http://localhost:8787' },
  },
});
