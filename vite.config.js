import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite' // 1. เพิ่มบรรทัดนี้

export default defineConfig({
  build: { rollupOptions: { input: { main: 'index.html', recap: 'rose-2026/index.html', rose2026: 'rose2026-recap/index.html' } } },
  plugins: [
    react(),
    tailwindcss(), // 2. เพิ่มบรรทัดนี้
  ],
})
