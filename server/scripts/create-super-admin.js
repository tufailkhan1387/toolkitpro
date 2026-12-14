/**
 * Create a super admin, or promote an existing admin to super admin.
 *
 * Usage (from the server folder):
 *   npm run create:super-admin -- --email owner@example.com --name "Site Owner"
 *
 * The password is read from the SUPER_ADMIN_PASSWORD environment variable so it
 * never ends up in shell history. It is required for a new admin; for an
 * existing admin it is optional and, when given, resets their password.
 * Run `npm run migrate:mysql` first so the admins.role column exists.
 */
import 'dotenv/config';
import { closeMysqlPool, getMysqlPool } from '../db/mysql.js';
import { hashPassword, isValidEmail, normalizeEmail } from '../utils/referralSecurity.js';

function readArg(name) {
  const index = process.argv.indexOf(`--${name}`);
  return index === -1 ? '' : String(process.argv[index + 1] || '');
}

async function run() {
  const email = normalizeEmail(readArg('email'));
  const name = readArg('name').trim();
  const password = process.env.SUPER_ADMIN_PASSWORD || '';

  if (!isValidEmail(email)) {
    throw new Error('Pass a valid --email');
  }
  if (password && password.length < 8) {
    throw new Error('SUPER_ADMIN_PASSWORD must be at least 8 characters');
  }

  const pool = getMysqlPool();
  const [rows] = await pool.execute('SELECT id FROM admins WHERE email = ? LIMIT 1', [email]);

  if (rows[0]) {
    const params = ['super_admin', 'active'];
    let extraSql = '';
    if (name) {
      extraSql += ', name = ?';
      params.push(name);
    }
    if (password) {
      extraSql += ', password_hash = ?';
      params.push(hashPassword(password));
    }
    params.push(rows[0].id);
    await pool.execute(`UPDATE admins SET role = ?, status = ?${extraSql} WHERE id = ?`, params);
    console.log(`Promoted ${email} to super_admin${password ? ' and reset the password' : ''}.`);
    return;
  }

  if (!password) {
    throw new Error('Set SUPER_ADMIN_PASSWORD to create a new super admin');
  }
  await pool.execute(
    'INSERT INTO admins (name, email, password_hash, role, status) VALUES (?, ?, ?, ?, ?)',
    [name || 'Super Admin', email, hashPassword(password), 'super_admin', 'active']
  );
  console.log(`Created super admin ${email}.`);
}

run()
  .catch((err) => {
    console.error('create-super-admin failed:', err.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closeMysqlPool();
  });
