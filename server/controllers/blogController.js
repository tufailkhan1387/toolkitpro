import { getMysqlPool } from '../db/mysql.js';
import { logAdminAction } from '../services/auditLog.js';

const STATUSES = new Set(['published', 'unlisted', 'draft']);
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const TEXT_BLOCKS = new Set(['heading', 'subheading', 'minor_heading', 'paragraph']);
const MAX_BLOCKS = 400;

const LIST_COLUMNS = `id, slug, title, excerpt, meta_title, meta_description, category, icon, read_time,
  DATE_FORMAT(published_on, '%Y-%m-%d') AS published_on, status, sort_order, updated_at`;

/** Same shape as src/data/blogPosts.js, which the site uses as its fallback. */
function publicPost(row, withContent = false) {
  return {
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt || '',
    metaTitle: row.meta_title || null,
    metaDescription: row.meta_description || null,
    category: row.category,
    icon: row.icon,
    readTime: row.read_time || '',
    date: row.published_on,
    listed: row.status === 'published',
    ...(withContent ? { content: JSON.parse(row.content) } : {}),
  };
}

function isLinkTarget(value) {
  return (/^\/(?!\/)\S*$/.test(value) || /^https?:\/\/\S+$/i.test(value)) && value.length <= 500;
}

function cleanText(value, max) {
  const text = typeof value === 'string' ? value.trim() : '';
  return text && text.length <= max ? text : null;
}

/**
 * Validates post content and returns only the known fields of each block,
 * or { error } describing the first problem.
 */
export function validateBlocks(blocks, nested = false) {
  if (!Array.isArray(blocks) || blocks.length === 0) return { error: nested ? 'A box needs at least one block' : 'Content needs at least one block' };
  if (blocks.length > MAX_BLOCKS) return { error: `Content can have at most ${MAX_BLOCKS} blocks` };

  const clean = [];
  for (const [index, block] of blocks.entries()) {
    const where = `${nested ? 'Box block' : 'Block'} ${index + 1}`;
    const type = block?.type;
    if (TEXT_BLOCKS.has(type)) {
      const text = cleanText(block.text, type === 'paragraph' ? 5000 : 300);
      if (!text) return { error: `${where}: text is required (max ${type === 'paragraph' ? 5000 : 300} characters)` };
      clean.push({ type, text });
    } else if (type === 'list') {
      const items = Array.isArray(block.items) ? block.items.map((item) => cleanText(item, 1000)) : [];
      if (items.length === 0 || items.length > 100 || items.some((item) => !item)) {
        return { error: `${where}: a list needs 1–100 non-empty items (max 1000 characters each)` };
      }
      clean.push({ type, items });
    } else if (type === 'cta') {
      const text = cleanText(block.text, 120);
      const link = typeof block.link === 'string' ? block.link.trim() : '';
      if (!text || !isLinkTarget(link)) return { error: `${where}: a button needs text and a link like /word-counter or https://...` };
      clean.push({ type, text, link });
    } else if (type === 'box' && !nested) {
      const inner = validateBlocks(block.content, true);
      if (inner.error) return { error: `${where}: ${inner.error}` };
      clean.push({ type, content: inner.blocks });
    } else {
      return { error: `${where}: unknown block type "${type}"${nested && type === 'box' ? ' (boxes cannot be nested)' : ''}` };
    }
  }
  return { blocks: clean };
}

function validatePost(body) {
  const slug = String(body?.slug || '').trim();
  const title = String(body?.title || '').trim();
  const category = String(body?.category || '').trim();
  const icon = String(body?.icon || '').trim() || '📝';
  const date = String(body?.published_on || '').trim();
  const status = body?.status;

  if (!SLUG.test(slug) || slug.length > 160) return { error: 'Slug must be lowercase words joined by dashes, like my-new-guide' };
  if (!title || title.length > 200) return { error: 'Title is required (max 200 characters)' };
  if (!category || category.length > 80) return { error: 'Category is required (max 80 characters)' };
  if ([...icon].length > 4) return { error: 'Icon should be one emoji' };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(`${date}T00:00:00Z`))) {
    return { error: 'Date must be a valid date (YYYY-MM-DD)' };
  }
  if (!STATUSES.has(status)) return { error: 'Status must be published, unlisted or draft' };

  const optional = {};
  for (const [field, max] of [['excerpt', 500], ['meta_title', 200], ['meta_description', 400], ['read_time', 40]]) {
    const value = String(body?.[field] ?? '').trim();
    if (value.length > max) return { error: `${field} is too long (max ${max})` };
    optional[field] = value || null;
  }

  const content = validateBlocks(body?.content);
  if (content.error) return { error: content.error };

  return {
    values: { slug, title, category, icon, published_on: date, status, ...optional, content: JSON.stringify(content.blocks) },
  };
}

// ---------- Public ----------

/** Posts listed on /blog, in the admin's order (no content). */
export async function listPublicPosts(_req, res) {
  try {
    const [rows] = await getMysqlPool().execute(
      `SELECT ${LIST_COLUMNS} FROM blog_posts WHERE status = 'published' ORDER BY sort_order, id`
    );
    res.set('Cache-Control', 'public, max-age=60');
    return res.json({ success: true, posts: rows.map((row) => publicPost(row)) });
  } catch (err) {
    console.error('listPublicPosts', err?.message || err);
    return res.status(503).json({ success: false, error: 'Blog unavailable' });
  }
}

/** One published or unlisted post with its content, plus two related posts. */
export async function getPublicPost(req, res) {
  try {
    const pool = getMysqlPool();
    const [rows] = await pool.execute(
      `SELECT ${LIST_COLUMNS}, content FROM blog_posts WHERE slug = ? AND status <> 'draft' LIMIT 1`,
      [String(req.params.slug || '')]
    );
    const post = rows[0];
    res.set('Cache-Control', 'public, max-age=60');
    if (!post) {
      // seeded: false tells the site the blog has not been loaded into the database yet,
      // so it should keep showing its built-in posts.
      const [[{ total }]] = await pool.execute('SELECT COUNT(*) AS total FROM blog_posts');
      return res.status(404).json({ success: false, error: 'Post not found', seeded: Number(total) > 0 });
    }

    const [others] = await pool.execute(
      `SELECT ${LIST_COLUMNS} FROM blog_posts WHERE status <> 'draft' AND id <> ? ORDER BY sort_order, id`,
      [post.id]
    );
    const related = [
      ...others.filter((other) => other.category === post.category),
      ...others.filter((other) => other.category !== post.category),
    ].slice(0, 2);

    return res.json({ success: true, post: publicPost(post, true), related: related.map((row) => publicPost(row)) });
  } catch (err) {
    console.error('getPublicPost', err?.message || err);
    return res.status(503).json({ success: false, error: 'Blog unavailable' });
  }
}

// ---------- Admin ----------

export async function listAdminPosts(_req, res) {
  try {
    const [rows] = await getMysqlPool().execute(`SELECT ${LIST_COLUMNS} FROM blog_posts ORDER BY sort_order, id`);
    return res.json({ success: true, posts: rows });
  } catch (err) {
    console.error('listAdminPosts', err);
    return res.status(500).json({ success: false, error: 'Failed to load blog posts' });
  }
}

export async function getAdminPost(req, res) {
  try {
    const [rows] = await getMysqlPool().execute(`SELECT ${LIST_COLUMNS}, content FROM blog_posts WHERE id = ?`, [Number(req.params.id)]);
    if (!rows[0]) return res.status(404).json({ success: false, error: 'Post not found' });
    return res.json({ success: true, post: { ...rows[0], content: JSON.parse(rows[0].content) } });
  } catch (err) {
    console.error('getAdminPost', err);
    return res.status(500).json({ success: false, error: 'Failed to load blog post' });
  }
}

export async function createPost(req, res) {
  try {
    const { error, values } = validatePost(req.body);
    if (error) return res.status(400).json({ success: false, error });

    const pool = getMysqlPool();
    // New posts go to the top of the blog list.
    const [[{ minOrder }]] = await pool.execute('SELECT COALESCE(MIN(sort_order), 10) AS minOrder FROM blog_posts');
    const columns = Object.keys(values);
    const [result] = await pool.execute(
      `INSERT INTO blog_posts (${columns.join(', ')}, sort_order) VALUES (${columns.map(() => '?').join(', ')}, ?)`,
      [...columns.map((column) => values[column]), Number(minOrder) - 10]
    );
    await logAdminAction(req, {
      action: 'blog.post.create',
      entityType: 'blog_post',
      entityId: result.insertId,
      details: { slug: values.slug, status: values.status },
    });
    req.params.id = String(result.insertId);
    res.status(201);
    return getAdminPost(req, res);
  } catch (err) {
    if (err?.errno === 1062) return res.status(409).json({ success: false, error: 'A post with this slug already exists' });
    console.error('createPost', err);
    return res.status(500).json({ success: false, error: 'Failed to create blog post' });
  }
}

export async function updatePost(req, res) {
  try {
    const id = Number(req.params.id);
    const { error, values } = validatePost(req.body);
    if (error) return res.status(400).json({ success: false, error });

    const pool = getMysqlPool();
    const [existing] = await pool.execute('SELECT slug, status, title FROM blog_posts WHERE id = ?', [id]);
    if (!existing[0]) return res.status(404).json({ success: false, error: 'Post not found' });

    const columns = Object.keys(values);
    await pool.execute(
      `UPDATE blog_posts SET ${columns.map((column) => `${column} = ?`).join(', ')} WHERE id = ?`,
      [...columns.map((column) => values[column]), id]
    );
    const changes = {};
    for (const key of ['slug', 'status', 'title']) {
      if (existing[0][key] !== values[key]) changes[key] = { from: existing[0][key], to: values[key] };
    }
    await logAdminAction(req, {
      action: 'blog.post.update',
      entityType: 'blog_post',
      entityId: id,
      details: { slug: values.slug, ...changes },
    });
    return getAdminPost(req, res);
  } catch (err) {
    if (err?.errno === 1062) return res.status(409).json({ success: false, error: 'A post with this slug already exists' });
    console.error('updatePost', err);
    return res.status(500).json({ success: false, error: 'Failed to update blog post' });
  }
}

export async function deletePost(req, res) {
  try {
    const id = Number(req.params.id);
    const pool = getMysqlPool();
    const [existing] = await pool.execute('SELECT slug, title FROM blog_posts WHERE id = ?', [id]);
    if (!existing[0]) return res.status(404).json({ success: false, error: 'Post not found' });
    await pool.execute('DELETE FROM blog_posts WHERE id = ?', [id]);
    await logAdminAction(req, { action: 'blog.post.delete', entityType: 'blog_post', entityId: id, details: existing[0] });
    return res.json({ success: true });
  } catch (err) {
    console.error('deletePost', err);
    return res.status(500).json({ success: false, error: 'Failed to delete blog post' });
  }
}

/** Body: { ids: [postId, ...] } listing every post in the new order. */
export async function reorderPosts(req, res) {
  try {
    const ids = Array.isArray(req.body?.ids) ? req.body.ids.map(Number) : [];
    const pool = getMysqlPool();
    const [rows] = await pool.execute('SELECT id FROM blog_posts');
    const all = rows.map((row) => row.id);
    if (ids.length !== all.length || new Set(ids).size !== ids.length || !all.every((id) => ids.includes(id))) {
      return res.status(400).json({ success: false, error: 'ids must list every post exactly once' });
    }
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      for (const [index, id] of ids.entries()) {
        await connection.execute('UPDATE blog_posts SET sort_order = ? WHERE id = ?', [(index + 1) * 10, id]);
      }
      await connection.commit();
    } catch (err) {
      await connection.rollback();
      throw err;
    } finally {
      connection.release();
    }
    await logAdminAction(req, { action: 'blog.post.reorder', entityType: 'blog_post', details: { ids } });
    return res.json({ success: true });
  } catch (err) {
    console.error('reorderPosts', err);
    return res.status(500).json({ success: false, error: 'Failed to reorder posts' });
  }
}
