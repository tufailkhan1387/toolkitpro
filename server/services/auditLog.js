import { getMysqlPool } from '../db/mysql.js';
import { hashIp } from '../utils/referralSecurity.js';

/**
 * Records an admin action. Never throws: a failed audit write must not
 * break the action itself.
 */
export async function logAdminAction(req, { action, entityType = null, entityId = null, details = null, admin = req.admin }) {
  try {
    await getMysqlPool().execute(
      `INSERT INTO admin_audit_logs (admin_id, admin_email, action, entity_type, entity_id, details, ip_hash)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        admin?.id ?? null,
        admin?.email ?? null,
        action,
        entityType,
        entityId == null ? null : String(entityId),
        details == null ? null : JSON.stringify(details),
        hashIp(req.ip),
      ]
    );
  } catch (err) {
    console.error('logAdminAction', err?.message || err);
  }
}
