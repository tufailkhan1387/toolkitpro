import { getMysqlPool } from '../db/mysql.js';
import { logAdminAction } from '../services/auditLog.js';
import { normalizePath } from './seoController.js';

const MAX_TOOLS = 12;

function parseHrefs(value) {
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/** Returns the list as clean, unique tool paths without `path` itself, or null if it is not valid. */
function cleanHrefs(value, path) {
  if (!Array.isArray(value)) return null;
  const hrefs = value.map(normalizePath);
  if (hrefs.includes(null)) return null;
  const unique = [...new Set(hrefs)].filter((href) => href !== path);
  return unique.length > MAX_TOOLS ? null : unique;
}

function toLists(row) {
  return { relevant: parseHrefs(row.relevant_hrefs), more: parseHrefs(row.more_hrefs) };
}

/** Public: the related tools chosen in the admin panel, by page path. An empty list means automatic. */
export async function getSiteRelatedTools(_req, res) {
  try {
    const [rows] = await getMysqlPool().execute('SELECT path, relevant_hrefs, more_hrefs FROM related_tools');
    res.set('Cache-Control', 'public, max-age=60');
    return res.json({ success: true, relatedTools: Object.fromEntries(rows.map((row) => [row.path, toLists(row)])) });
  } catch (err) {
    console.error('getSiteRelatedTools', err?.message || err);
    return res.status(503).json({ success: false, error: 'Related tools unavailable' });
  }
}

export async function listAdminRelatedTools(_req, res) {
  try {
    const [rows] = await getMysqlPool().execute('SELECT path, relevant_hrefs, more_hrefs FROM related_tools');
    return res.json({ success: true, overrides: rows.map((row) => ({ path: row.path, ...toLists(row) })) });
  } catch (err) {
    console.error('listAdminRelatedTools', err);
    return res.status(500).json({ success: false, error: 'Failed to load related tools' });
  }
}

/** Body: { path, relevant: [href], more: [href] }. Two empty lists put the page back on automatic. */
export async function saveRelatedTools(req, res) {
  try {
    const path = normalizePath(req.body?.path);
    if (!path || path.startsWith('/admin') || path.startsWith('/api')) {
      return res.status(400).json({ success: false, error: 'Path must be a site path like /word-counter' });
    }
    const relevant = cleanHrefs(req.body?.relevant, path);
    const more = cleanHrefs(req.body?.more, path);
    if (!relevant || !more) {
      return res.status(400).json({ success: false, error: `Each related tools list can have up to ${MAX_TOOLS} tool paths` });
    }

    const pool = getMysqlPool();
    const reset = relevant.length === 0 && more.length === 0;
    if (reset) {
      await pool.execute('DELETE FROM related_tools WHERE path = ?', [path]);
    } else {
      await pool.execute(
        `INSERT INTO related_tools (path, relevant_hrefs, more_hrefs) VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE relevant_hrefs = VALUES(relevant_hrefs), more_hrefs = VALUES(more_hrefs)`,
        [path, JSON.stringify(relevant), JSON.stringify(more)]
      );
    }
    await logAdminAction(req, {
      action: reset ? 'related_tools.reset' : 'related_tools.update',
      entityType: 'related_tools',
      details: reset ? { path } : { path, relevant, more },
    });
    return res.json({ success: true, relevant, more });
  } catch (err) {
    console.error('saveRelatedTools', err);
    return res.status(500).json({ success: false, error: 'Failed to save related tools' });
  }
}
