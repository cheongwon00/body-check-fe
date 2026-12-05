import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    // PWA: 홈 화면에 추가해서 앱처럼 쓸 수 있게 한다.
    // 화면 파일(HTML, JS, CSS)만 기기에 저장해 두고, API 응답과 사진은 저장하지 않는다 (항상 최신 점수를 보여 주기 위해).
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png', 'tiers/*.svg'],
      manifest: {
        name: '몸생몸사',
        short_name: '몸생몸사',
        description: '얼굴 없는 몸 사진을 올리고 1~5점으로 평가받는 랭킹 서비스',
        lang: 'ko',
        start_url: '/',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#0B0B0B',
        theme_color: '#0B0B0B',
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'pwa-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // 주소를 직접 열어도(예: /rank) 앱 화면이 뜨게 한다.
        navigateFallback: '/index.html',
        // 단, /api 로 시작하는 주소는 화면이 아니라 서버로 가야 하므로 뺀다.
        navigateFallbackDenylist: [/^\/api\//],
      },
    }),
  ],
})
