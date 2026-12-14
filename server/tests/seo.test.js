// Run with: node --test --experimental-test-module-mocks tests/seo.test.js
import assert from 'node:assert/strict';
import { beforeEach, describe, it, mock } from 'node:test';

// ---- In-memory stand-in for the MySQL pool (only the queries the SEO module uses) ----
const db = { categories: [], tools: [], posts: [], seo: [], redirects: [], audit: [], nextId: 1 };
const SEO_KEYS = ['meta_title', 'meta_description', 'canonical_url', 'robots', 'og_title', 'og_description', 'og_image', 'schema_json', 'focus_keyword'];
const day = (d) => new Date(`2026-11-${d}T10:00:00Z`);

function seed() {
  db.categories = [
    { id: 1, slug: 'pdf', status: 'active', sort_order: 10, updated_at: day(10) },
    { id: 2, slug: 'legal', status: 'hidden', sort_order: 20, updated_at: day(10) },
  ];
  db.tools = [
    { category_id: 1, href: '/merge-pdf', status: 'active', sort_order: 10, updated_at: day(12) },
    { category_id: 1, href: '/split-pdf', status: 'hidden', sort_order: 20, updated_at: day(12) },
    { category_id: 1, href: '/old-pdf', status: 'disabled', sort_order: 30, updated_at: day(12) },
    { category_id: 1, href: '/compress-pdf', status: 'active', sort_order: 40, updated_at: day(12) },
    { category_id: 2, href: '/privacy-policy', status: 'active', sort_order: 10, updated_at: day(12) },
  ];
  db.posts = [
    { slug: 'pdf-guide', status: 'published', updated_at: day(15) },
    { slug: 'secret-draft', status: 'draft', updated_at: day(15) },
    { slug: 'hidden-guide', status: 'unlisted', updated_at: day(15) },
  ];
  db.seo = [];
  db.redirects = [];
  db.audit = [];
  db.nextId = 1;
}

async function run(sql, params = []) {
  const s = sql.replace(/\s+/g, ' ').trim();
  if (s.startsWith('SELECT id, path,') && s.endsWith('FROM seo_pages')) return [db.seo.map((r) => ({ ...r }))];
  if (s.startsWith('SELECT id, path,') && s.endsWith('WHERE path = ?')) return [db.seo.filter((r) => r.path === params[0]).map((r) => ({ ...r }))];
  if (s.startsWith('SELECT id, from_path') && s.includes('WHERE is_active = 1')) return [db.redirects.filter((r) => r.is_active).map((r) => ({ ...r }))];
  if (s.startsWith('SELECT id, from_path') && s.endsWith('WHERE id = ?')) return [db.redirects.filter((r) => r.id === params[0]).map((r) => ({ ...r }))];
  if (s.startsWith("SELECT id, slug, updated_at FROM tool_categories WHERE status = 'active'")) {
    return [db.categories.filter((c) => c.status === 'active')];
  }
  if (s.startsWith("SELECT category_id, href, updated_at FROM tools WHERE status = 'active'")) {
    return [db.tools.filter((t) => t.status === 'active')];
  }
  if (s.startsWith("SELECT path FROM seo_pages WHERE robots LIKE 'noindex%'")) {
    return [db.seo.filter((r) => r.robots?.startsWith('noindex')).map(({ path }) => ({ path }))];
  }
  if (s === 'SELECT from_path FROM redirects WHERE is_active = 1') return [db.redirects.filter((r) => r.is_active).map(({ from_path }) => ({ from_path }))];
  if (s.startsWith("SELECT slug, updated_at FROM blog_posts WHERE status = 'published'")) {
    return [db.posts.filter((p) => p.status === 'published')];
  }
  if (s === 'SELECT path, updated_at FROM seo_pages') return [db.seo.map(({ path, updated_at }) => ({ path, updated_at }))];
  if (s.startsWith('SELECT id FROM redirects WHERE from_path = ? AND is_active = 1 AND id <> ?')) {
    return [db.redirects.filter((r) => r.from_path === params[0] && r.is_active && r.id !== params[1])];
  }
  if (s.startsWith('SELECT from_path FROM redirects WHERE to_path = ? AND is_active = 1 AND id <> ?')) {
    return [db.redirects.filter((r) => r.to_path === params[0] && r.is_active && r.id !== params[1])];
  }
  if (s.startsWith('INSERT INTO seo_pages')) {
    const columns = s.match(/\(path, (.+?)\) VALUES/)[1].split(', ');
    const row = { id: db.nextId++, path: params[0], updated_at: day(20) };
    SEO_KEYS.forEach((key) => { row[key] = null; });
    columns.forEach((column, index) => { row[column] = params[index + 1]; });
    db.seo.push(row);
    return [{ insertId: row.id }];
  }
  if (s.startsWith('UPDATE seo_pages SET')) {
    const columns = [...s.matchAll(/(\w+) = \?/g)].map((m) => m[1]);
    const row = db.seo.find((r) => r.id === params[params.length - 1]);
    columns.forEach((column, index) => { row[column] = params[index]; });
    return [{ affectedRows: 1 }];
  }
  if (s.startsWith('DELETE FROM seo_pages WHERE id = ?')) {
    db.seo = db.seo.filter((r) => r.id !== params[0]);
    return [{ affectedRows: 1 }];
  }
  if (s.startsWith('INSERT INTO redirects')) {
    if (db.redirects.some((r) => r.from_path === params[0])) throw Object.assign(new Error('dup'), { errno: 1062 });
    const row = { id: db.nextId++, from_path: params[0], to_path: params[1], status_code: params[2], is_active: params[3] };
    db.redirects.push(row);
    return [{ insertId: row.id }];
  }
  if (s.startsWith('UPDATE redirects SET')) {
    const [from_path, to_path, status_code, is_active, id] = params;
    Object.assign(db.redirects.find((r) => r.id === id), { from_path, to_path, status_code, is_active });
    return [{ affectedRows: 1 }];
  }
  if (s.startsWith('DELETE FROM redirects WHERE id = ?')) {
    db.redirects = db.redirects.filter((r) => r.id !== params[0]);
    return [{ affectedRows: 1 }];
  }
  if (s.startsWith('INSERT INTO admin_audit_logs')) {
    db.audit.push({ action: params[2], details: params[5] && JSON.parse(params[5]) });
    return [{ insertId: db.audit.length }];
  }
  throw new Error(`Unexpected SQL in test: ${s}`);
}

const fakePool = { execute: run, query: run };
mock.module('../db/mysql.js', {
  exports: { getMysqlPool: () => fakePool, query: async () => [], closeMysqlPool: async () => {} },
});

process.env.SITE_URL = 'https://example.test/';
const seo = await import('../controllers/seoController.js');

function fakeRes() {
  const res = { statusCode: 200, body: null, headers: {} };
  res.status = (code) => { res.statusCode = code; return res; };
  res.json = (body) => { res.body = body; return res; };
  res.send = (body) => { res.body = body; return res; };
  res.type = () => res;
  res.set = (key, value) => { res.headers[key] = value; return res; };
  return res;
}

async function call(handler, { params = {}, body = {} } = {}) {
  const res = fakeRes();
  await handler({ params, body, admin: { id: 1, email: 'owner@test.local' }, ip: '127.0.0.1' }, res);
  return res;
}

beforeEach(seed);

describe('normalizePath', () => {
  it('accepts site paths and strips a trailing slash', () => {
    assert.equal(seo.normalizePath('/word-counter/'), '/word-counter');
    assert.equal(seo.normalizePath('/'), '/');
    assert.equal(seo.normalizePath(' /tools/pdf '), '/tools/pdf');
  });

  it('rejects URLs, queries and protocol-relative paths', () => {
    for (const bad of ['word-counter', 'https://x.com/a', '//evil.com', '/a?b=1', '/a#top', '/a b', '']) {
      assert.equal(seo.normalizePath(bad), null, bad);
    }
  });
});

describe('page SEO overrides', () => {
  it('creates, updates and resets an override, with audit entries', async () => {
    const created = await call(seo.saveSeoPage, {
      body: { path: '/merge-pdf/', meta_title: 'Merge PDF Free', meta_description: '  Combine PDFs.  ', robots: 'index,follow' },
    });
    assert.equal(created.statusCode, 200);
    assert.equal(created.body.page.path, '/merge-pdf');
    assert.equal(created.body.page.meta_description, 'Combine PDFs.');
    assert.equal(created.body.page.og_title, null);

    const updated = await call(seo.saveSeoPage, {
      body: { path: '/merge-pdf', meta_title: 'Merge PDF Online', schema_json: '{"@type":"WebApplication"}' },
    });
    assert.equal(updated.body.page.meta_title, 'Merge PDF Online');
    assert.equal(updated.body.page.meta_description, null, 'fields left empty are cleared');
    assert.equal(updated.body.page.schema_json, '{"@type":"WebApplication"}');

    const reset = await call(seo.saveSeoPage, { body: { path: '/merge-pdf' } });
    assert.equal(reset.body.page, null);
    assert.equal(db.seo.length, 0);
    assert.deepEqual(db.audit.map((a) => a.action), ['seo.page.create', 'seo.page.update', 'seo.page.reset']);
  });

  it('validates input', async () => {
    const cases = [
      { path: '/admin/users', meta_title: 'x' },
      { path: '/api/site/seo', meta_title: 'x' },
      { path: 'no-slash', meta_title: 'x' },
      { path: '/a', meta_title: 'x'.repeat(201) },
      { path: '/a', robots: 'all' },
      { path: '/a', canonical_url: 'javascript:alert(1)' },
      { path: '/a', og_image: 'ftp://x/y.png' },
      { path: '/a', schema_json: '{not json' },
      { path: '/a', schema_json: '"a string"' },
    ];
    for (const body of cases) {
      assert.equal((await call(seo.saveSeoPage, { body })).statusCode, 400, JSON.stringify(body).slice(0, 60));
    }
    assert.equal(db.seo.length, 0);
  });

  it('serves overrides and redirects to the site without empty fields', async () => {
    await call(seo.saveSeoPage, { body: { path: '/merge-pdf', meta_title: 'T', og_image: '/share.png' } });
    await call(seo.createRedirect, { body: { from_path: '/ai-flashcard', to_path: '/flashcard-builder' } });
    const res = await call(seo.getSiteSeo);
    assert.deepEqual(res.body.pages, { '/merge-pdf': { title: 'T', ogImage: '/share.png' } });
    assert.deepEqual(res.body.redirects, { '/ai-flashcard': { to: '/flashcard-builder', code: 301 } });
  });
});

describe('redirects', () => {
  it('creates, switches off and deletes a redirect', async () => {
    const created = await call(seo.createRedirect, { body: { from_path: '/old/', to_path: '/new', status_code: 302 } });
    assert.equal(created.statusCode, 201);
    assert.deepEqual(
      { from: created.body.redirect.from_path, to: created.body.redirect.to_path, code: created.body.redirect.status_code, active: created.body.redirect.is_active },
      { from: '/old', to: '/new', code: 302, active: true }
    );
    const id = created.body.redirect.id;
    const off = await call(seo.updateRedirect, { params: { id: String(id) }, body: { from_path: '/old', to_path: '/new', status_code: 302, is_active: false } });
    assert.equal(off.body.redirect.is_active, false);
    assert.equal((await call(seo.deleteRedirect, { params: { id: String(id) } })).statusCode, 200);
    assert.equal(db.redirects.length, 0);
  });

  it('allows external targets', async () => {
    const res = await call(seo.createRedirect, { body: { from_path: '/docs', to_path: 'https://docs.example.com/start' } });
    assert.equal(res.statusCode, 201);
  });

  it('rejects bad, self, reserved and duplicate redirects', async () => {
    const bad = [
      { from_path: '/', to_path: '/x' },
      { from_path: '/admin', to_path: '/x' },
      { from_path: '/a', to_path: '/a' },
      { from_path: '/a', to_path: 'mailto:x@y.z' },
      { from_path: '/a', to_path: '/b', status_code: 307 },
    ];
    for (const body of bad) assert.equal((await call(seo.createRedirect, { body })).statusCode, 400, JSON.stringify(body));
    await call(seo.createRedirect, { body: { from_path: '/a', to_path: '/b' } });
    assert.equal((await call(seo.createRedirect, { body: { from_path: '/a', to_path: '/c' } })).statusCode, 409);
  });

  it('prevents redirect chains and loops', async () => {
    await call(seo.createRedirect, { body: { from_path: '/a', to_path: '/b' } });
    const chainForward = await call(seo.createRedirect, { body: { from_path: '/z', to_path: '/a' } });
    assert.equal(chainForward.statusCode, 400);
    assert.match(chainForward.body.error, /already redirects/);
    const chainBackward = await call(seo.createRedirect, { body: { from_path: '/b', to_path: '/c' } });
    assert.equal(chainBackward.statusCode, 400);
    const loop = await call(seo.createRedirect, { body: { from_path: '/b', to_path: '/a' } });
    assert.equal(loop.statusCode, 400);
  });
});

describe('sitemap and robots', () => {
  it('lists static pages, active categories, listed tools and published posts only', async () => {
    await call(seo.saveSeoPage, { body: { path: '/compress-pdf', robots: 'noindex,follow' } });
    await call(seo.createRedirect, { body: { from_path: '/about', to_path: '/contact' } });
    const res = await call(seo.getSitemap);
    assert.equal(res.headers['Content-Type'], 'application/xml; charset=utf-8');
    const locs = [...res.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    assert.deepEqual(locs, [
      'https://example.test/',
      'https://example.test/contact',
      'https://example.test/blog',
      'https://example.test/tools/pdf',
      'https://example.test/merge-pdf',
      'https://example.test/blog/pdf-guide',
    ]);
    assert.match(res.body, /<loc>https:\/\/example\.test\/merge-pdf<\/loc><lastmod>2026-11-12<\/lastmod>/);
  });

  it('blocks private sections and points to the sitemap', async () => {
    const res = await call(seo.getRobotsTxt);
    assert.match(res.body, /^User-agent: \*\nAllow: \//);
    assert.match(res.body, /Disallow: \/admin\n/);
    assert.doesNotMatch(res.body, /Disallow: \/api/);
    assert.match(res.body, /Sitemap: https:\/\/example\.test\/sitemap\.xml/);
  });
});
