import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useSiteSeo } from '../context/siteSeo';
import { applySeoOverride } from '../utils/seoOverride';

/** Applies the admin panel's SEO settings (if any) for the current path. */
export default function SeoOverrides() {
  const { pathname } = useLocation();
  const { pages } = useSiteSeo();
  const page = pages[pathname];

  useEffect(() => {
    // Structured data the Node server put in the first HTML response is re-added
    // below from the same settings; drop the server copy so it is not doubled
    // (and so it does not linger after navigating to another page).
    document.querySelectorAll('script[data-seo-ssr]').forEach((el) => el.remove());
    if (!page) return undefined;
    return applySeoOverride(page);
  }, [pathname, page]);

  return null;
}
