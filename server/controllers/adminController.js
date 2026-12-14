import { getMysqlPool } from '../db/mysql.js';
import {
  createToken,
  generateReferralCode,
  hashPassword,
  isValidEmail,
  normalizeEmail,
  normalizeReferralCode,
  verifyPassword,
} from '../utils/referralSecurity.js';
import { buildReferralUrl } from '../utils/appUrl.js';
import { getRotationStatus } from '../services/openaiKeyRotationService.js';
import { logAdminAction } from '../services/auditLog.js';

const VALID_STATUSES = new Set(['active', 'inactive']);

function parseTools(value) {
  if (Array.isArray(value)) return value;
  try {
    const parsed = JSON.parse(value || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function referralResponse(row) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    code: row.code,
    status: row.status,
    created_at: row.created_at,
    updated_at: row.updated_at,
    form_opens: Number(row.form_opens || 0),
    leads_count: Number(row.leads_count || 0),
    referral_url: buildReferralUrl(row.code),
  };
}

function leadResponse(row) {
  return {
    id: row.id,
    referral_id: row.referral_id,
    referral_name: row.referral_name,
    name: row.name,
    email: row.email,
    phone: row.phone,
    tools_interested: parseTools(row.tools_interested),
    referral_code: row.referral_code,
    other_details: row.other_details,
    created_at: row.created_at,
  };
}

async function makeUniqueReferralCode(pool) {
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const code = generateReferralCode();
    const [rows] = await pool.execute('SELECT id FROM referrals WHERE code = ? LIMIT 1', [code]);
    if (rows.length === 0) return code;
  }
  throw new Error('Unable to generate unique referral code');
}

export async function adminLogin(req, res) {
  try {
    const email = normalizeEmail(req.body?.email);
    const password = String(req.body?.password || '');
    if (!email || !password) {
      return res.status(400).json({ success: false, error: 'Email and password are required' });
    }

    const pool = getMysqlPool();
    const [rows] = await pool.execute(
      'SELECT id, name, email, password_hash, role, status FROM admins WHERE email = ? LIMIT 1',
      [email]
    );
    const admin = rows[0];
    if (!admin || admin.status !== 'active' || !verifyPassword(password, admin.password_hash)) {
      return res.status(401).json({ success: false, error: 'Invalid email or password' });
    }

    const token = createToken({ id: admin.id, email: admin.email, name: admin.name, role: 'admin' });
    await logAdminAction(req, { action: 'auth.login', entityType: 'admin', entityId: admin.id, admin });
    return res.json({
      success: true,
      token,
      admin: { id: admin.id, name: admin.name, email: admin.email, admin_role: admin.role, status: admin.status },
    });
  } catch (err) {
    console.error('adminLogin', err);
    return res.status(503).json({ success: false, error: 'Admin database unavailable' });
  }
}

export function adminMe(req, res) {
  return res.json({ success: true, admin: req.admin });
}

export async function adminDashboard(req, res) {
  try {
    const pool = getMysqlPool();
    const [[referrals], [leads], [opens], [recent]] = await Promise.all([
      pool.execute('SELECT COUNT(*) AS total FROM referrals'),
      pool.execute('SELECT COUNT(*) AS total FROM leads'),
      pool.execute('SELECT COUNT(*) AS total FROM referral_form_opens'),
      pool.execute(
        `SELECT l.id, l.referral_id, l.name, l.email, l.phone, l.tools_interested, l.referral_code,
                l.other_details, l.created_at, r.name AS referral_name
         FROM leads l
         JOIN referrals r ON r.id = l.referral_id
         ORDER BY l.created_at DESC
         LIMIT 8`
      ),
    ]);

    return res.json({
      success: true,
      stats: {
        total_referrals: Number(referrals[0]?.total || 0),
        total_leads: Number(leads[0]?.total || 0),
        total_form_opens: Number(opens[0]?.total || 0),
      },
      recent_leads: recent.map(leadResponse),
    });
  } catch (err) {
    console.error('adminDashboard', err);
    return res.status(500).json({ success: false, error: 'Failed to load admin dashboard' });
  }
}

export async function listReferrals(req, res) {
  try {
    const pool = getMysqlPool();
    const search = String(req.query.search || '').trim();
    const params = [];
    let where = '';
    if (search) {
      where = 'WHERE r.name LIKE ? OR r.email LIKE ? OR r.code LIKE ?';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    const [rows] = await pool.execute(
      `SELECT r.id, r.name, r.email, r.code, r.status, r.created_at, r.updated_at,
              COUNT(DISTINCT fo.id) AS form_opens,
              COUNT(DISTINCT l.id) AS leads_count
       FROM referrals r
       LEFT JOIN referral_form_opens fo ON fo.referral_id = r.id
       LEFT JOIN leads l ON l.referral_id = r.id
       ${where}
       GROUP BY r.id
       ORDER BY r.created_at DESC
       LIMIT 500`,
      params
    );

    return res.json({ success: true, referrals: rows.map(referralResponse) });
  } catch (err) {
    console.error('listReferrals', err);
    return res.status(500).json({ success: false, error: 'Failed to load referrals' });
  }
}

export async function createReferral(req, res) {
  try {
    const name = String(req.body?.name || '').trim();
    const email = normalizeEmail(req.body?.email);
    const password = String(req.body?.password || '');
    const pool = getMysqlPool();
    const code = req.body?.code ? normalizeReferralCode(req.body.code) : await makeUniqueReferralCode(pool);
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
    if (!code) {
      return res.status(400).json({ success: false, error: 'Referral code is required' });
    }

    const [result] = await pool.execute(
      'INSERT INTO referrals (name, email, password_hash, code, status) VALUES (?, ?, ?, ?, ?)',
      [name, email, hashPassword(password), code, status]
    );

    const [rows] = await pool.execute(
      `SELECT r.id, r.name, r.email, r.code, r.status, r.created_at, r.updated_at,
              0 AS form_opens, 0 AS leads_count
       FROM referrals r
       WHERE r.id = ?`,
      [result.insertId]
    );

    await logAdminAction(req, {
      action: 'referral.create',
      entityType: 'referral',
      entityId: result.insertId,
      details: { email, code, status },
    });

    return res.status(201).json({ success: true, referral: referralResponse(rows[0]) });
  } catch (err) {
    if (err?.errno === 1062) {
      return res.status(409).json({ success: false, error: 'Referral email or code already exists' });
    }
    console.error('createReferral', err);
    return res.status(500).json({ success: false, error: 'Failed to create referral' });
  }
}

export async function getReferral(req, res) {
  try {
    const pool = getMysqlPool();
    const id = Number(req.params.id);
    const [rows] = await pool.execute(
      `SELECT r.id, r.name, r.email, r.code, r.status, r.created_at, r.updated_at,
              COUNT(DISTINCT fo.id) AS form_opens,
              COUNT(DISTINCT l.id) AS leads_count
       FROM referrals r
       LEFT JOIN referral_form_opens fo ON fo.referral_id = r.id
       LEFT JOIN leads l ON l.referral_id = r.id
       WHERE r.id = ?
       GROUP BY r.id`,
      [id]
    );

    if (!rows[0]) {
      return res.status(404).json({ success: false, error: 'Referral not found' });
    }

    const [leads] = await pool.execute(
      `SELECT l.id, l.referral_id, l.name, l.email, l.phone, l.tools_interested, l.referral_code,
              l.other_details, l.created_at, r.name AS referral_name
       FROM leads l
       JOIN referrals r ON r.id = l.referral_id
       WHERE l.referral_id = ?
       ORDER BY l.created_at DESC
       LIMIT 100`,
      [id]
    );

    return res.json({
      success: true,
      referral: referralResponse(rows[0]),
      leads: leads.map(leadResponse),
    });
  } catch (err) {
    console.error('getReferral', err);
    return res.status(500).json({ success: false, error: 'Failed to load referral' });
  }
}

export async function updateReferral(req, res) {
  try {
    const id = Number(req.params.id);
    const name = String(req.body?.name || '').trim();
    const email = normalizeEmail(req.body?.email);
    const code = normalizeReferralCode(req.body?.code);
    const status = req.body?.status;
    const password = req.body?.password ? String(req.body.password) : '';

    if (!name || !email || !code || !VALID_STATUSES.has(status)) {
      return res.status(400).json({ success: false, error: 'Name, email, code, and status are required' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ success: false, error: 'Valid email is required' });
    }
    if (password && password.length < 8) {
      return res.status(400).json({ success: false, error: 'Password must be at least 8 characters' });
    }

    const pool = getMysqlPool();
    const params = [name, email, code, status];
    let passwordSql = '';
    if (password) {
      passwordSql = ', password_hash = ?';
      params.push(hashPassword(password));
    }
    params.push(id);

    const [result] = await pool.execute(
      `UPDATE referrals
       SET name = ?, email = ?, code = ?, status = ?${passwordSql}
       WHERE id = ?`,
      params
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, error: 'Referral not found' });
    }

    await logAdminAction(req, {
      action: 'referral.update',
      entityType: 'referral',
      entityId: id,
      details: { email, code, status, password_reset: Boolean(password) },
    });

    return getReferral(req, res);
  } catch (err) {
    if (err?.errno === 1062) {
      return res.status(409).json({ success: false, error: 'Referral email or code already exists' });
    }
    console.error('updateReferral', err);
    return res.status(500).json({ success: false, error: 'Failed to update referral' });
  }
}

export async function deleteReferral(req, res) {
  try {
    const pool = getMysqlPool();
    const id = Number(req.params.id);
    const [existing] = await pool.execute('SELECT email, code FROM referrals WHERE id = ?', [id]);
    const [result] = await pool.execute('DELETE FROM referrals WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, error: 'Referral not found' });
    }
    await logAdminAction(req, {
      action: 'referral.delete',
      entityType: 'referral',
      entityId: id,
      details: existing[0] ? { email: existing[0].email, code: existing[0].code } : null,
    });
    return res.json({ success: true });
  } catch (err) {
    console.error('deleteReferral', err);
    return res.status(500).json({ success: false, error: 'Failed to delete referral' });
  }
}

export async function listAdminLeads(req, res) {
  try {
    const pool = getMysqlPool();
    const { referralId, tool, startDate, endDate } = req.query;
    const search = String(req.query.search || '').trim();
    const where = [];
    const params = [];

    if (referralId) {
      where.push('l.referral_id = ?');
      params.push(Number(referralId));
    }
    if (tool) {
      where.push("JSON_SEARCH(l.tools_interested, 'one', ?) IS NOT NULL");
      params.push(String(tool));
    }
    if (startDate) {
      where.push('DATE(l.created_at) >= ?');
      params.push(String(startDate));
    }
    if (endDate) {
      where.push('DATE(l.created_at) <= ?');
      params.push(String(endDate));
    }
    if (search) {
      where.push('(l.name LIKE ? OR l.email LIKE ? OR l.phone LIKE ?)');
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
    const [leads] = await pool.execute(
      `SELECT l.id, l.referral_id, l.name, l.email, l.phone, l.tools_interested, l.referral_code,
              l.other_details, l.created_at, r.name AS referral_name
       FROM leads l
       JOIN referrals r ON r.id = l.referral_id
       ${whereSql}
       ORDER BY l.created_at DESC
       LIMIT 1000`,
      params
    );
    const [referrals] = await pool.execute('SELECT id, name, code FROM referrals ORDER BY name ASC');

    return res.json({
      success: true,
      leads: leads.map(leadResponse),
      referrals,
    });
  } catch (err) {
    console.error('listAdminLeads', err);
    return res.status(500).json({ success: false, error: 'Failed to load leads' });
  }
}

export async function openaiKeyStatus(_req, res) {
  try {
    const status = getRotationStatus();
    return res.json({
      configured: status.configured,
      rotationEnabled: status.rotationEnabled,
      lastRotationAt: status.lastRotationAt,
      activeKeyFingerprint: status.activeKeyFingerprint,
      hasPrevious: status.hasPrevious,
      previousKeyFingerprint: status.previousKeyFingerprint,
      pendingEnvSync: status.pendingEnvSync,
      automaticKeyCreationSupported: status.automaticKeyCreationSupported,
    });
  } catch (err) {
    console.error('openaiKeyStatus', err?.message || err);
    return res.status(500).json({ success: false, error: 'Failed to load OpenAI key status' });
  }
}
