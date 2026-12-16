import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const proxy = { '/api/albums': process.env.ALBUM_API_ORIGIN ?? 'http://127.0.0.1:3001' }

export default defineConfig({
  plugins: [react()],
  server: { proxy },
  preview: { proxy },
})
