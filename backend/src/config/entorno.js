// Configuración central del backend.
// Todas las variables de entorno se leen aquí (desde .env o desde el panel de Railway)
// y el resto del código importa este objeto en lugar de usar process.env directamente.
// Al importar dotenv/config aquí, el .env se carga antes que cualquier otro módulo lo necesite.
import 'dotenv/config';

const texto = (nombre, porDefecto) => {
  const valor = process.env[nombre];
  return valor === undefined || valor.trim() === '' ? porDefecto : valor.trim();
};

const numero = (nombre, porDefecto) => {
  const valor = Number(texto(nombre, porDefecto));
  if (!Number.isFinite(valor)) throw new Error(`La variable ${nombre} debe ser un número`);
  return valor;
};

const booleano = (nombre, porDefecto) => texto(nombre, String(porDefecto)).toLowerCase() !== 'false';

const sinDiagonalFinal = (url) => url?.replace(/\/+$/, '');

const config = {
  // Servidor
  puerto: numero('PORT', 3000),
  produccion: texto('NODE_ENV', 'development') === 'production',
  urlFrontend: sinDiagonalFinal(texto('FRONTEND_URL', 'http://localhost:5173').split(',')[0].trim()),
  origenesCors: texto('FRONTEND_URL', '')
    .split(',').map((o) => sinDiagonalFinal(o.trim())).filter(Boolean),
  dominioPublico: texto('RAILWAY_PUBLIC_DOMAIN'),
  urlPublica: sinDiagonalFinal(texto('URL_PUBLICA')),
  logPeticiones: booleano('LOG_PETICIONES', true),

  // Base de datos
  db: {
    url: texto('DATABASE_URL'),
    host: texto('DB_HOST', 'localhost'),
    puerto: numero('DB_PORT', 5432),
    nombre: texto('DB_NAME', 'resiito'),
    usuario: texto('DB_USER', 'postgres'),
    password: texto('DB_PASSWORD')
  },

  // Seguridad
  jwtSecret: texto('JWT_SECRET'),
  jwtExpira: texto('JWT_EXPIRA', '2h'),
  bcryptRondas: numero('BCRYPT_RONDAS', 12),
  horasActivacion: numero('HORAS_ACTIVACION', 48),
  horasRestablecimiento: numero('HORAS_RESTABLECIMIENTO', 24),

  // Reglas del sistema
  maxPostulaciones: numero('MAX_POSTULACIONES', 3),
  pdfMaxMb: numero('PDF_MAX_MB', 10),
  carpetaUploads: texto('UPLOADS_DIR', 'uploads'),

  // Correo
  correo: {
    brevoApiKey: texto('BREVO_API_KEY'),
    brevoApiUrl: texto('BREVO_API_URL', 'https://api.brevo.com/v3/smtp/email'),
    remitente: texto('CORREO_REMITENTE', texto('SMTP_USER')),
    nombre: texto('CORREO_NOMBRE', 'ResiITO'),
    timeoutMs: numero('CORREO_TIMEOUT_MS', 15000),
    smtpHost: texto('SMTP_HOST'),
    smtpPuerto: numero('SMTP_PORT', 587),
    smtpUsuario: texto('SMTP_USER'),
    smtpPassword: texto('SMTP_PASSWORD'),
    smtpFrom: texto('SMTP_FROM', texto('SMTP_USER'))
  }
};

if (!config.jwtSecret) {
  throw new Error('Falta JWT_SECRET en el archivo .env (revisa .env.example)');
}

export default config;
