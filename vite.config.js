import { svelte } from '@sveltejs/vite-plugin-svelte'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// API Go berjalan di :8080. Request ke path API diteruskan ke sana,
// jadi browser melihatnya sebagai origin yang sama (tanpa CORS).
const api = 'http://localhost:8080'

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
