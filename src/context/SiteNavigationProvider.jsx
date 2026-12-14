import { useEffect, useState } from 'react';
import { apiUrl } from '../lib/api';
import { readSiteCache, writeSiteCache } from './siteDataCache';
import { SiteNavigationContext, STATIC_NAVIGATION } from './siteNavigation';

const CACHE_KEY = 'tk_site_navigation';

function toNavigation(data) {
  if (!data || !Array.isArray(data.menus) || data.menus.length === 0) return STATIC_NAVIGATION;
  return {
    menus: data.menus,
    hiddenHrefs: new Set(data.hiddenHrefs || []),
    disabledHrefs: new Set(data.disabledHrefs || []),
  };
}

export default function SiteNavigationProvider({ children }) {
  const [navigation, setNavigation] = useState(() => toNavigation(readSiteCache(CACHE_KEY)));

  useEffect(() => {
    let active = true;
    fetch(apiUrl('/site/navigation'))
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data?.success) return;
        const { menus, hiddenHrefs, disabledHrefs } = data;
        // An empty catalog means it has not been seeded yet: keep the built-in list.
        writeSiteCache(CACHE_KEY, menus?.length ? { menus, hiddenHrefs, disabledHrefs } : null);
        setNavigation(toNavigation(data));
      })
      .catch(() => {
        // API unreachable: keep the cached or built-in catalog.
      });
    return () => {
      active = false;
    };
  }, []);

  return <SiteNavigationContext.Provider value={navigation}>{children}</SiteNavigationContext.Provider>;
}
