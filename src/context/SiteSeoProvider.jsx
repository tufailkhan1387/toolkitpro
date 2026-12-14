import { useEffect, useState } from 'react';
import { apiUrl } from '../lib/api';
import { readSiteCache, writeSiteCache } from './siteDataCache';
import { EMPTY_SEO, SiteSeoContext } from './siteSeo';

const CACHE_KEY = 'tk_site_seo';

function toSeo(data) {
  if (!data || typeof data.pages !== 'object' || typeof data.redirects !== 'object') return EMPTY_SEO;
  return { pages: data.pages || {}, redirects: data.redirects || {} };
}

export default function SiteSeoProvider({ children }) {
  const [seo, setSeo] = useState(() => toSeo(readSiteCache(CACHE_KEY)));

  useEffect(() => {
    let active = true;
    fetch(apiUrl('/site/seo'))
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data?.success) return;
        const next = toSeo(data);
        writeSiteCache(CACHE_KEY, next);
        setSeo(next);
      })
      .catch(() => {
        // API unreachable: keep the cached settings (or none); pages use their own SEO tags.
      });
    return () => {
      active = false;
    };
  }, []);

  return <SiteSeoContext.Provider value={seo}>{children}</SiteSeoContext.Provider>;
}
