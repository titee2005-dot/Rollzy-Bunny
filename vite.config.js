import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite' // 1. เพิ่มบรรทัดนี้

export default defineConfig({
  // the totals of Rose on iAM48, the same way as in vercel.json
  server: { proxy: { "/iam48/rose": { target: "https://public.bnk48.io", changeOrigin: true, rewrite: () => "/member/157/stats" } } },
  build: { rollupOptions: { input: { main: 'index.html', recap: 'rose-2026/index.html', rose2026: 'rose2026-recap/index.html' } } },
  plugins: [
    react(),
    tailwindcss(), // 2. เพิ่มบรรทัดนี้
  ],
})
