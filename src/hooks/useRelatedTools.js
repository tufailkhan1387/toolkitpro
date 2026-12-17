import { useEffect, useState } from 'react';
import { readSiteCache, writeSiteCache } from '../context/siteDataCache';
import { apiUrl } from '../lib/api';

// Related tools chosen in the admin panel, by page path. Loaded once per visit and
// cached like the FAQs (see useToolFaqs).
const CACHE_KEY = 'tk_related_tools';
const AUTOMATIC = { relevant: [], more: [] };
let overrides = readSiteCache(CACHE_KEY) || {};
let request = null;

function loadOverrides() {
  if (!request) {
    request = fetch(apiUrl('/site/related-tools'))
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.success) {
          overrides = data.relatedTools || {};
          writeSiteCache(CACHE_KEY, overrides);
        }
        return overrides;
      })
      .catch(() => overrides);
  }
  return request;
}

/** The admin's { relevant, more } tool paths for a page. An empty list means automatic. */
export function useRelatedTools(path) {
  const [current, setCurrent] = useState(overrides);

  useEffect(() => {
    let active = true;
    loadOverrides().then((loaded) => {
      if (active) setCurrent(loaded);
    });
    return () => {
      active = false;
    };
  }, []);

  return current[path] || AUTOMATIC;
}
