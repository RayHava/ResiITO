import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// /api se redirige al backend de Express (API_PROXY_URL en el .env).
// host: true deja abrir el servidor de desarrollo desde el celular (http://IP-de-tu-PC:5173).
export default defineConfig(({ mode }) => {
  // El tercer argumento '' carga también las variables sin prefijo VITE_ (no llegan al navegador)
  const env = loadEnv(mode, process.cwd(), '')
  const proxy = { '/api': env.API_PROXY_URL || 'http://localhost:3000' }

  return {
    plugins: [react()],
    server: { host: true, proxy },
    preview: { host: true, proxy },
  }
})
