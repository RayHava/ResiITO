
import pg from 'pg';
import config from './entorno.js';

const { Pool } = pg;

// En Railway (y otros servicios) la conexión llega en DATABASE_URL.
// En desarrollo se usan las variables DB_* del archivo .env.
const pool = new Pool(
  config.db.url
    ? { connectionString: config.db.url }
    : {
        host: config.db.host,
        port: config.db.puerto,
        database: config.db.nombre,
        user: config.db.usuario,
        password: config.db.password
      }
);

export const query = (text, params) => pool.query(text, params);

export const verificarConexion = async () => {
  const resultado = await pool.query('SELECT NOW() AS fecha');
  console.log('PostgreSQL conectado:', resultado.rows[0].fecha);
};

export default pool;
