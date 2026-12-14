import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { adminApi } from '../../lib/referralApi';
import BlogContent from '../BlogContent';
import { POST_STATUS } from './blogStatus';

const inputClass =
  'w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100';
const card = 'rounded-xl border border-slate-200 bg-white p-6 shadow-sm';
const iconButton = 'rounded-lg bg-white px-2 py-1 text-xs font-semibold text-slate-700 transition hover:bg-slate-200 disabled:opacity-30';

const BLOCK_TYPES = {
  heading: { label: 'Heading', make: () => ({ type: 'heading', text: '' }) },
  subheading: { label: 'Subheading', make: () => ({ type: 'subheading', text: '' }) },
  minor_heading: { label: 'Small heading', make: () => ({ type: 'minor_heading', text: '' }) },
  paragraph: { label: 'Paragraph', make: () => ({ type: 'paragraph', text: '' }) },
  list: { label: 'Bullet list', make: () => ({ type: 'list', items: [''] }) },
  cta: { label: 'Button', make: () => ({ type: 'cta', text: '', link: '/' }) },
  box: { label: 'Box (card)', make: () => ({ type: 'box', content: [{ type: 'paragraph', text: '' }] }) },
};

const EMPTY_POST = {
  title: '',
  slug: '',
  excerpt: '',
  category: '',
  icon: '📝',
  read_time: '',
  published_on: new Date().toISOString().slice(0, 10),
  status: 'draft',
  meta_title: '',
  meta_description: '',
  content: [{ type: 'paragraph', text: '' }],
};

function slugify(value) {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 160);
}

function countWords(blocks) {
  return blocks.reduce((total, block) => {
    const text = block.type === 'list' ? block.items.join(' ') : block.type === 'box' ? '' : block.text || '';
    return total + text.split(/\s+/).filter(Boolean).length + (block.type === 'box' ? countWords(block.content) : 0);
  }, 0);
}

/** Drops empty list lines before saving or previewing. */
function cleanBlocks(blocks) {
  return blocks.map((block) => {
    if (block.type === 'list') return { ...block, items: block.items.map((item) => item.trim()).filter(Boolean) };
    if (block.type === 'box') return { ...block, content: cleanBlocks(block.content) };
    return block;
  });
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

function Counter({ value, max }) {
  return <span className={`text-xs font-semibold ${value.length > max ? 'text-amber-600' : 'text-slate-400'}`}>{value.length} / {max}</span>;
}

function BlockEditor({ blocks, onChange, nested = false }) {
  const update = (index, changes) => onChange(blocks.map((block, i) => (i === index ? { ...block, ...changes } : block)));
  const move = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= blocks.length) return;
    const next = [...blocks];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };
  const remove = (index) => onChange(blocks.filter((_, i) => i !== index));
  const add = (type) => onChange([...blocks, BLOCK_TYPES[type].make()]);

  return (
    <div className="space-y-3">
      {blocks.map((block, index) => (
        <div key={index} className={`rounded-lg border p-3 ${block.type === 'box' ? 'border-indigo-200 bg-indigo-50/40' : 'border-slate-200 bg-slate-50'}`}>
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-indigo-600">{BLOCK_TYPES[block.type]?.label || block.type}</span>
            <div className="flex gap-1">
              <button type="button" className={iconButton} disabled={index === 0} onClick={() => move(index, -1)} aria-label="Move block up">↑</button>
              <button type="button" className={iconButton} disabled={index === blocks.length - 1} onClick={() => move(index, 1)} aria-label="Move block down">↓</button>
              <button type="button" className={`${iconButton} text-red-600`} onClick={() => remove(index)} aria-label="Remove block">✕</button>
            </div>
          </div>

          {['heading', 'subheading', 'minor_heading'].includes(block.type) && (
            <input value={block.text} onChange={(event) => update(index, { text: event.target.value })} className={`${inputClass} font-semibold`} placeholder="Heading text" />
          )}
          {block.type === 'paragraph' && (
            <textarea value={block.text} onChange={(event) => update(index, { text: event.target.value })} className={inputClass} rows={4} placeholder="Paragraph text" />
          )}
          {block.type === 'list' && (
            <textarea
              value={block.items.join('\n')}
              onChange={(event) => update(index, { items: event.target.value.split('\n') })}
              className={inputClass}
              rows={Math.max(3, block.items.length + 1)}
              placeholder="One item per line"
            />
          )}
          {block.type === 'cta' && (
            <div className="grid gap-2 sm:grid-cols-2">
              <input value={block.text} onChange={(event) => update(index, { text: event.target.value })} className={inputClass} placeholder="Button text, e.g. Try Word Counter" />
              <input value={block.link} onChange={(event) => update(index, { link: event.target.value })} className={inputClass} placeholder="/word-counter or https://..." />
            </div>
          )}
          {block.type === 'box' && <BlockEditor blocks={block.content} onChange={(content) => update(index, { content })} nested />}
        </div>
      ))}

      <div className="flex flex-wrap gap-1.5">
        <span className="py-1 text-xs font-semibold text-slate-500">Add{nested ? ' to box' : ''}:</span>
        {Object.entries(BLOCK_TYPES)
          .filter(([type]) => !nested || type !== 'box')
          .map(([type, meta]) => (
            <button key={type} type="button" onClick={() => add(type)} className="rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-indigo-600 shadow-sm ring-1 ring-slate-200 hover:bg-indigo-50">
              + {meta.label}
            </button>
          ))}
      </div>
    </div>
  );
}

export default function AdminBlogEditor() {
  const { id } = useParams();
  const isNew = !id;
  const navigate = useNavigate();
  const [post, setPost] = useState(isNew ? EMPTY_POST : null);
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [categories, setCategories] = useState([]);
  const [preview, setPreview] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminApi.blogPosts()
      .then((data) => setCategories([...new Set((data.posts || []).map((item) => item.category))].sort()))
      .catch(() => {});
    if (!isNew) {
      adminApi.blogPost(id)
        .then((data) => {
          const loaded = data.post;
          setPost({
            ...EMPTY_POST,
            ...Object.fromEntries(Object.entries(loaded).map(([key, value]) => [key, value ?? ''])),
          });
        })
        .catch((err) => setError(err.message));
    }
  }, [id, isNew]);

  const set = (field) => (event) => {
    const value = event.target.value;
    setPost((current) => {
      const next = { ...current, [field]: value };
      if (field === 'title' && !slugTouched) next.slug = slugify(value);
      return next;
    });
  };

  const words = useMemo(() => (post ? countWords(post.content) : 0), [post]);

  if (error && !post) return <p className="rounded-lg bg-red-50 p-4 text-red-600">{error}</p>;
  if (!post) return <p className="text-slate-500">Loading post...</p>;

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');
    const payload = {
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt,
      category: post.category,
      icon: post.icon,
      read_time: post.read_time,
      published_on: post.published_on,
      status: post.status,
      meta_title: post.meta_title,
      meta_description: post.meta_description,
      content: cleanBlocks(post.content),
    };
    try {
      const data = isNew ? await adminApi.createBlogPost(payload) : await adminApi.updateBlogPost(id, payload);
      if (isNew) {
        navigate(`/admin/blog/${data.post.id}`, { replace: true });
      } else {
        setMessage('Saved. The live blog updates within about a minute.');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={save} className="space-y-6">
      <section className={card}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link to="/admin/blog" className="text-sm font-semibold text-indigo-600">← All posts</Link>
            <h2 className="text-xl font-semibold">{isNew ? 'New post' : 'Edit post'}</h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {!isNew && post.status !== 'draft' && (
              <a href={`/blog/${post.slug}`} target="_blank" rel="noreferrer" className="rounded-lg bg-indigo-50 px-4 py-2.5 text-sm font-semibold text-indigo-600">
                View live
              </a>
            )}
            <button type="button" onClick={() => setPreview((value) => !value)} className="rounded-lg bg-slate-100 px-4 py-2.5 text-sm font-medium text-slate-700">
              {preview ? 'Back to editor' : 'Preview'}
            </button>
            <button disabled={saving} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-60">
              {saving ? 'Saving...' : 'Save'}
            </button>
          </div>
        </div>
        {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</p>}
        {message && <p className="mt-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">{message}</p>}
      </section>

      {preview ? (
        <section className={`${card} wp-keep`}>
          <div className="mb-6 flex items-center gap-3">
            <span className="text-4xl">{post.icon}</span>
            <span className="rounded-full bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-600">{post.category}</span>
          </div>
          <h1 className="mb-8 text-3xl font-extrabold text-slate-900 sm:text-4xl">{post.title}</h1>
          <BlogContent blocks={cleanBlocks(post.content)} />
        </section>
      ) : (
        <>
          <section className={`${card} grid gap-4 md:grid-cols-2`}>
            <div className="md:col-span-2">
              <Field label="Title" extra={<Counter value={post.title} max={200} />}>
                <input value={post.title} onChange={set('title')} className={`${inputClass} text-base font-semibold`} required maxLength={200} />
              </Field>
            </div>
            <Field label="URL slug">
              <div className="flex items-center gap-1">
                <span className="text-sm text-slate-500">/blog/</span>
                <input
                  value={post.slug}
                  onChange={(event) => {
                    setSlugTouched(true);
                    setPost((current) => ({ ...current, slug: event.target.value }));
                  }}
                  className={`${inputClass} font-mono`}
                  required
                  pattern="[a-z0-9]+(-[a-z0-9]+)*"
                  title="Lowercase words joined by dashes"
                />
              </div>
            </Field>
            <Field label="Status">
              <select value={post.status} onChange={set('status')} className={inputClass}>
                {Object.entries(POST_STATUS).map(([value, meta]) => (
                  <option key={value} value={value}>{meta.label} – {meta.hint}</option>
                ))}
              </select>
            </Field>
            <Field label="Category">
              <input value={post.category} onChange={set('category')} className={inputClass} list="blog-categories" required maxLength={80} />
              <datalist id="blog-categories">
                {categories.map((category) => <option key={category} value={category} />)}
              </datalist>
            </Field>
            <div className="grid grid-cols-[5rem_1fr] gap-3">
              <Field label="Icon">
                <input value={post.icon} onChange={set('icon')} className={`${inputClass} text-center text-lg`} maxLength={8} />
              </Field>
              <Field label="Date">
                <input type="date" value={post.published_on} onChange={set('published_on')} className={inputClass} required />
              </Field>
            </div>
            <Field
              label="Read time"
              extra={
                <button
                  type="button"
                  onClick={() => setPost((current) => ({ ...current, read_time: `${Math.max(1, Math.round(words / 200))} min read` }))}
                  className="rounded-lg bg-indigo-50 px-2 py-0.5 text-xs font-semibold normal-case tracking-normal text-indigo-600"
                >
                  Estimate ({words} words)
                </button>
              }
            >
              <input value={post.read_time} onChange={set('read_time')} className={inputClass} placeholder="5 min read" maxLength={40} />
            </Field>
            <div className="md:col-span-2">
              <Field label="Card summary (shown on /blog)" extra={<Counter value={post.excerpt} max={500} />}>
                <textarea value={post.excerpt} onChange={set('excerpt')} className={inputClass} rows={2} maxLength={500} />
              </Field>
            </div>
            <Field label="Meta title (blank = post title)" extra={<Counter value={post.meta_title} max={60} />}>
              <input value={post.meta_title} onChange={set('meta_title')} className={inputClass} maxLength={200} placeholder={post.title} />
            </Field>
            <Field label="Meta description (blank = automatic)" extra={<Counter value={post.meta_description} max={160} />}>
              <textarea value={post.meta_description} onChange={set('meta_description')} className={inputClass} rows={2} maxLength={400} />
            </Field>
          </section>

          <section className={card}>
            <h3 className="mb-1 text-lg font-semibold">Content</h3>
            <p className="mb-4 text-sm text-slate-500">Build the post from blocks. Use Preview to see it as readers will.</p>
            <BlockEditor blocks={post.content} onChange={(content) => setPost((current) => ({ ...current, content }))} />
          </section>
        </>
      )}
    </form>
  );
}
