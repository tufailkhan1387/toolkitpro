import { useEffect, useState } from 'react';
import { readSiteCache, writeSiteCache } from '../context/siteDataCache';
import { apiUrl } from '../lib/api';

// FAQs edited in the admin panel, by page path. Loaded once per visit and shared
// by every tool page; the last copy is cached so repeat visits show it at once.
const CACHE_KEY = 'tk_tool_faqs';
let overrides = readSiteCache(CACHE_KEY) || {};
let request = null;

function loadOverrides() {
  if (!request) {
    request = fetch(apiUrl('/site/faqs'))
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.success) {
          overrides = data.faqs || {};
          writeSiteCache(CACHE_KEY, overrides);
        }
        return overrides;
      })
      .catch(() => overrides);
  }
  return request;
}

/**
 * The FAQs to show on a tool page: the admin's version if one is saved for
 * `path`, otherwise `defaults` (the FAQs written in the page's code).
 * `defaults` must be a module-level constant (the admin FAQ screen reads it from the source).
 */
export function useToolFaqs(path, defaults) {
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

  return current[path] || defaults;
}
