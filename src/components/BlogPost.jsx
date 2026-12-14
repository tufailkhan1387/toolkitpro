import { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useBlogPost } from '../hooks/useBlog';
import BlogContent from './BlogContent';

const BlogPost = () => {
  const { slug } = useParams();
  const { status, post, related } = useBlogPost(slug);

  useEffect(() => {
    if (post) {
      document.title = post.metaTitle || `${post.title} - ToolKit Pro Blog`;
      const metaDescription = document.querySelector('meta[name="description"]');
      if (metaDescription) {
        metaDescription.setAttribute('content', post.metaDescription || `Learn how to use ${post.category} in ToolKit Pro. ${post.title}`);
      }

      // Add canonical link
      let canonicalLink = document.querySelector('link[rel="canonical"]');
      const canonicalUrl = window.location.origin + `/blog/${slug}`;
      if (canonicalLink) {
        canonicalLink.setAttribute('href', canonicalUrl);
      } else {
        canonicalLink = document.createElement('link');
        canonicalLink.rel = 'canonical';
        canonicalLink.href = canonicalUrl;
        document.getElementsByTagName('head')[0].appendChild(canonicalLink);
      }
    }
  }, [slug, post]);

  if (status === 'loading') {
    return <div className="min-h-screen bg-[var(--bg)]" aria-busy="true" />;
  }

  if (!post) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg)]">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4 text-[var(--fg)]">Blog Post Not Found</h1>
          <p className="text-lg text-[var(--muted)] mb-8">The blog post you're looking for doesn't exist.</p>
          <Link
            to="/blog"
            className="inline-block px-6 py-3 bg-[var(--accent)] text-white rounded-lg no-underline hover:bg-[var(--accent)]/90 transition-colors"
          >
            Back to Blog
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen max-w-[950px] mx-auto  flex flex-col bg-[var(--bg)]">
      {/* Hero Section */}
      <div className="bg-[var(--bg)] border-b border-[var(--border)] py-12 px-4 sm:px-6">
        <div className="max-w-[1200px] mx-auto">
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 text-[var(--muted)] hover:text-[var(--accent)] mb-4 no-underline transition-colors"
          >
            ← Back to Blog
          </Link>
          <div className="flex items-center gap-3 mb-4">
            <span className="text-4xl">{post.icon}</span>
            <span className="px-4 py-2 bg-[var(--accent-soft)] text-[var(--accent)] rounded-full text-sm font-semibold">
              {post.category}
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-4 text-[var(--fg)]">
            {post.title}
          </h1>
          <div className="flex items-center gap-4 text-sm text-[var(--muted)]">
            <span>{post.readTime}</span>
            <span>•</span>
            <span>{new Date(post.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <BlogContent blocks={post.content} />

        {/* CTA Section */}
        <div className="mt-12 pt-8 border-t border-[var(--border)]">
          <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] rounded-xl p-6 text-white text-center">
            <h3 className="text-xl font-bold mb-3">Ready to Try These Tools?</h3>
            <p className="mb-6 opacity-90">
              Start using ToolKit Pro tools today - 100% free, no registration required!
            </p>
            <Link
              to="/"
              className="inline-block px-8 py-4 bg-white text-[#667eea] rounded-xl text-lg font-semibold no-underline transition-all hover:-translate-y-1 hover:shadow-lg"
            >
              🚀 Explore All Tools
            </Link>
          </div>
        </div>
      </div>

      {/* Related Posts */}
      <div className="mt-12">
        <h2 className="text-2xl font-bold mb-6 text-[var(--fg)]">More Guides</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {related.map((relatedPost) => (
            <Link
              key={relatedPost.slug}
              to={`/blog/${relatedPost.slug}`}
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="block bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 hover:shadow-lg transition-all hover:-translate-y-1 no-underline group"
            >
              <div className="flex items-center gap-3 mb-3">
                <span className="text-2xl">{relatedPost.icon}</span>
                <span className="px-3 py-1 bg-[var(--accent-soft)] text-[var(--accent)] text-xs font-semibold rounded-full">
                  {relatedPost.category}
                </span>
              </div>
              <h3 className="text-lg font-bold text-[var(--fg)] mb-2 group-hover:text-[var(--accent)] transition-colors">
                {relatedPost.title}
              </h3>
              <p className="text-sm text-[var(--muted)]">{relatedPost.readTime}</p>
            </Link>
          ))}
        </div>
      </div>
      <footer className="text-center py-6 sm:py-8 text-[var(--muted)] text-xs sm:text-sm border-t border-[var(--border)] mt-8">
        <p>
          <Link to="/" className="text-[var(--accent)] no-underline hover:underline">
            Back to ToolKit Pro
          </Link>
        </p>
      </footer>
    </div>
  );
};

export default BlogPost;
