import { useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { editPageUrl, loadPageData } from './pageData';

const card = 'rounded-xl border border-slate-200 bg-white p-6 shadow-sm';
const KIND_LABEL = { tool: 'Tool', category: 'Category', page: 'Page', custom: 'Custom' };
const TOOL_STATUS_TONE = {
  active: 'bg-emerald-50 text-emerald-600',
  hidden: 'bg-amber-50 text-amber-600',
  disabled: 'bg-red-50 text-red-600',
};
const FILTERS = [
  ['all', 'All'],
  ['tool', 'Tools'],
  ['category', 'Categories'],
  ['page', 'Pages'],
];

/** WordPress-style "All Pages" list; each row opens the single-page editor. */
export default function AdminPages() {
  const { admin } = useOutletContext();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    loadPageData(admin.admin_role)
      .then(setData)
      .catch((err) => setError(err.message));
  }, [admin.admin_role]);

  if (error) return <p className="rounded-lg bg-red-50 p-4 text-red-600">{error}</p>;
  if (!data) return <p className="text-slate-500">Loading pages...</p>;

  const query = search.trim().toLowerCase();
  const counts = data.pages.reduce((acc, page) => ({ ...acc, [page.kind]: (acc[page.kind] || 0) + 1 }), {});
  const visible = data.pages.filter((page) => {
    if (filter !== 'all' && page.kind !== filter) return false;
    return !query || page.name.toLowerCase().includes(query) || page.path.toLowerCase().includes(query);
  });

  return (
    <div className="space-y-6">
      <section className={card}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold">Pages</h2>
            <p className="text-slate-500">Open a page to manage its details{data.can.faqs ? ', FAQs' : ''}{data.can.seo ? ' and SEO' : ''} in one place.</p>
          </div>
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search pages"
            className="w-full max-w-xs rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 outline-none focus:border-indigo-500 focus:bg-white"
          />
        </div>
        <div className="mt-4 flex flex-wrap gap-1 text-sm">
          {FILTERS.map(([key, label], index) => (
            <span key={key} className="flex items-center gap-1">
              {index > 0 && <span className="text-slate-300">|</span>}
              <button
                type="button"
                onClick={() => setFilter(key)}
                className={filter === key ? 'font-semibold text-slate-900' : 'text-indigo-600 hover:underline'}
              >
                {label} <span className="text-slate-400">({key === 'all' ? data.pages.length : counts[key] || 0})</span>
              </button>
            </span>
          ))}
        </div>
      </section>

      <section className={card}>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-3 py-2">Title</th>
                <th>Type</th>
                <th>Status</th>
                {data.can.faqs && <th>FAQs</th>}
                {data.can.seo && <th className="pr-3">SEO</th>}
              </tr>
            </thead>
            <tbody>
              {visible.map((page) => {
                const errors = page.issues.filter((issue) => issue.level === 'error').length;
                const warnings = page.issues.filter((issue) => issue.level === 'warning').length;
                const faqCount = (page.faqOverride?.faqs || page.faqDefaults)?.length;
                const status = page.tool?.status || page.toolStatus || page.categoryStatus;
                return (
                  <tr key={page.path} className="group border-t border-slate-100 align-top hover:bg-slate-50">
                    <td className="rounded-l-lg px-3 py-2.5">
                      <Link to={editPageUrl(page.path)} className="font-semibold text-indigo-700 hover:underline">{page.name}</Link>
                      <span className="block font-mono text-xs text-slate-500">{page.path}</span>
                      <span className="mt-1 flex gap-2 text-xs opacity-0 transition group-hover:opacity-100 group-focus-within:opacity-100">
                        <Link to={editPageUrl(page.path)} className="text-indigo-600 hover:underline">Edit</Link>
                        <span className="text-slate-300">|</span>
                        <a href={page.path} target="_blank" rel="noreferrer" className="text-indigo-600 hover:underline">View</a>
                      </span>
                    </td>
                    <td className="py-2.5 text-slate-600">{KIND_LABEL[page.kind]}</td>
                    <td className="py-2.5">
                      {status ? (
                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${TOOL_STATUS_TONE[status] || 'bg-slate-100 text-slate-600'}`}>
                          {status}
                        </span>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    {data.can.faqs && (
                      <td className="py-2.5">
                        {faqCount ? (
                          <span className="text-slate-700">
                            {faqCount}
                            {page.faqOverride && <span className="ml-1.5 rounded bg-indigo-50 px-1.5 text-[10px] font-semibold text-indigo-600">ADMIN</span>}
                          </span>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                    )}
                    {data.can.seo && (
                      <td className="rounded-r-lg py-2.5 pr-3">
                        {errors > 0 ? (
                          <span className="rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-red-600">{errors} error{errors > 1 ? 's' : ''}</span>
                        ) : warnings > 0 ? (
                          <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700">{warnings} warning{warnings > 1 ? 's' : ''}</span>
                        ) : (
                          <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-600">Good</span>
                        )}
                      </td>
                    )}
                  </tr>
                );
              })}
              {visible.length === 0 && (
                <tr><td colSpan="5" className="py-6 text-center text-slate-500">No pages match.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
