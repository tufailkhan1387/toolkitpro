import seoDefaults from 'virtual:seo-defaults';
import { adminApi } from '../../lib/referralApi';
import { CATALOG_MANAGER_ROLES, CONTENT_MANAGER_ROLES, SEO_MANAGER_ROLES } from './adminRoles';
import { buildSeoPages } from './seoAudit';

/** What the signed-in role may edit on a page (matches the server's route guards). */
export function pagePermissions(role) {
  return {
    tool: CATALOG_MANAGER_ROLES.includes(role),
    faqs: CONTENT_MANAGER_ROLES.includes(role),
    seo: SEO_MANAGER_ROLES.includes(role),
  };
}

export function editPageUrl(path) {
  return `/admin/pages/edit?path=${encodeURIComponent(path)}`;
}

/**
 * Loads every site page with its tool entry, SEO settings and FAQs, from the APIs the role can use.
 * Pages: buildSeoPages() output plus tool, faqDefaults (from the page code), faqOverride (admin version),
 * relatedPath (the path its related tools are saved under, if it shows any) and relatedOverride.
 */
export async function loadPageData(role) {
  const can = pagePermissions(role);
  const [seo, catalog, faqs, related] = await Promise.all([
    can.seo ? adminApi.seo() : null,
    can.tool ? adminApi.catalog() : null,
    can.faqs ? adminApi.faqs() : null,
    can.tool ? adminApi.relatedTools() : null,
  ]);
  const base = catalog || seo;
  const categories = base?.categories || [];
  const tools = base?.tools || [];

  const pages = buildSeoPages({
    routes: seoDefaults.routes,
    categories,
    tools,
    overrides: seo?.pages || [],
    redirects: seo?.redirects || [],
  });
  const known = new Set(pages.map((page) => page.path));
  for (const faqPage of seoDefaults.faqPages) {
    if (!known.has(faqPage.path)) {
      pages.push({ path: faqPage.path, name: faqPage.component, kind: 'page', issues: [], override: null });
    }
  }

  const toolByHref = new Map(tools.map((tool) => [tool.href, tool]));
  const faqDefaults = new Map(seoDefaults.faqPages.map((page) => [page.path, page.faqs]));
  const faqOverrides = new Map((faqs?.overrides || []).map((override) => [override.path, override]));
  const relatedPaths = new Map(seoDefaults.routes.map((route) => [route.path, route.relatedPath]));
  const relatedOverrides = new Map((related?.overrides || []).map((override) => [override.path, override]));

  return {
    can,
    siteUrl: seo?.site_url || window.location.origin,
    categories,
    tools,
    pages: pages
      .map((page) => ({
        ...page,
        tool: toolByHref.get(page.path) || null,
        faqDefaults: faqDefaults.get(page.path) || null,
        faqOverride: faqOverrides.get(page.path) || null,
        relatedPath: relatedPaths.get(page.path) || null,
        relatedOverride: relatedOverrides.get(relatedPaths.get(page.path)) || null,
      }))
      .sort((a, b) => a.path.localeCompare(b.path)),
  };
}
