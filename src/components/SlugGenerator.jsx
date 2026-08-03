import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RelatedTools from './RelatedTools';

const SlugGenerator = () => {
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');

  useEffect(() => {
    // Set meta tags
    document.title = 'Easy URL Slug Generator for Clean, Simple Links';
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 'Create clean, user-friendly URLs in seconds with this easy URL slug generator. Perfect for bloggers, marketers, and beginners.');
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = 'Create clean, user-friendly URLs in seconds with this easy URL slug generator. Perfect for bloggers, marketers, and beginners.';
      document.getElementsByTagName('head')[0].appendChild(meta);
    }

    // Add robots meta tag
    let metaRobots = document.querySelector('meta[name="robots"]');
    if (metaRobots) {
      metaRobots.setAttribute('content', 'index, follow');
    } else {
      metaRobots = document.createElement('meta');
      metaRobots.name = 'robots';
      metaRobots.content = 'index, follow';
      document.getElementsByTagName('head')[0].appendChild(metaRobots);
    }

    // Add canonical link
    let canonicalLink = document.querySelector('link[rel="canonical"]');
    const canonicalUrl = window.location.origin + window.location.pathname;
    if (canonicalLink) {
      canonicalLink.setAttribute('href', canonicalUrl);
    } else {
      canonicalLink = document.createElement('link');
      canonicalLink.rel = 'canonical';
      canonicalLink.href = canonicalUrl;
      document.getElementsByTagName('head')[0].appendChild(canonicalLink);
    }
  }, []);

  const generateSlug = () => {
    if (!title.trim()) {
      setSlug('');
      return;
    }

    const generated = title
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');

    setSlug(generated);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(slug);
  };

  const handleClear = () => {
    setTitle('');
    setSlug('');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <div className="text-5xl sm:text-6xl mb-4">🔗</div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-3">
          Slug Generator
        </h1>

      </div>

      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
          <h2 className="text-xl sm:text-2xl font-bold mb-6 text-[var(--fg)]">Generate URL Slug</h2>

          <div className="mb-6">
            <label htmlFor="title" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
              Enter Title or Text:
            </label>
            <input
              type="text"
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., How to Build a Website in 2025"
              className="w-full px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#667eea] transition-colors"
            />
          </div>

          <div className="flex flex-wrap gap-3 mb-6">
            <button
              onClick={generateSlug}
              className="px-6 py-3 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-xl font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg"
            >
              🔗 Generate Slug
            </button>
            {slug && (
              <>
                <button
                  onClick={handleCopy}
                  className="px-6 py-3 bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)] rounded-xl font-semibold cursor-pointer transition-all hover:bg-[var(--accent)] hover:text-white"
                >
                  📋 Copy
                </button>
                <button
                  onClick={handleClear}
                  className="px-6 py-3 bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)] rounded-xl font-semibold cursor-pointer transition-all hover:bg-[var(--accent)] hover:text-white"
                >
                  🗑️ Clear
                </button>
              </>
            )}
          </div>

          {slug && (
            <div>
              <label className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                Generated Slug:
              </label>
              <div className="p-4 bg-[var(--accent-soft)] border border-[var(--border)] rounded-xl">
                <code className="text-[var(--fg)] font-mono text-sm sm:text-base break-all">{slug}</code>
              </div>
            </div>
          )}
        </div>
        <div className='mt-12'>
          {/* Related Tools */}
          <RelatedTools currentToolHref="/slug-generator" />
        </div>
        {/* Content Sections */}
        <div className="mt-16 space-y-12">
          {/* H1 / Intro */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4 text-[var(--fg)]">
              Slug Generator – Create SEO-Friendly URLs Instantly
            </h2>
            <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed mb-4">
              Creating clean and optimized URLs is essential for higher search rankings and better user experience. A slug generator online helps you instantly create structured, readable, and SEO friendly URLs without manual effort. The SEO Slug Generator is a free and powerful URL optimization tool designed to turn any title or phrase into a clean URL generator output that is ready to publish.
            </p>
            <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
              Whether you are working on blog posts, landing pages, or product descriptions, this SEO URL generator ensures every link follows best practices for search engine visibility.
            </p>
          </section>

          {/* What Is a Slug in SEO? */}
          <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4 text-[var(--fg)]">
              What Is a Slug in SEO?
            </h2>
            <p className="text-base text-[var(--muted)] mb-4 leading-relaxed">
              A slug is the part of a URL that appears after the domain name and identifies a specific page. For example:
            </p>
            <div className="p-4 bg-[var(--accent-soft)] border border-[var(--border)] rounded-xl mb-4">
              <code className="text-[var(--fg)] font-mono text-sm sm:text-base break-all">https://toolkitpro.cloud/slug-generator</code>
            </div>
            <p className="text-base text-[var(--muted)] mb-4">
              Here, “seo-slug-generator” is the slug. An optimized slug improves SEO friendly URLs and helps search engines understand your page topic clearly.
            </p>
            <h3 className="text-xl font-bold mb-3 text-[var(--fg)] mt-6">Key Characteristics of an SEO-Friendly Slug:</h3>
            <ul className="list-disc list-inside space-y-2 text-[var(--muted)] mb-6">
              <li>Short and clear</li>
              <li>Includes primary keywords</li>
              <li>Uses hyphens instead of spaces</li>
              <li>Avoids special characters</li>
              <li>Easy to read and understand</li>
            </ul>
            <p className="text-base text-[var(--muted)] mb-4">
              Proper URL optimization improves click-through rates and strengthens your website’s technical SEO structure.
            </p>
          </div>

          {/* What Is the Slug Generator Tool? */}
          <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4 text-[var(--fg)]">
              What Is the Slug Generator Tool?
            </h2>
            <p className="text-base text-[var(--muted)] mb-4 leading-relaxed">
              The SEO slug generator is an online clean URL generator that automatically converts titles into search-optimized URL structures. This slug generator online tool simplifies URL formatting and eliminates errors that may impact rankings.
            </p>
            <p className="font-semibold text-[var(--fg)] mb-3 mt-6">With this SEO URL generator, you can:</p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              {[
                'Generate clean and optimized URL slugs',
                'Remove special characters automatically',
                'Convert spaces into hyphens',
                'Convert uppercase letters into lowercase',
                'Create SEO friendly URLs instantly'
              ].map((reason, index) => (
                <li key={index} className="flex items-start gap-3 text-[var(--muted)] p-4 bg-[var(--bg)] border border-[var(--border)] rounded-xl">
                  <span className="text-[var(--accent)] text-xl leading-none mt-1">•</span>
                  {reason}
                </li>
              ))}
            </ul>
            <p className="text-base text-[var(--muted)]">
              It ensures consistent permalink formatting across your website.
            </p>
          </div>

          {/* Why Use a Slug Generator Online? */}
          <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-6 text-[var(--fg)]">
              Why Use a Slug Generator Online?
            </h2>
            <p className="text-base text-[var(--muted)] mb-6">
              Creating slugs manually can lead to formatting issues, unnecessary symbols, or inconsistent structure. Using a URL slug generator improves accuracy and saves time. Benefits include:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
              {[
                'Improved SEO performance',
                'Clean URL generator output every time',
                'Consistent URL structure',
                'Better readability for users',
                'Faster content publishing workflow'
              ].map((useCase, index) => (
                <div key={index} className="bg-[var(--bg)] p-4 rounded-xl border border-[var(--border)] hover:border-[var(--accent)] transition-colors">
                  <p className="text-sm font-medium text-[var(--muted)]">{useCase}</p>
                </div>
              ))}
            </div>
            <p className="text-base text-[var(--muted)] mt-6 italic">
              An advanced URL optimization tool increases the chances of ranking higher in search engine results.
            </p>
          </div>

          {/* How to Use the SEO Slug Generator */}
          <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-6 text-[var(--fg)] text-center">
              How to Use the SEO Slug Generator
            </h2>
            <p className="text-base text-[var(--muted)] mb-6 text-center">
              Using the slug generator online tool is simple and efficient:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { step: '1', title: 'Enter', desc: 'Enter your title or keyword phrase' },
                { step: '2', title: 'Generate', desc: 'Click the generate button' },
                { step: '3', title: 'Copy', desc: 'Copy the SEO-friendly slug' },
                { step: '4', title: 'Paste', desc: 'Paste it into your website URL field' }
              ].map((item, index) => (
                <div key={index} className="flex flex-col items-center text-center p-4 bg-[var(--bg)] rounded-xl border border-[var(--border)] shadow-sm">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#667eea] to-[#764ba2] text-white flex items-center justify-center font-bold text-lg mb-4 shadow-md">
                    {item.step}
                  </div>
                  <h4 className="font-semibold text-[var(--fg)] mb-2 text-sm">{item.title}</h4>
                  <p className="text-xs text-[var(--muted)]">{item.desc}</p>
                </div>
              ))}
            </div>
            <p className="text-base text-[var(--muted)] mt-6 text-center italic">
              The tool instantly transforms your text into a structured and optimized URL.
            </p>
          </div>

          {/* Key Features */}
          <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-6 text-[var(--fg)]">
              Key Features of the Clean URL Generator
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                { title: '1. Automatic Formatting', desc: 'Converts text into lowercase and replaces spaces with hyphens' },
                { title: '2. Removes Special Characters', desc: 'Eliminates symbols that can cause URL errors' },
                { title: '3. SEO-Friendly Structure', desc: 'Follows best practices for SEO friendly URLs' },
                { title: '4. Instant Processing', desc: 'Generates optimized slugs without delay' },
                { title: '5. Simple Interface', desc: 'Designed for beginners and professionals' }
              ].map((feature, index) => (
                <div key={index} className="flex gap-4 p-5 bg-[var(--bg)] border border-[var(--border)] rounded-xl hover:border-[var(--accent)] transition-colors">
                  <div className="flex-shrink-0 w-10 h-10 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center font-bold">
                    ✓
                  </div>
                  <div>
                    <h4 className="font-bold text-[var(--fg)] mb-2">{feature.title}</h4>
                    <p className="text-sm text-[var(--muted)] leading-relaxed">{feature.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Who Should Use */}
          <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4 text-[var(--fg)]">
              Who Should Use This URL Slug Generator?
            </h2>
            <p className="text-base text-[var(--muted)] mb-4">
              This SEO URL generator is ideal for:
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[var(--muted)] mb-6">
              {[
                'Bloggers creating optimized article URLs',
                'SEO professionals managing site architecture',
                'Web developers building structured URL paths',
                'Content marketers publishing landing pages',
                'E-commerce store owners optimizing product links'
              ].map((user, index) => (
                <li key={index} className="flex items-center gap-3 bg-[var(--bg)] border border-[var(--border)] p-3 rounded-xl">
                  <span className="text-[var(--accent)] font-bold">»</span>
                  {user}
                </li>
              ))}
            </ul>
            <p className="text-base text-[var(--muted)]">
              It helps maintain a professional and consistent URL structure across all web pages.
            </p>
          </div>

          {/* Slug Generator vs Manual URL Creation */}
          <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-6 text-[var(--fg)] text-center">
              Slug Generator vs Manual URL Creation
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-6">
                <p className="text-[var(--muted)] text-sm leading-relaxed mb-4">
                  Manual slug creation increases the risk of formatting errors and inconsistent structures.
                </p>
              </div>
              <div className="bg-[var(--bg)] border border-[var(--success)] rounded-xl p-6">
                <p className="text-[var(--muted)] text-sm leading-relaxed mb-4">
                  A slug generator online tool automatically applies proper URL optimization rules and ensures standardized formatting. Using a clean URL generator saves time and eliminates technical mistakes.
                </p>
              </div>
            </div>
          </div>

          {/* Common Use Cases */}
          <div className="bg-[var(--card-bg)] text-[var(--fg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-6">
              Common Use Cases for an SEO Slug Generator
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
              {[
                'Creating blog post URLs',
                'Optimizing product page links',
                'Improving website internal structure',
                'Building SEO-friendly landing pages',
                'Maintaining consistent permalink formats'
              ].map((useCase, index) => (
                <div key={index} className="bg-[var(--bg)] p-4 rounded-xl border border-[var(--border)] hover:border-[var(--accent)] transition-colors">
                  <p className="text-sm font-medium">{useCase}</p>
                </div>
              ))}
            </div>
            <p className="text-base text-[var(--muted)]">
              This URL optimization tool strengthens your overall technical SEO strategy.
            </p>
          </div>

          {/* Benefits of Using an SEO URL Generator */}
          <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-6 text-[var(--fg)]">
              Benefits of Using an SEO URL Generator
            </h2>
            <div className="flex flex-wrap gap-3 mb-6">
              {[
                'Saves time during publishing',
                'Improves search visibility',
                'Ensures SEO friendly URLs',
                'Prevents formatting errors',
                'Accessible on all devices'
              ].map((benefit, index) => (
                <span key={index} className="inline-block px-4 py-2 bg-[var(--accent-soft)] text-[var(--accent)] rounded-full text-sm font-medium border border-[var(--accent)]/20">
                  {benefit}
                </span>
              ))}
            </div>
            <p className="text-base text-[var(--muted)]">
              You can generate optimized slugs anytime using this reliable slug generator online solution.
            </p>
          </div>

          {/* FAQ Section */}
          <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-6 text-[var(--fg)]">
              Frequently Asked Questions
            </h2>
            <div className="space-y-6">
              {[
                {
                  q: 'Why are slugs important for SEO?',
                  a: 'Slugs help search engines understand your content topic and improve ranking potential through proper URL optimization.'
                },
                {
                  q: 'Should I include keywords in the slug?',
                  a: 'Yes, including primary keywords improves search visibility and strengthens SEO friendly URLs.'
                },
                {
                  q: 'Should slugs be short or long?',
                  a: 'Short and descriptive slugs perform better in search results.'
                },
                {
                  q: 'Is this SEO slug generator free?',
                  a: 'Yes, this clean URL generator is completely free to use.'
                }
              ].map((faq, index) => (
                <div key={index} className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 hover:border-[var(--accent)] transition-colors">
                  <h3 className="text-lg font-bold text-[var(--fg)] mb-2 flex items-start gap-2">
                    <span className="text-[var(--accent)]">Q:</span> {faq.q}
                  </h3>
                  <p className="text-[var(--muted)] text-base flex items-start gap-2">
                    <span className="font-bold">A:</span> {faq.a}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Conclusion / CTA */}
          <div className="bg-gradient-to-br from-[var(--card-bg)] to-[var(--accent-soft)] border border-[var(--border)] rounded-xl p-8 sm:p-10 shadow-xl text-center">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4 text-[var(--fg)]">
              Conclusion
            </h2>
            <p className="text-base sm:text-lg text-[var(--muted)] max-w-3xl mx-auto mb-8 leading-relaxed">
              The Slug Generator is a powerful and efficient SEO URL generator designed to create clean, optimized, and SEO friendly URLs within seconds. Whether you are a blogger, developer, or digital marketer, this slug generator online tool ensures accurate URL optimization and professional website structure every time.
            </p>
            <button
              onClick={() => {
                window.scrollTo({ top: 0, behavior: 'smooth' });
                const titleInput = document.getElementById('title');
                if (titleInput) titleInput.focus();
              }}
              className="px-8 py-4 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-xl font-bold text-lg hover:-translate-y-1 hover:shadow-xl transition-all"
            >
              Start Generating Slugs Now
            </button>
          </div>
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

export default SlugGenerator;

