import { svelte } from '@sveltejs/vite-plugin-svelte'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// Request ke path API diteruskan ke API_URL, jadi browser melihatnya sebagai origin yang sama
// (tanpa CORS). Default: API Go lokal di :8080. Pakai data VPS: API_URL=http://157.20.254.30 npm run dev
const api = process.env.API_URL ?? 'http://localhost:8080'

export default defineConfig({
  base: '/app/', // di VPS UI disajikan Caddy di http://<ip>/app/
  plugins: [svelte(), tailwindcss()],
  server: {
    proxy: {
      '/books': api,
      '/customers': api,
      '/users': api,
      '/health': api,
    },
  },
})
