import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
export default defineConfig({ plugins: [react(), VitePWA({ registerType: 'autoUpdate', includeAssets: ['**/*.woff2'], manifest: { name: 'Saarkara Connect', short_name: 'Saarkara', theme_color: '#123b38', background_color: '#ffffff', display: 'standalone', start_url: './' }, workbox: { globPatterns: ['**/*.{js,css,html,woff2,svg,png}'], navigateFallback: 'index.html' } })] });
