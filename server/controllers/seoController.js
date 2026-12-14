import { getMysqlPool } from '../db/mysql.js';
import { logAdminAction } from '../services/auditLog.js';

const ROBOTS_VALUES = new Set(['index,follow', 'noindex,follow', 'noindex,nofollow']);
const REDIRECT_CODES = new Set([301, 302]);
// Site sections that SEO overrides and redirects must never touch.
const RESERVED_PREFIXES = ['/admin', '/api', '/referral', '/lead-form'];
// Pages that are always in the sitemap besides categories and tools.
const STATIC_SITEMAP_PATHS = ['/', '/about', '/contact', '/blog'];

const SEO_COLUMNS =
  'id, path, meta_title, meta_description, canonical_url, robots, og_title, og_description, og_image, schema_json, focus_keyword, updated_at';
const REDIRECT_COLUMNS = 'id, from_path, to_path, status_code, is_active, updated_at';

function siteUrl() {
  return (process.env.SITE_URL || process.env.APP_URL || 'https://toolkitpro.cloud').replace(/\/+$/, '');
}

/** Returns a clean site path ("/word-counter") or null when the value is not one. */
export function normalizePath(value) {
  const path = String(value ?? '').trim();
  if (!path.startsWith('/') || path.startsWith('//') || /[\s?#]/.test(path) || path.length > 190) return null;
  return path.length > 1 ? path.replace(/\/+$/, '') : path;
}

function isReserved(path) {
  return RESERVED_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));
}

/** A site path or an absolute http(s) URL. */
function isLinkTarget(value) {
  return Boolean(normalizePath(value)) || /^https?:\/\/[^\s]+$/i.test(value);
}

function text(value, max) {
  const result = String(value ?? '').trim();
  if (!result) return { value: null };
  if (result.length > max) return { error: true };
  return { value: result };
}

function redirectResponse(row) {
  return { ...row, is_active: Boolean(row.is_active) };
}

function escapeXml(value) {
  return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// ---------- Public ----------

/**
 * Public: SEO overrides by path and active redirects. The site applies these on
 * top of the title and description each page sets in code.
 */
export async function getSiteSeo(_req, res) {
  try {
    const pool = getMysqlPool();
    const [pages] = await pool.execute(`SELECT ${SEO_COLUMNS} FROM seo_pages`);
    const [redirects] = await pool.execute(`SELECT ${REDIRECT_COLUMNS} FROM redirects WHERE is_active = 1`);

    const pagesByPath = {};
    for (const page of pages) {
      const entry = {
        title: page.meta_title,
        description: page.meta_description,
        canonical: page.canonical_url,
        robots: page.robots,
        ogTitle: page.og_title,
        ogDescription: page.og_description,
        ogImage: page.og_image,
        schema: page.schema_json,
      };
      pagesByPath[page.path] = Object.fromEntries(Object.entries(entry).filter(([, value]) => value));
    }

    const redirectsByPath = {};
    for (const redirect of redirects) {
      redirectsByPath[redirect.from_path] = { to: redirect.to_path, code: redirect.status_code };
    }

    res.set('Cache-Control', 'public, max-age=60');
    return res.json({ success: true, pages: pagesByPath, redirects: redirectsByPath });
  } catch (err) {
    console.error('getSiteSeo', err?.message || err);
    return res.status(503).json({ success: false, error: 'SEO settings unavailable' });
  }
}

/**
 * sitemap.xml: home and static pages, listed categories, listed tools and published blog posts.
 * Leaves out noindex pages, redirected paths, hidden and disabled tools.
 */
export async function getSitemap(_req, res) {
  try {
    const pool = getMysqlPool();
    const [categories] = await pool.execute(
      "SELECT id, slug, updated_at FROM tool_categories WHERE status = 'active' ORDER BY sort_order, id"
    );
    const [tools] = await pool.execute(
      "SELECT category_id, href, updated_at FROM tools WHERE status = 'active' ORDER BY sort_order, id"
    );
    const [noindex] = await pool.execute("SELECT path FROM seo_pages WHERE robots LIKE 'noindex%'");
    const [redirects] = await pool.execute('SELECT from_path FROM redirects WHERE is_active = 1');
    const [seoDates] = await pool.execute('SELECT path, updated_at FROM seo_pages');
    const [posts] = await pool.execute("SELECT slug, updated_at FROM blog_posts WHERE status = 'published' ORDER BY sort_order, id");

    const excluded = new Set([...noindex.map((row) => row.path), ...redirects.map((row) => row.from_path)]);
    const seoUpdated = new Map(seoDates.map((row) => [row.path, row.updated_at]));
    const activeCategoryIds = new Set(categories.map((category) => category.id));
    const entries = new Map();
    const add = (path, updatedAt) => {
      if (excluded.has(path) || entries.has(path)) return;
      const dates = [updatedAt, seoUpdated.get(path)].filter(Boolean).map((date) => new Date(date));
      const latest = dates.length ? new Date(Math.max(...dates)) : null;
      entries.set(path, latest);
    };

    STATIC_SITEMAP_PATHS.forEach((path) => add(path, null));
    categories.forEach((category) => add(`/tools/${category.slug}`, category.updated_at));
    tools.filter((tool) => activeCategoryIds.has(tool.category_id)).forEach((tool) => add(tool.href, tool.updated_at));
    posts.forEach((post) => add(`/blog/${post.slug}`, post.updated_at));

    const base = siteUrl();
    const urls = [...entries.entries()].map(([path, lastmod]) => {
      const loc = `<loc>${escapeXml(base + (path === '/' ? '/' : path))}</loc>`;
      const mod = lastmod ? `<lastmod>${lastmod.toISOString().slice(0, 10)}</lastmod>` : '';
      return `  <url>${loc}${mod}</url>`;
    });
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;

    res.set('Content-Type', 'application/xml; charset=utf-8');
    res.set('Cache-Control', 'public, max-age=3600');
    return res.send(xml);
  } catch (err) {
    console.error('getSitemap', err?.message || err);
    return res.status(503).type('text/plain').send('Sitemap unavailable');
  }
}

export function getRobotsTxt(_req, res) {
  const lines = [
    'User-agent: *',
    'Allow: /',
    ...RESERVED_PREFIXES.filter((prefix) => prefix !== '/api').map((prefix) => `Disallow: ${prefix}`),
    '',
    `Sitemap: ${siteUrl()}/sitemap.xml`,
    '',
  ];
  res.set('Content-Type', 'text/plain; charset=utf-8');
  res.set('Cache-Control', 'public, max-age=3600');
  return res.send(lines.join('\n'));
}

// ---------- Admin ----------

/** Everything the SEO screen needs, including the catalog (SEO managers cannot read the catalog API). */
export async function getAdminSeo(_req, res) {
  try {
    const pool = getMysqlPool();
    const [pages] = await pool.execute(`SELECT ${SEO_COLUMNS} FROM seo_pages ORDER BY path`);
    const [redirects] = await pool.execute(`SELECT ${REDIRECT_COLUMNS} FROM redirects ORDER BY from_path`);
    const [categories] = await pool.execute(
      'SELECT id, slug, label, description, meta_title, status FROM tool_categories ORDER BY sort_order, id'
    );
    const [tools] = await pool.execute('SELECT id, category_id, name, href, status FROM tools ORDER BY sort_order, id');
    return res.json({ success: true, pages, redirects: redirects.map(redirectResponse), categories, tools, site_url: siteUrl() });
  } catch (err) {
    console.error('getAdminSeo', err);
    return res.status(500).json({ success: false, error: 'Failed to load SEO settings' });
  }
}

const SEO_FIELDS = [
  ['meta_title', 200],
  ['meta_description', 400],
  ['og_title', 200],
  ['og_description', 400],
  ['focus_keyword', 120],
];

/**
 * Create or update the override for one path. Empty fields fall back to what the
 * page sets in code; saving with every field empty removes the override.
 */
export async function saveSeoPage(req, res) {
  try {
    const path = normalizePath(req.body?.path);
    if (!path || isReserved(path)) {
      return res.status(400).json({ success: false, error: 'Path must be a site path like /word-counter (not /admin or /api)' });
    }

    const values = {};
    for (const [field, max] of SEO_FIELDS) {
      const result = text(req.body?.[field], max);
      if (result.error) return res.status(400).json({ success: false, error: `${field} is too long (max ${max})` });
      values[field] = result.value;
    }

    for (const field of ['canonical_url', 'og_image']) {
      const result = text(req.body?.[field], 500);
      if (result.error || (result.value && !isLinkTarget(result.value))) {
        return res.status(400).json({ success: false, error: `${field} must be a site path or a full http(s) URL` });
      }
      values[field] = result.value;
    }

    const robots = req.body?.robots || null;
    if (robots && !ROBOTS_VALUES.has(robots)) {
      return res.status(400).json({ success: false, error: 'Invalid robots value' });
    }
    values.robots = robots;

    const schema = text(req.body?.schema_json, 20000);
    if (schema.error) return res.status(400).json({ success: false, error: 'Schema is too long (max 20000)' });
    if (schema.value) {
      try {
        const parsed = JSON.parse(schema.value);
        if (!parsed || typeof parsed !== 'object') throw new Error('not an object');
        values.schema_json = JSON.stringify(parsed);
      } catch {
        return res.status(400).json({ success: false, error: 'Schema must be valid JSON-LD (a JSON object or array)' });
      }
    } else {
      values.schema_json = null;
    }

    const pool = getMysqlPool();
    const [existingRows] = await pool.execute(`SELECT ${SEO_COLUMNS} FROM seo_pages WHERE path = ?`, [path]);
    const existing = existingRows[0];
    const isEmpty = Object.values(values).every((value) => value === null);

    if (isEmpty) {
      if (existing) {
        await pool.execute('DELETE FROM seo_pages WHERE id = ?', [existing.id]);
        await logAdminAction(req, { action: 'seo.page.reset', entityType: 'seo_page', entityId: existing.id, details: { path } });
      }
      return res.json({ success: true, page: null });
    }

    const columns = Object.keys(values);
    if (existing) {
      await pool.execute(
        `UPDATE seo_pages SET ${columns.map((column) => `${column} = ?`).join(', ')} WHERE id = ?`,
        [...columns.map((column) => values[column]), existing.id]
      );
    } else {
      await pool.execute(
        `INSERT INTO seo_pages (path, ${columns.join(', ')}) VALUES (?, ${columns.map(() => '?').join(', ')})`,
        [path, ...columns.map((column) => values[column])]
      );
    }
    const [rows] = await pool.execute(`SELECT ${SEO_COLUMNS} FROM seo_pages WHERE path = ?`, [path]);

    const changed = columns.filter((column) => (existing?.[column] ?? null) !== rows[0][column]);
    await logAdminAction(req, {
      action: existing ? 'seo.page.update' : 'seo.page.create',
      entityType: 'seo_page',
      entityId: rows[0].id,
      details: { path, fields: changed.join(', ') },
    });

    return res.json({ success: true, page: rows[0] });
  } catch (err) {
    console.error('saveSeoPage', err);
    return res.status(500).json({ success: false, error: 'Failed to save SEO settings' });
  }
}

async function validateRedirect(pool, body, currentId = null) {
  const from = normalizePath(body?.from_path);
  const toRaw = String(body?.to_path ?? '').trim();
  const to = normalizePath(toRaw) || (/^https?:\/\/[^\s]+$/i.test(toRaw) ? toRaw : null);
  const code = Number(body?.status_code || 301);

  if (!from || isReserved(from) || from === '/') {
    return { error: 'From must be a site path like /old-page (not /, /admin or /api)' };
  }
  if (!to || to.length > 500) return { error: 'To must be a site path or a full http(s) URL' };
  if (to === from) return { error: 'A page cannot redirect to itself' };
  if (!REDIRECT_CODES.has(code)) return { error: 'Status code must be 301 or 302' };

  // Avoid chains and loops: the target must be a final page, and nothing may already point at this source.
  const [targetIsSource] = await pool.execute(
    'SELECT id FROM redirects WHERE from_path = ? AND is_active = 1 AND id <> ? LIMIT 1',
    [to, currentId ?? 0]
  );
  if (targetIsSource[0]) return { error: `${to} already redirects somewhere else; point directly to the final page` };
  const [sourceIsTarget] = await pool.execute(
    'SELECT from_path FROM redirects WHERE to_path = ? AND is_active = 1 AND id <> ? LIMIT 1',
    [from, currentId ?? 0]
  );
  if (sourceIsTarget[0]) {
    return { error: `${sourceIsTarget[0].from_path} already redirects to ${from}; update that redirect instead` };
  }

  return { values: { from, to, code, active: body?.is_active === false ? 0 : 1 } };
}

export async function createRedirect(req, res) {
  try {
    const pool = getMysqlPool();
    const { error, values } = await validateRedirect(pool, req.body);
    if (error) return res.status(400).json({ success: false, error });

    const [result] = await pool.execute(
      'INSERT INTO redirects (from_path, to_path, status_code, is_active) VALUES (?, ?, ?, ?)',
      [values.from, values.to, values.code, values.active]
    );
    const [rows] = await pool.execute(`SELECT ${REDIRECT_COLUMNS} FROM redirects WHERE id = ?`, [result.insertId]);
    await logAdminAction(req, {
      action: 'seo.redirect.create',
      entityType: 'redirect',
      entityId: result.insertId,
      details: { from: values.from, to: values.to, code: values.code },
    });
    return res.status(201).json({ success: true, redirect: redirectResponse(rows[0]) });
  } catch (err) {
    if (err?.errno === 1062) {
      return res.status(409).json({ success: false, error: 'A redirect from this path already exists' });
    }
    console.error('createRedirect', err);
    return res.status(500).json({ success: false, error: 'Failed to create redirect' });
  }
}

export async function updateRedirect(req, res) {
  try {
    const id = Number(req.params.id);
    const pool = getMysqlPool();
    const [existing] = await pool.execute(`SELECT ${REDIRECT_COLUMNS} FROM redirects WHERE id = ?`, [id]);
    if (!existing[0]) return res.status(404).json({ success: false, error: 'Redirect not found' });

    const { error, values } = await validateRedirect(pool, req.body, id);
    if (error) return res.status(400).json({ success: false, error });

    await pool.execute(
      'UPDATE redirects SET from_path = ?, to_path = ?, status_code = ?, is_active = ? WHERE id = ?',
      [values.from, values.to, values.code, values.active, id]
    );
    const [rows] = await pool.execute(`SELECT ${REDIRECT_COLUMNS} FROM redirects WHERE id = ?`, [id]);
    await logAdminAction(req, {
      action: 'seo.redirect.update',
      entityType: 'redirect',
      entityId: id,
      details: { from: values.from, to: values.to, code: values.code, active: Boolean(values.active) },
    });
    return res.json({ success: true, redirect: redirectResponse(rows[0]) });
  } catch (err) {
    if (err?.errno === 1062) {
      return res.status(409).json({ success: false, error: 'A redirect from this path already exists' });
    }
    console.error('updateRedirect', err);
    return res.status(500).json({ success: false, error: 'Failed to update redirect' });
  }
}

export async function deleteRedirect(req, res) {
  try {
    const id = Number(req.params.id);
    const pool = getMysqlPool();
    const [existing] = await pool.execute(`SELECT ${REDIRECT_COLUMNS} FROM redirects WHERE id = ?`, [id]);
    if (!existing[0]) return res.status(404).json({ success: false, error: 'Redirect not found' });

    await pool.execute('DELETE FROM redirects WHERE id = ?', [id]);
    await logAdminAction(req, {
      action: 'seo.redirect.delete',
      entityType: 'redirect',
      entityId: id,
      details: { from: existing[0].from_path, to: existing[0].to_path },
    });
    return res.json({ success: true });
  } catch (err) {
    console.error('deleteRedirect', err);
    return res.status(500).json({ success: false, error: 'Failed to delete redirect' });
  }
}
