import { getMysqlPool } from '../db/mysql.js';
import {
  hashIp,
  isValidEmail,
  normalizeEmail,
  resolveReferralCode,
} from '../utils/referralSecurity.js';

const TOOL_OPTIONS = new Set([
  'All Tools',
  'ToolkitPro AI',
  'Education Tools',
  'Kids Tool',
  'Text Tools',
  'Developer Tools',
  'PDF Tools',
  'SEO Tools',
  'Writing Tools',
  'Security & Random',
  'Calculators',
]);

function cleanTools(input) {
  if (!Array.isArray(input)) return [];
  return input.map((tool) => String(tool).trim()).filter((tool) => TOOL_OPTIONS.has(tool));
}

function getClientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (forwarded) return String(forwarded).split(',')[0].trim();
  return req.ip || req.socket?.remoteAddress || null;
}

async function findReferralByCode(pool, code) {
  const [rows] = await pool.execute(
    'SELECT id, name, email, code, status FROM referrals WHERE code = ? LIMIT 1',
    [code]
  );
  return rows[0] || null;
}

async function trackFormOpen(pool, req, referral) {
  const ipHash = hashIp(getClientIp(req));
  const userAgent = String(req.headers['user-agent'] || '').slice(0, 500) || null;
  const cooldownMinutes = Number(process.env.REFERRAL_OPEN_COOLDOWN_MINUTES || 30);

  if (ipHash) {
    const [recent] = await pool.execute(
      `SELECT id
       FROM referral_form_opens
       WHERE referral_id = ?
         AND ip_hash = ?
         AND created_at >= DATE_SUB(NOW(), INTERVAL ? MINUTE)
       LIMIT 1`,
      [referral.id, ipHash, cooldownMinutes]
    );
    if (recent.length > 0) return false;
  }

  await pool.execute(
    'INSERT INTO referral_form_opens (referral_id, referral_code, ip_hash, user_agent) VALUES (?, ?, ?, ?)',
    [referral.id, referral.code, ipHash, userAgent]
  );
  return true;
}

export async function validateReferralForm(req, res) {
  try {
    const code = resolveReferralCode(req.params.code || req.query.ref);
    if (!code) {
      return res.status(400).json({ success: false, error: 'Referral code is required' });
    }

    const pool = getMysqlPool();
    const referral = await findReferralByCode(pool, code);
    if (!referral) {
      return res.status(404).json({ success: false, error: 'Invalid referral code' });
    }
    if (referral.status !== 'active') {
      return res.status(403).json({ success: false, error: 'Referral account is inactive' });
    }

    let counted = false;
    if (req.query.track === '1') {
      counted = await trackFormOpen(pool, req, referral);
    }

    return res.json({
      success: true,
      counted,
      referral: {
        name: referral.name,
        code: referral.code,
      },
    });
  } catch (err) {
    console.error('validateReferralForm', err);
    return res.status(500).json({ success: false, error: 'Failed to validate referral' });
  }
}

export async function submitLead(req, res) {
  try {
    const name = String(req.body?.name || '').trim();
    const email = normalizeEmail(req.body?.email);
    const phone = String(req.body?.phone || '').trim();
    const referralCode = resolveReferralCode(req.body?.referral_code || req.body?.referralCode);
    const tools = cleanTools(req.body?.tools_interested || req.body?.toolsInterested);
    const otherDetails = String(req.body?.other_details || req.body?.otherDetails || '').trim() || null;

    if (!name) return res.status(400).json({ success: false, error: 'Name is required' });
    if (!email || !isValidEmail(email)) return res.status(400).json({ success: false, error: 'Valid email is required' });
    if (!phone) return res.status(400).json({ success: false, error: 'Phone is required' });
    if (tools.length === 0) {
      return res.status(400).json({ success: false, error: 'Select at least one tool' });
    }
    if (!referralCode) {
      return res.status(400).json({ success: false, error: 'Referral code is required' });
    }

    const pool = getMysqlPool();
    const referral = await findReferralByCode(pool, referralCode);
    if (!referral) {
      return res.status(404).json({ success: false, error: 'Invalid referral code' });
    }
    if (referral.status !== 'active') {
      return res.status(403).json({ success: false, error: 'Referral account is inactive' });
    }

    const [result] = await pool.execute(
      `INSERT INTO leads (referral_id, name, email, phone, tools_interested, referral_code, other_details)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [referral.id, name, email, phone, JSON.stringify(tools), referral.code, otherDetails]
    );

    return res.status(201).json({
      success: true,
      lead: {
        id: result.insertId,
        referral_code: referral.code,
      },
    });
  } catch (err) {
    console.error('submitLead', err);
    return res.status(500).json({ success: false, error: 'Failed to submit lead' });
  }
}
