import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Proxy usado como alternativa quando o navegador bloqueia o pedido direto (CORS/rede).
const proxy = {
  '/iptv-proxy': {
    target: 'https://iptv-org.github.io',
    changeOrigin: true,
    rewrite: (p: string) => p.replace(/^\/iptv-proxy/, '/iptv'),
  },
}
export default defineConfig({ plugins: [react()], server: { proxy }, preview: { proxy } })
