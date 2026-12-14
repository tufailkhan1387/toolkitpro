import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '../../lib/referralApi';
import { editPageUrl } from './pageData';

const TOOL_STATUS = {
  active: { label: 'Active', hint: 'Listed and opens', tone: 'bg-emerald-50 text-emerald-600' },
  hidden: { label: 'Hidden', hint: 'Opens by URL, not listed', tone: 'bg-amber-50 text-amber-600' },
  disabled: { label: 'Disabled', hint: 'Page shows 404', tone: 'bg-red-50 text-red-600' },
};

const inputClass =
  'w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100';
const smallButton = 'rounded-lg px-2.5 py-1.5 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-30';

function swap(list, index, direction) {
  const target = index + direction;
  if (target < 0 || target >= list.length) return null;
  const next = [...list];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

function Field({ label, children }) {
  return (
    <label className="space-y-1">
      <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</span>
      {children}
    </label>
  );
}

function CategoryForm({ category, onCancel, onSave }) {
  const [form, setForm] = useState({
    label: category.label,
    short_label: category.short_label,
    description: category.description || '',
    meta_title: category.meta_title || '',
    accent_color: category.accent_color,
    in_main_nav: category.in_main_nav,
    status: category.status,
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const set = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      await onSave(form);
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="mt-4 grid gap-3 rounded-lg bg-slate-50 p-4 md:grid-cols-2">
      <Field label="Label"><input value={form.label} onChange={set('label')} className={inputClass} maxLength={120} required /></Field>
      <Field label="Short label (navbar)"><input value={form.short_label} onChange={set('short_label')} className={inputClass} maxLength={60} required /></Field>
      <Field label="Meta title (category page)"><input value={form.meta_title} onChange={set('meta_title')} className={inputClass} maxLength={200} /></Field>
      <Field label="Accent color">
        <div className="flex gap-2">
          <input type="color" value={form.accent_color} onChange={set('accent_color')} className="h-10 w-14 rounded-lg border border-slate-200" />
          <input value={form.accent_color} onChange={set('accent_color')} className={inputClass} pattern="#[0-9a-fA-F]{6}" required />
        </div>
      </Field>
      <div className="md:col-span-2">
        <Field label="Description (category page and meta description)">
          <textarea value={form.description} onChange={set('description')} className={inputClass} rows={3} maxLength={1000} />
        </Field>
      </div>
      <Field label="Status">
        <select value={form.status} onChange={set('status')} className={inputClass}>
          <option value="active">Active (listed)</option>
          <option value="hidden">Hidden (category and its tools not listed)</option>
        </select>
      </Field>
      <label className="flex items-center gap-2 self-end pb-2 text-sm font-semibold">
        <input
          type="checkbox"
          checked={form.in_main_nav}
          onChange={(event) => setForm((current) => ({ ...current, in_main_nav: event.target.checked }))}
        />
        Show as a main navbar tab (otherwise under "More")
      </label>
      {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600 md:col-span-2">{error}</p>}
      <div className="flex gap-2 md:col-span-2">
        <button disabled={saving} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-60">
          {saving ? 'Saving...' : 'Save category'}
        </button>
        <button type="button" onClick={onCancel} className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-slate-700">Cancel</button>
      </div>
    </form>
  );
}

export default function AdminTools() {
  const [categories, setCategories] = useState([]);
  const [tools, setTools] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [editingCategoryId, setEditingCategoryId] = useState(null);

  const load = () =>
    adminApi.catalog()
      .then((data) => {
        setCategories(data.categories || []);
        setTools(data.tools || []);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const query = search.trim().toLowerCase();
  const toolsByCategory = useMemo(() => {
    const grouped = new Map(categories.map((category) => [category.id, []]));
    for (const tool of tools) {
      if (query && !tool.name.toLowerCase().includes(query) && !tool.href.toLowerCase().includes(query)) continue;
      grouped.get(tool.category_id)?.push(tool);
    }
    return grouped;
  }, [categories, tools, query]);

  const counts = useMemo(
    () => tools.reduce((acc, tool) => ({ ...acc, [tool.status]: (acc[tool.status] || 0) + 1 }), {}),
    [tools]
  );

  // Reorders are applied on screen first, then reloaded from the server if saving fails.
  const moveCategory = async (index, direction) => {
    const next = swap(categories, index, direction);
    if (!next) return;
    setCategories(next);
    try {
      await adminApi.reorderCategories(next.map((category) => category.id));
    } catch (err) {
      setError(err.message);
      load();
    }
  };

  const moveTool = async (categoryId, index, direction) => {
    const list = tools.filter((tool) => tool.category_id === categoryId);
    const next = swap(list, index, direction);
    if (!next) return;
    const order = new Map(next.map((tool, position) => [tool.id, (position + 1) * 10]));
    setTools((current) =>
      current
        .map((tool) => (order.has(tool.id) ? { ...tool, sort_order: order.get(tool.id) } : tool))
        .sort((a, b) => a.sort_order - b.sort_order || a.id - b.id)
    );
    try {
      await adminApi.reorderTools(categoryId, next.map((tool) => tool.id));
    } catch (err) {
      setError(err.message);
      load();
    }
  };

  const saveTool = async (tool, changes) => {
    const payload = {
      name: tool.name,
      description: tool.description || '',
      category_id: tool.category_id,
      status: tool.status,
      ...changes,
    };
    const data = await adminApi.updateTool(tool.id, payload);
    setTools((current) =>
      current
        .map((item) => (item.id === tool.id ? data.tool : item))
        .sort((a, b) => a.sort_order - b.sort_order || a.id - b.id)
    );
  };

  const changeStatus = async (tool, status) => {
    setError('');
    try {
      await saveTool(tool, { status });
    } catch (err) {
      setError(err.message);
    }
  };

  const saveCategory = async (category, form) => {
    const data = await adminApi.updateCategory(category.id, form);
    setCategories((current) => current.map((item) => (item.id === category.id ? data.category : item)));
    setEditingCategoryId(null);
  };

  if (loading) return <p className="text-slate-500">Loading tools catalog...</p>;

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold">Tools & Categories</h2>
            <p className="text-slate-500">
              Rename, reorder, move or hide tools. Changes reach the live site within about a minute.
            </p>
            <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
              {Object.entries(TOOL_STATUS).map(([status, meta]) => (
                <span key={status} className={`rounded-full px-3 py-1 ${meta.tone}`} title={meta.hint}>
                  {counts[status] || 0} {meta.label}
                </span>
              ))}
            </div>
            <p className="mt-2 text-xs text-slate-500">
              Active: listed and opens · Hidden: opens by URL but not listed · Disabled: page shows "not found"
            </p>
          </div>
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search tool name or URL"
            className="w-full max-w-xs rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100"
          />
        </div>
        {query && <p className="mt-3 text-sm text-slate-500">Reordering is turned off while searching.</p>}
        {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-red-600">{error}</p>}
      </section>

      {categories.length === 0 && (
        <section className="rounded-xl border border-amber-200 bg-amber-50 p-6 text-amber-800">
          <h3 className="text-lg font-semibold">The tools catalog is empty</h3>
          <p className="mt-1">
            The site is using its built-in tool list. Run <code className="font-semibold">npm run seed:tools</code> in the server folder
            to load it here.
          </p>
        </section>
      )}

      {categories.map((category, categoryIndex) => {
        const categoryTools = toolsByCategory.get(category.id) || [];
        if (query && categoryTools.length === 0) return null;
        return (
          <section key={category.id} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="h-4 w-4 rounded-full" style={{ backgroundColor: category.accent_color }} />
                <div>
                  <h3 className="text-xl font-semibold">
                    {category.label}
                    <span className="ml-2 text-sm font-semibold text-slate-500">/tools/{category.slug}</span>
                  </h3>
                  <div className="mt-1 flex flex-wrap gap-2 text-xs font-semibold">
                    <span className={`rounded-full px-2.5 py-0.5 ${category.status === 'active' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
                      {category.status === 'active' ? 'Active' : 'Hidden'}
                    </span>
                    <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-indigo-600">
                      {category.in_main_nav ? 'Main navbar' : 'Under "More"'}
                    </span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-slate-600">
                      {tools.filter((tool) => tool.category_id === category.id).length} tools
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={Boolean(query) || categoryIndex === 0}
                  onClick={() => moveCategory(categoryIndex, -1)}
                  className={`${smallButton} bg-slate-100 text-slate-700 hover:bg-slate-200`}
                  aria-label={`Move ${category.label} up`}
                >
                  ↑
                </button>
                <button
                  type="button"
                  disabled={Boolean(query) || categoryIndex === categories.length - 1}
                  onClick={() => moveCategory(categoryIndex, 1)}
                  className={`${smallButton} bg-slate-100 text-slate-700 hover:bg-slate-200`}
                  aria-label={`Move ${category.label} down`}
                >
                  ↓
                </button>
                <button
                  type="button"
                  onClick={() => setEditingCategoryId(editingCategoryId === category.id ? null : category.id)}
                  className={`${smallButton} bg-amber-50 text-amber-600 hover:bg-amber-100`}
                >
                  Edit category
                </button>
              </div>
            </div>

            {editingCategoryId === category.id && (
              <CategoryForm
                category={category}
                onCancel={() => setEditingCategoryId(null)}
                onSave={(form) => saveCategory(category, form)}
              />
            )}

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-3 py-2">Tool</th>
                    <th>URL</th>
                    <th>Status</th>
                    <th className="text-right pr-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {categoryTools.map((tool, toolIndex) => (
                      <tr key={tool.id} className="border-t border-slate-100 hover:bg-slate-50">
                        <td className="rounded-l-lg px-3 py-2.5">
                          <span className="font-semibold">{tool.name}</span>
                          {tool.description && <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">{tool.description}</p>}
                        </td>
                        <td className="whitespace-nowrap pr-3">
                          <a href={tool.href} target="_blank" rel="noreferrer" className="font-mono text-xs text-indigo-600 hover:underline">
                            {tool.href}
                          </a>
                        </td>
                        <td>
                          <select
                            value={tool.status}
                            onChange={(event) => changeStatus(tool, event.target.value)}
                            className={`rounded-lg border-0 px-2 py-1 text-xs font-semibold ${TOOL_STATUS[tool.status].tone}`}
                            title={TOOL_STATUS[tool.status].hint}
                            aria-label={`Status of ${tool.name}`}
                          >
                            {Object.entries(TOOL_STATUS).map(([status, meta]) => (
                              <option key={status} value={status}>{meta.label}</option>
                            ))}
                          </select>
                        </td>
                        <td className="rounded-r-lg pr-3">
                          <div className="flex justify-end gap-1.5">
                            <button
                              type="button"
                              disabled={Boolean(query) || toolIndex === 0}
                              onClick={() => moveTool(category.id, toolIndex, -1)}
                              className={`${smallButton} bg-white text-slate-700 hover:bg-slate-200`}
                              aria-label={`Move ${tool.name} up`}
                            >
                              ↑
                            </button>
                            <button
                              type="button"
                              disabled={Boolean(query) || toolIndex === categoryTools.length - 1}
                              onClick={() => moveTool(category.id, toolIndex, 1)}
                              className={`${smallButton} bg-white text-slate-700 hover:bg-slate-200`}
                              aria-label={`Move ${tool.name} down`}
                            >
                              ↓
                            </button>
                            <Link
                              to={editPageUrl(tool.href)}
                              className={`${smallButton} bg-amber-50 text-amber-600 hover:bg-amber-100`}
                            >
                              Edit
                            </Link>
                          </div>
                        </td>
                      </tr>
                  ))}
                  {categoryTools.length === 0 && (
                    <tr><td colSpan="4" className="py-4 text-center text-slate-500">No tools in this category.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        );
      })}
    </div>
  );
}
