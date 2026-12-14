// Run with: node --test --experimental-test-module-mocks tests/frontendServer.test.js
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { renderPageHtml, resolvePage } from '../services/frontendServer.js';

const SITE = 'https://example.test';

function snapshot(overrides = {}) {
  return {
    dbOk: true,
    defaults: new Map([
      ['/', { title: 'Home Title', description: 'Home description' }],
      ['/word-counter', { title: 'Word Counter', description: 'Count words' }],
      ['/merge-pdf', { title: 'Merge PDF', description: 'Merge files' }],
      ['/ai-flashcard', { title: 'Flashcards', description: 'Cards' }],
    ]),
    overrides: new Map(),
    redirects: new Map(),
    categories: new Map([
      ['pdf', { slug: 'pdf', label: 'PDF Tools', meta_title: null, description: 'All PDF tools', status: 'active' }],
      ['legal', { slug: 'legal', label: 'Legal', meta_title: null, description: null, status: 'hidden' }],
    ]),
    tools: new Map([['/merge-pdf', 'active'], ['/word-counter', 'active']]),
    posts: new Map([
      ['pdf-guide', { slug: 'pdf-guide', title: 'PDF Guide', meta_title: null, meta_description: null, category: 'PDF', status: 'published' }],
      ['secret', { slug: 'secret', title: 'Secret', meta_title: null, meta_description: null, category: 'PDF', status: 'draft' }],
    ]),
    ...overrides,
  };
}

describe('resolvePage', () => {
  it('uses the page code title and description with a self canonical', () => {
    const result = resolvePage('/word-counter', snapshot(), SITE);
    assert.equal(result.status, 200);
    assert.equal(result.meta.title, 'Word Counter');
    assert.equal(result.meta.description, 'Count words');
    assert.equal(result.meta.canonical, 'https://example.test/word-counter');
    assert.equal(result.meta.robots, undefined);
  });

  it('lets admin SEO settings win', () => {
    const s = snapshot({
      overrides: new Map([['/word-counter', { title: 'Admin T', robots: 'noindex,follow', canonical: '/other', ogImage: '/s.png', schema: '{"a":1}' }]]),
    });
    const { meta } = resolvePage('/word-counter', s, SITE);
    assert.equal(meta.title, 'Admin T');
    assert.equal(meta.description, 'Count words');
    assert.equal(meta.robots, 'noindex, follow');
    assert.equal(meta.canonical, '/other');
    assert.equal(meta.ogImage, '/s.png');
    assert.equal(meta.schema, '{"a":1}');
  });

  it('sends admin redirects and *.html redirects', () => {
    const s = snapshot({ redirects: new Map([['/ai-flashcard', { to: '/flashcard-builder', code: 301 }]]) });
    assert.deepEqual(resolvePage('/ai-flashcard', s, SITE), { redirect: '/flashcard-builder', status: 301 });
    assert.deepEqual(resolvePage('/word-counter.html', s, SITE), { redirect: '/word-counter', status: 301 });
  });

  it('answers 404 for unknown pages, disabled tools, hidden categories and drafts', () => {
    const s = snapshot({ tools: new Map([['/merge-pdf', 'disabled']]) });
    for (const path of ['/nope', '/merge-pdf', '/tools/legal', '/tools/unknown', '/blog/secret', '/blog/unknown']) {
      const result = resolvePage(path, s, SITE);
      assert.equal(result.status, 404, path);
      assert.equal(result.meta.robots, 'noindex, follow', path);
    }
  });

  it('builds category and blog post meta like the pages do', () => {
    const s = snapshot();
    assert.equal(resolvePage('/tools/pdf', s, SITE).meta.title, 'PDF Tools - All Tools | ToolKit Pro');
    assert.equal(resolvePage('/tools/pdf', s, SITE).meta.description, 'All PDF tools');
    const post = resolvePage('/blog/pdf-guide', s, SITE).meta;
    assert.equal(post.title, 'PDF Guide - ToolKit Pro Blog');
    assert.equal(post.description, 'Learn how to use PDF in ToolKit Pro. PDF Guide');
  });

  it('keeps pages working when the database is down or not seeded', () => {
    const down = snapshot({ dbOk: false, categories: new Map(), posts: new Map(), tools: new Map() });
    assert.equal(resolvePage('/tools/pdf', down, SITE).status, 200);
    assert.equal(resolvePage('/blog/anything', down, SITE).status, 200);
    assert.equal(resolvePage('/word-counter', down, SITE).meta.title, 'Word Counter');
  });

  it('serves private sections without indexing them', () => {
    const result = resolvePage('/admin/users', snapshot(), SITE);
    assert.equal(result.status, 200);
    assert.equal(result.meta.robots, 'noindex, nofollow');
  });
});

describe('renderPageHtml', () => {
  const template = `<!doctype html><html><head>
  <title>Old</title>
  <meta name="description"
    content="Old description" />
  <link rel="canonical" href="https://example.test/" />
</head><body><div id="root"></div></body></html>`;

  it('replaces title, description and canonical and adds social tags', () => {
    const html = renderPageHtml(template, { title: 'New & <Fast>', description: 'Desc "quoted"', canonical: 'https://example.test/x' }, SITE);
    assert.match(html, /<title>New &amp; &lt;Fast&gt;<\/title>/);
    assert.match(html, /<meta name="description" content="Desc &quot;quoted&quot;" \/>/);
    assert.equal((html.match(/rel="canonical"/g) || []).length, 1);
    assert.match(html, /<link rel="canonical" href="https:\/\/example\.test\/x" \/>/);
    assert.match(html, /<meta property="og:title" content="New &amp; &lt;Fast&gt;" \/>/);
    assert.match(html, /<meta property="og:url" content="https:\/\/example\.test\/x" \/>/);
    assert.match(html, /<meta name="twitter:card" content="summary" \/>/);
    assert.doesNotMatch(html, /Old/);
  });

  it('adds robots, absolute og:image and safe structured data', () => {
    const html = renderPageHtml(template, { title: 'T', robots: 'noindex, follow', ogImage: '/share.png', schema: '{"x":"</script><b>"}' }, SITE);
    assert.match(html, /<meta name="robots" content="noindex, follow" \/>/);
    assert.match(html, /<meta property="og:image" content="https:\/\/example\.test\/share\.png" \/>/);
    assert.match(html, /summary_large_image/);
    assert.match(html, /<script type="application\/ld\+json" data-seo-ssr>\{"x":"<\\\/script><b>"\}<\/script>/);
    assert.doesNotMatch(html, /rel="canonical"/, 'no canonical when none is given');
  });
});
