// Run with: node --test --experimental-test-module-mocks tests/faq.test.js
import assert from 'node:assert/strict';
import { beforeEach, describe, it, mock } from 'node:test';

// ---- In-memory stand-in for the MySQL pool (only the queries the FAQ module uses) ----
const db = { rows: [], audit: [], nextId: 1 };

async function run(sql, params = []) {
  const s = sql.replace(/\s+/g, ' ').trim();
  if (s === 'SELECT path, faqs FROM tool_faqs') return [db.rows.map(({ path, faqs }) => ({ path, faqs }))];
  if (s.startsWith('SELECT id, path, faqs, updated_at FROM tool_faqs ORDER BY')) return [db.rows.map((r) => ({ ...r }))];
  if (s === 'SELECT id FROM tool_faqs WHERE path = ?') return [db.rows.filter((r) => r.path === params[0]).map(({ id }) => ({ id }))];
  if (s.startsWith('SELECT id, path, faqs, updated_at FROM tool_faqs WHERE path = ?')) return [db.rows.filter((r) => r.path === params[0]).map((r) => ({ ...r }))];
  if (s.startsWith('INSERT INTO tool_faqs')) {
    db.rows.push({ id: db.nextId++, path: params[0], faqs: params[1], updated_at: new Date() });
    return [{ insertId: db.nextId - 1 }];
  }
  if (s.startsWith('UPDATE tool_faqs SET faqs = ?')) {
    db.rows.find((r) => r.id === params[1]).faqs = params[0];
    return [{ affectedRows: 1 }];
  }
  if (s.startsWith('DELETE FROM tool_faqs WHERE id = ?')) {
    db.rows = db.rows.filter((r) => r.id !== params[0]);
    return [{ affectedRows: 1 }];
  }
  if (s.startsWith('INSERT INTO admin_audit_logs')) {
    db.audit.push({ action: params[2], details: params[5] && JSON.parse(params[5]) });
    return [{ insertId: db.audit.length }];
  }
  throw new Error(`Unexpected SQL in test: ${s}`);
}

mock.module('../db/mysql.js', {
  exports: { getMysqlPool: () => ({ execute: run, query: run }), query: async () => [], closeMysqlPool: async () => {} },
});

const faq = await import('../controllers/faqController.js');

function fakeRes() {
  const res = { statusCode: 200, body: null, headers: {} };
  res.status = (code) => { res.statusCode = code; return res; };
  res.json = (body) => { res.body = body; return res; };
  res.set = (key, value) => { res.headers[key] = value; return res; };
  return res;
}

async function call(handler, { body = {}, query = {} } = {}) {
  const res = fakeRes();
  await handler({ body, query, params: {}, admin: { id: 1, email: 'owner@test.local' }, ip: '127.0.0.1' }, res);
  return res;
}

beforeEach(() => {
  db.rows = [];
  db.audit = [];
  db.nextId = 1;
});

describe('tool FAQs', () => {
  it('saves, updates and serves FAQs by path', async () => {
    const created = await call(faq.saveFaqs, { body: { path: '/word-counter/', faqs: [{ q: ' Is it free? ', a: ' Yes. ', extra: 1 }] } });
    assert.equal(created.statusCode, 200);
    assert.deepEqual(created.body.override.faqs, [{ q: 'Is it free?', a: 'Yes.' }]);
    assert.equal(created.body.override.path, '/word-counter');

    await call(faq.saveFaqs, { body: { path: '/word-counter', faqs: [{ q: 'A?', a: 'B' }, { q: 'C?', a: 'D' }] } });
    assert.equal(db.rows.length, 1);

    const site = await call(faq.getSiteFaqs);
    assert.equal(site.headers['Cache-Control'], 'public, max-age=60');
    assert.deepEqual(site.body.faqs, { '/word-counter': [{ q: 'A?', a: 'B' }, { q: 'C?', a: 'D' }] });
    assert.deepEqual(db.audit.map((a) => a.action), ['faq.create', 'faq.update']);
    assert.deepEqual(db.audit[1].details, { path: '/word-counter', questions: 2 });
  });

  it('resets a page back to its code FAQs', async () => {
    await call(faq.saveFaqs, { body: { path: '/merge-pdf', faqs: [{ q: 'Q?', a: 'A' }] } });
    const reset = await call(faq.resetFaqs, { query: { path: '/merge-pdf' } });
    assert.equal(reset.statusCode, 200);
    assert.equal(db.rows.length, 0);
    assert.equal((await call(faq.resetFaqs, { query: { path: '/merge-pdf' } })).statusCode, 404);
  });

  it('validates path and questions', async () => {
    const cases = [
      { path: '/admin/faqs', faqs: [{ q: 'Q', a: 'A' }] },
      { path: 'no-slash', faqs: [{ q: 'Q', a: 'A' }] },
      { path: '/a', faqs: [] },
      { path: '/a', faqs: 'nope' },
      { path: '/a', faqs: [{ q: '', a: 'A' }] },
      { path: '/a', faqs: [{ q: 'Q', a: '  ' }] },
      { path: '/a', faqs: [{ q: 'x'.repeat(301), a: 'A' }] },
      { path: '/a', faqs: Array.from({ length: 31 }, () => ({ q: 'Q', a: 'A' })) },
    ];
    for (const body of cases) {
      assert.equal((await call(faq.saveFaqs, { body })).statusCode, 400, JSON.stringify(body).slice(0, 60));
    }
    assert.equal(db.rows.length, 0);
  });
});
