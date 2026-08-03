import { useState, useEffect } from 'react';
import DisqusEmbed from './DisqusEmbed';

/**
 * Standalone Disqus Comments tool page. Demonstrates the reusable embed with
 * configurable identifier and title. Use dynamic identifiers (e.g. postId, assignmentId)
 * in your app so each page has a unique thread; comments are stored only in Disqus.
 */
const DisqusComments = () => {
  const shortname = import.meta.env.VITE_DISQUS_SHORTNAME?.trim() || '';
  const [identifier, setIdentifier] = useState('disqus-comments-toolkit-pro');
  const [title, setTitle] = useState('Disqus Comments | Toolkit Pro');

  useEffect(() => {
    document.title = 'Disqus Comments – Class Discussions & Feedback | Toolkit Pro';
  }, []);

  if (!shortname) {
    return (
      <div className="min-h-screen flex flex-col bg-[var(--bg)]">
        <div className="bg-gradient-to-r from-[#0d9488] to-[#059669] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
          <div className="text-5xl sm:text-6xl mb-4">💬</div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-3">Disqus Comments</h1>
          <p className="text-base sm:text-lg lg:text-xl opacity-90 max-w-2xl mx-auto">
            Embed discussions and comments on your courses and content.
          </p>
        </div>
        <div className="flex-1 w-full max-w-[900px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
          <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 shadow-lg">
            <p className="text-[var(--muted)] mb-2">
              Add <code className="bg-[var(--bg)] px-2 py-1 rounded">VITE_DISQUS_SHORTNAME</code> to your{' '}
              <code className="bg-[var(--bg)] px-2 py-1 rounded">.env</code> to enable comments.
            </p>
            <p className="text-sm text-[var(--muted)]">
              Get your shortname at{' '}
              <a href="https://disqus.com" target="_blank" rel="noopener noreferrer" className="text-[var(--accent)] hover:underline">
                disqus.com
              </a>
              . Use HTTPS in production.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] overflow-x-hidden">
      <div className="bg-gradient-to-r from-[#0d9488] to-[#059669] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <div className="text-5xl sm:text-6xl mb-4">💬</div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-3">Disqus Comments</h1>
        <p className="text-base sm:text-lg lg:text-xl opacity-90 max-w-2xl mx-auto">
          Standalone discussion and commenting. Comments are stored and moderated by Disqus only.
        </p>
      </div>

      <div className="flex-1 w-full max-w-[900px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 min-w-0">
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-4 sm:p-6 shadow-lg">
          <div className="mb-6 p-4 rounded-xl bg-[#0d9488]/10 border border-[#0d9488]/30">
            <h3 className="text-lg font-bold text-[var(--fg)] mb-3">How to get Disqus working</h3>
            <ol className="list-decimal list-inside space-y-2 text-sm text-[var(--fg)]">
              <li><strong>Create a Disqus site</strong> – Go to <a href="https://disqus.com" target="_blank" rel="noopener noreferrer" className="text-[#0d9488] underline">disqus.com</a>, sign up or log in, then create a new site. You’ll get a <strong>shortname</strong> (e.g. <code className="bg-[var(--bg)] px-1 rounded">my-site</code>).</li>
              <li><strong>Add shortname to your app</strong> – In your project root, create or edit <code className="bg-[var(--bg)] px-1 rounded">.env</code> and add: <code className="bg-[var(--bg)] px-1 rounded block mt-1">VITE_DISQUS_SHORTNAME=your_shortname</code> (replace with your real shortname).</li>
              <li><strong>Add your domain in Disqus</strong> – Open <a href="https://disqus.com/admin/settings/advanced/" target="_blank" rel="noopener noreferrer" className="text-[#0d9488] underline">Disqus Admin → Settings → Advanced</a>, find <strong>Trusted Domains</strong>, and add: <code className="bg-[var(--bg)] px-1 rounded">localhost</code> for local dev; <code className="bg-[var(--bg)] px-1 rounded">toolkitpro.cloud</code> (or your domain) for production. Use only the domain, no <code className="bg-[var(--bg)] px-1 rounded">https://</code> or path.</li>
              <li><strong>Restart and refresh</strong> – Stop the dev server (Ctrl+C), run <code className="bg-[var(--bg)] px-1 rounded">npm run dev</code> again so it reads the new .env, then refresh this page. The comment widget should load below.</li>
            </ol>
            <p className="text-xs text-[var(--muted)] mt-3">If the widget still doesn’t appear, open the browser console (F12 → Console) and check for Disqus errors.</p>
          </div>

          <p className="text-sm text-[var(--muted)] mb-4">
            Each unique <strong>identifier</strong> (and URL) maps to one Disqus thread. Use dynamic IDs in your app
            (e.g. <code className="bg-[var(--bg)] px-1 rounded">post-{'{postId}'}</code>,{' '}
            <code className="bg-[var(--bg)] px-1 rounded">assignment-{'{id}'}</code>) so discussions don’t mix. Works
            across refresh, logout, and re-login.
          </p>

          <div className="mb-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-[var(--fg)] mb-1">Page identifier</label>
              <input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="e.g. disqus-comments-toolkit-pro or post-123"
                className="w-full px-4 py-2 border border-[var(--border)] rounded-lg bg-[var(--bg)] text-[var(--fg)] focus:outline-none focus:border-[var(--accent)]"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--fg)] mb-1">Page title (optional)</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Shown in Disqus"
                className="w-full px-4 py-2 border border-[var(--border)] rounded-lg bg-[var(--bg)] text-[var(--fg)] focus:outline-none focus:border-[var(--accent)]"
              />
            </div>
          </div>

          <h2 className="text-xl font-bold text-[var(--fg)] mb-2">Comments</h2>
          <p className="text-sm text-[var(--muted)] mb-3">
            Authentication: Disqus default (email/social). Optional SSO via <code className="bg-[var(--bg)] px-1 rounded">sso</code> prop.
            Moderation in{' '}
            <a href="https://disqus.com/admin/" target="_blank" rel="noopener noreferrer" className="text-[var(--accent)] hover:underline">
              Disqus Admin
            </a>
            .
          </p>

          <div className="mb-3 rounded-lg border-2 border-dashed border-[var(--border)] bg-[var(--bg)] p-4">
            <p className="text-sm font-medium text-[var(--fg)] mb-2">💬 Comment thread (Disqus loads here)</p>
            <p className="text-xs text-[var(--muted)] mb-3">
              The Disqus widget appears below. If you only see &quot;Loading comments…&quot; or a blank area, open the help section below and add your domain to Disqus Trusted Domains.
            </p>
            <DisqusEmbed
              shortname={shortname}
              identifier={identifier || undefined}
              title={title || undefined}
              url={typeof window !== 'undefined' ? window.location.href : undefined}
              lazy={true}
            />
          </div>

          <details className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-lg text-sm text-[var(--fg)]">
            <summary className="cursor-pointer font-medium">Comments not loading? Checklist</summary>
            <ul className="mt-2 list-disc list-inside space-y-1 text-[var(--muted)]">
              <li><strong>Production:</strong> When you ran <code className="bg-[var(--bg)] px-1 rounded">npm run build</code>, was <code className="bg-[var(--bg)] px-1 rounded">VITE_DISQUS_SHORTNAME=toolkit-4</code> set (e.g. in your host’s build env)? Set it and rebuild/redeploy if not.</li>
              <li><strong>Trusted Domains:</strong> In <a href="https://disqus.com/admin/settings/advanced/" target="_blank" rel="noopener noreferrer" className="text-[var(--accent)] hover:underline">Disqus Admin → Advanced</a>, add the exact domain: <code className="bg-[var(--bg)] px-1 rounded">toolkitpro.cloud</code> and, if you use www, <code className="bg-[var(--bg)] px-1 rounded">www.toolkitpro.cloud</code>. No https:// or path.</li>
              <li><strong>Console:</strong> F12 → Console. Look for red Disqus/embed errors.</li>
              <li><strong>Ad blockers:</strong> Try with extensions off or in a private window.</li>
            </ul>
          </details>
        </div>
      </div>
    </div>
  );
};

export default DisqusComments;
