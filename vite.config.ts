import { defineConfig } from 'vite';
import preact from '@preact/preset-vite';
import { VitePWA } from 'vite-plugin-pwa';
import pkg from './package.json' with { type: 'json' };

// GitHub Pages 주소(/banjjak-school/)로 올릴 때는 BASE 환경변수로 경로를 바꾼다
const base = process.env.BASE ?? '/';
const stamp = new Date().toISOString().slice(0, 16).replace('T', ' ');

export default defineConfig({
  base,
  define: { __APP_VERSION__: JSON.stringify(`${pkg.version} (${stamp})`) },
  build: { target: 'safari15' },
  plugins: [
    preact(),
    VitePWA({
      registerType: 'prompt',
      injectRegister: false,
      includeAssets: ['icons/*', 'fonts/*'],
      manifest: {
        name: '반짝 학교',
        short_name: '반짝 학교',
        description: '아이가 놀이로 한글·숫자·영어를 배우는 앱',
        lang: 'ko',
        display: 'standalone',
        orientation: 'any',
        background_color: '#e8f7fb',
        theme_color: '#2fb3c6',
        start_url: base,
        scope: base,
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // 그림·소리·글꼴까지 전부 미리 받아 둔다 (오프라인). 소리·그림은 묶음 파일(packs/)이라 파일 수가 적다
        globPatterns: ['**/*.{js,css,html,svg,png,woff2,webmanifest,json,bin,txt}'],
        maximumFileSizeToCacheInBytes: 12 * 1024 * 1024,
        cleanupOutdatedCaches: true,
        navigateFallback: 'index.html',
      },
    }),
  ],
});
