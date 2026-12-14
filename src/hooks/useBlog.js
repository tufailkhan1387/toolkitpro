import { useEffect, useState } from 'react';
import { blogPosts as builtInPosts } from '../data/blogPosts';
import { apiUrl } from '../lib/api';

// Blog posts come from the admin panel. Until the API answers, or when it cannot
// be reached or the blog has not been loaded into the database yet, the site
// shows the built-in posts from src/data/blogPosts.js.

const builtInList = builtInPosts.filter((post) => post.listed);

/** Two other posts, same category first (built-in fallback; the API does the same). */
function builtInRelated(post) {
  const others = builtInPosts.filter((other) => other.slug !== post.slug);
  return [...others.filter((o) => o.category === post.category), ...others.filter((o) => o.category !== post.category)].slice(0, 2);
}

/** Posts listed on /blog, in display order. */
export function useBlogList() {
  const [posts, setPosts] = useState(builtInList);

  useEffect(() => {
    let active = true;
    fetch(apiUrl('/site/blog'))
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        // An empty list means the blog has not been seeded yet: keep the built-in posts.
        if (active && data?.success && data.posts.length > 0) setPosts(data.posts);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return posts;
}

/**
 * One post by slug: { status: 'loading' | 'ready' | 'not-found', post, related }.
 */
export function useBlogPost(slug) {
  const [state, setState] = useState({ slug: null, status: 'loading', post: null, related: [] });

  useEffect(() => {
    let active = true;
    const builtIn = builtInPosts.find((post) => post.slug === slug);
    const fallback = builtIn
      ? { slug, status: 'ready', post: builtIn, related: builtInRelated(builtIn) }
      : { slug, status: 'not-found', post: null, related: [] };

    fetch(apiUrl(`/site/blog/${encodeURIComponent(slug)}`))
      .then(async (res) => {
        const data = await res.json().catch(() => null);
        if (!active) return;
        if (res.ok && data?.success) setState({ slug, status: 'ready', post: data.post, related: data.related });
        else if (res.status === 404 && data?.seeded) setState({ slug, status: 'not-found', post: null, related: [] });
        else setState(fallback);
      })
      .catch(() => {
        if (active) setState(fallback);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  // Show the built-in copy right away while the API answers.
  if (state.slug !== slug) {
    const builtIn = builtInPosts.find((post) => post.slug === slug);
    return builtIn ? { status: 'ready', post: builtIn, related: builtInRelated(builtIn) } : { status: 'loading', post: null, related: [] };
  }
  return state;
}
