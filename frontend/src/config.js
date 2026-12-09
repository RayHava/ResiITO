// Configuración central del frontend.
// Vite solo expone al navegador las variables que empiezan con VITE_ y las fija
// al compilar (npm run build): si cambias el .env hay que volver a compilar.
const env = import.meta.env

const numero = (valor, porDefecto) => {
  const n = Number(valor)
  return valor === undefined || valor === '' || !Number.isFinite(n) ? porDefecto : n
}

// URL del backend. Vacía = mismo origen (en desarrollo Vite redirige /api al backend).
export const API_URL = (env.VITE_API_URL ?? '').replace(/\/+$/, '')

// Ruta o URL del APK de Android que ofrece el botón de descarga
export const APK_URL = env.VITE_APK_URL || '/descargas/ResiITO.apk'

// Deben coincidir con MAX_POSTULACIONES y PDF_MAX_MB del backend
export const MAX_POSTULACIONES = numero(env.VITE_MAX_POSTULACIONES, 3)
export const PDF_MAX_MB = numero(env.VITE_PDF_MAX_MB, 10)
