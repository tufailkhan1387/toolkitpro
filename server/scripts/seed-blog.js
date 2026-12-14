/**
 * Copy the built-in blog posts (src/data/blogPosts.js) into MySQL so the admin
 * panel can manage them.
 *
 * Usage (from the server folder, after `npm run migrate:mysql`):
 *   npm run seed:blog
 *
 * Only adds posts whose slug is not in the database yet; posts already there,
 * including edits made in the admin panel, are left untouched.
 */
import 'dotenv/config';
import { closeMysqlPool, getMysqlPool } from '../db/mysql.js';
import { validateBlocks } from '../controllers/blogController.js';
import { blogPosts } from '../../src/data/blogPosts.js';

async function run() {
  const pool = getMysqlPool();
  const [[{ maxOrder }]] = await pool.execute('SELECT COALESCE(MAX(sort_order), 0) AS maxOrder FROM blog_posts');
  let nextOrder = Number(maxOrder);
  let added = 0;

  for (const post of blogPosts) {
    const [found] = await pool.execute('SELECT id FROM blog_posts WHERE slug = ? LIMIT 1', [post.slug]);
    if (found[0]) continue;

    const content = validateBlocks(post.content);
    if (content.error) throw new Error(`${post.slug}: ${content.error}`);

    nextOrder += 10;
    await pool.execute(
      `INSERT INTO blog_posts
         (slug, title, excerpt, meta_title, meta_description, category, icon, read_time, published_on, status, sort_order, content)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        post.slug,
        post.title,
        post.excerpt || null,
        post.metaTitle || null,
        post.metaDescription || null,
        post.category,
        post.icon || '📝',
        post.readTime || null,
        post.date,
        post.listed ? 'published' : 'unlisted',
        nextOrder,
        JSON.stringify(content.blocks),
      ]
    );
    added += 1;
  }

  console.log(`Blog seed complete: ${added} posts added.`);
}

run()
  .catch((err) => {
    console.error('seed-blog failed:', err.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closeMysqlPool();
  });
