import DisqusEmbed from './DisqusEmbed';

/**
 * Reusable Disqus discussion/commenting block. Use only for discussions and comments;
 * not for form submissions or app data storage. Comments are stored and moderated by Disqus.
 *
 * Data flow: Page supplies identifier + optional url/title → DisqusEmbed sets
 * disqus_config (page.identifier, page.url, page.title) → Disqus embed script loads →
 * Disqus servers serve one thread per (identifier, url) → comments persist in Disqus.
 * On SPA route change, DISQUS.reset({ reload: true }) loads the new thread in the same div.
 *
 * @param {Object} props
 * @param {string} props.identifier - Stable unique page ID (e.g. 'google-forms', or dynamic: `post-${postId}`, `assignment-${id}`). Prevents comment mixing.
 * @param {string} [props.title] - Page title for Disqus (≤200 chars)
 * @param {string} [props.url] - Canonical URL (defaults to window.location.href). Must be absolute for Disqus.
 * @param {boolean} [props.lazy=true] - Lazy-load when in viewport
 * @param {boolean} [props.requireLogin] - Require login to comment (prepare; full control in Disqus admin)
 * @param {Object} [props.sso] - Optional SSO config when using Disqus SSO (remote_auth_s3, api_key from your backend)
 */
const Disqus = ({ identifier, title = '', url, lazy = true, requireLogin, sso }) => {
  const shortname = import.meta.env.VITE_DISQUS_SHORTNAME?.trim() || '';

  if (!shortname) {
    return (
      <div className="mt-8 p-4 bg-[var(--card-bg)] border border-[var(--border)] rounded-xl text-[var(--muted)] text-sm">
        Add <code className="bg-[var(--bg)] px-1 rounded">VITE_DISQUS_SHORTNAME</code> to .env to enable discussions.
      </div>
    );
  }

  return (
    <div className="mt-8 overflow-x-hidden max-w-full">
      <h3 className="text-lg font-bold text-[var(--fg)] mb-4">Discussion &amp; Comments</h3>
      <DisqusEmbed
        shortname={shortname}
        identifier={identifier}
        title={title || identifier}
        url={url}
        lazy={lazy}
        requireLogin={requireLogin}
        sso={sso}
      />
    </div>
  );
};

export default Disqus;
