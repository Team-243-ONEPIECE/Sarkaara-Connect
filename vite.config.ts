import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

const voiceIds = ['paperwork', 'paperwork_systemic', 'system', 'check', 'unknown', 'sch_pending_institute', 'sch_success_no_credit'];
const availableVoices = voiceIds.filter(id => existsSync(resolve(process.cwd(), `public/audio/kn/${id}.mp3`)));

export default defineConfig({
  define: { __KANNADA_VOICE_CLIPS__: JSON.stringify(availableVoices) },
  plugins: [react(), VitePWA({
    registerType: 'autoUpdate',
    includeAssets: ['**/*.woff2'],
    manifest: {
      name: 'Sarkaara Connect',
      short_name: 'Sarkaara',
      theme_color: '#17324D',
      background_color: '#F7F9FC',
      display: 'standalone',
      start_url: './',
      icons: [
        { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
        { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
      ],
    },
    workbox: {
      globPatterns: ['**/*.{js,css,html,woff2,svg,png,mp3}'],
      navigateFallback: 'index.html',
    },
  })],
});
