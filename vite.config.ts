import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import os from 'node:os'

/** When the dev server is started with --host (npm run dev:lan), the in-game QR code points to this machine's LAN address. */
function lanUrl(port: number): string {
  if (!process.argv.includes('--host')) return ''
  for (const list of Object.values(os.networkInterfaces())) {
    for (const net of list ?? []) {
      if (net.family === 'IPv4' && !net.internal) return `http://${net.address}:${port}`
    }
  }
  return ''
}

export default defineConfig(({ command }) => ({
  base: './',
  plugins: [react(), tailwindcss()],
  server: { port: 5183 },
  define: {
    __LAN_URL__: JSON.stringify(command === 'serve' ? lanUrl(5183) : ''),
  },
}))
