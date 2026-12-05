import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test-setup.ts'],
    globals: true,
  },
  server: {
    proxy: {
      '/products': 'http://localhost:8000',
      '/orders': 'http://localhost:8000',
      '/images': 'http://localhost:8000',
    }
  }
})
