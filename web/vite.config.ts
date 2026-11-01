import viteReact from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  server: {
    // Listen on all interfaces so Docker can forward the port to the host.
    host: '0.0.0.0',
    port: 5173,
    strictPort: true,
    // The browser calls /api on this server, which forwards it to the PHP API.
    proxy: { '/api': process.env.API_PROXY_TARGET ?? 'http://localhost:7041' },
  },
  plugins: [viteReact()],
})
