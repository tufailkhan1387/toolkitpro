import { getMysqlPool } from '../db/mysql.js';
import { logAdminAction } from '../services/auditLog.js';
import { isValidAdminRole } from '../utils/adminRoles.js';
import { hashPassword, isValidEmail, normalizeEmail } from '../utils/referralSecurity.js';

const VALID_STATUSES = new Set(['active', 'inactive']);
const ADMIN_COLUMNS = 'id, name, email, role, status, created_at, updated_at';

function adminUserResponse(row) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    status: row.status,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

async function countOtherActiveSuperAdmins(pool, excludeId) {
  const [rows] = await pool.execute(
    "SELECT COUNT(*) AS total FROM admins WHERE role = 'super_admin' AND status = 'active' AND id <> ?",
    [excludeId]
  );
  return Number(rows[0]?.total || 0);
}

export async function listAdminUsers(_req, res) {
  try {
    const [rows] = await getMysqlPool().execute(`SELECT ${ADMIN_COLUMNS} FROM admins ORDER BY created_at ASC`);
    return res.json({ success: true, admins: rows.map(adminUserResponse) });
  } catch (err) {
    console.error('listAdminUsers', err);
    return res.status(500).json({ success: false, error: 'Failed to load admin users' });
  }
}

export async function createAdminUser(req, res) {
  try {
    const name = String(req.body?.name || '').trim();
    const email = normalizeEmail(req.body?.email);
    const password = String(req.body?.password || '');
    const role = req.body?.role;
    const status = VALID_STATUSES.has(req.body?.status) ? req.body.status : 'active';

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, error: 'Name, email, and password are required' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ success: false, error: 'Valid email is required' });
    }
    if (password.length < 8) {
      return res.status(400).json({ success: false, error: 'Password must be at least 8 characters' });
    }
    if (!isValidAdminRole(role)) {
      return res.status(400).json({ success: false, error: 'Valid role is required' });
    }

    const pool = getMysqlPool();
    const [result] = await pool.execute(
      'INSERT INTO admins (name, email, password_hash, role, status) VALUES (?, ?, ?, ?, ?)',
      [name, email, hashPassword(password), role, status]
    );
    const [rows] = await pool.execute(`SELECT ${ADMIN_COLUMNS} FROM admins WHERE id = ?`, [result.insertId]);

    await logAdminAction(req, {
      action: 'admin_user.create',
      entityType: 'admin',
      entityId: result.insertId,
      details: { email, role, status },
    });

    return res.status(201).json({ success: true, admin: adminUserResponse(rows[0]) });
  } catch (err) {
    if (err?.errno === 1062) {
      return res.status(409).json({ success: false, error: 'An admin with this email already exists' });
    }
    console.error('createAdminUser', err);
    return res.status(500).json({ success: false, error: 'Failed to create admin user' });
  }
}

export async function updateAdminUser(req, res) {
  try {
    const id = Number(req.params.id);
    const name = String(req.body?.name || '').trim();
    const email = normalizeEmail(req.body?.email);
    const role = req.body?.role;
    const status = req.body?.status;
    const password = req.body?.password ? String(req.body.password) : '';

    if (!name || !email || !isValidAdminRole(role) || !VALID_STATUSES.has(status)) {
      return res.status(400).json({ success: false, error: 'Name, email, role, and status are required' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ success: false, error: 'Valid email is required' });
    }
    if (password && password.length < 8) {
      return res.status(400).json({ success: false, error: 'Password must be at least 8 characters' });
    }

    const pool = getMysqlPool();
    const [existingRows] = await pool.execute(`SELECT ${ADMIN_COLUMNS} FROM admins WHERE id = ?`, [id]);
    const existing = existingRows[0];
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Admin user not found' });
    }

    const isSelf = id === req.admin.id;
    if (isSelf && (role !== existing.role || status !== existing.status)) {
      return res.status(400).json({ success: false, error: 'You cannot change your own role or status' });
    }

    const losesSuperAdmin =
      existing.role === 'super_admin' && existing.status === 'active' && (role !== 'super_admin' || status !== 'active');
    if (losesSuperAdmin && (await countOtherActiveSuperAdmins(pool, id)) === 0) {
      return res.status(409).json({ success: false, error: 'At least one active super admin is required' });
    }

    const params = [name, email, role, status];
    let passwordSql = '';
    if (password) {
      passwordSql = ', password_hash = ?';
      params.push(hashPassword(password));
    }
    params.push(id);
    await pool.execute(`UPDATE admins SET name = ?, email = ?, role = ?, status = ?${passwordSql} WHERE id = ?`, params);

    const [rows] = await pool.execute(`SELECT ${ADMIN_COLUMNS} FROM admins WHERE id = ?`, [id]);

    const changes = {};
    for (const key of ['name', 'email', 'role', 'status']) {
      if (rows[0][key] !== existing[key]) changes[key] = { from: existing[key], to: rows[0][key] };
    }
    if (password) changes.password = 'reset';
    await logAdminAction(req, { action: 'admin_user.update', entityType: 'admin', entityId: id, details: changes });

    return res.json({ success: true, admin: adminUserResponse(rows[0]) });
  } catch (err) {
    if (err?.errno === 1062) {
      return res.status(409).json({ success: false, error: 'An admin with this email already exists' });
    }
    console.error('updateAdminUser', err);
    return res.status(500).json({ success: false, error: 'Failed to update admin user' });
  }
}

export async function deleteAdminUser(req, res) {
  try {
    const id = Number(req.params.id);
    if (id === req.admin.id) {
      return res.status(400).json({ success: false, error: 'You cannot delete your own account' });
    }

    const pool = getMysqlPool();
    const [existingRows] = await pool.execute(`SELECT ${ADMIN_COLUMNS} FROM admins WHERE id = ?`, [id]);
    const existing = existingRows[0];
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Admin user not found' });
    }
    if (
      existing.role === 'super_admin' &&
      existing.status === 'active' &&
      (await countOtherActiveSuperAdmins(pool, id)) === 0
    ) {
      return res.status(409).json({ success: false, error: 'At least one active super admin is required' });
    }

    await pool.execute('DELETE FROM admins WHERE id = ?', [id]);
    await logAdminAction(req, {
      action: 'admin_user.delete',
      entityType: 'admin',
      entityId: id,
      details: { email: existing.email, role: existing.role },
    });

    return res.json({ success: true });
  } catch (err) {
    console.error('deleteAdminUser', err);
    return res.status(500).json({ success: false, error: 'Failed to delete admin user' });
  }
}

export async function listAuditLogs(req, res) {
  try {
    const limit = Math.min(Math.max(Number(req.query.limit) || 200, 1), 500);
    const [rows] = await getMysqlPool().query(
      `SELECT l.id, l.admin_id, l.admin_email, a.name AS admin_name, a.role AS admin_role, l.action, l.entity_type, l.entity_id,
              l.details, l.ip_hash, l.created_at
       FROM admin_audit_logs l
       LEFT JOIN admins a ON a.id = l.admin_id
       ORDER BY l.created_at DESC, l.id DESC
       LIMIT ?`,
      [limit]
    );

    return res.json({
      success: true,
      logs: rows.map((row) => ({
        ...row,
        details: typeof row.details === 'string' ? JSON.parse(row.details) : row.details,
      })),
    });
  } catch (err) {
    console.error('listAuditLogs', err);
    return res.status(500).json({ success: false, error: 'Failed to load audit logs' });
  }
}
