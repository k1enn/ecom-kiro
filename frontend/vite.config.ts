import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// e2e runs a second backend on another port, so the target comes from env.
const backend = process.env.BACKEND_URL ?? 'http://127.0.0.1:8000'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: { '/api': backend, '/images': backend },
  },
})
