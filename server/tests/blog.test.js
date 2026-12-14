// Run with: node --test --experimental-test-module-mocks tests/blog.test.js
import assert from 'node:assert/strict';
import { beforeEach, describe, it, mock } from 'node:test';

// ---- In-memory stand-in for the MySQL pool (only the queries the blog uses) ----
const db = { posts: [], audit: [], nextId: 1 };
const COLUMNS = ['slug', 'title', 'excerpt', 'meta_title', 'meta_description', 'category', 'icon', 'read_time', 'published_on', 'status', 'content'];
const block = (text) => JSON.stringify([{ type: 'paragraph', text }]);

function row(id, slug, category, status, sort_order) {
  return {
    id, slug, title: `Title ${slug}`, excerpt: `About ${slug}`, meta_title: null, meta_description: null,
    category, icon: '📄', read_time: '5 min read', published_on: '2024-01-10', status, sort_order,
    content: block(`Body of ${slug}`), updated_at: new Date('2026-11-01T00:00:00Z'),
  };
}

function seed() {
  db.posts = [
    row(1, 'pdf-guide', 'PDF', 'published', 10),
    row(2, 'text-guide', 'Text', 'published', 20),
    row(3, 'pdf-tips', 'PDF', 'unlisted', 30),
    row(4, 'secret', 'PDF', 'draft', 40),
  ];
  db.audit = [];
  db.nextId = 5;
}

const listRow = (p) => { const { content, ...rest } = p; void content; return { ...rest }; };
const byOrder = (a, b) => a.sort_order - b.sort_order || a.id - b.id;

async function run(sql, params = []) {
  const s = sql.replace(/\s+/g, ' ').trim();
  const withContent = s.includes(', content FROM blog_posts');
  const shape = (p) => (withContent ? { ...p } : listRow(p));
  if (s.includes("FROM blog_posts WHERE status = 'published' ORDER BY")) return [db.posts.filter((p) => p.status === 'published').sort(byOrder).map(shape)];
  if (s.includes("FROM blog_posts WHERE slug = ? AND status <> 'draft'")) return [db.posts.filter((p) => p.slug === params[0] && p.status !== 'draft').map(shape)];
  if (s.includes("FROM blog_posts WHERE status <> 'draft' AND id <> ?")) return [db.posts.filter((p) => p.status !== 'draft' && p.id !== params[0]).sort(byOrder).map(shape)];
  if (s.startsWith('SELECT COUNT(*) AS total FROM blog_posts')) return [[{ total: db.posts.length }]];
  if (s.endsWith('FROM blog_posts ORDER BY sort_order, id')) return [[...db.posts].sort(byOrder).map(shape)];
  if (s.includes('FROM blog_posts WHERE id = ?') && s.startsWith('SELECT id, slug')) return [db.posts.filter((p) => p.id === params[0]).map(shape)];
  if (s.startsWith('SELECT slug, status, title FROM blog_posts WHERE id = ?')) {
    return [db.posts.filter((p) => p.id === params[0]).map(({ slug, status, title }) => ({ slug, status, title }))];
  }
  if (s.startsWith('SELECT slug, title FROM blog_posts WHERE id = ?')) return [db.posts.filter((p) => p.id === params[0]).map(({ slug, title }) => ({ slug, title }))];
  if (s.startsWith('SELECT COALESCE(MIN(sort_order), 10) AS minOrder')) return [[{ minOrder: Math.min(10, ...db.posts.map((p) => p.sort_order)) }]];
  if (s === 'SELECT id FROM blog_posts') return [db.posts.map(({ id }) => ({ id }))];
  if (s.startsWith('INSERT INTO blog_posts')) {
    const columns = s.match(/\((.+?), sort_order\) VALUES/)[1].split(', ');
    if (db.posts.some((p) => p.slug === params[columns.indexOf('slug')])) throw Object.assign(new Error('dup'), { errno: 1062 });
    const post = { id: db.nextId++, sort_order: params[params.length - 1], updated_at: new Date() };
    columns.forEach((column, index) => { post[column] = params[index]; });
    db.posts.push(post);
    return [{ insertId: post.id }];
  }
  if (s.startsWith('UPDATE blog_posts SET sort_order = ?')) {
    db.posts.find((p) => p.id === params[1]).sort_order = params[0];
    return [{ affectedRows: 1 }];
  }
  if (s.startsWith('UPDATE blog_posts SET')) {
    const columns = [...s.matchAll(/(\w+) = \?/g)].map((m) => m[1]).filter((c) => c !== 'id');
    const post = db.posts.find((p) => p.id === params[params.length - 1]);
    if (db.posts.some((p) => p !== post && p.slug === params[columns.indexOf('slug')])) throw Object.assign(new Error('dup'), { errno: 1062 });
    columns.forEach((column, index) => { post[column] = params[index]; });
    return [{ affectedRows: 1 }];
  }
  if (s.startsWith('DELETE FROM blog_posts WHERE id = ?')) {
    db.posts = db.posts.filter((p) => p.id !== params[0]);
    return [{ affectedRows: 1 }];
  }
  if (s.startsWith('INSERT INTO admin_audit_logs')) {
    db.audit.push({ action: params[2], details: params[5] && JSON.parse(params[5]) });
    return [{ insertId: db.audit.length }];
  }
  throw new Error(`Unexpected SQL in test: ${s}`);
}

const connection = { execute: run, beginTransaction: async () => {}, commit: async () => {}, rollback: async () => {}, release: () => {} };
const fakePool = { execute: run, query: run, getConnection: async () => connection };
mock.module('../db/mysql.js', {
  exports: { getMysqlPool: () => fakePool, query: async () => [], closeMysqlPool: async () => {} },
});

const blog = await import('../controllers/blogController.js');

function fakeRes() {
  const res = { statusCode: 200, body: null, headers: {} };
  res.status = (code) => { res.statusCode = code; return res; };
  res.json = (body) => { res.body = body; return res; };
  res.set = (key, value) => { res.headers[key] = value; return res; };
  return res;
}

async function call(handler, { params = {}, body = {} } = {}) {
  const res = fakeRes();
  await handler({ params, body, admin: { id: 1, email: 'owner@test.local' }, ip: '127.0.0.1' }, res);
  return res;
}

const validPost = {
  slug: 'new-guide',
  title: 'New Guide',
  category: 'PDF',
  icon: '📘',
  published_on: '2026-12-01',
  status: 'published',
  excerpt: 'Short summary',
  content: [
    { type: 'heading', text: ' Intro ' },
    { type: 'box', content: [{ type: 'paragraph', text: 'Hello' }, { type: 'list', items: ['a', 'b'] }], extra: 'dropped' },
    { type: 'cta', text: 'Try it', link: '/merge-pdf' },
  ],
};

beforeEach(seed);

describe('public blog', () => {
  it('lists only published posts in order, without content, in the site data shape', async () => {
    const res = await call(blog.listPublicPosts);
    assert.deepEqual(res.body.posts.map((p) => p.slug), ['pdf-guide', 'text-guide']);
    assert.deepEqual(Object.keys(res.body.posts[0]).sort(), ['category', 'date', 'excerpt', 'icon', 'listed', 'metaDescription', 'metaTitle', 'readTime', 'slug', 'title']);
    assert.equal(res.body.posts[0].listed, true);
  });

  it('opens published and unlisted posts with related posts, same category first', async () => {
    const res = await call(blog.getPublicPost, { params: { slug: 'pdf-tips' } });
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.post.listed, false);
    assert.deepEqual(res.body.post.content, [{ type: 'paragraph', text: 'Body of pdf-tips' }]);
    assert.deepEqual(res.body.related.map((p) => p.slug), ['pdf-guide', 'text-guide']);
  });

  it('hides drafts and says whether the blog is seeded', async () => {
    const draft = await call(blog.getPublicPost, { params: { slug: 'secret' } });
    assert.equal(draft.statusCode, 404);
    assert.equal(draft.body.seeded, true);
    db.posts = [];
    const empty = await call(blog.getPublicPost, { params: { slug: 'pdf-guide' } });
    assert.equal(empty.body.seeded, false);
  });
});

describe('admin blog', () => {
  it('creates a post at the top with cleaned content and an audit entry', async () => {
    const res = await call(blog.createPost, { body: validPost });
    assert.equal(res.statusCode, 201);
    assert.equal(res.body.post.slug, 'new-guide');
    assert.deepEqual(res.body.post.content, [
      { type: 'heading', text: 'Intro' },
      { type: 'box', content: [{ type: 'paragraph', text: 'Hello' }, { type: 'list', items: ['a', 'b'] }] },
      { type: 'cta', text: 'Try it', link: '/merge-pdf' },
    ]);
    assert.equal(db.posts.find((p) => p.slug === 'new-guide').sort_order, 0);
    assert.deepEqual(db.audit[0], { action: 'blog.post.create', details: { slug: 'new-guide', status: 'published' } });
  });

  it('updates a post and records what changed', async () => {
    const res = await call(blog.updatePost, { params: { id: '1' }, body: { ...validPost, slug: 'pdf-guide', status: 'draft', title: 'Title pdf-guide' } });
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.post.status, 'draft');
    assert.deepEqual(db.audit[0].details, { slug: 'pdf-guide', status: { from: 'published', to: 'draft' } });
  });

  it('rejects duplicate slugs', async () => {
    assert.equal((await call(blog.createPost, { body: { ...validPost, slug: 'pdf-guide' } })).statusCode, 409);
    assert.equal((await call(blog.updatePost, { params: { id: '1' }, body: { ...validPost, slug: 'text-guide' } })).statusCode, 409);
  });

  it('validates post fields and content blocks', async () => {
    const bad = [
      { slug: 'Bad Slug' },
      { title: '' },
      { category: '' },
      { published_on: '2026-13-45' },
      { status: 'live' },
      { icon: '🙂🙂🙂🙂🙂' },
      { content: [] },
      { content: [{ type: 'video', url: 'x' }] },
      { content: [{ type: 'paragraph', text: '   ' }] },
      { content: [{ type: 'list', items: [] }] },
      { content: [{ type: 'cta', text: 'Go', link: 'javascript:alert(1)' }] },
      { content: [{ type: 'box', content: [{ type: 'box', content: [{ type: 'paragraph', text: 'x' }] }] }] },
    ];
    for (const change of bad) {
      const res = await call(blog.createPost, { body: { ...validPost, ...change } });
      assert.equal(res.statusCode, 400, JSON.stringify(change));
    }
    assert.equal(db.posts.length, 4);
  });

  it('accepts external button links', async () => {
    const res = await call(blog.createPost, { body: { ...validPost, content: [{ type: 'cta', text: 'Docs', link: 'https://example.com/docs' }] } });
    assert.equal(res.statusCode, 201);
  });

  it('reorders and deletes posts', async () => {
    assert.equal((await call(blog.reorderPosts, { body: { ids: [4, 3, 2, 1] } })).statusCode, 200);
    assert.deepEqual([...db.posts].sort(byOrder).map((p) => p.id), [4, 3, 2, 1]);
    assert.equal((await call(blog.reorderPosts, { body: { ids: [1, 2] } })).statusCode, 400);
    assert.equal((await call(blog.deletePost, { params: { id: '4' } })).statusCode, 200);
    assert.equal((await call(blog.deletePost, { params: { id: '4' } })).statusCode, 404);
  });
});
