// Run with: node --test --experimental-test-module-mocks tests/relatedTools.test.js
import assert from 'node:assert/strict';
import { beforeEach, describe, it, mock } from 'node:test';

const db = { rows: new Map(), audit: [] };

async function run(sql, params = []) {
  const s = sql.replace(/\s+/g, ' ').trim();
  if (s === 'SELECT path, relevant_hrefs, more_hrefs FROM related_tools') return [[...db.rows.values()]];
  if (s.startsWith('INSERT INTO related_tools')) {
    db.rows.set(params[0], { path: params[0], relevant_hrefs: params[1], more_hrefs: params[2] });
    return [{ affectedRows: 1 }];
  }
  if (s === 'DELETE FROM related_tools WHERE path = ?') return [{ affectedRows: Number(db.rows.delete(params[0])) }];
  if (s.startsWith('INSERT INTO admin_audit_logs')) {
    db.audit.push(params[2]);
    return [{ insertId: db.audit.length }];
  }
  throw new Error(`Unexpected SQL in test: ${s}`);
}

mock.module('../db/mysql.js', {
  exports: { getMysqlPool: () => ({ execute: run, query: run }), query: async () => [], closeMysqlPool: async () => {} },
});

const related = await import('../controllers/relatedToolsController.js');

async function call(handler, body = {}) {
  const res = { statusCode: 200, body: null, headers: {} };
  res.status = (code) => { res.statusCode = code; return res; };
  res.json = (data) => { res.body = data; return res; };
  res.set = (key, value) => { res.headers[key] = value; return res; };
  await handler({ body, query: {}, params: {}, admin: { id: 1, email: 'owner@test.local' }, ip: '127.0.0.1' }, res);
  return res;
}

beforeEach(() => {
  db.rows.clear();
  db.audit = [];
});

describe('related tools', () => {
  it('saves lists in order, without duplicates or the page itself, and serves them', async () => {
    const saved = await call(related.saveRelatedTools, {
      path: '/merge-pdf/',
      relevant: ['/split-pdf', '/merge-pdf', '/compress-pdf', '/split-pdf'],
      more: [],
    });
    assert.equal(saved.statusCode, 200);
    const site = await call(related.getSiteRelatedTools);
    assert.equal(site.headers['Cache-Control'], 'public, max-age=60');
    assert.deepEqual(site.body.relatedTools, { '/merge-pdf': { relevant: ['/split-pdf', '/compress-pdf'], more: [] } });
  });

  it('goes back to automatic when both lists are empty', async () => {
    await call(related.saveRelatedTools, { path: '/merge-pdf', relevant: ['/split-pdf'], more: [] });
    await call(related.saveRelatedTools, { path: '/merge-pdf', relevant: [], more: [] });
    assert.equal(db.rows.size, 0);
    assert.deepEqual(db.audit, ['related_tools.update', 'related_tools.reset']);
  });

  it('rejects bad paths and lists', async () => {
    const cases = [
      { path: '/admin/pages', relevant: ['/a'], more: [] },
      { path: 'no-slash', relevant: ['/a'], more: [] },
      { path: '/a', relevant: 'nope', more: [] },
      { path: '/a', relevant: ['/b'] },
      { path: '/a', relevant: ['https://evil.test'], more: [] },
      { path: '/a', relevant: Array.from({ length: 13 }, (_, i) => `/t${i}`), more: [] },
    ];
    for (const body of cases) assert.equal((await call(related.saveRelatedTools, body)).statusCode, 400, JSON.stringify(body));
    assert.equal(db.rows.size, 0);
  });
});
