import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import seoDefaults from 'virtual:seo-defaults';
import { adminApi } from '../../lib/referralApi';
import { editPageUrl } from './pageData';
import { buildSeoPages, redirectSuggestions } from './seoAudit';

const inputClass =
  'w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100';
const card = 'rounded-xl border border-slate-200 bg-white p-6 shadow-sm';
const LEVEL_TONE = {
  error: 'bg-red-50 text-red-600',
  warning: 'bg-amber-50 text-amber-700',
  info: 'bg-slate-100 text-slate-600',
};
const KIND_LABEL = { tool: 'Tool', category: 'Category', page: 'Page', custom: 'Custom' };
const FILTERS = [
  ['all', 'All pages'],
  ['error', 'Errors'],
  ['warning', 'Warnings'],
  ['override', 'Edited in admin'],
];
function RedirectForm({ initial, onCancel, onSave }) {
  const [form, setForm] = useState(initial);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const set = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

  return (
    <form
      onSubmit={async (event) => {
        event.preventDefault();
        setSaving(true);
        setError('');
        try {
          await onSave({ ...form, status_code: Number(form.status_code) });
        } catch (err) {
          setError(err.message);
          setSaving(false);
        }
      }}
      className="grid gap-3 rounded-lg bg-slate-50 p-4 md:grid-cols-[1fr_1fr_auto_auto]"
    >
      <input value={form.from_path} onChange={set('from_path')} placeholder="From: /old-page" className={inputClass} required />
      <input value={form.to_path} onChange={set('to_path')} placeholder="To: /new-page or https://..." className={inputClass} required />
      <select value={form.status_code} onChange={set('status_code')} className={inputClass}>
        <option value={301}>301 Permanent</option>
        <option value={302}>302 Temporary</option>
      </select>
      <div className="flex gap-2">
        <button disabled={saving} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-60">Save</button>
        <button type="button" onClick={onCancel} className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-slate-700">Cancel</button>
      </div>
      {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600 md:col-span-4">{error}</p>}
    </form>
  );
}

export default function AdminSeo() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('pages');
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [redirectForm, setRedirectForm] = useState(null);

  const load = () =>
    adminApi.seo()
      .then(setData)
      .catch((err) => setError(err.message));

  useEffect(() => {
    load();
  }, []);

  const pages = useMemo(
    () =>
      data
        ? buildSeoPages({
            routes: seoDefaults.routes,
            categories: data.categories,
            tools: data.tools,
            overrides: data.pages,
            redirects: data.redirects,
          })
        : [],
    [data]
  );
  const suggestions = useMemo(() => redirectSuggestions(pages), [pages]);

  const query = search.trim().toLowerCase();
  const visiblePages = pages.filter((page) => {
    if (filter === 'error' && !page.issues.some((issue) => issue.level === 'error')) return false;
    if (filter === 'warning' && !page.issues.some((issue) => issue.level === 'warning')) return false;
    if (filter === 'override' && !page.override) return false;
    if (!query) return true;
    return [page.path, page.name, page.title].some((value) => value?.toLowerCase().includes(query));
  });
  const totals = {
    error: pages.filter((page) => page.issues.some((issue) => issue.level === 'error')).length,
    warning: pages.filter((page) => page.issues.some((issue) => issue.level === 'warning')).length,
    override: data?.pages.length || 0,
  };

  const saveRedirect = async (form) => {
    if (form.id) await adminApi.updateRedirect(form.id, form);
    else await adminApi.createRedirect(form);
    setRedirectForm(null);
    await load();
  };

  const runRedirectAction = async (action) => {
    setError('');
    try {
      await action();
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  if (error && !data) return <p className="rounded-lg bg-red-50 p-4 text-red-600">{error}</p>;
  if (!data) return <p className="text-slate-500">Loading SEO settings...</p>;

  return (
    <div className="space-y-6">
      <section className={card}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold">SEO</h2>
            <p className="text-slate-500">
              Titles, descriptions, social tags and redirects for every page. Changes reach the live site within about a minute.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 text-sm font-semibold">
            <a href="/sitemap.xml" target="_blank" rel="noreferrer" className="rounded-lg bg-indigo-50 px-3 py-2 text-indigo-600">sitemap.xml</a>
            <a href="/robots.txt" target="_blank" rel="noreferrer" className="rounded-lg bg-indigo-50 px-3 py-2 text-indigo-600">robots.txt</a>
          </div>
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-4">
          {[
            ['Pages', pages.length, 'text-slate-900'],
            ['With errors', totals.error, 'text-red-600'],
            ['With warnings', totals.warning, 'text-amber-600'],
            ['Edited in admin', totals.override, 'text-indigo-600'],
          ].map(([label, value, tone]) => (
            <div key={label} className="rounded-lg bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
              <p className={`text-3xl font-semibold ${tone}`}>{value}</p>
            </div>
          ))}
        </div>
        <div className="mt-5 flex gap-2">
          {[
            ['pages', 'Pages & audit'],
            ['redirects', `Redirects (${data.redirects.length})`],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`rounded-lg px-4 py-2 text-sm font-semibold ${tab === key ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700'}`}
            >
              {label}
            </button>
          ))}
        </div>
        {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-red-600">{error}</p>}
      </section>

      {tab === 'pages' && (
        <section className={card}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {FILTERS.map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFilter(key)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${filter === key ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'}`}
                >
                  {label}
                </button>
              ))}
            </div>
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search path, name or title"
              className="w-full max-w-xs rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 outline-none focus:border-indigo-500 focus:bg-white"
            />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-3 py-2">Page</th>
                  <th>Title &amp; description</th>
                  <th>Issues</th>
                  <th className="pr-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {visiblePages.map((page) => (
                  <tr key={page.path} className="border-t border-slate-100 hover:bg-slate-50 align-top">
                    <td className="w-56 rounded-l-lg px-3 py-3">
                      <span className="block font-semibold">{page.name}</span>
                      <span className="block font-mono text-xs text-indigo-600">{page.path}</span>
                      <span className="mt-1 inline-block rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold uppercase text-slate-500">
                        {KIND_LABEL[page.kind]}
                      </span>
                    </td>
                    <td className="max-w-md py-3 pr-3">
                      <span className="block font-semibold">
                        {page.title || <em className="text-red-500">No title</em>}
                        {page.override?.meta_title && <span className="ml-2 rounded bg-indigo-50 px-1.5 text-[10px] font-semibold text-indigo-600">ADMIN</span>}
                      </span>
                      <span className="line-clamp-2 text-xs text-slate-500">
                        {page.description || <em className="text-red-500">No description</em>}
                        {page.override?.meta_description && <span className="ml-2 rounded bg-indigo-50 px-1.5 text-[10px] font-semibold text-indigo-600">ADMIN</span>}
                      </span>
                    </td>
                    <td className="max-w-xs py-3">
                      <div className="flex flex-wrap gap-1">
                        {page.issues.map((issue) => (
                          <span key={issue.message} className={`rounded-lg px-2 py-0.5 text-xs font-semibold ${LEVEL_TONE[issue.level]}`}>{issue.message}</span>
                        ))}
                        {page.issues.length === 0 && <span className="rounded-lg bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-600">Looks good</span>}
                      </div>
                    </td>
                    <td className="rounded-r-lg py-3 pr-3 text-right">
                      <Link
                        to={editPageUrl(page.path)}
                        className="rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-600 hover:bg-amber-100"
                      >
                        Edit page
                      </Link>
                    </td>
                  </tr>
                ))}
                {visiblePages.length === 0 && (
                  <tr><td colSpan="4" className="py-6 text-center text-slate-500">No pages match.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === 'redirects' && (
        <>
          {suggestions.length > 0 && (
            <section className={`${card} border-amber-200`}>
              <h3 className="text-lg font-semibold">Suggested redirects</h3>
              <p className="text-sm text-slate-500">
                These URLs show the same page as another URL. Google may treat them as duplicate content; a 301 redirect fixes it.
              </p>
              <div className="mt-4 space-y-2">
                {suggestions.map((suggestion) => (
                  <div key={suggestion.from} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2">
                    <span className="font-mono text-sm">{suggestion.from} → {suggestion.to}</span>
                    <button
                      type="button"
                      onClick={() =>
                        runRedirectAction(() =>
                          adminApi.createRedirect({ from_path: suggestion.from, to_path: suggestion.to, status_code: 301 })
                        )
                      }
                      className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white"
                    >
                      Add 301
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section className={card}>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-semibold">Redirects</h3>
                <p className="text-sm text-slate-500">Send visitors and search engines from an old URL to a new one.</p>
              </div>
              <button
                type="button"
                onClick={() => setRedirectForm({ from_path: '', to_path: '', status_code: 301, is_active: true })}
                className="rounded-lg bg-indigo-600 hover:bg-indigo-700 px-4 py-2 text-sm font-medium text-white shadow-sm"
              >
                Add redirect
              </button>
            </div>
            {redirectForm && (
              <div className="mb-4">
                <RedirectForm initial={redirectForm} onCancel={() => setRedirectForm(null)} onSave={saveRedirect} />
              </div>
            )}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-3 py-2">From</th>
                    <th>To</th>
                    <th>Type</th>
                    <th>Status</th>
                    <th className="pr-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {data.redirects.map((redirect) => (
                    <tr key={redirect.id} className="border-t border-slate-100 hover:bg-slate-50">
                      <td className="rounded-l-lg px-3 py-2.5 font-mono text-xs">{redirect.from_path}</td>
                      <td className="font-mono text-xs">{redirect.to_path}</td>
                      <td>{redirect.status_code}</td>
                      <td>
                        <button
                          type="button"
                          onClick={() => runRedirectAction(() => adminApi.updateRedirect(redirect.id, { ...redirect, is_active: !redirect.is_active }))}
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${redirect.is_active ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-200 text-slate-600'}`}
                          title="Click to switch on or off"
                        >
                          {redirect.is_active ? 'Active' : 'Off'}
                        </button>
                      </td>
                      <td className="rounded-r-lg pr-3">
                        <div className="flex justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setRedirectForm(redirect)}
                            className="rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-600"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (window.confirm(`Delete the redirect from ${redirect.from_path}?`)) {
                                runRedirectAction(() => adminApi.deleteRedirect(redirect.id));
                              }
                            }}
                            className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-medium text-red-600"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {data.redirects.length === 0 && (
                    <tr><td colSpan="5" className="py-6 text-center text-slate-500">No redirects yet.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
