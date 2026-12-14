export const ROLE_OPTIONS = [
  { value: 'super_admin', label: 'Super Admin', hint: 'Full access, manages admin users' },
  { value: 'admin', label: 'Admin', hint: 'Referrals, leads, tools and SEO' },
  { value: 'editor', label: 'Editor', hint: 'Tools catalog, blog and FAQs' },
  { value: 'seo_manager', label: 'SEO Manager', hint: 'SEO settings and redirects' },
];

/** Roles that can manage referrals and see leads (matches the server). */
export const LEAD_MANAGER_ROLES = ['super_admin', 'admin'];

/** Roles that can manage the tools catalog (matches the server). */
export const CATALOG_MANAGER_ROLES = ['super_admin', 'admin', 'editor'];

/** Roles that can write and publish blog posts (matches the server). */
export const CONTENT_MANAGER_ROLES = ['super_admin', 'admin', 'editor'];

/** Roles that can manage SEO settings and redirects (matches the server). */
export const SEO_MANAGER_ROLES = ['super_admin', 'admin', 'seo_manager'];

export function roleLabel(role) {
  return ROLE_OPTIONS.find((option) => option.value === role)?.label || role;
}
