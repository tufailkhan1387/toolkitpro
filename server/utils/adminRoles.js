export const ADMIN_ROLES = ['super_admin', 'admin', 'editor', 'seo_manager'];

/** Roles that can manage referral partners and see lead data. */
export const LEAD_MANAGER_ROLES = ['super_admin', 'admin'];

/** Roles that can manage the tools catalog (names, categories, visibility, order). */
export const CATALOG_MANAGER_ROLES = ['super_admin', 'admin', 'editor'];

/** Roles that can write and publish blog posts. */
export const CONTENT_MANAGER_ROLES = ['super_admin', 'admin', 'editor'];

/** Roles that can manage SEO settings, redirects and see the SEO audit. */
export const SEO_MANAGER_ROLES = ['super_admin', 'admin', 'seo_manager'];

export function isValidAdminRole(role) {
  return ADMIN_ROLES.includes(role);
}
