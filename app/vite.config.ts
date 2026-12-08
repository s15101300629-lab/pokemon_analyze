import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// GitHub Pages: https://<user>.github.io/pokemon_analyze/
export default defineConfig({
  base: '/pokemon_analyze/',
  plugins: [react()],
})
