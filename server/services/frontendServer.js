/**
 * Serves the built website (dist/) from this Node server when SERVE_FRONTEND=true.
 *
 * Search engines and social apps (WhatsApp, Facebook, LinkedIn) read the first
 * HTML response, before any JavaScript runs. So for every page this:
 * - sends real 301/302 redirects from the admin panel (and *.html → clean URL),
 * - puts the page's title, description, canonical, robots, Open Graph tags and
 *   structured data into the HTML (admin SEO settings first, then the page's own
 *   title/description from dist/seo-defaults.json),
 * - answers unknown pages, disabled tools and draft posts with a real 404 status.
 * The React app then takes over in the browser as before.
 */
import fs from 'fs';
import path from 'path';
import express from 'express';
import { getMysqlPool } from '../db/mysql.js';

const SNAPSHOT_TTL_MS = 60 * 1000;
const PRIVATE_PREFIXES = ['/admin', '/referral', '/lead-form'];
const NOT_FOUND = { title: '404 - Page Not Found | ToolKit Pro', description: 'The page you are looking for does not exist.' };

// ---------- Page resolution (pure, unit-tested) ----------

function isPrivate(pathname) {
  return PRIVATE_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

/**
 * Decides what to send for a path.
 * Returns { redirect, status } or { status, meta } where meta holds
 * title, description, robots, canonical, ogTitle, ogDescription, ogImage, schema.
 */
export function resolvePage(pathname, snapshot, siteUrl) {
  if (pathname.length > 1 && pathname.endsWith('.html')) {
    return { redirect: pathname.slice(0, -5) || '/', status: 301 };
  }
  const redirect = snapshot.redirects.get(pathname);
  if (redirect) return { redirect: redirect.to, status: redirect.code };

  const notFound = { status: 404, meta: { ...NOT_FOUND, robots: 'noindex, follow' } };
  let meta = null;

  if (snapshot.defaults.has(pathname)) {
    if (snapshot.tools.get(pathname) === 'disabled') return notFound;
    meta = { ...snapshot.defaults.get(pathname) };
  } else if (pathname.startsWith('/tools/')) {
    const category = snapshot.categories.get(pathname.slice('/tools/'.length));
    if (category?.status === 'active') {
      meta = {
        title: category.meta_title || `${category.label} - All Tools | ToolKit Pro`,
        description: category.description || `Browse all ${category.label} on ToolKit Pro.`,
      };
    } else if (snapshot.dbOk && snapshot.categories.size > 0) {
      return notFound;
    } else {
      // Catalog not in the database (or database down): the site uses its built-in list.
      meta = {};
    }
  } else if (pathname.startsWith('/blog/')) {
    const post = snapshot.posts.get(pathname.slice('/blog/'.length));
    if (post && post.status !== 'draft') {
      meta = {
        title: post.meta_title || `${post.title} - ToolKit Pro Blog`,
        description: post.meta_description || `Learn how to use ${post.category} in ToolKit Pro. ${post.title}`,
      };
    } else if (snapshot.dbOk && snapshot.posts.size > 0) {
      return notFound;
    } else {
      // Blog not in the database (or database down): the site shows its built-in posts.
      meta = {};
    }
  } else if (isPrivate(pathname)) {
    return { status: 200, meta: { robots: 'noindex, nofollow' } };
  } else {
    return notFound;
  }

  const override = snapshot.overrides.get(pathname) || {};
  const merged = {
    title: override.title || meta.title,
    description: override.description || meta.description,
    robots: override.robots ? override.robots.replace(',', ', ') : undefined,
    canonical: override.canonical || `${siteUrl}${pathname === '/' ? '/' : pathname}`,
    ogTitle: override.ogTitle,
    ogDescription: override.ogDescription,
    ogImage: override.ogImage,
    schema: override.schema,
  };
  return { status: 200, meta: merged };
}

// ---------- HTML rendering (pure, unit-tested) ----------

function escapeHtml(value) {
  return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function absolute(url, siteUrl) {
  return url.startsWith('/') ? `${siteUrl}${url}` : url;
}

/** Puts the page's SEO tags into the built index.html. */
export function renderPageHtml(template, meta, siteUrl) {
  let html = template;
  if (meta.title) {
    html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(meta.title)}</title>`);
  }
  if (meta.description) {
    html = html.replace(/<meta\s+name="description"[\s\S]*?\/?>/, `<meta name="description" content="${escapeHtml(meta.description)}" />`);
  }
  html = html.replace(/\s*<link\s+rel="canonical"[\s\S]*?\/?>/, '');

  const tags = [];
  if (meta.canonical) tags.push(`<link rel="canonical" href="${escapeHtml(absolute(meta.canonical, siteUrl))}" />`);
  if (meta.robots) tags.push(`<meta name="robots" content="${escapeHtml(meta.robots)}" />`);
  const ogTitle = meta.ogTitle || meta.title;
  const ogDescription = meta.ogDescription || meta.description;
  tags.push('<meta property="og:type" content="website" />', '<meta property="og:site_name" content="ToolKit Pro" />');
  if (ogTitle) tags.push(`<meta property="og:title" content="${escapeHtml(ogTitle)}" />`);
  if (ogDescription) tags.push(`<meta property="og:description" content="${escapeHtml(ogDescription)}" />`);
  if (meta.canonical) tags.push(`<meta property="og:url" content="${escapeHtml(absolute(meta.canonical, siteUrl))}" />`);
  if (meta.ogImage) tags.push(`<meta property="og:image" content="${escapeHtml(absolute(meta.ogImage, siteUrl))}" />`);
  tags.push(`<meta name="twitter:card" content="${meta.ogImage ? 'summary_large_image' : 'summary'}" />`);
  if (meta.schema) {
    // "</" inside JSON would end the <script> early.
    tags.push(`<script type="application/ld+json" data-seo-ssr>${meta.schema.replace(/<\//g, '<\\/')}</script>`);
  }
  return html.replace('</head>', `  ${tags.join('\n  ')}\n</head>`);
}

// ---------- Data ----------

const EMPTY_SNAPSHOT = {
  dbOk: false,
  overrides: new Map(),
  redirects: new Map(),
  categories: new Map(),
  tools: new Map(),
  posts: new Map(),
};

async function loadSnapshot() {
  const pool = getMysqlPool();
  const [pages] = await pool.execute(
    'SELECT path, meta_title, meta_description, canonical_url, robots, og_title, og_description, og_image, schema_json FROM seo_pages'
  );
  const [redirects] = await pool.execute('SELECT from_path, to_path, status_code FROM redirects WHERE is_active = 1');
  const [categories] = await pool.execute('SELECT slug, label, meta_title, description, status FROM tool_categories');
  const [tools] = await pool.execute('SELECT href, status FROM tools');
  const [posts] = await pool.execute('SELECT slug, title, meta_title, meta_description, category, status FROM blog_posts');
  return {
    dbOk: true,
    overrides: new Map(
      pages.map((p) => [
        p.path,
        {
          title: p.meta_title,
          description: p.meta_description,
          canonical: p.canonical_url,
          robots: p.robots,
          ogTitle: p.og_title,
          ogDescription: p.og_description,
          ogImage: p.og_image,
          schema: p.schema_json,
        },
      ])
    ),
    redirects: new Map(redirects.map((r) => [r.from_path, { to: r.to_path, code: r.status_code }])),
    categories: new Map(categories.map((c) => [c.slug, c])),
    tools: new Map(tools.map((t) => [t.href, t.status])),
    posts: new Map(posts.map((p) => [p.slug, p])),
  };
}

// ---------- Express wiring ----------

export function mountFrontend(app, { distDir, siteUrl }) {
  const indexPath = path.join(distDir, 'index.html');
  if (!fs.existsSync(indexPath)) {
    console.error(`SERVE_FRONTEND is on but ${indexPath} was not found. Build the site (npm run build) and upload dist/.`);
    return;
  }

  // Re-read the built files when a new build is uploaded, without a restart.
  let template = null;
  let defaults = new Map();
  let builtAt = 0;
  const readBuild = () => {
    const mtime = fs.statSync(indexPath).mtimeMs;
    if (mtime !== builtAt) {
      template = fs.readFileSync(indexPath, 'utf8');
      try {
        const data = JSON.parse(fs.readFileSync(path.join(distDir, 'seo-defaults.json'), 'utf8'));
        defaults = new Map(data.routes.map((r) => [r.path, { title: r.title, description: r.description }]));
      } catch {
        defaults = new Map();
      }
      builtAt = mtime;
    }
  };

  let snapshot = EMPTY_SNAPSHOT;
  let loadedAt = 0;
  let loading = null;
  const getSnapshot = async () => {
    if (Date.now() - loadedAt < SNAPSHOT_TTL_MS) return snapshot;
    if (!loading) {
      loading = loadSnapshot()
        .then((fresh) => {
          snapshot = fresh;
        })
        .catch((err) => {
          console.error('frontend SEO data unavailable:', err?.message || err);
          snapshot = EMPTY_SNAPSHOT;
        })
        .finally(() => {
          loadedAt = Date.now();
          loading = null;
        });
    }
    await loading;
    return snapshot;
  };

  app.get('/index.html', (_req, res) => res.redirect(301, '/'));
  // Hashed build files never change; everything else is revalidated.
  app.use('/assets', express.static(path.join(distDir, 'assets'), { immutable: true, maxAge: '1y', index: false }));
  app.use(express.static(distDir, { index: false, maxAge: '1h' }));

  app.get('*', async (req, res, next) => {
    if (req.path.startsWith('/api/') || req.path.startsWith('/uploads/')) return next();
    try {
      readBuild();
      const current = await getSnapshot();
      const result = resolvePage(req.path, { ...current, defaults }, siteUrl);
      if (result.redirect) {
        const query = req.originalUrl.slice(req.path.length);
        const target = /^https?:\/\//i.test(result.redirect) ? result.redirect : result.redirect + query;
        return res.redirect(result.status, target);
      }
      res.status(result.status).type('html').set('Cache-Control', 'no-cache');
      return res.send(renderPageHtml(template, result.meta, siteUrl));
    } catch (err) {
      console.error('serve page', err);
      return res.status(200).type('html').send(template || '');
    }
  });

  console.log(`Serving the website from ${distDir}`);
}
