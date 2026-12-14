// localStorage cache for data the site loads from the admin panel, so repeat
// visits use the admin's settings right away instead of the built-in defaults.

export function readSiteCache(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || 'null');
  } catch {
    return null;
  }
}

export function writeSiteCache(key, data) {
  try {
    if (data) localStorage.setItem(key, JSON.stringify(data));
    else localStorage.removeItem(key);
  } catch {
    // Storage unavailable (private mode etc.): the site still works without the cache.
  }
}
