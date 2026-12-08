import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// 配信: Vercel(ルートの vercel.json)
export default defineConfig({
  plugins: [react()],
})
