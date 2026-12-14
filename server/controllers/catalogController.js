import { getMysqlPool } from '../db/mysql.js';
import { logAdminAction } from '../services/auditLog.js';

const CATEGORY_STATUSES = new Set(['active', 'hidden']);
const TOOL_STATUSES = new Set(['active', 'hidden', 'disabled']);
const HEX_COLOR = /^#[0-9a-f]{6}$/i;

const CATEGORY_COLUMNS =
  'id, slug, label, short_label, description, meta_title, accent_color, in_main_nav, status, sort_order, updated_at';
const TOOL_COLUMNS = 'id, category_id, name, href, description, status, sort_order, updated_at';

function categoryResponse(row) {
  return { ...row, in_main_nav: Boolean(row.in_main_nav) };
}

async function loadCatalog(pool) {
  const [categories] = await pool.execute(`SELECT ${CATEGORY_COLUMNS} FROM tool_categories ORDER BY sort_order, id`);
  const [tools] = await pool.execute(`SELECT ${TOOL_COLUMNS} FROM tools ORDER BY sort_order, id`);
  return { categories, tools };
}

function diff(before, after, keys) {
  const changes = {};
  for (const key of keys) {
    if (String(before[key] ?? '') !== String(after[key] ?? '')) {
      changes[key] = { from: before[key], to: after[key] };
    }
  }
  return changes;
}

function optionalText(value, max) {
  const text = String(value ?? '').trim();
  if (!text) return null;
  return text.length > max ? undefined : text;
}

/**
 * Public: the live tool catalog in the same shape as src/data/menuItems.js.
 * `menus` lists only active categories and active tools. `hiddenHrefs` are pages
 * that still open but are not listed anywhere; `disabledHrefs` should show 404.
 * An empty `menus` means the catalog has not been seeded; the site then keeps
 * using its built-in list.
 */
export async function getSiteNavigation(_req, res) {
  try {
    const { categories, tools } = await loadCatalog(getMysqlPool());
    const categoryById = new Map(categories.map((c) => [c.id, c]));
    const hiddenHrefs = [];
    const disabledHrefs = [];

    for (const tool of tools) {
      if (tool.status === 'disabled') disabledHrefs.push(tool.href);
      else if (tool.status === 'hidden' || categoryById.get(tool.category_id)?.status === 'hidden') hiddenHrefs.push(tool.href);
    }

    const menus = categories
      .filter((category) => category.status === 'active')
      .map((category) => ({
        category: category.slug,
        label: category.label,
        shortLabel: category.short_label,
        ...(category.meta_title ? { metaTitle: category.meta_title } : {}),
        description: category.description || '',
        accentColor: category.accent_color,
        inMainNav: Boolean(category.in_main_nav),
        items: tools
          .filter((tool) => tool.category_id === category.id && tool.status === 'active')
          .map((tool) => ({
            name: tool.name,
            href: tool.href,
            ...(tool.description ? { description: tool.description } : {}),
          })),
      }))
      .filter((menu) => menu.items.length > 0);

    res.set('Cache-Control', 'public, max-age=60');
    return res.json({ success: true, menus, hiddenHrefs, disabledHrefs });
  } catch (err) {
    console.error('getSiteNavigation', err?.message || err);
    return res.status(503).json({ success: false, error: 'Navigation unavailable' });
  }
}

export async function getAdminCatalog(_req, res) {
  try {
    const { categories, tools } = await loadCatalog(getMysqlPool());
    return res.json({ success: true, categories: categories.map(categoryResponse), tools });
  } catch (err) {
    console.error('getAdminCatalog', err);
    return res.status(500).json({ success: false, error: 'Failed to load tools catalog' });
  }
}

export async function updateCategory(req, res) {
  try {
    const id = Number(req.params.id);
    const label = String(req.body?.label || '').trim();
    const shortLabel = String(req.body?.short_label || '').trim();
    const description = optionalText(req.body?.description, 1000);
    const metaTitle = optionalText(req.body?.meta_title, 200);
    const accentColor = String(req.body?.accent_color || '').trim();
    const inMainNav = req.body?.in_main_nav ? 1 : 0;
    const status = req.body?.status;

    if (!label || label.length > 120 || !shortLabel || shortLabel.length > 60) {
      return res.status(400).json({ success: false, error: 'Label (max 120) and short label (max 60) are required' });
    }
    if (description === undefined || metaTitle === undefined) {
      return res.status(400).json({ success: false, error: 'Description max 1000 and meta title max 200 characters' });
    }
    if (!HEX_COLOR.test(accentColor)) {
      return res.status(400).json({ success: false, error: 'Accent color must be a hex color like #3b82f6' });
    }
    if (!CATEGORY_STATUSES.has(status)) {
      return res.status(400).json({ success: false, error: 'Status must be active or hidden' });
    }

    const pool = getMysqlPool();
    const [beforeRows] = await pool.execute(`SELECT ${CATEGORY_COLUMNS} FROM tool_categories WHERE id = ?`, [id]);
    if (!beforeRows[0]) {
      return res.status(404).json({ success: false, error: 'Category not found' });
    }

    await pool.execute(
      `UPDATE tool_categories
       SET label = ?, short_label = ?, description = ?, meta_title = ?, accent_color = ?, in_main_nav = ?, status = ?
       WHERE id = ?`,
      [label, shortLabel, description, metaTitle, accentColor, inMainNav, status, id]
    );
    const [rows] = await pool.execute(`SELECT ${CATEGORY_COLUMNS} FROM tool_categories WHERE id = ?`, [id]);

    await logAdminAction(req, {
      action: 'catalog.category.update',
      entityType: 'category',
      entityId: id,
      details: {
        slug: rows[0].slug,
        ...diff(beforeRows[0], rows[0], ['label', 'short_label', 'description', 'meta_title', 'accent_color', 'in_main_nav', 'status']),
      },
    });

    return res.json({ success: true, category: categoryResponse(rows[0]) });
  } catch (err) {
    console.error('updateCategory', err);
    return res.status(500).json({ success: false, error: 'Failed to update category' });
  }
}

export async function updateTool(req, res) {
  try {
    const id = Number(req.params.id);
    const name = String(req.body?.name || '').trim();
    const description = optionalText(req.body?.description, 500);
    const categoryId = Number(req.body?.category_id);
    const status = req.body?.status;

    if (!name || name.length > 160) {
      return res.status(400).json({ success: false, error: 'Name is required (max 160 characters)' });
    }
    if (description === undefined) {
      return res.status(400).json({ success: false, error: 'Description max 500 characters' });
    }
    if (!TOOL_STATUSES.has(status)) {
      return res.status(400).json({ success: false, error: 'Status must be active, hidden or disabled' });
    }

    const pool = getMysqlPool();
    const [beforeRows] = await pool.execute(`SELECT ${TOOL_COLUMNS} FROM tools WHERE id = ?`, [id]);
    const before = beforeRows[0];
    if (!before) {
      return res.status(404).json({ success: false, error: 'Tool not found' });
    }
    const [categoryRows] = await pool.execute('SELECT id FROM tool_categories WHERE id = ?', [categoryId]);
    if (!categoryRows[0]) {
      return res.status(400).json({ success: false, error: 'Category not found' });
    }

    let sortOrder = before.sort_order;
    if (categoryId !== before.category_id) {
      // Moving to another category: place the tool at the end of that category.
      const [[{ maxOrder }]] = await pool.execute(
        'SELECT COALESCE(MAX(sort_order), 0) AS maxOrder FROM tools WHERE category_id = ?',
        [categoryId]
      );
      sortOrder = Number(maxOrder) + 10;
    }

    await pool.execute(
      'UPDATE tools SET name = ?, description = ?, category_id = ?, status = ?, sort_order = ? WHERE id = ?',
      [name, description, categoryId, status, sortOrder, id]
    );
    const [rows] = await pool.execute(`SELECT ${TOOL_COLUMNS} FROM tools WHERE id = ?`, [id]);

    await logAdminAction(req, {
      action: 'catalog.tool.update',
      entityType: 'tool',
      entityId: id,
      details: { href: rows[0].href, ...diff(before, rows[0], ['name', 'description', 'category_id', 'status']) },
    });

    return res.json({ success: true, tool: rows[0] });
  } catch (err) {
    console.error('updateTool', err);
    return res.status(500).json({ success: false, error: 'Failed to update tool' });
  }
}

function sameIdSet(ids, expected) {
  return ids.length === expected.length && new Set(ids).size === ids.length && expected.every((id) => ids.includes(id));
}

async function applyOrder(pool, table, ids) {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    for (const [index, id] of ids.entries()) {
      await connection.execute(`UPDATE ${table} SET sort_order = ? WHERE id = ?`, [(index + 1) * 10, id]);
    }
    await connection.commit();
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
}

/** Body: { ids: [categoryId, ...] } listing every category in the new order. */
export async function reorderCategories(req, res) {
  try {
    const ids = Array.isArray(req.body?.ids) ? req.body.ids.map(Number) : [];
    const pool = getMysqlPool();
    const [rows] = await pool.execute('SELECT id FROM tool_categories');
    if (!sameIdSet(ids, rows.map((row) => row.id))) {
      return res.status(400).json({ success: false, error: 'ids must list every category exactly once' });
    }

    await applyOrder(pool, 'tool_categories', ids);
    await logAdminAction(req, { action: 'catalog.category.reorder', entityType: 'category', details: { ids } });
    return res.json({ success: true });
  } catch (err) {
    console.error('reorderCategories', err);
    return res.status(500).json({ success: false, error: 'Failed to reorder categories' });
  }
}

/** Body: { ids: [toolId, ...] } listing every tool of the category in the new order. */
export async function reorderTools(req, res) {
  try {
    const categoryId = Number(req.params.id);
    const ids = Array.isArray(req.body?.ids) ? req.body.ids.map(Number) : [];
    const pool = getMysqlPool();
    const [rows] = await pool.execute('SELECT id FROM tools WHERE category_id = ?', [categoryId]);
    if (rows.length === 0 || !sameIdSet(ids, rows.map((row) => row.id))) {
      return res.status(400).json({ success: false, error: 'ids must list every tool of this category exactly once' });
    }

    await applyOrder(pool, 'tools', ids);
    await logAdminAction(req, { action: 'catalog.tool.reorder', entityType: 'category', entityId: categoryId, details: { ids } });
    return res.json({ success: true });
  } catch (err) {
    console.error('reorderTools', err);
    return res.status(500).json({ success: false, error: 'Failed to reorder tools' });
  }
}
