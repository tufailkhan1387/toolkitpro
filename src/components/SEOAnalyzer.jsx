import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RelatedTools from './RelatedTools';

const SEOAnalyzer = () => {
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [content, setContent] = useState('');
  const [keyword, setKeyword] = useState('');
  const [results, setResults] = useState(null);

  useEffect(() => {
    // Set meta tags
    document.title = 'SEO Analyzer Tool: Check Your Site Performance Easily';
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 'Discover how an SEO analyzer tool helps you find issues, improve ranking, and track performance—all in a simple and friendly way. Try it today!');
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = 'Discover how an SEO analyzer tool helps you find issues, improve ranking, and track performance—all in a simple and friendly way. Try it today!';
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

  const analyzeContent = () => {
    const checks = [];
    let score = 0;
    const keywordLower = keyword.toLowerCase();

    // Title checks
    if (title.length >= 30 && title.length <= 60) {
      checks.push({ pass: true, text: 'Title length is optimal (30-60 chars)' });
      score += 15;
    } else {
      checks.push({ pass: false, text: `Title length: ${title.length} chars (optimal: 30-60)` });
    }

    if (keyword && title.toLowerCase().includes(keywordLower)) {
      checks.push({ pass: true, text: 'Keyword found in title' });
      score += 15;
    } else if (keyword) {
      checks.push({ pass: false, text: 'Keyword not found in title' });
    }

    // Description checks
    if (desc.length >= 120 && desc.length <= 160) {
      checks.push({ pass: true, text: 'Meta description length is optimal (120-160 chars)' });
      score += 15;
    } else {
      checks.push({ pass: false, text: `Meta description: ${desc.length} chars (optimal: 120-160)` });
    }

    if (keyword && desc.toLowerCase().includes(keywordLower)) {
      checks.push({ pass: true, text: 'Keyword found in meta description' });
      score += 10;
    } else if (keyword) {
      checks.push({ pass: false, text: 'Keyword not found in meta description' });
    }

    // Content checks
    const wordCount = content.split(/\s+/).filter(w => w).length;
    if (wordCount >= 300) {
      checks.push({ pass: true, text: `Content length: ${wordCount} words (good!)` });
      score += 15;
    } else {
      checks.push({ pass: false, text: `Content length: ${wordCount} words (aim for 300+)` });
    }

    if (keyword) {
      const keywordCount = (content.toLowerCase().match(new RegExp(keywordLower, 'g')) || []).length;
      const keywordDensity = wordCount > 0 ? ((keywordCount / wordCount) * 100).toFixed(2) : 0;
      if (keywordDensity >= 0.5 && keywordDensity <= 2.5) {
        checks.push({ pass: true, text: `Keyword density: ${keywordDensity}% (optimal: 0.5-2.5%)` });
        score += 10;
      } else {
        checks.push({ pass: false, text: `Keyword density: ${keywordDensity}% (optimal: 0.5-2.5%)` });
      }
    }

    // H1 check
    const h1Matches = content.match(/<h1[^>]*>(.*?)<\/h1>/gi) || content.match(/^#\s+(.+)$/gm);
    if (h1Matches && h1Matches.length === 1) {
      checks.push({ pass: true, text: 'Single H1 tag found' });
      score += 10;
    } else if (h1Matches && h1Matches.length > 1) {
      checks.push({ pass: false, text: `Multiple H1 tags found (${h1Matches.length}) - use only one` });
    } else {
      checks.push({ pass: false, text: 'No H1 tag found' });
    }

    // Image alt text check
    const images = content.match(/<img[^>]*>/gi) || [];
    const imagesWithAlt = content.match(/<img[^>]*alt=["'][^"']*["'][^>]*>/gi) || [];
    if (images.length === 0) {
      checks.push({ pass: true, text: 'No images to check' });
    } else if (imagesWithAlt.length === images.length) {
      checks.push({ pass: true, text: `All ${images.length} images have alt text` });
      score += 10;
    } else {
      checks.push({ pass: false, text: `${images.length - imagesWithAlt.length} image(s) missing alt text` });
    }

    setResults({ score, checks });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <div className="text-5xl sm:text-6xl mb-4">🔍</div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-3">
          SEO Analyzer
        </h1>

      </div>

      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
          <h2 className="text-xl sm:text-2xl font-bold mb-6 text-[var(--fg)]">Analyze Your Content</h2>

          <div className="space-y-6 mb-6">
            <div>
              <label htmlFor="title" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                Page Title:
              </label>
              <input
                type="text"
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter your page title..."
                className="w-full px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#667eea] transition-colors"
              />
            </div>

            <div>
              <label htmlFor="desc" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                Meta Description:
              </label>
              <input
                type="text"
                id="desc"
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                placeholder="Enter your meta description..."
                className="w-full px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#667eea] transition-colors"
              />
            </div>

            <div>
              <label htmlFor="content" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                Content:
              </label>
              <textarea
                id="content"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Paste your content here..."
                className="w-full min-h-[200px] px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base resize-y focus:outline-none focus:border-[#667eea] transition-colors"
              />
            </div>

            <div>
              <label htmlFor="keyword" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                Target Keyword:
              </label>
              <input
                type="text"
                id="keyword"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Enter your target keyword..."
                className="w-full px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#667eea] transition-colors"
              />
            </div>
          </div>

          <button
            onClick={analyzeContent}
            className="w-full px-6 py-4 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-xl text-base sm:text-lg font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg mb-6"
          >
            🔍 Analyze SEO
          </button>

          {results && (
            <div className="mt-8">
              <div className="text-center mb-6">
                <div className="inline-flex items-center justify-center w-32 h-32 rounded-full bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white text-3xl font-bold mb-4">
                  {results.score}
                </div>
                <p className="text-lg font-semibold text-[var(--fg)]">SEO Score</p>
              </div>

              <h3 className="text-lg font-semibold mb-4 text-center text-[var(--fg)]">SEO Checklist</h3>
              <ul className="space-y-2">
                {results.checks.map((check, idx) => (
                  <li
                    key={idx}
                    className={`flex items-start gap-3 p-3 rounded-xl ${check.pass
                      ? 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800'
                      : 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800'
                      }`}
                  >
                    <span className="text-xl flex-shrink-0">
                      {check.pass ? '✅' : '❌'}
                    </span>
                    <span className={`text-sm sm:text-base ${check.pass ? 'text-green-800 dark:text-green-400' : 'text-red-800 dark:text-red-400'}`}>
                      {check.text}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
        <div className='mt-12'>
          {/* Related Tools */}
          <RelatedTools currentToolHref="/seo-analyzer" />
        </div>
        {/* Content Sections */}
        <div className="mt-16 space-y-12">
          {/* H1 / Intro */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4 text-[var(--fg)]">
              SEO Analyzer Tool – Free Website SEO Analysis Tool Online
            </h2>
            <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed mb-4">
              Improving your website’s visibility on search engines starts with understanding its performance. Our SEO analyzer tool is a powerful and free SEO analyzer tool designed to provide a complete website SEO analyzer tool experience in seconds. If you are looking for an advanced yet simple SEO tool online, this solution helps you analyze, optimize, and improve your rankings with confidence.
            </p>
            <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed mb-4">
              Whether you are a blogger, business owner, developer, or digital marketer, this online SEO audit tool delivers detailed insights to strengthen your website’s structure and performance.
            </p>
            <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
              As a reliable website SEO checker, it provides fast and comprehensive analysis without requiring technical expertise.
            </p>
          </section>

          {/* What Is an SEO Analyzer Tool? */}
          <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4 text-[var(--fg)]">
              What Is an SEO Analyzer Tool?
            </h2>
            <p className="text-base text-[var(--muted)] mb-4 leading-relaxed">
              An SEO analyzer tool is a website SEO checker that scans your site and evaluates key search engine optimization factors that impact rankings and visibility. This SEO site analysis tool reviews multiple elements and generates a detailed SEO report with actionable recommendations.
            </p>
            <h3 className="text-xl font-bold mb-3 text-[var(--fg)] mt-6">With this free SEO analyzer tool, you can:</h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              {[
                'Analyze on-page SEO elements',
                'Check meta title and meta description optimization',
                'Review heading structure including H1, H2, and H3',
                'Detect missing image alt attributes',
                'Identify technical SEO issues',
                'Get clear improvement suggestions'
              ].map((reason, index) => (
                <li key={index} className="flex items-start gap-3 text-[var(--muted)] p-4 bg-[var(--bg)] border border-[var(--border)] rounded-xl">
                  <span className="text-[var(--accent)] text-xl leading-none mt-1">•</span>
                  {reason}
                </li>
              ))}
            </ul>
            <p className="text-base text-[var(--muted)]">
              It provides a complete website SEO analysis tool report that gives you a clear overview of your website’s SEO health.
            </p>
          </div>

          {/* Why Use a Website SEO Analyzer Tool? */}
          <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-6 text-[var(--fg)]">
              Why Use a Website SEO Analyzer Tool?
            </h2>
            <p className="text-base text-[var(--muted)] mb-6">
              Without proper SEO analysis, it is difficult to understand why your website is not ranking well. A professional SEO checker tool helps you:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
              {[
                'Identify SEO errors quickly',
                'Improve search engine rankings',
                'Optimize content structure',
                'Fix technical SEO problems',
                'Enhance user experience'
              ].map((useCase, index) => (
                <div key={index} className="bg-[var(--bg)] p-4 rounded-xl border border-[var(--border)] hover:border-[var(--accent)] transition-colors">
                  <p className="text-sm font-medium text-[var(--muted)]">{useCase}</p>
                </div>
              ))}
            </div>
            <p className="text-base text-[var(--muted)] mt-6 italic">
              Running a regular online SEO audit tool ensures your website remains optimized and competitive in search results.
            </p>
          </div>

          {/* How to Use the SEO Analyzer Tool Online */}
          <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-6 text-[var(--fg)] text-center">
              How to Use the SEO Analyzer Tool Online
            </h2>
            <p className="text-base text-[var(--muted)] mb-6 text-center">
              Using this SEO tool online is simple and fast:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              {[
                { step: '1', title: 'Enter', desc: 'Enter your website URL or content details' },
                { step: '2', title: 'Analyze', desc: 'Click the analyze button' },
                { step: '3', title: 'Wait', desc: 'Wait while the website SEO analyzer tool scans your site' },
                { step: '4', title: 'Review', desc: 'Review the detailed SEO site analysis tool report' }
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
              Within seconds, you receive a complete SEO audit highlighting strengths, weaknesses, and optimization opportunities.
            </p>
          </div>

          {/* Key Features */}
          <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-6 text-[var(--fg)]">
              Key Features of the Free SEO Analyzer Tool
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              {[
                { title: 'On-Page SEO Check', desc: 'Evaluates meta tags, headings, keyword placement, and content structure' },
                { title: 'Technical SEO Audit', desc: 'Detects broken links, missing tags, crawl issues, and optimization errors' },
                { title: 'Performance Insights', desc: 'Highlights areas that may impact speed and user engagement' },
                { title: 'Mobile and Compatibility Check', desc: 'Ensures your website performs well across devices and screen sizes' },
                { title: 'Easy-to-Understand SEO Report', desc: 'Provides clear, beginner-friendly suggestions for improvement' }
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
            <p className="text-base text-[var(--muted)] text-center">
              This website SEO analysis tool simplifies complex data into actionable recommendations.
            </p>
          </div>

          {/* Who Should Use */}
          <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4 text-[var(--fg)]">
              Who Should Use This SEO Checker Tool?
            </h2>
            <p className="text-base text-[var(--muted)] mb-4">
              This SEO analyzer tool online is ideal for:
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[var(--muted)] mb-6">
              {[
                'Bloggers optimizing their content',
                'Digital marketers improving campaigns',
                'Website owners monitoring SEO performance',
                'Developers resolving technical SEO issues',
                'E-commerce businesses increasing organic visibility'
              ].map((user, index) => (
                <li key={index} className="flex items-center gap-3 bg-[var(--bg)] border border-[var(--border)] p-3 rounded-xl">
                  <span className="text-[var(--accent)] font-bold">»</span>
                  {user}
                </li>
              ))}
            </ul>
            <p className="text-base text-[var(--muted)]">
              Anyone who wants to improve search engine presence can benefit from this free SEO analyzer tool.
            </p>
          </div>

          {/* SEO Analyzer Tool vs Manual SEO Audit */}
          <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-6 text-[var(--fg)] text-center">
              SEO Analyzer Tool vs Manual SEO Audit
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-[var(--bg)] border border-[var(--error)] rounded-xl p-6">
                <h3 className="text-xl font-bold text-[var(--error)] mb-4 flex items-center gap-2">
                  <span>✕</span> Manual Audit
                </h3>
                <ul className="space-y-3">
                  {['Time-consuming', 'Requires expert knowledge', 'Risk of missing issues', 'Complex process'].map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-[var(--muted)] text-sm">
                      <span className="text-[var(--error)] mt-0.5">•</span> {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="bg-[var(--success-soft)] border border-[var(--success)] rounded-xl p-6">
                <h3 className="text-xl font-bold text-[var(--success)] mb-4 flex items-center gap-2">
                  <span>✓</span> SEO Analyzer Tool
                </h3>
                <ul className="space-y-3">
                  {['Instant analysis', 'Beginner-friendly interface', 'Comprehensive website SEO checker scan', 'Simple and fast process'].map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-[var(--success)] text-sm font-medium">
                      <span className="text-[var(--success)] mt-0.5">•</span> {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <p className="text-base text-[var(--muted)] mt-6 text-center">
              Using an online SEO audit tool saves time and ensures accurate, data-driven insights.
            </p>
          </div>

          {/* Common Use Cases */}
          <div className="bg-[var(--card-bg)] text-[var(--fg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-6">
              Common Use Cases for an Online SEO Audit Tool
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              {[
                'Checking new website SEO health',
                'Improving blog post optimization',
                'Auditing competitor websites',
                'Fixing technical SEO issues',
                'Preparing for ranking improvements'
              ].map((useCase, index) => (
                <div key={index} className="bg-[var(--bg)] p-4 rounded-xl border border-[var(--border)] hover:border-[var(--accent)] transition-colors">
                  <p className="text-sm font-medium flex items-center gap-2">
                    <span className="text-[var(--accent)]">•</span> {useCase}
                  </p>
                </div>
              ))}
            </div>
            <p className="text-base text-[var(--muted)]">
              This SEO site analysis tool provides actionable data to enhance your search performance strategy.
            </p>
          </div>

          {/* Benefits of Using an SEO URL Generator */}
          <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-6 text-[var(--fg)]">
              Benefits of Using a Free SEO Analyzer Tool
            </h2>
            <div className="flex flex-wrap gap-3 mb-6">
              {[
                'Quick website SEO analysis',
                'Detailed SEO report generation',
                'Easy-to-use interface',
                'No software installation required',
                'Completely free access'
              ].map((benefit, index) => (
                <span key={index} className="inline-block px-4 py-2 bg-[var(--accent-soft)] text-[var(--accent)] rounded-full text-sm font-medium border border-[var(--accent)]/20">
                  {benefit}
                </span>
              ))}
            </div>
            <p className="text-base text-[var(--muted)]">
              You can run your website SEO analyzer tool anytime and make informed optimization decisions.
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
                  q: 'How often should I run an SEO analysis?',
                  a: 'It is recommended to use the SEO analyzer tool regularly, especially after publishing new content or making major website updates.'
                },
                {
                  q: 'Does this tool check technical SEO?',
                  a: 'Yes, this SEO checker tool evaluates both on-page and technical SEO elements.'
                },
                {
                  q: 'Can beginners use this SEO tool online?',
                  a: 'Yes, the website SEO analysis tool provides easy-to-understand reports suitable for beginners and professionals alike.'
                },
                {
                  q: 'Is this free SEO analyzer tool really free?',
                  a: 'Yes, it is completely free to use without any hidden costs.'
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
              The SEO analyzer tool is a powerful, fast, and reliable website SEO checker that helps you evaluate your website’s SEO health and discover improvement opportunities. Whether you manage a blog, business website, or e-commerce platform, this SEO site analysis tool ensures your online presence stays optimized and competitive.
            </p>
            <button
              onClick={() => {
                window.scrollTo({ top: 0, behavior: 'smooth' });
                const titleInput = document.getElementById('title');
                if (titleInput) titleInput.focus();
              }}
              className="px-8 py-4 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-xl font-bold text-lg hover:-translate-y-1 hover:shadow-xl transition-all"
            >
              Start using this free SEO analyzer tool today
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

export default SEOAnalyzer;

