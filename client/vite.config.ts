import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // name of the GitHub repository
  base: '/sun_moon/',
  plugins: [react()],
})
