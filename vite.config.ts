import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  // Semua data pantai ikut dalam satu berkas, jadi sedikit di atas batas bawaan 500 kB.
  build: { chunkSizeWarningLimit: 1000 },
  plugins: [react(), tailwindcss()],
})
