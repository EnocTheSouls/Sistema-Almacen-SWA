import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

const puertoApi = process.env.VITE_API_PORT || '5042'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // El frontend usa rutas relativas (/api, /hubs) tambien en desarrollo.
      '/api': {
        target: `http://127.0.0.1:${puertoApi}`,
        changeOrigin: true,
      },
      '/hubs': {
        target: `http://127.0.0.1:${puertoApi}`,
        changeOrigin: true,
        ws: true,
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/setupTests.ts'],
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
  },
})