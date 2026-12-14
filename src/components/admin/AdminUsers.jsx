import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { adminApi } from '../../lib/referralApi';
import { ROLE_OPTIONS, roleLabel } from './adminRoles';

const EMPTY_FORM = { id: null, name: '', email: '', password: '', role: 'editor', status: 'active' };
const inputClass =
  'w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100';

export default function AdminUsers() {
  const { admin: currentAdmin } = useOutletContext();
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(null);
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminApi.users()
      .then((data) => setUsers(data.admins || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const isEditingSelf = form?.id === currentAdmin.id;

  const updateField = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

  const openCreate = () => {
    setFormError('');
    setForm(EMPTY_FORM);
  };

  const openEdit = (user) => {
    setFormError('');
    setForm({ id: user.id, name: user.name, email: user.email, password: '', role: user.role, status: user.status });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');
    setSaving(true);
    const payload = { name: form.name, email: form.email, role: form.role, status: form.status };
    if (form.password) payload.password = form.password;
    try {
      if (form.id) {
        const data = await adminApi.updateUser(form.id, payload);
        setUsers((items) => items.map((item) => (item.id === form.id ? data.admin : item)));
      } else {
        const data = await adminApi.createUser(payload);
        setUsers((items) => [...items, data.admin]);
      }
      setForm(null);
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (user) => {
    if (!window.confirm(`Delete admin user ${user.email}? This cannot be undone.`)) return;
    setError('');
    try {
      await adminApi.deleteUser(user.id);
      setUsers((items) => items.filter((item) => item.id !== user.id));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-6">
      {form && (
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold">{form.id ? 'Edit Admin User' : 'Create Admin User'}</h2>
          <form onSubmit={handleSubmit} className="mt-5 grid gap-4 md:grid-cols-2">
            <label className="space-y-1">
              <span className="text-sm font-semibold text-slate-500">Name</span>
              <input value={form.name} onChange={updateField('name')} className={inputClass} required />
            </label>
            <label className="space-y-1">
              <span className="text-sm font-semibold text-slate-500">Email</span>
              <input type="email" value={form.email} onChange={updateField('email')} className={inputClass} required />
            </label>
            <label className="space-y-1">
              <span className="text-sm font-semibold text-slate-500">
                {form.id ? 'New password (leave blank to keep)' : 'Password (min 8 characters)'}
              </span>
              <input
                type="password"
                value={form.password}
                onChange={updateField('password')}
                className={inputClass}
                minLength={8}
                required={!form.id}
                autoComplete="new-password"
              />
            </label>
            <label className="space-y-1">
              <span className="text-sm font-semibold text-slate-500">Role</span>
              <select value={form.role} onChange={updateField('role')} className={inputClass} disabled={isEditingSelf}>
                {ROLE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label} – {option.hint}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-sm font-semibold text-slate-500">Status</span>
              <select value={form.status} onChange={updateField('status')} className={inputClass} disabled={isEditingSelf}>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </label>
            {isEditingSelf && (
              <p className="self-end text-sm text-slate-500">You cannot change your own role or status.</p>
            )}
            {formError && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600 md:col-span-2">{formError}</p>}
            <div className="flex gap-3 md:col-span-2">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-indigo-600 hover:bg-indigo-700 px-4 py-2 text-sm font-medium text-white shadow-sm transition disabled:opacity-60"
              >
                {saving ? 'Saving...' : 'Save'}
              </button>
              <button
                type="button"
                onClick={() => setForm(null)}
                className="rounded-lg bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-200"
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold">Admin Users</h2>
            <p className="text-slate-500">Give team members access with the right role.</p>
          </div>
          <button
            type="button"
            onClick={openCreate}
            className="rounded-lg bg-indigo-600 hover:bg-indigo-700 px-4 py-2 text-sm font-medium text-white shadow-sm transition"
          >
            Add Admin User
          </button>
        </div>

        {error && <p className="mb-4 rounded-lg bg-red-50 p-3 text-red-600">{error}</p>}
        {loading ? (
          <p className="text-slate-500">Loading admin users...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} className="border-t border-slate-100 hover:bg-slate-50">
                    <td className="rounded-l-lg px-4 py-4 font-semibold">
                      {user.name}
                      {user.id === currentAdmin.id && <span className="ml-2 text-xs font-semibold text-indigo-600">(you)</span>}
                    </td>
                    <td>{user.email}</td>
                    <td>
                      <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-600">{roleLabel(user.role)}</span>
                    </td>
                    <td>
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${ user.status === 'active' ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600' }`}>
                        {user.status}
                      </span>
                    </td>
                    <td>{new Date(user.created_at).toLocaleDateString()}</td>
                    <td className="rounded-r-lg pr-4">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(user)}
                          className="rounded-lg bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-600 transition hover:bg-amber-100"
                        >
                          Edit
                        </button>
                        {user.id !== currentAdmin.id && (
                          <button
                            type="button"
                            onClick={() => handleDelete(user)}
                            className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-600 transition hover:bg-red-100"
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {users.length === 0 && (
                  <tr><td colSpan="6" className="py-6 text-center text-slate-500">No admin users found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
