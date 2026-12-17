import { useEffect, useState } from 'react';
import { FiChevronDown, FiChevronUp, FiExternalLink } from 'react-icons/fi';
import { Link, useOutletContext, useSearchParams } from 'react-router-dom';
import { adminApi } from '../../lib/referralApi';
import { loadPageData } from './pageData';
import { DESCRIPTION_RANGE, TITLE_RANGE } from './seoAudit';

const inputClass =
  'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100';
const iconButton = 'rounded-lg bg-white px-2 py-1 text-xs font-semibold text-slate-700 ring-1 ring-slate-200 transition hover:bg-slate-100 disabled:opacity-30';
const TOOL_STATUS = {
  active: 'Active (listed and opens)',
  hidden: 'Hidden (opens by URL, not listed)',
  disabled: 'Disabled (page shows 404)',
};
const KIND_LABEL = { tool: 'Tool', category: 'Category', page: 'Page', custom: 'Custom' };
const LEVEL_TONE = {
  error: 'bg-red-50 text-red-600',
  warning: 'bg-amber-50 text-amber-700',
  info: 'bg-slate-100 text-slate-600',
};
const EMPTY_SEO = {
  meta_title: '',
  meta_description: '',
  focus_keyword: '',
  robots: '',
  canonical_url: '',
  og_title: '',
  og_description: '',
  og_image: '',
  schema_json: '',
};
const MAX_FAQS = 30;
const MAX_RELATED = 12;

function Counter({ value, range }) {
  const length = value.length;
  const tone = !length ? 'text-slate-400' : length > range[1] || length < range[0] ? 'text-amber-600' : 'text-emerald-600';
  return <span className={`text-xs font-semibold ${tone}`}>{length} / {range[0]}–{range[1]}</span>;
}

function Field({ label, extra, children }) {
  return (
    <label className="block space-y-1">
      <span className="flex items-center justify-between gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
        {label}
        {extra}
      </span>
      {children}
    </label>
  );
}

/** A collapsible box, like WordPress meta boxes. */
function Metabox({ title, badge, children, defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex w-full items-center justify-between gap-3 px-5 py-3 text-left"
        aria-expanded={open}
      >
        <span className="flex items-center gap-2 text-sm font-semibold text-slate-900">
          {title}
          {badge}
        </span>
        {open ? <FiChevronUp className="h-4 w-4 text-slate-500" /> : <FiChevronDown className="h-4 w-4 text-slate-500" />}
      </button>
      {open && <div className="border-t border-slate-100 p-5">{children}</div>}
    </section>
  );
}

/** Ordered tool list for one related-tools section. An empty list means the site picks tools itself. */
function ToolPicker({ title, automatic, hrefs, onChange, exclude, categories, tools }) {
  const toolByHref = new Map(tools.map((tool) => [tool.href, tool]));
  const activeCategories = categories.filter((category) => category.status === 'active');
  const isListed = (tool) => tool?.status === 'active' && activeCategories.some((category) => category.id === tool.category_id);
  const taken = new Set([...hrefs, ...exclude]);
  const move = (index, direction) => {
    const next = [...hrefs];
    [next[index], next[index + direction]] = [next[index + direction], next[index]];
    onChange(next);
  };

  return (
    <div className="space-y-2">
      <h4 className="text-sm font-semibold">{title}</h4>
      {hrefs.length === 0 && <p className="text-sm text-slate-500">{automatic}</p>}
      {hrefs.map((href, index) => {
        const tool = toolByHref.get(href);
        const name = tool?.name || href;
        return (
          <div key={href} className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
            <span className="min-w-0 truncate text-sm">
              {name}
              {!isListed(tool) && <span className="ml-2 text-xs font-semibold text-amber-700">Not shown (hidden or disabled)</span>}
            </span>
            <span className="flex shrink-0 gap-1">
              <button type="button" className={iconButton} disabled={index === 0} onClick={() => move(index, -1)} aria-label={`Move ${name} up`}>↑</button>
              <button type="button" className={iconButton} disabled={index === hrefs.length - 1} onClick={() => move(index, 1)} aria-label={`Move ${name} down`}>↓</button>
              <button type="button" className={`${iconButton} text-red-600`} onClick={() => onChange(hrefs.filter((item) => item !== href))} aria-label={`Remove ${name}`}>✕</button>
            </span>
          </div>
        );
      })}
      <select
        value=""
        onChange={(event) => onChange([...hrefs, event.target.value])}
        disabled={hrefs.length >= MAX_RELATED}
        className={inputClass}
        aria-label={`Add a tool to ${title}`}
      >
        <option value="">{hrefs.length >= MAX_RELATED ? `Maximum ${MAX_RELATED} tools` : '+ Add a tool'}</option>
        {activeCategories.map((category) => (
          <optgroup key={category.id} label={category.label}>
            {tools
              .filter((tool) => tool.category_id === category.id && isListed(tool) && !taken.has(tool.href))
              .map((tool) => (
                <option key={tool.href} value={tool.href}>{tool.name}</option>
              ))}
          </optgroup>
        ))}
      </select>
    </div>
  );
}

function initialRelated(page) {
  return { relevant: page.relatedOverride?.relevant || [], more: page.relatedOverride?.more || [] };
}

function initialSeo(page) {
  const values = { ...EMPTY_SEO };
  for (const key of Object.keys(EMPTY_SEO)) values[key] = page.override?.[key] || '';
  if (values.schema_json) {
    try {
      values.schema_json = JSON.stringify(JSON.parse(values.schema_json), null, 2);
    } catch {
      // keep as stored
    }
  }
  return values;
}

function initialTool(tool) {
  return tool ? { name: tool.name, description: tool.description || '', category_id: tool.category_id, status: tool.status } : null;
}

function initialFaqs(page) {
  return (page.faqOverride?.faqs || page.faqDefaults || []).map((faq) => ({ q: faq.q, a: faq.a }));
}

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

function PageForm({ page, data, onSaved }) {
  const { can, categories, tools, siteUrl } = data;
  const showTool = can.tool && Boolean(page.tool);
  const showFaqs = can.faqs && Boolean(page.faqDefaults || page.faqOverride);
  const showRelated = can.tool && Boolean(page.relatedPath);
  const showSeo = can.seo;

  const [startTool] = useState(() => initialTool(page.tool));
  const [startFaqs] = useState(() => initialFaqs(page));
  const [startRelated] = useState(() => initialRelated(page));
  const [startSeo] = useState(() => initialSeo(page));
  const [tool, setTool] = useState(startTool);
  const [faqs, setFaqs] = useState(startFaqs);
  const [related, setRelated] = useState(startRelated);
  const [seo, setSeo] = useState(startSeo);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const toolDirty = showTool && !same(tool, startTool);
  const faqsDirty = showFaqs && !same(faqs, startFaqs);
  const relatedDirty = showRelated && !same(related, startRelated);
  const seoDirty = showSeo && !same(seo, startSeo);
  const dirty = toolDirty || faqsDirty || relatedDirty || seoDirty;

  const setToolField = (field) => (event) => setTool((current) => ({ ...current, [field]: event.target.value }));
  const setSeoField = (field) => (event) => setSeo((current) => ({ ...current, [field]: event.target.value }));
  const updateFaq = (index, field, value) => setFaqs((list) => list.map((faq, i) => (i === index ? { ...faq, [field]: value } : faq)));
  const moveFaq = (index, direction) =>
    setFaqs((list) => {
      const target = index + direction;
      if (target < 0 || target >= list.length) return list;
      const next = [...list];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });

  const run = async (action, message) => {
    setSaving(true);
    setError('');
    try {
      await action();
      onSaved(message);
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  const update = (event) => {
    event.preventDefault();
    run(async () => {
      if (toolDirty) await adminApi.updateTool(page.tool.id, tool);
      if (faqsDirty) await adminApi.saveFaqs({ path: page.path, faqs });
      if (relatedDirty) await adminApi.saveRelatedTools({ path: page.relatedPath, ...related });
      if (seoDirty) await adminApi.saveSeoPage({ path: page.path, ...seo });
    }, 'Page updated. The live site shows the changes within about a minute.');
  };

  const pageName = showTool ? tool.name : page.name;
  const title = seo.meta_title || page.codeTitle || '';
  const description = seo.meta_description || page.codeDescription || '';
  const url = siteUrl + (page.path === '/' ? '/' : page.path);

  const insertSchema = () =>
    setSeo((current) => ({
      ...current,
      schema_json: JSON.stringify(
        {
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: pageName,
          url,
          description,
          applicationCategory: 'UtilitiesApplication',
          operatingSystem: 'Any',
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        },
        null,
        2
      ),
    }));

  return (
    <form onSubmit={update} className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div className="space-y-6">
        <div>
          {showTool ? (
            <input
              value={tool.name}
              onChange={setToolField('name')}
              className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-2xl font-semibold outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              placeholder="Add title"
              maxLength={160}
              required
              aria-label="Tool name"
            />
          ) : (
            <h2 className="text-2xl font-semibold">{page.name}</h2>
          )}
          <p className="mt-2 text-sm text-slate-500">
            Permalink:{' '}
            <a href={page.path} target="_blank" rel="noreferrer" className="text-indigo-600 hover:underline">{url}</a>
          </p>
        </div>

        {showTool && (
          <Metabox title="Card description">
            <textarea
              value={tool.description}
              onChange={setToolField('description')}
              className={inputClass}
              rows={3}
              maxLength={500}
              placeholder="Shown on the category page. Leave blank for the automatic one."
            />
          </Metabox>
        )}

        {showFaqs && (
          <Metabox
            title="FAQs"
            badge={
              <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${page.faqOverride ? 'bg-indigo-50 text-indigo-600' : 'bg-slate-100 text-slate-500'}`}>
                {page.faqOverride ? 'Edited in admin' : 'From page code'}
              </span>
            }
          >
            <div className="space-y-3">
              {faqs.map((faq, index) => (
                <div key={index} className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wide text-indigo-600">Question {index + 1}</span>
                    <div className="flex gap-1">
                      <button type="button" className={iconButton} disabled={index === 0} onClick={() => moveFaq(index, -1)} aria-label={`Move question ${index + 1} up`}>↑</button>
                      <button type="button" className={iconButton} disabled={index === faqs.length - 1} onClick={() => moveFaq(index, 1)} aria-label={`Move question ${index + 1} down`}>↓</button>
                      <button
                        type="button"
                        className={`${iconButton} text-red-600`}
                        disabled={faqs.length === 1}
                        onClick={() => setFaqs((list) => list.filter((_, i) => i !== index))}
                        aria-label={`Remove question ${index + 1}`}
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                  <input
                    value={faq.q}
                    onChange={(event) => updateFaq(index, 'q', event.target.value)}
                    className={`${inputClass} mb-2 font-semibold`}
                    placeholder="Question"
                    maxLength={300}
                    required
                  />
                  <textarea
                    value={faq.a}
                    onChange={(event) => updateFaq(index, 'a', event.target.value)}
                    className={inputClass}
                    rows={3}
                    placeholder="Answer"
                    maxLength={3000}
                    required
                  />
                </div>
              ))}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setFaqs((list) => [...list, { q: '', a: '' }])}
                  disabled={faqs.length >= MAX_FAQS}
                  className="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-indigo-600 shadow-sm ring-1 ring-slate-200 hover:bg-indigo-50 disabled:opacity-40"
                >
                  + Add question
                </button>
                {page.faqOverride && (
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => {
                      if (window.confirm('Discard the admin FAQs and show the FAQs from the page code again?')) {
                        run(() => adminApi.resetFaqs(page.path), 'FAQs reset to the page code version.');
                      }
                    }}
                    className="text-xs font-semibold text-red-600 hover:underline disabled:opacity-50"
                  >
                    Reset FAQs to code version
                  </button>
                )}
              </div>
            </div>
          </Metabox>
        )}

        {showRelated && (
          <Metabox
            title="Related tools"
            badge={
              <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${page.relatedOverride ? 'bg-indigo-50 text-indigo-600' : 'bg-slate-100 text-slate-500'}`}>
                {page.relatedOverride ? 'Edited in admin' : 'Automatic'}
              </span>
            }
          >
            <div className="space-y-6">
              <p className="text-sm text-slate-500">
                Choose the tools shown at the bottom of this page, in this order. Remove them all to go back to automatic.
                {page.relatedPath !== page.path && ` Shared with ${page.relatedPath}.`}
              </p>
              <ToolPicker
                title="Relevant Tools"
                automatic="Automatic: up to 8 random tools from the same category."
                hrefs={related.relevant}
                onChange={(relevant) => setRelated((current) => ({ ...current, relevant }))}
                exclude={[page.path, page.relatedPath, ...related.more]}
                categories={categories}
                tools={tools}
              />
              <ToolPicker
                title="More Tools You Like"
                automatic="Automatic: up to 8 random tools from the whole site."
                hrefs={related.more}
                onChange={(more) => setRelated((current) => ({ ...current, more }))}
                exclude={[page.path, page.relatedPath, ...related.relevant]}
                categories={categories}
                tools={tools}
              />
            </div>
          </Metabox>
        )}

        {showSeo && (
          <Metabox title="SEO">
            <div className="rounded-lg border border-slate-200 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Google preview</p>
              <p className="mt-2 truncate text-xs text-slate-600">{url}</p>
              <p className="truncate text-lg text-[#1a0dab]">{title || 'No title'}</p>
              <p className="line-clamp-2 text-sm text-slate-600">{description || 'No description'}</p>
            </div>
            <p className="mt-4 text-sm text-slate-500">Leave a field empty to keep what the page sets in its code (shown in grey).</p>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div className="md:col-span-2">
                <Field label="Meta title" extra={<Counter value={title} range={TITLE_RANGE} />}>
                  <input value={seo.meta_title} onChange={setSeoField('meta_title')} placeholder={page.codeTitle || ''} className={inputClass} maxLength={200} />
                </Field>
              </div>
              <div className="md:col-span-2">
                <Field label="Meta description" extra={<Counter value={description} range={DESCRIPTION_RANGE} />}>
                  <textarea value={seo.meta_description} onChange={setSeoField('meta_description')} placeholder={page.codeDescription || ''} className={inputClass} rows={3} maxLength={400} />
                </Field>
              </div>
              <Field label="Focus keyword">
                <input value={seo.focus_keyword} onChange={setSeoField('focus_keyword')} className={inputClass} maxLength={120} />
              </Field>
              <Field label="Robots">
                <select value={seo.robots} onChange={setSeoField('robots')} className={inputClass}>
                  <option value="">Default (what the page sets)</option>
                  <option value="index,follow">index, follow</option>
                  <option value="noindex,follow">noindex, follow (keep out of Google)</option>
                  <option value="noindex,nofollow">noindex, nofollow</option>
                </select>
              </Field>
              <div className="md:col-span-2">
                <Field label="Canonical URL">
                  <input value={seo.canonical_url} onChange={setSeoField('canonical_url')} placeholder={url} className={inputClass} maxLength={500} />
                </Field>
              </div>
              <Field label="Social share title (og:title)">
                <input value={seo.og_title} onChange={setSeoField('og_title')} placeholder={title} className={inputClass} maxLength={200} />
              </Field>
              <Field label="Social share image URL (og:image)">
                <input value={seo.og_image} onChange={setSeoField('og_image')} placeholder="/images/share.png or https://..." className={inputClass} maxLength={500} />
              </Field>
              <div className="md:col-span-2">
                <Field label="Social share description (og:description)">
                  <textarea value={seo.og_description} onChange={setSeoField('og_description')} placeholder={description} className={inputClass} rows={2} maxLength={400} />
                </Field>
              </div>
              <div className="md:col-span-2">
                <Field
                  label="Structured data (JSON-LD)"
                  extra={
                    <button type="button" onClick={insertSchema} className="rounded-lg bg-indigo-50 px-2 py-1 text-xs font-semibold normal-case tracking-normal text-indigo-600">
                      Insert web app template
                    </button>
                  }
                >
                  <textarea value={seo.schema_json} onChange={setSeoField('schema_json')} className={`${inputClass} font-mono`} rows={6} spellCheck={false} />
                </Field>
              </div>
            </div>
            {page.override && (
              <button
                type="button"
                disabled={saving}
                onClick={() => {
                  if (window.confirm('Remove all admin SEO settings for this page and go back to what its code sets?')) {
                    run(() => adminApi.saveSeoPage({ path: page.path, ...EMPTY_SEO }), 'SEO reset to the page code defaults.');
                  }
                }}
                className="mt-4 text-xs font-semibold text-red-600 hover:underline disabled:opacity-50"
              >
                Reset SEO to code defaults
              </button>
            )}
          </Metabox>
        )}

        {!showTool && !showFaqs && !showRelated && !showSeo && (
          <p className="rounded-xl border border-slate-200 bg-white p-6 text-slate-500 shadow-sm">There is nothing on this page your role can edit.</p>
        )}
      </div>

      <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
        <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <h3 className="border-b border-slate-100 px-5 py-3 text-sm font-semibold">Publish</h3>
          <div className="space-y-4 p-5 text-sm">
            <div className="flex justify-between gap-3">
              <span className="text-slate-500">Type</span>
              <span className="font-medium">{KIND_LABEL[page.kind]}</span>
            </div>
            {showTool ? (
              <>
                <Field label="Status">
                  <select value={tool.status} onChange={setToolField('status')} className={inputClass}>
                    {Object.entries(TOOL_STATUS).map(([value, label]) => (
                      <option key={value} value={value}>{label}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Category">
                  <select
                    value={tool.category_id}
                    onChange={(event) => setTool((current) => ({ ...current, category_id: Number(event.target.value) }))}
                    className={inputClass}
                  >
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>{category.label}</option>
                    ))}
                  </select>
                </Field>
              </>
            ) : (
              (page.toolStatus || page.categoryStatus) && (
                <div className="flex justify-between gap-3">
                  <span className="text-slate-500">Status</span>
                  <span className="font-medium capitalize">{page.toolStatus || page.categoryStatus}</span>
                </div>
              )
            )}
            {page.faqOverride?.updated_at && (
              <div className="flex justify-between gap-3">
                <span className="text-slate-500">FAQs updated</span>
                <span className="font-medium">{new Date(page.faqOverride.updated_at).toLocaleDateString()}</span>
              </div>
            )}
          </div>
          {error && <p className="mx-5 mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</p>}
          <div className="flex items-center justify-between gap-3 rounded-b-xl border-t border-slate-100 bg-slate-50 px-5 py-3">
            <a href={page.path} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm font-medium text-indigo-600 hover:underline">
              <FiExternalLink className="h-3.5 w-3.5" /> View page
            </a>
            <button disabled={saving || !dirty} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:opacity-50">
              {saving ? 'Updating...' : 'Update'}
            </button>
          </div>
        </section>

        {showSeo && (
          <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
            <h3 className="border-b border-slate-100 px-5 py-3 text-sm font-semibold">SEO analysis</h3>
            <div className="flex max-h-72 flex-wrap gap-1.5 overflow-y-auto p-5">
              {page.issues.map((issue) => (
                <span key={issue.message} className={`rounded-lg px-2 py-0.5 text-xs font-semibold ${LEVEL_TONE[issue.level]}`}>{issue.message}</span>
              ))}
              {page.issues.length === 0 && <span className="rounded-lg bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-600">Looks good</span>}
              <p className="mt-2 w-full text-xs text-slate-400">Based on the saved version.</p>
            </div>
          </section>
        )}
      </aside>
    </form>
  );
}

/** WordPress-style single page editor: tool details, FAQs, related tools and SEO for one page, saved with one Update button. */
export default function AdminPageEditor() {
  const { admin } = useOutletContext();
  const [params] = useSearchParams();
  const path = params.get('path') || '';
  const [data, setData] = useState(null);
  const [version, setVersion] = useState(0);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = () =>
    loadPageData(admin.admin_role)
      .then((next) => {
        setData(next);
        setVersion((value) => value + 1);
      })
      .catch((err) => setError(err.message));

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [admin.admin_role]);

  if (error) return <p className="rounded-lg bg-red-50 p-4 text-red-600">{error}</p>;
  if (!data) return <p className="text-slate-500">Loading page...</p>;

  const page = data.pages.find((item) => item.path === path);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold">Edit Page</h2>
        <Link to="/admin/pages" className="text-sm font-medium text-indigo-600 hover:underline">← All pages</Link>
      </div>
      {notice && (
        <div className="flex items-start justify-between gap-3 rounded-lg border-l-4 border-emerald-500 bg-white p-3 text-sm shadow-sm">
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice('')} className="text-slate-400 hover:text-slate-600" aria-label="Dismiss">✕</button>
        </div>
      )}
      {page ? (
        <PageForm
          key={`${page.path}-${version}`}
          page={page}
          data={data}
          onSaved={(message) => {
            setNotice(message);
            window.scrollTo({ top: 0, behavior: 'smooth' });
            load();
          }}
        />
      ) : (
        <p className="rounded-xl border border-slate-200 bg-white p-6 text-slate-500 shadow-sm">No page found at {path || '(no path)'}.</p>
      )}
    </div>
  );
}
