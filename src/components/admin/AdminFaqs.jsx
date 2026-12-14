import { useEffect, useMemo, useState } from 'react';
import seoDefaults from 'virtual:seo-defaults';
import { Link } from 'react-router-dom';
import { adminApi } from '../../lib/referralApi';
import { editPageUrl } from './pageData';

const card = 'rounded-xl border border-slate-200 bg-white p-6 shadow-sm';
export default function AdminFaqs() {
  const [overrides, setOverrides] = useState(null);
  const [toolNames, setToolNames] = useState({});
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const load = () =>
    adminApi.faqs()
      .then((data) => setOverrides(data.overrides || []))
      .catch((err) => setError(err.message));

  useEffect(() => {
    load();
    adminApi.catalog()
      .then((data) => setToolNames(Object.fromEntries((data.tools || []).map((tool) => [tool.href, tool.name]))))
      .catch(() => {});
  }, []);

  const pages = useMemo(() => {
    if (!overrides) return [];
    const byPath = new Map(overrides.map((override) => [override.path, override]));
    return seoDefaults.faqPages.map((page) => ({
      path: page.path,
      name: toolNames[page.path] || page.component,
      defaults: page.faqs,
      override: byPath.get(page.path) || null,
    }));
  }, [overrides, toolNames]);

  if (error && !overrides) return <p className="rounded-lg bg-red-50 p-4 text-red-600">{error}</p>;
  if (!overrides) return <p className="text-slate-500">Loading FAQs...</p>;

  const query = search.trim().toLowerCase();
  const visible = pages.filter((page) => !query || page.name.toLowerCase().includes(query) || page.path.includes(query));

  return (
    <div className="space-y-6">
      <section className={card}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold">FAQs</h2>
            <p className="text-slate-500">
              Edit the "Frequently Asked Questions" section of each tool page. {pages.length} pages, {overrides.length} edited in admin.
            </p>
          </div>
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search tool name or URL"
            className="w-full max-w-xs rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 outline-none focus:border-indigo-500 focus:bg-white"
          />
        </div>
      </section>

      <section className={card}>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-3 py-2">Page</th>
                <th>Questions</th>
                <th>Source</th>
                <th className="pr-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((page) => (
                <tr key={page.path} className="border-t border-slate-100 hover:bg-slate-50">
                  <td className="rounded-l-lg px-3 py-2.5">
                    <span className="block font-semibold">{page.name}</span>
                    <span className="font-mono text-xs text-indigo-600">{page.path}</span>
                  </td>
                  <td>{(page.override?.faqs || page.defaults).length}</td>
                  <td>
                    {page.override ? (
                      <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-600">Edited in admin</span>
                    ) : (
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-500">Page code</span>
                    )}
                  </td>
                  <td className="rounded-r-lg pr-3 text-right">
                    <Link
                      to={editPageUrl(page.path)}
                      className="rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-600 hover:bg-amber-100"
                    >
                      Edit page
                    </Link>
                  </td>
                </tr>
              ))}
              {visible.length === 0 && (
                <tr><td colSpan="4" className="py-6 text-center text-slate-500">No pages match.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
