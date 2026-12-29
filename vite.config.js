import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'

const backend = process.env.BACKEND_URL ?? 'http://localhost:8000'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue(), tailwindcss()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    port: 5173,
    // Satu alamat untuk semuanya, sama seperti di server.
    proxy: {
      '/graphql': backend,
      '/api': backend,
      '/trading-app': { target: process.env.TRADING_APP_URL ?? 'http://localhost:5175', rewrite: (p) => p.replace(/^\/trading-app/, '') },
    },
  },
})
