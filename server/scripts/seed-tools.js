/**
 * Copy the static tool catalog (src/data/menuItems.js) into MySQL so the admin
 * panel can manage it.
 *
 * Usage (from the server folder, after `npm run migrate:mysql`):
 *   npm run seed:tools
 *
 * Only adds categories and tools that are not in the database yet (matched by
 * category slug and tool href). Anything already there, including edits made
 * in the admin panel, is left untouched, so it is safe to run on every deploy
 * after new tools are added to menuItems.js.
 */
import 'dotenv/config';
import { closeMysqlPool, getMysqlPool } from '../db/mysql.js';
import { menuItems } from '../../src/data/menuItems.js';

async function run() {
  const pool = getMysqlPool();
  let addedCategories = 0;
  let addedTools = 0;

  for (const [categoryIndex, menu] of menuItems.entries()) {
    const [existing] = await pool.execute('SELECT id FROM tool_categories WHERE slug = ? LIMIT 1', [menu.category]);
    let categoryId = existing[0]?.id;

    if (!categoryId) {
      const [result] = await pool.execute(
        `INSERT INTO tool_categories
           (slug, label, short_label, description, meta_title, accent_color, in_main_nav, status, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'active', ?)`,
        [
          menu.category,
          menu.label,
          menu.shortLabel || menu.label,
          menu.description || null,
          menu.metaTitle || null,
          menu.accentColor || '#667eea',
          menu.inMainNav ? 1 : 0,
          (categoryIndex + 1) * 10,
        ]
      );
      categoryId = result.insertId;
      addedCategories += 1;
    }

    const [[{ maxOrder }]] = await pool.execute(
      'SELECT COALESCE(MAX(sort_order), 0) AS maxOrder FROM tools WHERE category_id = ?',
      [categoryId]
    );
    let nextOrder = Number(maxOrder);

    const items = menu.sections ? menu.sections.flatMap((section) => section.items) : menu.items;
    for (const item of items) {
      const [found] = await pool.execute('SELECT id FROM tools WHERE href = ? LIMIT 1', [item.href]);
      if (found[0]) continue;
      nextOrder += 10;
      await pool.execute(
        "INSERT INTO tools (category_id, name, href, description, status, sort_order) VALUES (?, ?, ?, ?, 'active', ?)",
        [categoryId, item.name, item.href, item.description || null, nextOrder]
      );
      addedTools += 1;
    }
  }

  console.log(`Tool catalog seed complete: ${addedCategories} categories and ${addedTools} tools added.`);
}

run()
  .catch((err) => {
    console.error('seed-tools failed:', err.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closeMysqlPool();
  });
