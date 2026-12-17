/**
 * Vite plugin: `import seoDefaults from 'virtual:seo-defaults'`.
 *
 * Reads src/App.jsx and the page components at build (and dev) time and returns,
 * for every public route, the title and meta description the page sets in its
 * own code and the path it passes to <RelatedTools>, plus the FAQs each tool page passes to useToolFaqs(path, DEFAULT_FAQS).
 * The admin SEO and FAQ screens use this to show current values, run the SEO
 * audit and spot duplicate URLs. Only this small JSON ships, not the source.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const VIRTUAL_ID = 'virtual:seo-defaults';
const RESOLVED_ID = `\0${VIRTUAL_ID}`;
const PRIVATE_PREFIXES = ['/admin', '/referral', '/lead-form'];

// A single- or double-quoted JS string literal; group 2 is its body.
const STRING = String.raw`(['"])((?:\\.|(?!\1)[^\\\n])*)\1`;

function unescape(value) {
  return value.replace(/\\(.)/g, '$1');
}

function extractTitle(source) {
  const match = source.match(new RegExp(String.raw`document\.title\s*=\s*` + STRING));
  return match ? unescape(match[2]) : null;
}

// The path whose related tools the page shows (alternate URLs of a tool share one).
function extractRelatedPath(source) {
  const match = source.match(/<RelatedTools\s+currentToolHref="([^"]+)"/);
  return match ? match[1] : null;
}

function extractDescription(source) {
  const start = source.indexOf('meta[name="description"]');
  if (start === -1) return null;
  const after = source.slice(start, start + 1500);

  // setAttribute('content', '...') or meta.content = '...'
  const literal =
    after.match(new RegExp(String.raw`setAttribute\(\s*['"]content['"]\s*,\s*` + STRING)) ||
    after.match(new RegExp(String.raw`\.content\s*=\s*` + STRING));
  if (literal) return unescape(literal[2]);

  // setAttribute('content', someVariable) with `const someVariable = '...'` elsewhere in the file.
  const variable = after.match(/setAttribute\(\s*['"]content['"]\s*,\s*([A-Za-z_$][\w$]*)\s*\)/);
  if (variable) {
    const declaration = source.match(new RegExp(String.raw`const\s+${variable[1]}\s*=\s*` + STRING));
    if (declaration) return unescape(declaration[2]);
  }
  return null;
}

// `const DEFAULT_FAQS = [...]` in a page's source, as data. The array is a plain
// literal of { q, a } strings written in this repo, so it is evaluated as such.
function extractFaqs(source) {
  const use = source.match(/useToolFaqs\(\s*'([^']+)'\s*,\s*DEFAULT_FAQS\s*\)/);
  const start = source.indexOf('const DEFAULT_FAQS = [');
  if (!use || start === -1) return null;
  const open = source.indexOf('[', start);
  let depth = 0;
  for (let i = open; i < source.length; i++) {
    const c = source[i];
    if (c === '"' || c === "'" || c === '`') {
      for (i++; i < source.length && source[i] !== c; i++) if (source[i] === '\\') i++;
    } else if (c === '[') depth++;
    else if (c === ']' && --depth === 0) {
      try {
        const faqs = new Function(`return ${source.slice(open, i + 1)};`)();
        return { path: use[1], faqs };
      } catch {
        return null;
      }
    }
  }
  return null;
}

export function buildSeoDefaults(root) {
  const app = readFileSync(join(root, 'src/App.jsx'), 'utf8');
  const components = new Map();
  for (const [, name, file] of app.matchAll(/const (\w+) = lazy\(\(\) => import\('\.\/components\/([\w/]+)'\)\)/g)) {
    components.set(name, file);
  }

  const cache = new Map();
  const readComponent = (file) => {
    if (!cache.has(file)) {
      try {
        cache.set(file, readFileSync(join(root, 'src/components', `${file}.jsx`), 'utf8'));
      } catch {
        cache.set(file, '');
      }
    }
    return cache.get(file);
  };

  const routes = [];
  for (const [, path, name] of app.matchAll(/<Route path="([^"]+)" element=\{<(\w+) \/>\} \/>/g)) {
    if (!path.startsWith('/') || /[:*]/.test(path)) continue;
    if (PRIVATE_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`))) continue;
    const file = components.get(name);
    if (!file) continue;
    const source = readComponent(file);
    routes.push({
      path,
      component: name,
      title: extractTitle(source),
      description: extractDescription(source),
      relatedPath: extractRelatedPath(source),
    });
  }
  const faqPages = [];
  for (const [name, file] of components) {
    const found = extractFaqs(readComponent(file));
    if (found) faqPages.push({ ...found, component: name });
  }
  faqPages.sort((a, b) => a.path.localeCompare(b.path));
  return { routes, faqPages };
}

export default function seoDefaults() {
  let root = '.';
  return {
    name: 'seo-defaults',
    configResolved(config) {
      root = config.root;
    },
    resolveId(id) {
      return id === VIRTUAL_ID ? RESOLVED_ID : null;
    },
    load(id) {
      if (id !== RESOLVED_ID) return null;
      return `export default ${JSON.stringify(buildSeoDefaults(root))};`;
    },
    generateBundle() {
      // For the Node server (SERVE_FRONTEND=true): each page's own title and
      // description, so crawlers get them in the first HTML response.
      const { routes } = buildSeoDefaults(root);
      this.emitFile({ type: 'asset', fileName: 'seo-defaults.json', source: JSON.stringify({ routes }) });
    },
    handleHotUpdate({ file, server }) {
      // Pick up title/description edits in dev without restarting.
      if (/[\\/]src[\\/](App|components[\\/].+)\.jsx$/.test(file)) {
        const mod = server.moduleGraph.getModuleById(RESOLVED_ID);
        if (mod) server.moduleGraph.invalidateModule(mod);
      }
    },
  };
}
