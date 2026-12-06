import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  // Göreli yol: uygulama hem kök dizinde hem de GitHub Pages'in
  // kullanici.github.io/depo-adi/ alt yolunda sorunsuz çalışır.
  base: './',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      // Geliştirme sırasında service worker kapalı: eski önbelleğe takılıp
      // değişiklikleri görememe sorununu önler. PWA'yı denemek için:
      // npm run build && npm run preview
      devOptions: { enabled: false },
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'Cüzdanım - Bütçe Takipçisi',
        short_name: 'Cüzdanım',
        description: 'Kişisel harcama, gelir ve bütçe takip uygulaması',
        lang: 'tr',
        theme_color: '#0b1a30',
        background_color: '#0d2242',
        display: 'standalone',
        orientation: 'portrait',
        start_url: './',
        scope: './',
        // Eskiden ikonlar dummyimage.com'dan çekiliyordu; internet yokken ve
        // o site kapanırsa uygulama ikonsuz kalıyordu. Artık public/ içinde.
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'pwa-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico}'],
      },
    }),
  ],
})
