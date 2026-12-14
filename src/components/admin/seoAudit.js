/**
 * Builds the SEO screen's page list and audit from:
 * - routes: every public route with the title/description its code sets (virtual:seo-defaults)
 * - the tool catalog, the admin's SEO overrides and redirects (GET /api/admin/seo)
 */

export const TITLE_RANGE = [30, 60];
export const DESCRIPTION_RANGE = [70, 160];

function categoryDefaults(category) {
  // Mirrors what CategoryTools.jsx sets for /tools/:category.
  return {
    title: category.meta_title || `${category.label} - All Tools | ToolKit Pro`,
    description: category.description || `Browse all ${category.label} on ToolKit Pro.`,
  };
}

export function buildSeoPages({ routes, categories, tools, overrides, redirects }) {
  const toolByHref = new Map(tools.map((tool) => [tool.href, tool]));
  const overrideByPath = new Map(overrides.map((page) => [page.path, page]));
  const redirectByPath = new Map(redirects.filter((r) => r.is_active).map((r) => [r.from_path, r]));
  const pages = new Map();

  for (const route of routes) {
    const tool = toolByHref.get(route.path);
    pages.set(route.path, {
      path: route.path,
      name: tool?.name || route.component,
      kind: tool ? 'tool' : 'page',
      component: route.component,
      toolStatus: tool?.status || null,
      codeTitle: route.title,
      codeDescription: route.description,
    });
  }
  for (const category of categories) {
    const path = `/tools/${category.slug}`;
    const defaults = categoryDefaults(category);
    pages.set(path, {
      path,
      name: category.label,
      kind: 'category',
      categoryStatus: category.status,
      codeTitle: defaults.title,
      codeDescription: defaults.description,
    });
  }
  for (const override of overrides) {
    if (!pages.has(override.path)) {
      pages.set(override.path, { path: override.path, name: override.path, kind: 'custom', codeTitle: null, codeDescription: null });
    }
  }

  // Same component on several URLs = duplicate pages. The catalog URL (or first route) is the main one.
  const byComponent = new Map();
  for (const page of pages.values()) {
    if (!page.component || redirectByPath.has(page.path)) continue;
    if (!byComponent.has(page.component)) byComponent.set(page.component, []);
    byComponent.get(page.component).push(page);
  }
  const duplicateOf = new Map();
  for (const group of byComponent.values()) {
    if (group.length < 2) continue;
    const main = group.find((page) => page.kind === 'tool') || group[0];
    group.filter((page) => page !== main).forEach((page) => duplicateOf.set(page.path, main.path));
  }

  const list = [...pages.values()].map((page) => {
    const override = overrideByPath.get(page.path) || null;
    const redirect = redirectByPath.get(page.path) || null;
    return {
      ...page,
      override,
      redirect,
      duplicateOf: duplicateOf.get(page.path) || null,
      title: override?.meta_title || page.codeTitle,
      description: override?.meta_description || page.codeDescription,
      robots: override?.robots || null,
      isLive: !redirect && page.toolStatus !== 'disabled',
    };
  });

  return auditPages(list);
}

function auditPages(list) {
  // Duplicates only count between live, indexable, main pages.
  const comparable = list.filter((page) => page.isLive && !page.duplicateOf && !page.robots?.startsWith('noindex'));
  const pathsWith = (field) => {
    const map = new Map();
    for (const page of comparable) {
      const value = page[field]?.trim().toLowerCase();
      if (!value) continue;
      if (!map.has(value)) map.set(value, []);
      map.get(value).push(page.path);
    }
    return map;
  };
  const titles = pathsWith('title');
  const descriptions = pathsWith('description');

  return list
    .map((page) => {
      const issues = [];
      const add = (level, message) => issues.push({ level, message });

      if (page.redirect) {
        add('info', `Redirects to ${page.redirect.to_path} (${page.redirect.status_code})`);
        return { ...page, issues };
      }
      if (page.toolStatus === 'disabled') {
        add('info', 'Tool is disabled (shows 404)');
        return { ...page, issues };
      }
      if (page.duplicateOf) add('warning', `Same page as ${page.duplicateOf}: add a redirect`);

      if (!page.title) add('error', 'No title');
      else if (page.title.length > TITLE_RANGE[1]) add('warning', `Title is long (${page.title.length} chars, aim ≤ ${TITLE_RANGE[1]})`);
      else if (page.title.length < TITLE_RANGE[0]) add('warning', `Title is short (${page.title.length} chars, aim ≥ ${TITLE_RANGE[0]})`);

      if (!page.description) add('error', 'No meta description');
      else if (page.description.length > DESCRIPTION_RANGE[1]) {
        add('warning', `Description is long (${page.description.length} chars, aim ≤ ${DESCRIPTION_RANGE[1]})`);
      } else if (page.description.length < DESCRIPTION_RANGE[0]) {
        add('warning', `Description is short (${page.description.length} chars, aim ≥ ${DESCRIPTION_RANGE[0]})`);
      }

      if (!page.duplicateOf) {
        const sameTitle = (titles.get(page.title?.trim().toLowerCase()) || []).filter((path) => path !== page.path);
        if (sameTitle.length) add('warning', `Same title as ${sameTitle.join(', ')}`);
        const sameDescription = (descriptions.get(page.description?.trim().toLowerCase()) || []).filter((path) => path !== page.path);
        if (sameDescription.length) add('warning', `Same description as ${sameDescription.join(', ')}`);
      }

      const keyword = page.override?.focus_keyword?.trim().toLowerCase();
      if (keyword && !page.title?.toLowerCase().includes(keyword)) add('warning', 'Focus keyword is not in the title');
      if (keyword && !page.description?.toLowerCase().includes(keyword)) add('warning', 'Focus keyword is not in the description');

      if (page.robots?.startsWith('noindex')) add('info', 'Set to noindex (kept out of Google and the sitemap)');
      if (page.toolStatus === 'hidden' || page.categoryStatus === 'hidden') add('info', 'Hidden in the catalog (not in the sitemap)');
      return { ...page, issues };
    })
    .sort((a, b) => a.path.localeCompare(b.path));
}

/** Duplicate URLs that have no redirect yet, as ready-to-add redirects. */
export function redirectSuggestions(pages) {
  return pages.filter((page) => page.duplicateOf && !page.redirect).map((page) => ({ from: page.path, to: page.duplicateOf }));
}
