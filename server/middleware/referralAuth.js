import { getMysqlPool } from '../db/mysql.js';
import { verifyToken } from '../utils/referralSecurity.js';

function readBearer(req) {
  const authHeader = req.headers.authorization;
  return authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
}

/**
 * Verifies the admin token, then reloads the admin from the database so that
 * role changes and deactivation take effect immediately (not only after the
 * 24h token expires).
 */
export async function requireAdmin(req, res, next) {
  const payload = verifyToken(readBearer(req));
  if (!payload || payload.role !== 'admin' || !payload.id) {
    return res.status(401).json({ success: false, error: 'Admin authentication required' });
  }

  let admin;
  try {
    const [rows] = await getMysqlPool().execute(
      'SELECT id, name, email, role, status FROM admins WHERE id = ? LIMIT 1',
      [payload.id]
    );
    admin = rows[0];
  } catch (err) {
    console.error('requireAdmin', err);
    return res.status(503).json({ success: false, error: 'Admin database unavailable' });
  }

  if (!admin || admin.status !== 'active') {
    return res.status(401).json({ success: false, error: 'Admin authentication required' });
  }

  req.admin = { id: admin.id, name: admin.name, email: admin.email, role: 'admin', admin_role: admin.role };
  return next();
}

/** Use after requireAdmin. Allows only the listed admin roles. */
export function requireAdminRole(...roles) {
  return (req, res, next) => {
    if (!req.admin || !roles.includes(req.admin.admin_role)) {
      return res.status(403).json({ success: false, error: 'You do not have permission for this action' });
    }
    return next();
  };
}

export function requireReferral(req, res, next) {
  const payload = verifyToken(readBearer(req));
  if (!payload || payload.role !== 'referral') {
    return res.status(401).json({ success: false, error: 'Referral authentication required' });
  }

  req.referral = payload;
  return next();
}
