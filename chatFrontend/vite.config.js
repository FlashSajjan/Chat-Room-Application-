import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/chat": {
        target: "http://localhost:8080",
        ws: true,              // ⭐ REQUIRED for WebSockets
        changeOrigin: true,
      },
      "/app": {
        target: "http://localhost:8080",
        changeOrigin: true,
      },
      "/topic": {
        target: "http://localhost:8080",
        ws: true,              // ⭐ REQUIRED too
        changeOrigin: true,
      }
    }
  }
});
