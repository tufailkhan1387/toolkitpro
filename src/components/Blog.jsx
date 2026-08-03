import { useEffect } from 'react';
import { Link } from 'react-router-dom';

const Blog = () => {
  useEffect(() => {
    document.title = 'Tool Guidance Blog | Simple Tips & How-To Guides';
    const metaDescription = document.querySelector('meta[name="description"]');
    const description = 'Explore easy tool guides, step-by-step tips, and practical advice to help you use tools better and save time. Clear, simple, and beginner-friendly.';
    if (metaDescription) {
      metaDescription.setAttribute('content', description);
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = description;
      document.getElementsByTagName('head')[0].appendChild(meta);
    }

    // Add canonical link
    let canonicalLink = document.querySelector('link[rel="canonical"]');
    const canonicalUrl = window.location.origin + '/blog';
    if (canonicalLink) {
      canonicalLink.setAttribute('href', canonicalUrl);
    } else {
      canonicalLink = document.createElement('link');
      canonicalLink.rel = 'canonical';
      canonicalLink.href = canonicalUrl;
      document.getElementsByTagName('head')[0].appendChild(canonicalLink);
    }
  }, []);

  const blogPosts = [
    {
      id: 'education-tool-guide',
      title: 'Education Tool Guide Page for Work & Tasks',
      description: 'Visit my Education Tool Guide Page for practical work tools, step-by-step guides, and simple tips to handle tasks faster and more efficiently.',
      category: 'Education',
      icon: '📚',
      readTime: '10 min read',
      date: '2024-01-14'
    },
    {
      id: 'seo-tool-guide',
      title: 'SEO Tools Guide | Simple Ranking Tips',
      description: 'Explore my SEO Tools Guide with easy tips, practical strategies, and step-by-step help to improve rankings and grow traffic naturally.',
      category: 'SEO Tools',
      icon: '�',
      readTime: '8 min read',
      date: '2024-01-09'
    },
    {
      id: 'development-tool-guide',
      title: 'Development Tools Guide for Better Workflow',
      description: 'Visit my Development Tools Guide to discover practical tools, coding tips, and simple ways to improve your daily development work.',
      category: 'Developer Tools',
      icon: '💻',
      readTime: '9 min read',
      date: '2024-01-11'
    },
    {
      id: 'pdf-tool-guide',
      title: 'PDF Tools Guide | Edit, Convert & Manage',
      description: 'Check my PDF Tools Guide for easy ways to edit, convert, compress, and manage PDF files quickly without confusion.',
      category: 'PDF Tools',
      icon: '📄',
      readTime: '12 min read',
      date: '2024-01-10'
    },
    {
      id: 'writing-tool-guide',
      title: 'Writing Tools Guide for Better Content',
      description: 'Explore my Writing Tools Guide to find simple tools and tips that help you write clearly, improve content, and save time.',
      category: 'Writing',
      icon: '✍️',
      readTime: '6 min read',
      date: '2024-01-06'
    },
    {
      id: 'text-tool-guide',
      title: 'Enhance Your Writing Efficiency with Text Tools',
      description: 'Managing text efficiently is essential for writers, editors, students, and professionals alike. Explore powerful utilities designed to simplify text manipulation.',
      category: 'Text Tools',
      icon: '📝',
      readTime: '6 min read',
      date: '2024-01-12'
    },
    {
      id: 'security-random-tools',
      title: 'Security & Random Tools Guide Online',
      description: 'Visit my Security & Random Tools Guide to generate passwords, create random values, and use simple security tools safely.',
      category: 'Security',
      icon: '🔒',
      readTime: '7 min read',
      date: '2024-01-08'
    },
    {
      id: 'calculators-tool-guide',
      title: 'Online Calculators Guide for Daily Tasks',
      description: 'Check my Online Calculators Guide to solve math, finance, and daily calculations quickly with clear and easy tools.',
      category: 'Calculators',
      icon: '🧮',
      readTime: '5 min read',
      date: '2024-01-07'
    },
    {
      id: 'kids-tool-guide',
      title: 'Kids Learning Tools Guide | Fun & Easy',
      description: 'Explore my Kids Learning Tools Guide for simple, fun, and helpful tools designed to support children in daily activities.',
      category: 'Kids Tools',
      icon: '🎨',
      readTime: '7 min read',
      date: '2024-01-13'
    }
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white py-16 sm:py-20 px-4 sm:px-6 text-center">
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold mb-4">
          ToolKit Pro Guides & Blog
        </h1>

      </div>

      {/* Main Content */}
      <div className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">

        {/* Blog Posts Section */}
        <div className="mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold mb-4 text-[var(--fg)]">All Guides</h2>
          <p className="text-base sm:text-lg text-[var(--muted)]">
            Browse our comprehensive guides to master all ToolKit Pro tools
          </p>
        </div>

        {/* Blog Posts Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {blogPosts.map((post) => (
            <Link
              key={post.id}
              to={`/blog/${post.id}`}
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="block bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 hover:shadow-lg transition-all hover:-translate-y-1 no-underline group"
            >
              <div className="flex items-start gap-4 mb-4">
                <div className="text-4xl flex-shrink-0">{post.icon}</div>
                <div className="flex-1">
                  <span className="inline-block px-3 py-1 bg-[var(--accent-soft)] text-[var(--accent)] text-xs font-semibold rounded-full mb-2">
                    {post.category}
                  </span>
                  <h3 className="text-xl font-bold text-[var(--fg)] mb-2 group-hover:text-[var(--accent)] transition-colors">
                    {post.title}
                  </h3>
                </div>
              </div>
              <p className="text-sm text-[var(--muted)] mb-4 leading-relaxed">
                {post.description}
              </p>
              <div className="flex items-center justify-between text-xs text-[var(--muted)] pt-4 border-t border-[var(--border)]">
                <span>{post.readTime}</span>
                <span>{new Date(post.date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</span>
              </div>
            </Link>
          ))}
        </div>

        {/* CTA Section */}
        <div className="text-center mt-12 p-8 bg-gradient-to-r from-[#667eea] to-[#764ba2] rounded-xl text-white">
          <h2 className="text-2xl sm:text-3xl font-bold mb-4">Ready to Start Using Our Tools?</h2>
          <p className="text-lg mb-6 opacity-90">
            Explore our collection of 30+ free online tools.
          </p>
          <Link
            to="/"
            className="inline-block px-8 py-4 bg-white text-[#667eea] rounded-xl text-lg font-semibold no-underline transition-all hover:-translate-y-1 hover:shadow-lg"
          >
            🚀 Browse All Tools
          </Link>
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

export default Blog;
