import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { defineConfig } from 'vitest/config';
import pkg from './package.json' with { type: 'json' };

export default defineConfig({
  // Caminhos relativos: o mesmo resultado serve um subdiretório na web e a app Android.
  base: './',
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  build: { target: 'es2022', chunkSizeWarningLimit: 700 },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      // O registo é feito em main.tsx, só na web: no Android os ficheiros já vêm dentro da app.
      injectRegister: false,
      includeAssets: ['icon.svg', 'icon-192.png'],
      workbox: { globPatterns: ['**/*.{js,css,html,svg,woff2}'] },
      manifest: {
        name: 'Contado', short_name: 'Contado', lang: 'pt-PT', display: 'standalone', start_url: './', scope: './',
        description: 'Regista, organiza e analisa as tuas despesas, a escrever ou por voz.',
        background_color: '#f3f5fa', theme_color: '#f3f5fa', categories: ['finance'],
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
        shortcuts: [
          { name: 'Falar', url: './#/voz?ouvir=1', icons: [{ src: 'icon-192.png', sizes: '192x192' }] },
          { name: 'Adicionar despesa', url: './#/adicionar', icons: [{ src: 'icon-192.png', sizes: '192x192' }] },
        ],
      },
    }),
  ],
  test: { include: ['tests/**/*.test.ts'] },
});
