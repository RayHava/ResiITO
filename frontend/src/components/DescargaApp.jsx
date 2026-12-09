import { useEffect, useState } from 'react'

// Ruta del APK: VITE_APK_URL en el .env (por defecto frontend/public/descargas/ResiITO.apk)
import { APK_URL } from '../config.js'

const agente = typeof navigator === 'undefined' ? '' : navigator.userAgent
const esIOS = /iPhone|iPad|iPod/i.test(agente) || (/Macintosh/i.test(agente) && navigator.maxTouchPoints > 1)
const esAndroid = /Android/i.test(agente)
// Ya dentro de la app (WebView de Android) o instalada como PWA: no hace falta ofrecerla
const dentroDeApp =
  (esAndroid && /; wv\)/.test(agente)) ||
  (typeof window !== 'undefined' && window.matchMedia?.('(display-mode: standalone)').matches) ||
  (typeof navigator !== 'undefined' && navigator.standalone === true)

export default function DescargaApp() {
  const [qr, setQr] = useState('')
  const enlace = typeof window === 'undefined' ? APK_URL : new URL(APK_URL, window.location.origin).href

  useEffect(() => {
    if (dentroDeApp || esIOS || esAndroid) return
    let vigente = true
    import('qrcode')
      .then(({ default: QRCode }) =>
        QRCode.toDataURL(enlace, { margin: 1, width: 360, color: { dark: '#33312e', light: '#ffffff' } })
      )
      .then((url) => vigente && setQr(url))
      .catch(() => {})
    return () => { vigente = false }
  }, [enlace])

  if (dentroDeApp) return null

  if (esIOS) {
    return (
      <section className="descarga-app hoja" aria-labelledby="descarga-titulo">
        <div className="descarga-texto">
          <h2 id="descarga-titulo" className="subtitulo">ResiITO en tu iPhone</h2>
          <p className="nota">
            En Safari toca <strong>Compartir</strong> y luego <strong>Agregar a pantalla de inicio</strong>.
            ResiITO quedará como una app más.
          </p>
        </div>
      </section>
    )
  }

  return (
    <section className="descarga-app hoja" aria-labelledby="descarga-titulo">
      <div className="descarga-texto">
        <h2 id="descarga-titulo" className="subtitulo">Lleva ResiITO en tu celular</h2>
        <p className="nota">
          {esAndroid
            ? 'Descarga la app para Android. Al abrir el archivo, permite la instalación de apps desconocidas.'
            : 'Escanea el código con tu celular Android para descargar la app, o descárgala aquí.'}
        </p>
        <div className="acciones">
          <a href={APK_URL} download="ResiITO.apk" className="boton boton--primario">
            Descargar para Android (.apk)
          </a>
        </div>
      </div>
      {qr && (
        <img className="descarga-qr" src={qr} width="180" height="180" alt="Código QR para descargar la app de ResiITO para Android" />
      )}
    </section>
  )
}
