
import path from 'node:path';
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import swaggerUi from 'swagger-ui-express';
import authRoutes from './routes/authRoutes.js';
import vacantesRoutes from './routes/vacantesRoutes.js';
import postulacionesRoutes from './routes/postulacionesRoutes.js';
import residenciasRoutes from './routes/residenciasRoutes.js';
import reportesRoutes from './routes/reportesRoutes.js';
import evaluacionesRoutes from './routes/evaluacionesRoutes.js';
import consumoRoutes from './routes/consumoRoutes.js';
import { medirConsumo } from './middleware/metricasMiddleware.js';
import { distDir, hayFrontend } from './config/frontend.js';

import swaggerSpec from './config/swagger.js';
import { verificarConexion } from './config/database.js';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT || 3000);

// Si hay un túnel o proxy local delante (cloudflared, ngrok), toma la IP real del cliente
app.set('trust proxy', 'loopback');
app.use(cors());
app.use(express.json());
app.use(medirConsumo);
app.use('/api/auth', authRoutes);
app.use('/api/vacantes', vacantesRoutes);
app.use('/api/postulaciones', postulacionesRoutes);
app.use('/api/residencias', residenciasRoutes);
app.use('/api/reportes', reportesRoutes);
app.use('/api/evaluaciones', evaluacionesRoutes);
app.use('/api/consumo', consumoRoutes);

// Si ya compilaste el frontend (npm run build), el backend también lo sirve:
// así el celular solo necesita UNA dirección (http://IP-de-tu-PC:3000).
if (hayFrontend()) {
  app.use(express.static(distDir, {
    index: false,
    maxAge: '1h',
    setHeaders: (res, archivo) => {
      if (archivo.endsWith('index.html') || archivo.endsWith('manifest.webmanifest')) {
        res.setHeader('Cache-Control', 'no-cache');
      }
    }
  }));
  // Cualquier ruta que no sea API devuelve la app React (react-router resuelve la pantalla)
  app.get(/^\/(?!api(?:\/|-docs|$)).*/, (req, res) => res.sendFile(path.join(distDir, 'index.html')));
}

app.get('/api', (req, res) => {
  res.json({
    mensaje: 'Bienvenido a ResiITO',
    proyecto: 'Plataforma de Residencias Profesionales del ITO',
    estado: 'Servidor funcionando correctamente'
  });
});

/**
 * @openapi
 * /:
 *   get:
 *     tags:
 *       - Sistema
 *     summary: Verificar el funcionamiento de ResiITO
 *     responses:
 *       200:
 *         description: Servidor funcionando correctamente
 */
app.get('/', (req, res) => {
  res.json({
    mensaje: 'Bienvenido a ResiITO',
    proyecto: 'Plataforma de Residencias Profesionales del ITO',
    estado: 'Servidor funcionando correctamente'
  });
});

app.get('/api/health', async (req, res) => {
  try {
    await verificarConexion();
    res.json({
      estado: 'OK',
      baseDatos: 'PostgreSQL conectada'
    });
  } catch (error) {
    res.status(503).json({
      estado: 'ERROR',
      mensaje: 'No se pudo conectar a PostgreSQL'
    });
  }
});

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use((req, res) => {
  res.status(404).json({
    error: 'NOT_FOUND',
    message: 'Endpoint not found'
  });
});

const iniciarServidor = async () => {
  try {
    await verificarConexion();

    app.listen(PORT, () => {
      console.log(`Servidor: http://localhost:${PORT}`);
      console.log(`Swagger: http://localhost:${PORT}/api-docs`);
      console.log(`Health: http://localhost:${PORT}/api/health`);
      console.log(hayFrontend()
        ? `Web: http://localhost:${PORT}  (frontend compilado, listo para abrir desde el celular)`
        : 'Web: aún no compilada. Ejecuta "npm run build" en la raíz para servirla desde aquí.');
    });
  } catch (error) {
    console.error('Error al conectar PostgreSQL:', error.message);
    process.exit(1);
  }
};

iniciarServidor();
