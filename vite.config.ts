import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// VITE_APP_BASE can be configured via environment during build
const base = process.env.VITE_APP_BASE || '/';

export default defineConfig({
  base,
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt',
      injectRegister: 'auto',
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg}'],
        cleanupOutdatedCaches: true,
        navigateFallback: 'index.html',
        // Exclude test setup files from caching
        globIgnores: ['**/setup.ts', '**/*.test.*']
      },
      manifest: {
        name: '2048 Nova',
        short_name: '2048 Nova',
        description: 'A premium, minimal, and focus-friendly 2048 puzzle game.',
        theme_color: '#08080a',
        background_color: '#08080a',
        display: 'standalone',
        start_url: base,
        scope: base,
        id: base,
        categories: ['games', 'puzzle', 'entertainment'],
        icons: [
          {
            src: 'icon-192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'icon-512.png',
            sizes: '512x512',
            type: 'image/png'
          },
          {
            src: 'icon-192-maskable.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'maskable'
          },
          {
            src: 'icon-512-maskable.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable'
          }
        ]
      }
    })
  ],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/tests/setup.ts',
    include: ['src/tests/**/*.test.{ts,tsx}', 'src/game/**/*.test.ts'],
  },
})
