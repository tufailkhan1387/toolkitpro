import { Fragment, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '../../lib/referralApi';
import { roleLabel } from './adminRoles';
import { editPageUrl } from './pageData';

const ACTION_LABELS = {
  'auth.login': 'Logged in',
  'admin_user.create': 'Created admin user',
  'admin_user.update': 'Updated admin user',
  'admin_user.delete': 'Deleted admin user',
  'referral.create': 'Created referral',
  'referral.update': 'Updated referral',
  'referral.delete': 'Deleted referral',
  'catalog.category.update': 'Updated category',
  'catalog.category.reorder': 'Reordered categories',
  'catalog.tool.update': 'Updated tool',
  'catalog.tool.reorder': 'Reordered tools',
  'blog.post.create': 'Created blog post',
  'blog.post.update': 'Updated blog post',
  'blog.post.delete': 'Deleted blog post',
  'blog.post.reorder': 'Reordered blog posts',
  'faq.create': 'Edited FAQs',
  'faq.update': 'Updated FAQs',
  'faq.reset': 'Reset FAQs to code',
  'related_tools.update': 'Updated related tools',
  'related_tools.reset': 'Reset related tools to automatic',
  'seo.page.create': 'Added page SEO',
  'seo.page.update': 'Updated page SEO',
  'seo.page.reset': 'Reset page SEO',
  'seo.redirect.create': 'Added redirect',
  'seo.redirect.update': 'Updated redirect',
  'seo.redirect.delete': 'Deleted redirect',
};

const OBJECT_LABELS = {
  admin: 'User',
  referral: 'Referral',
  blog_post: 'Blog post',
  category: 'Category',
  tool: 'Tool',
  faq: 'FAQs',
  related_tools: 'Related tools',
  seo_page: 'SEO',
  redirect: 'Redirect',
};

const EVENT_TYPES = {
  login: 'Login',
  create: 'Created',
  update: 'Modified',
  delete: 'Deleted',
  reorder: 'Reordered',
  reset: 'Reset',
};

/** Like WordPress activity logs: how much attention an event deserves. */
const SEVERITY = {
  high: { label: 'High', tone: 'bg-[#d63638]' },
  medium: { label: 'Medium', tone: 'bg-[#dba617]' },
  low: { label: 'Low', tone: 'bg-[#00a32a]' },
  info: { label: 'Info', tone: 'bg-[#72aee6]' },
};

const DATE_RANGES = {
  all: { label: 'All dates', days: null },
  today: { label: 'Today', days: 0 },
  week: { label: 'Last 7 days', days: 7 },
  month: { label: 'Last 30 days', days: 30 },
};

const PER_PAGE = 25;
const selectClass = 'rounded px-2 py-1 text-[13px]';

function eventType(action) {
  return action.split('.').pop();
}

function severityOf(action) {
  const type = eventType(action);
  if (type === 'delete') return 'high';
  if (type === 'reset' || action.startsWith('admin_user.') || action.startsWith('seo.redirect.')) return 'medium';
  if (type === 'login') return 'info';
  return 'low';
}

function humanize(key) {
  return key.replace(/_/g, ' ').replace(/^\w/, (letter) => letter.toUpperCase());
}

function formatValue(value) {
  if (value === null || value === undefined || value === '') return '—';
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  if (Array.isArray(value)) return `${value.length} items`;
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
}

function isChange(value) {
  return value && typeof value === 'object' && !Array.isArray(value) && 'from' in value && 'to' in value;
}

/** The thing the event was about, in words (a path, slug, email...). */
function subjectOf(log) {
  const d = log.details || {};
  if (log.entity_type === 'redirect' && d.from) return `${d.from} → ${d.to}`;
  return d.path || d.href || d.slug || d.email || d.title || d.name || (log.entity_id ? `#${log.entity_id}` : '');
}

/** A short sentence like WordPress logs: what was done, to what, and what changed. */
function messageOf(log) {
  const label = ACTION_LABELS[log.action] || log.action;
  if (log.action === 'auth.login') return 'Logged in to the admin panel';
  const subject = subjectOf(log);
  const changes = Object.entries(log.details || {})
    .filter(([, value]) => isChange(value))
    .map(([key, value]) => `${humanize(key)}: ${formatValue(value.from)} → ${formatValue(value.to)}`);
  const ids = log.details?.ids;
  const extra = changes.length ? changes.join(' · ') : Array.isArray(ids) ? `${ids.length} items in the new order` : '';
  return { label, subject, extra };
}

function objectLink(log) {
  const d = log.details || {};
  if (eventType(log.action) === 'delete') return null;
  if (['tool', 'faq', 'related_tools', 'seo_page'].includes(log.entity_type) && (d.href || d.path)) return editPageUrl(d.href || d.path);
  if (log.entity_type === 'blog_post' && log.entity_id) return `/admin/blog/${log.entity_id}`;
  if (log.entity_type === 'referral' && log.entity_id) return `/admin/referrals/${log.entity_id}`;
  if (log.entity_type === 'admin') return '/admin/users';
  if (log.entity_type === 'redirect') return '/admin/seo';
  return null;
}

function timeAgo(date) {
  const seconds = Math.round((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return 'just now';
  const units = [
    ['year', 31536000],
    ['month', 2592000],
    ['day', 86400],
    ['hour', 3600],
    ['minute', 60],
  ];
  for (const [unit, size] of units) {
    const value = Math.floor(seconds / size);
    if (value >= 1) return `${value} ${unit}${value > 1 ? 's' : ''} ago`;
  }
  return 'just now';
}

function initials(name) {
  return String(name || '?')
    .split(/[\s@.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

function DetailsTable({ log }) {
  const rows = [
    ['Event ID', log.id],
    ['Action code', log.action],
    ['Object', `${OBJECT_LABELS[log.entity_type] || log.entity_type || '—'}${log.entity_id ? ` #${log.entity_id}` : ''}`],
    ['Date', new Date(log.created_at).toLocaleString(undefined, { dateStyle: 'full', timeStyle: 'medium' })],
    ['User email', log.admin_email || '—'],
    ['IP reference', log.ip_hash || '—'],
  ];
  const details = Object.entries(log.details || {});

  return (
    <div className="grid gap-4 p-3 md:grid-cols-2">
      <dl className="space-y-1">
        {rows.map(([key, value]) => (
          <div key={key} className="grid grid-cols-[8rem_1fr] gap-2">
            <dt className="text-slate-500">{key}</dt>
            <dd className="break-all font-mono text-xs">{value}</dd>
          </div>
        ))}
      </dl>
      <div>
        <p className="mb-1 font-semibold text-slate-700">Event data</p>
        {details.length === 0 ? (
          <p className="text-slate-500">No extra data.</p>
        ) : (
          <dl className="space-y-1">
            {details.map(([key, value]) => (
              <div key={key} className="grid grid-cols-[8rem_1fr] gap-2">
                <dt className="text-slate-500">{humanize(key)}</dt>
                <dd className="break-all">
                  {isChange(value) ? (
                    <>
                      <span className="text-[#d63638] line-through">{formatValue(value.from)}</span>
                      <span className="mx-1 text-slate-400">→</span>
                      <span className="text-[#008a20]">{formatValue(value.to)}</span>
                    </>
                  ) : Array.isArray(value) ? (
                    <span className="font-mono text-xs">{value.join(', ')}</span>
                  ) : (
                    formatValue(value)
                  )}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </div>
  );
}

export default function AdminAuditLogs() {
  const [logs, setLogs] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ user: '', object: '', type: '', severity: '', date: 'all' });
  const [page, setPage] = useState(1);
  const [openId, setOpenId] = useState(null);

  useEffect(() => {
    adminApi.auditLogs()
      .then((data) => setLogs(data.logs || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const options = useMemo(() => {
    const users = new Map();
    const objects = new Set();
    const types = new Set();
    for (const log of logs) {
      const user = log.admin_email || 'deleted';
      if (!users.has(user)) users.set(user, log.admin_name || log.admin_email || 'Deleted admin');
      if (log.entity_type) objects.add(log.entity_type);
      types.add(eventType(log.action));
    }
    return { users: [...users], objects: [...objects], types: [...types] };
  }, [logs]);

  const visible = useMemo(() => {
    const query = search.trim().toLowerCase();
    const range = DATE_RANGES[filters.date].days;
    let since = null;
    if (range !== null) {
      since = new Date();
      since.setHours(0, 0, 0, 0);
      since.setDate(since.getDate() - range);
    }
    return logs.filter((log) => {
      if (filters.user && (log.admin_email || 'deleted') !== filters.user) return false;
      if (filters.object && log.entity_type !== filters.object) return false;
      if (filters.type && eventType(log.action) !== filters.type) return false;
      if (filters.severity && severityOf(log.action) !== filters.severity) return false;
      if (since && new Date(log.created_at) < since) return false;
      if (!query) return true;
      const haystack = [log.admin_name, log.admin_email, ACTION_LABELS[log.action], log.action, JSON.stringify(log.details || {})]
        .join(' ')
        .toLowerCase();
      return haystack.includes(query);
    });
  }, [logs, search, filters]);

  const pages = Math.max(1, Math.ceil(visible.length / PER_PAGE));
  const current = Math.min(page, pages);
  const shown = visible.slice((current - 1) * PER_PAGE, current * PER_PAGE);
  const setFilter = (key) => (event) => {
    setFilters((value) => ({ ...value, [key]: event.target.value }));
    setPage(1);
  };
  const filtered = search || Object.entries(filters).some(([key, value]) => (key === 'date' ? value !== 'all' : value));

  const pagination = (
    <div className="flex items-center gap-1 text-[13px]">
      <span className="mr-2 text-slate-500">{visible.length} items</span>
      <button type="button" className="rounded bg-slate-100 px-2 py-0.5 disabled:opacity-40" disabled={current === 1} onClick={() => setPage(1)} aria-label="First page">«</button>
      <button type="button" className="rounded bg-slate-100 px-2 py-0.5 disabled:opacity-40" disabled={current === 1} onClick={() => setPage(current - 1)} aria-label="Previous page">‹</button>
      <span className="px-2">{current} of {pages}</span>
      <button type="button" className="rounded bg-slate-100 px-2 py-0.5 disabled:opacity-40" disabled={current === pages} onClick={() => setPage(current + 1)} aria-label="Next page">›</button>
      <button type="button" className="rounded bg-slate-100 px-2 py-0.5 disabled:opacity-40" disabled={current === pages} onClick={() => setPage(pages)} aria-label="Last page">»</button>
    </div>
  );

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold">Activity Log</h2>
        <p className="text-slate-500">Everything admins did in the admin panel, newest first (latest 500 events).</p>
      </div>

      {error && <p className="bg-red-50 p-3 text-red-600">{error}</p>}

      {loading ? (
        <p className="text-slate-500">Loading activity log...</p>
      ) : (
        <>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <select value={filters.user} onChange={setFilter('user')} className={selectClass} aria-label="Filter by user">
                <option value="">All users</option>
                {options.users.map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
              <select value={filters.object} onChange={setFilter('object')} className={selectClass} aria-label="Filter by object">
                <option value="">All objects</option>
                {options.objects.map((value) => (
                  <option key={value} value={value}>{OBJECT_LABELS[value] || value}</option>
                ))}
              </select>
              <select value={filters.type} onChange={setFilter('type')} className={selectClass} aria-label="Filter by event type">
                <option value="">All event types</option>
                {options.types.map((value) => (
                  <option key={value} value={value}>{EVENT_TYPES[value] || value}</option>
                ))}
              </select>
              <select value={filters.severity} onChange={setFilter('severity')} className={selectClass} aria-label="Filter by severity">
                <option value="">All severities</option>
                {Object.entries(SEVERITY).map(([value, meta]) => (
                  <option key={value} value={value}>{meta.label}</option>
                ))}
              </select>
              <select value={filters.date} onChange={setFilter('date')} className={selectClass} aria-label="Filter by date">
                {Object.entries(DATE_RANGES).map(([value, meta]) => (
                  <option key={value} value={value}>{meta.label}</option>
                ))}
              </select>
              {filtered && (
                <button
                  type="button"
                  onClick={() => {
                    setFilters({ user: '', object: '', type: '', severity: '', date: 'all' });
                    setSearch('');
                    setPage(1);
                  }}
                  className="text-[13px] text-indigo-600 hover:underline"
                >
                  Clear filters
                </button>
              )}
            </div>
            <input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Search events"
              className="w-full max-w-[220px] rounded px-2 py-1 text-[13px]"
              aria-label="Search events"
            />
          </div>

          <div className="flex justify-end">{pagination}</div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <thead>
                <tr>
                  <th className="w-4" aria-label="Severity" />
                  <th>ID</th>
                  <th>Date</th>
                  <th>User</th>
                  <th>IP</th>
                  <th>Object</th>
                  <th>Event type</th>
                  <th>Message</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((log) => {
                  const date = new Date(log.created_at);
                  const severity = SEVERITY[severityOf(log.action)];
                  const message = messageOf(log);
                  const link = objectLink(log);
                  const open = openId === log.id;
                  const name = log.admin_name || log.admin_email || 'Deleted admin';
                  return (
                    <Fragment key={log.id}>
                      <tr className="align-top">
                        <td>
                          <span className={`mt-1 block h-3 w-3 rounded-full ${severity.tone}`} title={`Severity: ${severity.label}`} />
                        </td>
                        <td className="font-mono text-xs text-slate-500">{log.id}</td>
                        <td className="whitespace-nowrap">
                          <span className="block">{date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}</span>
                          <span className="block text-slate-500">{date.toLocaleTimeString()}</span>
                          <span className="block text-xs text-slate-400">{timeAgo(date)}</span>
                        </td>
                        <td>
                          <div className="flex items-start gap-2">
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#dcdcde] text-xs font-semibold text-[#1d2327]">
                              {initials(name)}
                            </span>
                            <span className="min-w-0">
                              <span className="block font-semibold text-indigo-600">{name}</span>
                              {log.admin_role && <span className="block text-xs text-slate-500">{roleLabel(log.admin_role)}</span>}
                              {log.admin_email && log.admin_name && <span className="block truncate text-xs text-slate-400">{log.admin_email}</span>}
                            </span>
                          </div>
                        </td>
                        <td>
                          {log.ip_hash ? (
                            <span className="font-mono text-xs text-slate-500" title="Anonymized reference of the IP address (the IP itself is not stored)">
                              {log.ip_hash.slice(0, 10)}
                            </span>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>
                        <td className="whitespace-nowrap">{OBJECT_LABELS[log.entity_type] || log.entity_type || '—'}</td>
                        <td className="whitespace-nowrap">{EVENT_TYPES[eventType(log.action)] || eventType(log.action)}</td>
                        <td className="min-w-[260px]">
                          {typeof message === 'string' ? (
                            <span className="block">{message}</span>
                          ) : (
                            <>
                              <span className="block">
                                {message.label}
                                {message.subject && (
                                  <>
                                    {' '}
                                    <strong className="font-semibold text-slate-900">{message.subject}</strong>
                                  </>
                                )}
                              </span>
                              {message.extra && <span className="block text-slate-500">{message.extra}</span>}
                            </>
                          )}
                          <span className="mt-1 flex gap-2 text-xs">
                            <button type="button" onClick={() => setOpenId(open ? null : log.id)} className="text-indigo-600 hover:underline" aria-expanded={open}>
                              {open ? 'Hide details' : 'More details'}
                            </button>
                            {link && (
                              <>
                                <span className="text-slate-300">|</span>
                                <Link to={link} className="text-indigo-600 hover:underline">View</Link>
                              </>
                            )}
                          </span>
                        </td>
                      </tr>
                      {open && (
                        <tr>
                          <td />
                          <td colSpan="7">
                            <DetailsTable log={log} />
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
                {shown.length === 0 && (
                  <tr><td colSpan="8" className="py-6 text-center text-slate-500">{logs.length ? 'No events match these filters.' : 'No activity recorded yet.'}</td></tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-3 text-xs text-slate-500">
              {Object.values(SEVERITY).map((meta) => (
                <span key={meta.label} className="flex items-center gap-1">
                  <span className={`h-2.5 w-2.5 rounded-full ${meta.tone}`} /> {meta.label}
                </span>
              ))}
            </div>
            {pagination}
          </div>
        </>
      )}
    </div>
  );
}
