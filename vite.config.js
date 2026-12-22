import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: { rollupOptions: { input: ["index.html", "classic.html"] } },
  server: {
    port: 5173,
    strictPort: true,
    host: '127.0.0.1',
    open: false
  }
})
