import { createContext, useContext } from 'react';

export const EMPTY_SEO = { pages: {}, redirects: {} };

export const SiteSeoContext = createContext(EMPTY_SEO);

/**
 * SEO settings from the admin panel:
 * - pages: overrides by path ({ title, description, canonical, robots, ogTitle, ogDescription, ogImage, schema })
 * - redirects: by source path ({ to, code })
 */
export function useSiteSeo() {
  return useContext(SiteSeoContext);
}
