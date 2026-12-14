// Run with: node --test --experimental-test-module-mocks tests/adminRoles.test.js
import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, it, mock } from 'node:test';
import { hashPassword } from '../utils/referralSecurity.js';

// ---- In-memory stand-in for the MySQL pool (only the queries the admin module uses) ----
const db = { admins: [], audit: [], nextId: 1 };

function seed() {
  db.admins = [];
  db.audit = [];
  db.nextId = 1;
  for (const [name, role, status] of [
    ['Owner', 'super_admin', 'active'],
    ['Manager', 'admin', 'active'],
    ['Writer', 'editor', 'active'],
    ['Former', 'admin', 'inactive'],
  ]) {
    const id = db.nextId++;
    db.admins.push({
      id,
      name,
      email: `${name.toLowerCase()}@test.local`,
      password_hash: hashPassword('password123'),
      role,
      status,
      created_at: new Date(),
      updated_at: new Date(),
    });
  }
}

const pick = (row, keys) => Object.fromEntries(keys.map((k) => [k, row[k]]));
const PUBLIC_KEYS = ['id', 'name', 'email', 'role', 'status', 'created_at', 'updated_at'];

async function run(sql, params = []) {
  const s = sql.replace(/\s+/g, ' ').trim();
  if (s.startsWith('SELECT id, name, email, role, status FROM admins WHERE id = ?')) {
    return [db.admins.filter((a) => a.id === params[0]).map((a) => pick(a, ['id', 'name', 'email', 'role', 'status']))];
  }
  if (s.startsWith('SELECT id, name, email, password_hash, role, status FROM admins WHERE email = ?')) {
    return [db.admins.filter((a) => a.email === params[0])];
  }
  if (s.includes('FROM admins ORDER BY created_at')) {
    return [db.admins.map((a) => pick(a, PUBLIC_KEYS))];
  }
  if (s.includes('FROM admins WHERE id = ?')) {
    return [db.admins.filter((a) => a.id === params[0]).map((a) => pick(a, PUBLIC_KEYS))];
  }
  if (s.startsWith("SELECT COUNT(*) AS total FROM admins WHERE role = 'super_admin'")) {
    const total = db.admins.filter((a) => a.role === 'super_admin' && a.status === 'active' && a.id !== params[0]).length;
    return [[{ total }]];
  }
  if (s.startsWith('INSERT INTO admins')) {
    const [name, email, password_hash, role, status] = params;
    if (db.admins.some((a) => a.email === email)) throw Object.assign(new Error('dup'), { errno: 1062 });
    const id = db.nextId++;
    db.admins.push({ id, name, email, password_hash, role, status, created_at: new Date(), updated_at: new Date() });
    return [{ insertId: id, affectedRows: 1 }];
  }
  if (s.startsWith('UPDATE admins SET name = ?')) {
    const id = params[params.length - 1];
    const admin = db.admins.find((a) => a.id === id);
    Object.assign(admin, { name: params[0], email: params[1], role: params[2], status: params[3] });
    if (params.length === 6) admin.password_hash = params[4];
    return [{ affectedRows: 1 }];
  }
  if (s.startsWith('DELETE FROM admins WHERE id = ?')) {
    db.admins = db.admins.filter((a) => a.id !== params[0]);
    return [{ affectedRows: 1 }];
  }
  if (s.startsWith('INSERT INTO admin_audit_logs')) {
    db.audit.push({ id: db.audit.length + 1, admin_id: params[0], admin_email: params[1], action: params[2], entity_type: params[3], entity_id: params[4], details: params[5] });
    return [{ insertId: db.audit.length }];
  }
  if (s.includes('FROM admin_audit_logs')) {
    return [[...db.audit].reverse().map((l) => ({ ...l, admin_name: null, created_at: new Date() }))];
  }
  throw new Error(`Unexpected SQL in test: ${s}`);
}

const fakePool = { execute: run, query: run };
mock.module('../db/mysql.js', {
  exports: { getMysqlPool: () => fakePool, query: async () => [], closeMysqlPool: async () => {} },
});

const { default: express } = await import('express');
const { default: adminRoutes } = await import('../routes/adminRoutes.js');

let server;
let base;

before(async () => {
  const app = express();
  app.use(express.json());
  app.use('/api/admin', adminRoutes);
  await new Promise((resolve) => {
    server = app.listen(0, resolve);
  });
  base = `http://127.0.0.1:${server.address().port}/api/admin`;
});

after(() => server.close());
beforeEach(seed);

async function call(path, { token, method = 'GET', body } = {}) {
  const res = await fetch(`${base}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, data: await res.json().catch(() => ({})) };
}

async function login(email) {
  const { status, data } = await call('/login', { method: 'POST', body: { email, password: 'password123' } });
  assert.equal(status, 200, `login failed for ${email}`);
  return data;
}

describe('admin login and /me', () => {
  it('returns the admin role on login and /me', async () => {
    const data = await login('owner@test.local');
    assert.equal(data.admin.admin_role, 'super_admin');
    const me = await call('/me', { token: data.token });
    assert.equal(me.status, 200);
    assert.equal(me.data.admin.admin_role, 'super_admin');
    assert.equal(db.audit[0].action, 'auth.login');
  });

  it('rejects inactive admins at login', async () => {
    const res = await call('/login', { method: 'POST', body: { email: 'former@test.local', password: 'password123' } });
    assert.equal(res.status, 401);
  });

  it('rejects a valid token once the admin is deactivated', async () => {
    const { token } = await login('manager@test.local');
    db.admins.find((a) => a.email === 'manager@test.local').status = 'inactive';
    assert.equal((await call('/me', { token })).status, 401);
  });

  it('picks up a role change without a new login', async () => {
    const { token } = await login('manager@test.local');
    assert.equal((await call('/users', { token })).status, 403);
    db.admins.find((a) => a.email === 'manager@test.local').role = 'super_admin';
    assert.equal((await call('/users', { token })).status, 200);
  });
});

describe('role permissions', () => {
  it('blocks non-super admins from user management, audit log and key status', async () => {
    const { token } = await login('manager@test.local');
    for (const path of ['/users', '/audit-logs', '/openai-key-status']) {
      assert.equal((await call(path, { token })).status, 403, path);
    }
  });

  it('blocks editors from referrals, leads and dashboard', async () => {
    const { token } = await login('writer@test.local');
    for (const path of ['/dashboard', '/referrals', '/leads']) {
      assert.equal((await call(path, { token })).status, 403, path);
    }
    assert.equal((await call('/me', { token })).status, 200);
  });

  it('requires a token', async () => {
    assert.equal((await call('/me')).status, 401);
  });
});

describe('admin user management', () => {
  it('creates, updates and deletes an admin user with audit entries', async () => {
    const { token } = await login('owner@test.local');

    const created = await call('/users', {
      token,
      method: 'POST',
      body: { name: 'SEO Person', email: 'SEO@Test.local', password: 'longpassword', role: 'seo_manager' },
    });
    assert.equal(created.status, 201);
    assert.equal(created.data.admin.email, 'seo@test.local');
    assert.equal(created.data.admin.password_hash, undefined);

    const id = created.data.admin.id;
    const updated = await call(`/users/${id}`, {
      token,
      method: 'PUT',
      body: { name: 'SEO Person', email: 'seo@test.local', role: 'editor', status: 'inactive' },
    });
    assert.equal(updated.status, 200);
    assert.equal(updated.data.admin.role, 'editor');

    assert.equal((await call(`/users/${id}`, { token, method: 'DELETE' })).status, 200);

    const actions = db.audit.map((l) => l.action);
    assert.deepEqual(actions, ['auth.login', 'admin_user.create', 'admin_user.update', 'admin_user.delete']);
    assert.deepEqual(JSON.parse(db.audit[2].details).role, { from: 'seo_manager', to: 'editor' });

    const logs = await call('/audit-logs', { token });
    assert.equal(logs.status, 200);
    assert.equal(logs.data.logs.length, 4);
  });

  it('validates role, email and password', async () => {
    const { token } = await login('owner@test.local');
    const base = { name: 'X', email: 'x@test.local', password: 'longpassword', role: 'editor' };
    assert.equal((await call('/users', { token, method: 'POST', body: { ...base, role: 'god' } })).status, 400);
    assert.equal((await call('/users', { token, method: 'POST', body: { ...base, email: 'nope' } })).status, 400);
    assert.equal((await call('/users', { token, method: 'POST', body: { ...base, password: 'short' } })).status, 400);
    assert.equal((await call('/users', { token, method: 'POST', body: { ...base, email: 'writer@test.local' } })).status, 409);
  });

  it('prevents changing own role/status and deleting self', async () => {
    const { token, admin } = await login('owner@test.local');
    const demote = await call(`/users/${admin.id}`, {
      token,
      method: 'PUT',
      body: { name: 'Owner', email: 'owner@test.local', role: 'admin', status: 'active' },
    });
    assert.equal(demote.status, 400);
    assert.equal((await call(`/users/${admin.id}`, { token, method: 'DELETE' })).status, 400);

    const rename = await call(`/users/${admin.id}`, {
      token,
      method: 'PUT',
      body: { name: 'Owner Renamed', email: 'owner@test.local', role: 'super_admin', status: 'active' },
    });
    assert.equal(rename.status, 200);
  });

  it('refuses to demote or delete the last active super admin', async () => {
    // Through the API a super admin can only target someone else, so another active super
    // admin always exists. The guard protects against races (e.g. two super admins demoting
    // each other at once), so exercise it on the controller with a caller that is no longer
    // an active super admin.
    const { updateAdminUser, deleteAdminUser } = await import('../controllers/adminUserController.js');
    const owner = db.admins.find((a) => a.email === 'owner@test.local');
    const fakeRes = () => {
      const res = { statusCode: 200, body: null };
      res.status = (code) => { res.statusCode = code; return res; };
      res.json = (body) => { res.body = body; return res; };
      return res;
    };
    const req = (extra) => ({ admin: { id: 2, email: 'manager@test.local' }, params: { id: String(owner.id) }, ip: '127.0.0.1', ...extra });

    const demoteRes = fakeRes();
    await updateAdminUser(req({ body: { name: 'Owner', email: owner.email, role: 'admin', status: 'active' } }), demoteRes);
    assert.equal(demoteRes.statusCode, 409);

    const deactivateRes = fakeRes();
    await updateAdminUser(req({ body: { name: 'Owner', email: owner.email, role: 'super_admin', status: 'inactive' } }), deactivateRes);
    assert.equal(deactivateRes.statusCode, 409);

    const deleteRes = fakeRes();
    await deleteAdminUser(req({}), deleteRes);
    assert.equal(deleteRes.statusCode, 409);
    assert.equal(owner.role, 'super_admin');
    assert.ok(db.admins.includes(owner));

    // With a second active super admin, the same demotion is allowed.
    db.admins.find((a) => a.email === 'manager@test.local').role = 'super_admin';
    const okRes = fakeRes();
    await updateAdminUser(req({ body: { name: 'Owner', email: owner.email, role: 'admin', status: 'active' } }), okRes);
    assert.equal(okRes.statusCode, 200);
  });
});
