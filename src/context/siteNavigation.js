import { createContext, useContext } from 'react';
import { menuItems } from '../data/menuItems';

export const STATIC_NAVIGATION = {
  menus: menuItems,
  hiddenHrefs: new Set(),
  disabledHrefs: new Set(),
};

export const SiteNavigationContext = createContext(STATIC_NAVIGATION);

/**
 * The tool catalog managed in the admin panel, or the built-in list from
 * src/data/menuItems.js until (or if) the API answers.
 * - menus: categories with their listed tools, in display order
 * - hiddenHrefs: tool pages that open but are not listed anywhere
 * - disabledHrefs: tool pages that should show "not found"
 */
export function useSiteNavigation() {
  return useContext(SiteNavigationContext);
}
