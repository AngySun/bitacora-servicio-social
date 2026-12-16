import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    // En desarrollo, /api se manda al backend que corre en el mismo servidor
    proxy: {
      '/api': 'http://localhost:4000'
    }
  }
})
