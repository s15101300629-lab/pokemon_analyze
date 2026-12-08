import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// 配信: GitHub Pages https://s15101300629-lab.github.io/pokemon_analyze/
export default defineConfig({
  base: '/pokemon_analyze/',
  plugins: [react()],
})
