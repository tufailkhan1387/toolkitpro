import { getMysqlPool } from '../db/mysql.js';
import { logAdminAction } from '../services/auditLog.js';
import { normalizePath } from './seoController.js';

const MAX_FAQS = 30;

function parseFaqs(value) {
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/** Returns cleaned [{ q, a }] or { error }. */
export function validateFaqs(value) {
  if (!Array.isArray(value) || value.length === 0 || value.length > MAX_FAQS) {
    return { error: `Add between 1 and ${MAX_FAQS} questions` };
  }
  const faqs = [];
  for (const [index, item] of value.entries()) {
    const q = typeof item?.q === 'string' ? item.q.trim() : '';
    const a = typeof item?.a === 'string' ? item.a.trim() : '';
    if (!q || q.length > 300) return { error: `Question ${index + 1}: question is required (max 300 characters)` };
    if (!a || a.length > 3000) return { error: `Question ${index + 1}: answer is required (max 3000 characters)` };
    faqs.push({ q, a });
  }
  return { faqs };
}

/** Public: FAQ overrides by page path. Pages without one keep the FAQs in their code. */
export async function getSiteFaqs(_req, res) {
  try {
    const [rows] = await getMysqlPool().execute('SELECT path, faqs FROM tool_faqs');
    res.set('Cache-Control', 'public, max-age=60');
    return res.json({ success: true, faqs: Object.fromEntries(rows.map((row) => [row.path, parseFaqs(row.faqs)])) });
  } catch (err) {
    console.error('getSiteFaqs', err?.message || err);
    return res.status(503).json({ success: false, error: 'FAQs unavailable' });
  }
}

export async function listAdminFaqs(_req, res) {
  try {
    const [rows] = await getMysqlPool().execute('SELECT id, path, faqs, updated_at FROM tool_faqs ORDER BY path');
    return res.json({ success: true, overrides: rows.map((row) => ({ ...row, faqs: parseFaqs(row.faqs) })) });
  } catch (err) {
    console.error('listAdminFaqs', err);
    return res.status(500).json({ success: false, error: 'Failed to load FAQs' });
  }
}

/** Body: { path, faqs: [{ q, a }] } — replaces the page's FAQs (create or update). */
export async function saveFaqs(req, res) {
  try {
    const path = normalizePath(req.body?.path);
    if (!path || path.startsWith('/admin') || path.startsWith('/api')) {
      return res.status(400).json({ success: false, error: 'Path must be a site path like /word-counter' });
    }
    const { error, faqs } = validateFaqs(req.body?.faqs);
    if (error) return res.status(400).json({ success: false, error });

    const pool = getMysqlPool();
    const [existing] = await pool.execute('SELECT id FROM tool_faqs WHERE path = ?', [path]);
    if (existing[0]) {
      await pool.execute('UPDATE tool_faqs SET faqs = ? WHERE id = ?', [JSON.stringify(faqs), existing[0].id]);
    } else {
      await pool.execute('INSERT INTO tool_faqs (path, faqs) VALUES (?, ?)', [path, JSON.stringify(faqs)]);
    }
    const [rows] = await pool.execute('SELECT id, path, faqs, updated_at FROM tool_faqs WHERE path = ?', [path]);
    await logAdminAction(req, {
      action: existing[0] ? 'faq.update' : 'faq.create',
      entityType: 'faq',
      entityId: rows[0].id,
      details: { path, questions: faqs.length },
    });
    return res.json({ success: true, override: { ...rows[0], faqs: parseFaqs(rows[0].faqs) } });
  } catch (err) {
    console.error('saveFaqs', err);
    return res.status(500).json({ success: false, error: 'Failed to save FAQs' });
  }
}

/** Removes the override so the page shows the FAQs from its code again. */
export async function resetFaqs(req, res) {
  try {
    const path = normalizePath(req.query?.path);
    if (!path) return res.status(400).json({ success: false, error: 'Path is required' });
    const pool = getMysqlPool();
    const [existing] = await pool.execute('SELECT id FROM tool_faqs WHERE path = ?', [path]);
    if (!existing[0]) return res.status(404).json({ success: false, error: 'No FAQ changes for this page' });
    await pool.execute('DELETE FROM tool_faqs WHERE id = ?', [existing[0].id]);
    await logAdminAction(req, { action: 'faq.reset', entityType: 'faq', entityId: existing[0].id, details: { path } });
    return res.json({ success: true });
  } catch (err) {
    console.error('resetFaqs', err);
    return res.status(500).json({ success: false, error: 'Failed to reset FAQs' });
  }
}
