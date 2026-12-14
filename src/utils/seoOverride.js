/**
 * Applies the admin's SEO override for the current page to <head>.
 *
 * Every page sets its own title, description and robots in a useEffect when it
 * mounts (often after its lazy chunk loads, i.e. after this runs). A
 * MutationObserver therefore keeps the admin's values in place whenever a page
 * changes <head>. It only writes when a value differs, so it cannot loop.
 *
 * Returns a cleanup function that stops watching, removes tags it added and
 * restores tags it changed.
 */
const MARK = 'data-seo-override';

function absoluteUrl(value) {
  return value.startsWith('/') ? window.location.origin + value : value;
}

export function applySeoOverride(page) {
  const head = document.head;
  const created = [];
  const originals = new Map();

  // Each rule: find (or create) one element and keep one attribute at the wanted value.
  const rules = [];
  const tagRule = (selector, create, attribute, value) => {
    if (value) rules.push({ selector, create, attribute, value });
  };
  const metaRule = (attr, key, value) =>
    tagRule(`meta[${attr}="${key}"]`, () => {
      const el = document.createElement('meta');
      el.setAttribute(attr, key);
      return el;
    }, 'content', value);

  metaRule('name', 'description', page.description);
  metaRule('name', 'robots', page.robots);
  metaRule('property', 'og:title', page.ogTitle || page.title);
  metaRule('property', 'og:description', page.ogDescription || page.description);
  metaRule('property', 'og:image', page.ogImage && absoluteUrl(page.ogImage));
  tagRule('link[rel="canonical"]', () => {
    const el = document.createElement('link');
    el.rel = 'canonical';
    return el;
  }, 'href', page.canonical && absoluteUrl(page.canonical));

  const ensureElement = ({ selector, create }) => {
    let el = head.querySelector(selector);
    if (!el) {
      el = create();
      el.setAttribute(MARK, '');
      head.appendChild(el);
      created.push(el);
    }
    return el;
  };

  let schemaEl = null;
  if (page.schema) {
    schemaEl = document.createElement('script');
    schemaEl.type = 'application/ld+json';
    schemaEl.setAttribute(MARK, '');
    schemaEl.textContent = page.schema;
    head.appendChild(schemaEl);
    created.push(schemaEl);
  }

  const enforce = () => {
    if (page.title && document.title !== page.title) {
      if (!originals.has('title')) originals.set('title', document.title);
      document.title = page.title;
    }
    for (const rule of rules) {
      const el = ensureElement(rule);
      if (el.getAttribute(rule.attribute) !== rule.value) {
        if (!originals.has(rule.selector) && !el.hasAttribute(MARK)) {
          originals.set(rule.selector, el.getAttribute(rule.attribute));
        }
        el.setAttribute(rule.attribute, rule.value);
      }
    }
    if (schemaEl && !schemaEl.isConnected) head.appendChild(schemaEl);
  };

  enforce();
  const observer = new MutationObserver(enforce);
  observer.observe(head, { subtree: true, childList: true, attributes: true, characterData: true });

  return () => {
    observer.disconnect();
    created.forEach((el) => el.remove());
    if (originals.has('title')) document.title = originals.get('title');
    for (const rule of rules) {
      if (!originals.has(rule.selector)) continue;
      const el = head.querySelector(rule.selector);
      const original = originals.get(rule.selector);
      if (el && original !== null) el.setAttribute(rule.attribute, original);
    }
  };
}
