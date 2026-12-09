import nodemailer from 'nodemailer';
import config from './entorno.js';

const { correo } = config;
const puerto = correo.smtpPuerto;

// Orden de envío:
//   1. BREVO_API_KEY → API HTTPS de Brevo (funciona en Railway, que bloquea SMTP en varios planes)
//   2. SMTP_HOST     → SMTP con nodemailer
//   3. Ninguno       → el correo se muestra en la consola (desarrollo)
const BREVO_API_KEY = correo.brevoApiKey;
const REMITENTE = {
  email: correo.remitente,
  name: correo.nombre
};

const transporte = !BREVO_API_KEY && correo.smtpHost
  ? nodemailer.createTransport({
      host: correo.smtpHost,
      port: puerto,
      secure: puerto === 465,
      auth: correo.smtpUsuario
        ? { user: correo.smtpUsuario, pass: correo.smtpPassword }
        : undefined
    })
  : null;

export const urlFrontend = (ruta) =>
  `${config.urlFrontend}${ruta}`;

const escapar = (texto) =>
  String(texto).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const plantilla = ({ nombre, parrafo, enlace, boton, nota }) => `
<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;color:#111">
  <div style="background:#111;color:#fff;padding:16px 24px;border-bottom:4px solid #f07d1a">
    <strong style="font-size:20px">ResiITO</strong>
  </div>
  <div style="padding:24px">
    <p>Hola, ${escapar(nombre)}:</p>
    <p>${parrafo}</p>
    <p style="margin:28px 0">
      <a href="${enlace}" style="background:#f07d1a;color:#111;padding:12px 20px;border-radius:6px;text-decoration:none;font-weight:bold">${boton}</a>
    </p>
    <p style="font-size:13px;color:#555">${nota}</p>
    <p style="font-size:13px;color:#555">Si el botón no funciona, copia este enlace en tu navegador:<br>${enlace}</p>
  </div>
</div>`;

async function enviarConBrevo({ para, asunto, texto, html }) {
  if (!REMITENTE.email) throw new Error('Falta CORREO_REMITENTE para enviar con Brevo');

  const respuesta = await fetch(correo.brevoApiUrl, {
    method: 'POST',
    headers: { 'api-key': BREVO_API_KEY, 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({
      sender: REMITENTE,
      to: [{ email: para }],
      subject: asunto,
      textContent: texto,
      htmlContent: html
    }),
    signal: AbortSignal.timeout(correo.timeoutMs)
  });

  if (!respuesta.ok) {
    const detalle = await respuesta.text().catch(() => '');
    throw new Error(`Brevo respondió ${respuesta.status}: ${detalle}`);
  }
}

export async function enviarCorreo({ para, asunto, texto, html }) {
  if (BREVO_API_KEY) return enviarConBrevo({ para, asunto, texto, html });

  if (!transporte) {
    console.log(`\n──── Correo (SMTP no configurado) ────\nPara: ${para}\nAsunto: ${asunto}\n\n${texto}\n──────────────────────────────────────\n`);
    return;
  }

  await transporte.sendMail({
    from: correo.smtpFrom,
    to: para,
    subject: asunto,
    text: texto,
    html
  });
}

export const correoActivacion = ({ nombre, correo, enlace, horas }) =>
  enviarCorreo({
    para: correo,
    asunto: 'Activa tu cuenta de ResiITO',
    texto: `Hola, ${nombre}:\n\nLa coordinación de residencias del Tecnológico de Oaxaca creó tu cuenta en ResiITO. Crea tu contraseña para entrar:\n\n${enlace}\n\nEl enlace vence en ${horas} horas.`,
    html: plantilla({
      nombre,
      parrafo: 'La coordinación de residencias del Tecnológico de Oaxaca creó tu cuenta en ResiITO. Crea tu contraseña para empezar a usarla.',
      enlace,
      boton: 'Crear mi contraseña',
      nota: `El enlace vence en ${horas} horas. Si no esperabas este correo, ignóralo.`
    })
  });

export const correoRestablecimiento = ({ nombre, correo, enlace, horas }) =>
  enviarCorreo({
    para: correo,
    asunto: 'Restablece tu contraseña de ResiITO',
    texto: `Hola, ${nombre}:\n\nLa coordinación solicitó restablecer tu contraseña de ResiITO. Para elegir una nueva, abre:\n\n${enlace}\n\nEl enlace vence en ${horas} horas. Si no lo abres, tu contraseña actual sigue funcionando.`,
    html: plantilla({
      nombre,
      parrafo: 'La coordinación solicitó restablecer tu contraseña de ResiITO. Abre el enlace para elegir una nueva.',
      enlace,
      boton: 'Elegir nueva contraseña',
      nota: `El enlace vence en ${horas} horas. Si no lo abres, tu contraseña actual sigue funcionando.`
    })
  });
