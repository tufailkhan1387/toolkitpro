import mysql from 'mysql2/promise';

let pool;

function requireEnv(name, fallback) {
  const value = process.env[name] || fallback;
  if (!value) {
    throw new Error(`${name} is required for MySQL referral module`);
  }
  return value;
}

export function getMysqlPool() {
  if (!pool) {
    pool = mysql.createPool({
      host: requireEnv('MYSQL_HOST', 'localhost'),
      port: Number(process.env.MYSQL_PORT || 3306),
      user: requireEnv('MYSQL_USER'),
      password: process.env.MYSQL_PASSWORD || '',
      database: requireEnv('MYSQL_DATABASE'),
      waitForConnections: true,
      connectionLimit: Number(process.env.MYSQL_CONNECTION_LIMIT || 10),
      namedPlaceholders: true,
    });
  }

  return pool;
}

export async function query(sql, params = []) {
  const [rows] = await getMysqlPool().execute(sql, params);
  return rows;
}

export async function closeMysqlPool() {
  if (pool) {
    await pool.end();
    pool = null;
  }
}
