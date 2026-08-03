import 'dotenv/config';
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { getMysqlPool, closeMysqlPool } from '../mysql.js';
import { hashPassword, normalizeEmail } from '../../utils/referralSecurity.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

async function run() {
  const pool = getMysqlPool();
  const schema = readFileSync(join(__dirname, 'schema.sql'), 'utf8');
  const statements = schema
    .split(/;\s*(?:\r?\n|$)/)
    .map((statement) => statement.trim())
    .filter(Boolean);

  for (const statement of statements) {
    await pool.query(statement);
  }

  const adminEmail = normalizeEmail(process.env.DEFAULT_ADMIN_EMAIL || 'admin@toolkitpro.com');
  const adminPassword = process.env.DEFAULT_ADMIN_PASSWORD || 'Admin@123';
  const adminName = process.env.DEFAULT_ADMIN_NAME || 'ToolkitPro Admin';
  const [existing] = await pool.execute('SELECT id FROM admins WHERE email = ? LIMIT 1', [adminEmail]);

  if (existing.length === 0) {
    await pool.execute(
      'INSERT INTO admins (name, email, password_hash, status) VALUES (?, ?, ?, ?)',
      [adminName, adminEmail, hashPassword(adminPassword), 'active']
    );
    console.log(`Seeded default admin: ${adminEmail}`);
  } else {
    console.log(`Default admin already exists: ${adminEmail}`);
  }

  console.log('MySQL referral module migration complete.');
}

run()
  .catch((err) => {
    console.error('MySQL migration failed:', err.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closeMysqlPool();
  });
