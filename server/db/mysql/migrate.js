import 'dotenv/config';
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { getMysqlPool, closeMysqlPool } from '../mysql.js';
import { hashPassword, normalizeEmail } from '../../utils/referralSecurity.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

/**
 * Databases created before admin roles existed have no `role` column.
 * Add it, and promote every existing admin to super_admin so nobody loses
 * the full access they had before roles were introduced.
 */
async function ensureAdminRoleColumn(pool) {
  const [columns] = await pool.execute(
    `SELECT COLUMN_NAME FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'admins' AND COLUMN_NAME = 'role'`
  );
  if (columns.length > 0) return;

  await pool.query(
    `ALTER TABLE admins
     ADD COLUMN role ENUM('super_admin', 'admin', 'editor', 'seo_manager') NOT NULL DEFAULT 'admin' AFTER password_hash`
  );
  const [result] = await pool.query("UPDATE admins SET role = 'super_admin'");
  console.log(`Added admins.role column; promoted ${result.affectedRows} existing admin(s) to super_admin.`);
}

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

  await ensureAdminRoleColumn(pool);

  const adminEmail = normalizeEmail(process.env.DEFAULT_ADMIN_EMAIL || 'admin@toolkitpro.com');
  const adminPassword = process.env.DEFAULT_ADMIN_PASSWORD || 'Admin@123';
  const adminName = process.env.DEFAULT_ADMIN_NAME || 'ToolkitPro Admin';
  const [existing] = await pool.execute('SELECT id FROM admins WHERE email = ? LIMIT 1', [adminEmail]);
  const [superAdmins] = await pool.execute("SELECT id FROM admins WHERE role = 'super_admin' LIMIT 1");

  if (existing.length === 0) {
    // The first seeded admin becomes super admin so the panel always has an owner.
    const role = superAdmins.length === 0 ? 'super_admin' : 'admin';
    await pool.execute(
      'INSERT INTO admins (name, email, password_hash, role, status) VALUES (?, ?, ?, ?, ?)',
      [adminName, adminEmail, hashPassword(adminPassword), role, 'active']
    );
    console.log(`Seeded default admin (${role}): ${adminEmail}`);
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
