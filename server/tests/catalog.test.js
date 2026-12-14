// Run with: node --test --experimental-test-module-mocks tests/catalog.test.js
import assert from 'node:assert/strict';
import { beforeEach, describe, it, mock } from 'node:test';

// ---- In-memory stand-in for the MySQL pool (only the queries the catalog uses) ----
const db = { categories: [], tools: [], audit: [] };

function seed() {
  db.categories = [
    { id: 1, slug: 'pdf', label: 'PDF Tools', short_label: 'PDF', description: 'PDF stuff', meta_title: null, accent_color: '#ef4444', in_main_nav: 1, status: 'active', sort_order: 10 },
    { id: 2, slug: 'text', label: 'Text Tools', short_label: 'Text', description: null, meta_title: 'Text Meta', accent_color: '#14b8a6', in_main_nav: 0, status: 'active', sort_order: 20 },
    { id: 3, slug: 'legal', label: 'Legal', short_label: 'Legal', description: null, meta_title: null, accent_color: '#64748b', in_main_nav: 0, status: 'hidden', sort_order: 30 },
  ];
  db.tools = [
    { id: 1, category_id: 1, name: 'Merge PDF', href: '/merge-pdf', description: null, status: 'active', sort_order: 10 },
    { id: 2, category_id: 1, name: 'Split PDF', href: '/split-pdf', description: 'Split it', status: 'active', sort_order: 20 },
    { id: 3, category_id: 1, name: 'Old PDF', href: '/old-pdf', description: null, status: 'disabled', sort_order: 30 },
    { id: 4, category_id: 2, name: 'Word Counter', href: '/word-counter', description: null, status: 'hidden', sort_order: 10 },
    { id: 5, category_id: 2, name: 'Case Converter', href: '/case-converter', description: null, status: 'active', sort_order: 20 },
    { id: 6, category_id: 3, name: 'Privacy Policy', href: '/privacy-policy', description: null, status: 'active', sort_order: 10 },
  ];
  db.audit = [];
}

const byOrder = (a, b) => a.sort_order - b.sort_order || a.id - b.id;

async function run(sql, params = []) {
  const s = sql.replace(/\s+/g, ' ').trim();
  if (s.startsWith('SELECT id, slug, label') && s.includes('ORDER BY')) return [[...db.categories].sort(byOrder)];
  if (s.startsWith('SELECT id, category_id, name') && s.includes('ORDER BY')) return [[...db.tools].sort(byOrder)];
  if (s.startsWith('SELECT id, slug, label') && s.endsWith('WHERE id = ?')) return [db.categories.filter((c) => c.id === params[0]).map((c) => ({ ...c }))];
  if (s.startsWith('SELECT id, category_id, name') && s.endsWith('WHERE id = ?')) return [db.tools.filter((t) => t.id === params[0]).map((t) => ({ ...t }))];
  if (s === 'SELECT id FROM tool_categories WHERE id = ?') return [db.categories.filter((c) => c.id === params[0]).map(({ id }) => ({ id }))];
  if (s === 'SELECT id FROM tool_categories') return [db.categories.map(({ id }) => ({ id }))];
  if (s === 'SELECT id FROM tools WHERE category_id = ?') return [db.tools.filter((t) => t.category_id === params[0]).map(({ id }) => ({ id }))];
  if (s.startsWith('SELECT COALESCE(MAX(sort_order), 0) AS maxOrder FROM tools WHERE category_id = ?')) {
    const orders = db.tools.filter((t) => t.category_id === params[0]).map((t) => t.sort_order);
    return [[{ maxOrder: Math.max(0, ...orders) }]];
  }
  if (s.startsWith('UPDATE tools SET name = ?')) {
    const [name, description, category_id, status, sort_order, id] = params;
    Object.assign(db.tools.find((t) => t.id === id), { name, description, category_id, status, sort_order });
    return [{ affectedRows: 1 }];
  }
  if (s.startsWith('UPDATE tool_categories SET label = ?')) {
    const [label, short_label, description, meta_title, accent_color, in_main_nav, status, id] = params;
    Object.assign(db.categories.find((c) => c.id === id), { label, short_label, description, meta_title, accent_color, in_main_nav, status });
    return [{ affectedRows: 1 }];
  }
  const orderUpdate = s.match(/^UPDATE (tools|tool_categories) SET sort_order = \? WHERE id = \?$/);
  if (orderUpdate) {
    const rows = orderUpdate[1] === 'tools' ? db.tools : db.categories;
    rows.find((r) => r.id === params[1]).sort_order = params[0];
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

const catalog = await import('../controllers/catalogController.js');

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

beforeEach(seed);

describe('public navigation', () => {
  it('returns active categories and tools in the menuItems shape', async () => {
    const res = await call(catalog.getSiteNavigation);
    assert.equal(res.statusCode, 200);
    assert.equal(res.headers['Cache-Control'], 'public, max-age=60');
    assert.deepEqual(res.body.menus, [
      {
        category: 'pdf',
        label: 'PDF Tools',
        shortLabel: 'PDF',
        description: 'PDF stuff',
        accentColor: '#ef4444',
        inMainNav: true,
        items: [
          { name: 'Merge PDF', href: '/merge-pdf' },
          { name: 'Split PDF', href: '/split-pdf', description: 'Split it' },
        ],
      },
      {
        category: 'text',
        label: 'Text Tools',
        shortLabel: 'Text',
        metaTitle: 'Text Meta',
        description: '',
        accentColor: '#14b8a6',
        inMainNav: false,
        items: [{ name: 'Case Converter', href: '/case-converter' }],
      },
    ]);
  });

  it('lists hidden tools and tools of hidden categories as hidden, disabled tools as disabled', async () => {
    const res = await call(catalog.getSiteNavigation);
    assert.deepEqual(res.body.hiddenHrefs.sort(), ['/privacy-policy', '/word-counter']);
    assert.deepEqual(res.body.disabledHrefs, ['/old-pdf']);
  });

  it('drops categories that have no active tools', async () => {
    db.tools.find((t) => t.id === 5).status = 'hidden';
    const res = await call(catalog.getSiteNavigation);
    assert.deepEqual(res.body.menus.map((m) => m.category), ['pdf']);
  });

  it('returns an empty catalog when nothing is seeded', async () => {
    db.categories = [];
    db.tools = [];
    const res = await call(catalog.getSiteNavigation);
    assert.deepEqual(res.body.menus, []);
  });
});

describe('admin tool updates', () => {
  it('renames and disables a tool, with an audit entry of the changes', async () => {
    const res = await call(catalog.updateTool, {
      params: { id: '1' },
      body: { name: 'Combine PDF', description: '', category_id: 1, status: 'disabled' },
    });
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.tool.name, 'Combine PDF');
    assert.equal(res.body.tool.status, 'disabled');
    assert.equal(res.body.tool.sort_order, 10, 'order is kept within the same category');
    assert.deepEqual(db.audit[0], {
      action: 'catalog.tool.update',
      details: { href: '/merge-pdf', name: { from: 'Merge PDF', to: 'Combine PDF' }, status: { from: 'active', to: 'disabled' } },
    });
  });

  it('moves a tool to the end of another category', async () => {
    const res = await call(catalog.updateTool, {
      params: { id: '1' },
      body: { name: 'Merge PDF', category_id: 2, status: 'active' },
    });
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.tool.category_id, 2);
    assert.equal(res.body.tool.sort_order, 30);
  });

  it('validates tool input', async () => {
    const base = { name: 'X', category_id: 1, status: 'active' };
    assert.equal((await call(catalog.updateTool, { params: { id: '1' }, body: { ...base, name: '' } })).statusCode, 400);
    assert.equal((await call(catalog.updateTool, { params: { id: '1' }, body: { ...base, status: 'gone' } })).statusCode, 400);
    assert.equal((await call(catalog.updateTool, { params: { id: '1' }, body: { ...base, category_id: 99 } })).statusCode, 400);
    assert.equal((await call(catalog.updateTool, { params: { id: '1' }, body: { ...base, description: 'x'.repeat(501) } })).statusCode, 400);
    assert.equal((await call(catalog.updateTool, { params: { id: '99' }, body: base })).statusCode, 404);
    assert.equal(db.audit.length, 0);
  });
});

describe('admin category updates', () => {
  const valid = {
    label: 'PDF Toolkit',
    short_label: 'PDF',
    description: 'All PDF tools',
    meta_title: 'Free PDF Tools',
    accent_color: '#123abc',
    in_main_nav: false,
    status: 'active',
  };

  it('updates a category', async () => {
    const res = await call(catalog.updateCategory, { params: { id: '1' }, body: valid });
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.category.label, 'PDF Toolkit');
    assert.equal(res.body.category.in_main_nav, false);
    assert.equal(db.audit[0].action, 'catalog.category.update');
  });

  it('validates category input', async () => {
    for (const bad of [{ label: '' }, { accent_color: 'red' }, { status: 'disabled' }, { meta_title: 'x'.repeat(201) }]) {
      const res = await call(catalog.updateCategory, { params: { id: '1' }, body: { ...valid, ...bad } });
      assert.equal(res.statusCode, 400, JSON.stringify(bad));
    }
    assert.equal((await call(catalog.updateCategory, { params: { id: '99' }, body: valid })).statusCode, 404);
  });
});

describe('reordering', () => {
  it('reorders categories', async () => {
    const res = await call(catalog.reorderCategories, { body: { ids: [3, 1, 2] } });
    assert.equal(res.statusCode, 200);
    assert.deepEqual([...db.categories].sort(byOrder).map((c) => c.id), [3, 1, 2]);
  });

  it('reorders tools within a category', async () => {
    const res = await call(catalog.reorderTools, { params: { id: '1' }, body: { ids: [3, 1, 2] } });
    assert.equal(res.statusCode, 200);
    assert.deepEqual(db.tools.filter((t) => t.category_id === 1).sort(byOrder).map((t) => t.id), [3, 1, 2]);
  });

  it('rejects incomplete, duplicate or foreign id lists', async () => {
    assert.equal((await call(catalog.reorderCategories, { body: { ids: [1, 2] } })).statusCode, 400);
    assert.equal((await call(catalog.reorderCategories, { body: { ids: [1, 1, 2] } })).statusCode, 400);
    assert.equal((await call(catalog.reorderTools, { params: { id: '1' }, body: { ids: [1, 2, 5] } })).statusCode, 400);
    assert.equal((await call(catalog.reorderTools, { params: { id: '99' }, body: { ids: [] } })).statusCode, 400);
  });
});
