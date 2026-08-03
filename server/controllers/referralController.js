import { getMysqlPool } from '../db/mysql.js';
import {
  createToken,
  maskEmail,
  maskPhone,
  normalizeEmail,
  verifyPassword,
} from '../utils/referralSecurity.js';
import { buildReferralUrl } from '../utils/appUrl.js';

function parseTools(value) {
  if (Array.isArray(value)) return value;
  try {
    const parsed = JSON.parse(value || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function maskedLead(row) {
  return {
    id: row.id,
    name: row.name,
    email: maskEmail(row.email),
    phone: maskPhone(row.phone),
    tools_interested: parseTools(row.tools_interested),
    other_details: row.other_details,
    created_at: row.created_at,
  };
}

export async function referralLogin(req, res) {
  try {
    const email = normalizeEmail(req.body?.email);
    const password = String(req.body?.password || '');
    if (!email || !password) {
      return res.status(400).json({ success: false, error: 'Email and password are required' });
    }

    const pool = getMysqlPool();
    const [rows] = await pool.execute(
      'SELECT id, name, email, password_hash, code, status FROM referrals WHERE email = ? LIMIT 1',
      [email]
    );
    const referral = rows[0];
    if (!referral || referral.status !== 'active' || !verifyPassword(password, referral.password_hash)) {
      return res.status(401).json({ success: false, error: 'Invalid email or password' });
    }

    const token = createToken({
      id: referral.id,
      email: referral.email,
      name: referral.name,
      code: referral.code,
      role: 'referral',
    });

    return res.json({
      success: true,
      token,
      referral: {
        id: referral.id,
        name: referral.name,
        email: referral.email,
        code: referral.code,
        referral_url: buildReferralUrl(referral.code),
      },
    });
  } catch (err) {
    console.error('referralLogin', err);
    return res.status(503).json({ success: false, error: 'Referral database unavailable' });
  }
}

export function referralMe(req, res) {
  return res.json({
    success: true,
    referral: {
      id: req.referral.id,
      name: req.referral.name,
      email: req.referral.email,
      code: req.referral.code,
      referral_url: buildReferralUrl(req.referral.code),
    },
  });
}

export async function referralDashboard(req, res) {
  try {
    const pool = getMysqlPool();
    const referralId = Number(req.referral.id);
    const [[referralRows], [openRows], [leadRows], [leads]] = await Promise.all([
      pool.execute('SELECT id, name, email, code, status FROM referrals WHERE id = ? LIMIT 1', [referralId]),
      pool.execute('SELECT COUNT(*) AS total FROM referral_form_opens WHERE referral_id = ?', [referralId]),
      pool.execute('SELECT COUNT(*) AS total FROM leads WHERE referral_id = ?', [referralId]),
      pool.execute(
        `SELECT id, name, email, phone, tools_interested, other_details, created_at
         FROM leads
         WHERE referral_id = ?
         ORDER BY created_at DESC
         LIMIT 10`,
        [referralId]
      ),
    ]);

    const referral = referralRows[0];
    if (!referral || referral.status !== 'active') {
      return res.status(403).json({ success: false, error: 'Referral account is inactive' });
    }

    return res.json({
      success: true,
      referral: {
        id: referral.id,
        name: referral.name,
        email: referral.email,
        code: referral.code,
        referral_url: buildReferralUrl(referral.code),
      },
      stats: {
        total_form_opens: Number(openRows[0]?.total || 0),
        total_leads: Number(leadRows[0]?.total || 0),
      },
      leads: leads.map(maskedLead),
    });
  } catch (err) {
    console.error('referralDashboard', err);
    return res.status(500).json({ success: false, error: 'Failed to load referral dashboard' });
  }
}

export async function referralLeads(req, res) {
  try {
    const pool = getMysqlPool();
    const [rows] = await pool.execute(
      `SELECT id, name, email, phone, tools_interested, other_details, created_at
       FROM leads
       WHERE referral_id = ?
       ORDER BY created_at DESC
       LIMIT 500`,
      [Number(req.referral.id)]
    );

    return res.json({ success: true, leads: rows.map(maskedLead) });
  } catch (err) {
    console.error('referralLeads', err);
    return res.status(500).json({ success: false, error: 'Failed to load referral leads' });
  }
}
