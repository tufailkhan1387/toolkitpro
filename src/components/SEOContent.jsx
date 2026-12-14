import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RelatedTools from './RelatedTools';
import { useToolFaqs } from '../hooks/useToolFaqs';

// Shown unless the FAQs are edited in the admin panel (Admin → FAQs).
const DEFAULT_FAQS = [
  { q: 'Does this tool guarantee higher rankings?', a: 'It improves content optimization, but rankings also depend on competition, backlinks, and overall SEO strategy.' },
  { q: 'Can I edit the generated content?', a: 'Yes, you can fully customize and refine the content before publishing.' },
  { q: 'Is the content plagiarism-free?', a: 'The AI SEO content generator creates unique content, but reviewing before publishing is always recommended.' },
  { q: 'Is this tool free?', a: 'Yes, this is a completely free SEO content generator available online.' }
];

const SEOContent = () => {
  const faqs = useToolFaqs('/seo-content', DEFAULT_FAQS);
  const [topic, setTopic] = useState('');
  const [keyword, setKeyword] = useState('');
  const [contentType, setContentType] = useState('blog');
  const [results, setResults] = useState(null);

  useEffect(() => {
    // Set meta tags
    document.title = 'SEO Content Generator – Create Optimized Content That Ranks';
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 'Use our AI SEO content generator to create search-engine-optimized blog posts, landing pages, and website copy quickly. Free SEO writing assistant for content creators.');
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = 'Use our AI SEO content generator to create search-engine-optimized blog posts, landing pages, and website copy quickly. Free SEO writing assistant for content creators.';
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

  const generateContent = () => {
    const topicVal = topic || 'Your Topic';
    const keywordVal = keyword || 'keyword';

    const titleTemplates = {
      blog: [
        `${topicVal} | Complete Guide ${new Date().getFullYear()}`,
        `${topicVal}: Tips, Tricks & Expert Advice`,
        `The Ultimate Guide to ${topicVal}`
      ],
      product: [
        `${topicVal} - Buy Online | Best Prices`,
        `Shop ${topicVal} | Free Shipping Available`,
        `${topicVal} - Top Rated & Reviewed`
      ],
      service: [
        `${topicVal} Services | Professional & Reliable`,
        `Expert ${topicVal} - Get Started Today`,
        `${topicVal} Solutions for Your Needs`
      ],
      landing: [
        `${topicVal} - Transform Your Results Today`,
        `Discover ${topicVal} | Limited Time Offer`,
        `${topicVal}: Start Your Journey Now`
      ]
    };

    const descTemplates = {
      blog: `Discover everything you need to know about ${topicVal.toLowerCase()}. Our comprehensive guide covers ${keywordVal}, tips, and expert advice to help you succeed.`,
      product: `Shop the best ${topicVal.toLowerCase()} at unbeatable prices. Find top-rated ${keywordVal} with free shipping and hassle-free returns. Order now!`,
      service: `Looking for professional ${topicVal.toLowerCase()} services? Our experts provide reliable ${keywordVal} solutions tailored to your needs. Contact us today!`,
      landing: `Ready to transform your ${keywordVal}? Discover how ${topicVal.toLowerCase()} can help you achieve your goals. Get started with our proven solutions today!`
    };

    const headingsTemplates = {
      blog: `H1: ${topicVal}\nH2: What is ${keywordVal}?\nH2: Benefits of ${topicVal}\nH2: How to Get Started\nH2: Tips & Best Practices\nH2: Common Mistakes to Avoid\nH2: Frequently Asked Questions`,
      product: `H1: ${topicVal}\nH2: Product Features\nH2: Specifications\nH2: Customer Reviews\nH2: How to Use\nH2: Shipping & Returns\nH2: Related Products`,
      service: `H1: ${topicVal} Services\nH2: Our Services\nH2: Why Choose Us\nH2: Our Process\nH2: Pricing\nH2: Client Testimonials\nH2: Contact Us`,
      landing: `H1: ${topicVal}\nH2: The Problem\nH2: Our Solution\nH2: Key Benefits\nH2: How It Works\nH2: Testimonials\nH2: Get Started Now`
    };

    const selectedTitle = titleTemplates[contentType][Math.floor(Math.random() * titleTemplates[contentType].length)];
    const selectedDesc = descTemplates[contentType];
    const metaTags = `<title>${selectedTitle}</title>\n<meta name="description" content="${selectedDesc}">\n<meta name="keywords" content="${keywordVal}, ${topicVal.toLowerCase()}">`;
    const headings = headingsTemplates[contentType];

    setResults({
      metaTitle: selectedTitle,
      metaDesc: selectedDesc,
      metaTags,
      headings
    });
  };

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <div className="text-5xl sm:text-6xl mb-4">🚀</div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-3">
          SEO Content Generator
        </h1>
      </div>

      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
          <h2 className="text-xl sm:text-2xl font-bold mb-6 text-[var(--fg)]">Create Optimized Content That Ranks</h2>

          <div className="space-y-6 mb-8">
            <div>
              <label htmlFor="topic" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                Topic / Page Subject:
              </label>
              <input
                type="text"
                id="topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g., Best Running Shoes for Beginners"
                className="w-full px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#667eea] transition-colors"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label htmlFor="keyword" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                  Primary Keyword:
                </label>
                <input
                  type="text"
                  id="keyword"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="e.g., running shoes"
                  className="w-full px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#667eea] transition-colors"
                />
              </div>

              <div>
                <label htmlFor="contentType" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                  Content Type:
                </label>
                <select
                  id="contentType"
                  value={contentType}
                  onChange={(e) => setContentType(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#667eea] transition-colors"
                >
                  <option value="blog">Blog Post</option>
                  <option value="product">Product Page</option>
                  <option value="service">Service Page</option>
                  <option value="landing">Landing Page</option>
                </select>
              </div>
            </div>
          </div>

          <button
            onClick={generateContent}
            className="w-full px-8 py-5 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-xl text-lg sm:text-xl font-bold cursor-pointer transition-all hover:-translate-y-1 hover:shadow-2xl active:scale-[0.98] mb-8"
          >
            🔥 Generate SEO Optimized Content
          </button>

          {results && (
            <div className="space-y-8 animate-fade-in">
              <div className="bg-[var(--bg)] border-2 border-[var(--border)] rounded-2xl p-6 shadow-inner relative group">
                <div className="flex justify-between items-center mb-4">
                  <h4 className="font-bold text-[var(--fg)] uppercase tracking-wider text-xs opacity-60">SEO Meta Tags</h4>
                  <button
                    onClick={() => handleCopy(results.metaTags)}
                    className="px-4 py-2 bg-[var(--accent)] text-white rounded-xl text-sm font-bold shadow-md hover:scale-105 active:scale-95 transition-all"
                  >
                    Copy Tags
                  </button>
                </div>
                <pre className="text-[var(--fg)] text-xs sm:text-sm font-mono p-4 bg-black/5 rounded-xl border border-[var(--border)] overflow-x-auto whitespace-pre-wrap">
                  {results.metaTags}
                </pre>
              </div>

              <div className="grid grid-cols-1 gap-6">
                <div className="p-6 bg-[var(--accent-soft)] border border-[var(--border)] rounded-2xl">
                  <div className="flex justify-between items-center mb-4">
                    <h4 className="font-bold text-[var(--fg)] flex items-center gap-2">
                      <span>📌</span> Suggested Headings
                    </h4>
                    <button
                      onClick={() => handleCopy(results.headings)}
                      className="px-4 py-2 bg-[var(--fg)] text-[var(--bg)] rounded-xl text-xs font-bold hover:opacity-80 transition-all"
                    >
                      Copy Structure
                    </button>
                  </div>
                  <div className="text-[var(--fg)] text-sm sm:text-base whitespace-pre-wrap leading-loose font-medium opacity-90">
                    {results.headings}
                  </div>
                </div>

                <div className="p-6 bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl shadow-sm">
                  <div className="flex justify-between items-center mb-4">
                    <h4 className="font-bold text-[var(--fg)] flex items-center gap-2">
                      <span>📝</span> Meta Description
                    </h4>
                    <button
                      onClick={() => handleCopy(results.metaDesc)}
                      className="px-4 py-2 bg-[var(--accent)] text-white rounded-xl text-xs font-bold hover:scale-105 transition-all"
                    >
                      Copy Desc
                    </button>
                  </div>
                  <p className="text-[var(--muted)] text-sm sm:text-base leading-relaxed">
                    {results.metaDesc}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className='mt-12'>
          {/* Related Tools */}
          <RelatedTools currentToolHref="/seo-content" />
        </div>

        {/* Content Sections */}
        <div className="mt-16 space-y-12">
          {/* H1 Intro */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-10 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">
              SEO Content Generator – Create Optimized Content That Ranks
            </h2>
            <div className="space-y-4">
              <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                Creating high-quality content that ranks on search engines takes time, research, and proper keyword optimization. Our SEO content generator is a powerful AI SEO content generator designed to help you create search-engine-optimized content quickly and efficiently.
              </p>
              <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                Whether you need blog posts, landing pages, product descriptions, or full website copy, this advanced SEO writing assistant ensures your content is structured, keyword-rich, and optimized for better rankings. If you are looking for a fast and reliable free SEO content generator, this tool provides a smart and effective solution for modern content creators.
              </p>
            </div>
          </section>

          {/* What is an SEO Content Generator? */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-10 shadow-lg px-4 sm:px-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6 text-[#764ba2]">What is an SEO Content Generator?</h2>
            <p className="text-[var(--muted)] text-base leading-relaxed mb-8">
              An SEO content generator is an intelligent SEO text generator that creates optimized content based on your targeted keywords and search intent. This tool functions as an SEO article generator and SEO blog generator, helping you produce high-quality content while maintaining proper on-page SEO structure.
            </p>
            <h4 className="font-black text-[var(--fg)] mb-6 uppercase tracking-widest text-xs opacity-50 italic">With this tool, you can:</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                'Generate SEO-friendly blog posts',
                'Create keyword-optimized website content',
                'Improve on-page SEO structure',
                'Maintain proper heading hierarchy (H1, H2, H3)',
                'Produce readable and engaging content'
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 p-4 bg-[var(--bg)] border border-[var(--border)] rounded-xl shadow-sm hover:border-[var(--accent)] transition-colors">
                  <span className="w-2 h-2 rounded-full bg-[var(--accent)]"></span>
                  <span className="text-sm font-bold opacity-80">{item}</span>
                </div>
              ))}
            </div>
            <p className="mt-8 text-[var(--muted)] border-l-4 border-purple-500 pl-6 text-sm font-medium">
              It helps you save time while following SEO best practices and improving your website’s visibility in search engine results.
            </p>
          </section>

          {/* Why Use an SEO Writing Assistant? */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-10 shadow-lg px-4 sm:px-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6 text-indigo-500">Why Use an SEO Writing Assistant?</h2>
            <p className="text-[var(--muted)] text-base leading-relaxed mb-8">
              Writing SEO content manually requires keyword research, structured formatting, readability improvements, and meta optimization. A professional SEO writing assistant simplifies this entire process. Using this SEO content generator helps you:
            </p>
            <div className="flex flex-wrap gap-4">
              {[
                'Save time on research and structuring',
                'Improve search engine rankings',
                'Maintain natural keyword density',
                'Create well-structured content automatically',
                'Generate content ideas instantly'
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-2 p-3 bg-indigo-500/5 border border-indigo-500/10 rounded-xl text-sm font-bold text-[var(--fg)] shadow-sm">
                  <span className="text-indigo-500">✨</span> {item}
                </div>
              ))}
            </div>
            <p className="mt-8 text-[var(--muted)] italic p-4 bg-black/5 rounded-xl text-center font-bold uppercase tracking-tighter">
              "Instead of spending hours formatting and optimizing, you can create high-quality SEO articles in minutes."
            </p>
          </section>

          {/* How to Use */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-10 shadow-lg px-4 sm:px-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-10 text-center">How to Use the AI SEO Content Generator?</h2>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-6 relative">
              {[
                { s: 'Enter Keyword', d: 'Input your topic or target keyword.' },
                { s: 'Select Type', d: 'Choose blog, landing page, etc.' },
                { s: 'Generate', d: 'One click to build structure.' },
                { s: 'Review/Edit', d: 'Finalize and publish your content.' }
              ].map((step, i) => (
                <div key={i} className="flex flex-col items-center text-center group">
                  <div className="w-14 h-14 bg-gradient-to-br from-[#667eea] to-[#764ba2] text-white rounded-2xl flex items-center justify-center font-black text-2xl mb-4 shadow-xl rotate-3 group-hover:rotate-0 transition-transform">
                    {i + 1}
                  </div>
                  <h4 className="font-bold text-sm mb-2">{step.s}</h4>
                  <p className="text-xs opacity-60 leading-relaxed font-medium">{step.d}</p>
                </div>
              ))}
            </div>
            <p className="mt-12 text-center text-[var(--muted)] font-medium leading-relaxed">
              The tool instantly produces optimized content ready for publishing, making it an ideal SEO blog generator for websites of all sizes.
            </p>
          </section>

          {/* Key Features */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-10 shadow-lg px-4 sm:px-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-8">Key Features of the SEO Article Generator</h2>
            <div className="space-y-6">
              {[
                { t: 'Keyword Optimization', d: 'Ensures proper keyword placement throughout the content for improved rankings.' },
                { t: 'Structured Headings', d: 'Automatically formats H1, H2, and H3 headings to improve readability and SEO performance.' },
                { t: 'Readable and Engaging Content', d: 'Creates user-focused, informative, and search-friendly content.' },
                { t: 'Fast Content Creation', d: 'Generate complete articles in minutes instead of hours.' },
                { t: 'Beginner-Friendly Interface', d: 'No advanced SEO knowledge is required to use this free SEO content generator.' }
              ].map((feature, i) => (
                <div key={i} className="flex gap-6 p-6 bg-[var(--bg)] border border-[var(--border)] rounded-2xl border-l-4 border-l-[var(--accent)] hover:bg-[var(--accent-soft)] transition-all">
                  <div className="text-3xl">🔮</div>
                  <div>
                    <h3 className="font-black text-lg mb-1">{feature.t}</h3>
                    <p className="text-sm font-medium opacity-60 leading-relaxed">{feature.d}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Who Should Use */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-10 shadow-lg px-4 sm:px-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-8">Who Should Use This SEO Blog Generator?</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
              {[
                'Bloggers',
                'Content creators',
                'Digital marketers',
                'SEO specialists',
                'Website owners',
                'E-commerce businesses'
              ].map((item, i) => (
                <div key={i} className="p-6 bg-[var(--bg)] border border-[var(--border)] rounded-2xl text-center shadow-lg hover:-translate-y-1 transition-transform">
                  <div className="w-12 h-12 bg-purple-500/10 text-purple-600 rounded-xl flex items-center justify-center mx-auto mb-4 font-black">
                    {i + 1}
                  </div>
                  <p className="font-black text-xs tracking-widest uppercase opacity-80">{item}</p>
                </div>
              ))}
            </div>
            <p className="mt-8 text-[var(--muted)] font-bold text-center italic tracking-tight uppercase opacity-50">
              Anyone looking to improve online visibility and organic traffic can benefit from this powerful SEO text generator.
            </p>
          </section>

          {/* Comparison */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-10 shadow-lg px-4 sm:px-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-8 text-center uppercase tracking-tighter">Generator vs Manual Writing</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="p-8 bg-black/5 rounded-[2.5rem] border border-[var(--border)] group hover:grayscale-0 transition-all grayscale">
                <h4 className="font-black mb-6 uppercase opacity-50 flex items-center gap-2">
                  <span className="w-3 h-3 bg-gray-400 rounded-full"></span> Manual Writing
                </h4>
                <ul className="space-y-4 opacity-70 text-sm font-medium">
                  <li>• Time-consuming research</li>
                  <li>• Requires expert SEO knowledge</li>
                  <li>• Hard to maintain consistency</li>
                  <li>• High risk of formatting errors</li>
                </ul>
              </div>
              <div className="p-8 bg-gradient-to-br from-[var(--accent-soft)] to-transparent rounded-[2.5rem] border-2 border-[var(--accent)] shadow-xl relative overflow-hidden">
                <div className="absolute -right-4 -top-4 w-24 h-24 bg-[var(--accent)] opacity-10 rounded-full blur-2xl"></div>
                <h4 className="font-black mb-6 uppercase text-[var(--accent)] flex items-center gap-2">
                  <span className="w-3 h-3 bg-[var(--accent)] rounded-full animate-pulse"></span> AI SEO Generator
                </h4>
                <ul className="space-y-4 text-[var(--fg)] text-sm font-bold">
                  <li>🔥 Automates keyword placement</li>
                  <li>🔥 Instant structured headings</li>
                  <li>🔥 Faster content production</li>
                  <li>🔥 Consistency across pages</li>
                </ul>
              </div>
            </div>
          </section>

          {/* FAQ */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-10 shadow-lg px-4 sm:px-12">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[var(--fg)] mb-10 text-center uppercase tracking-tighter">Frequently Asked Questions (FAQs)</h2>
            <div className="space-y-4">
              {faqs.map((faq, i) => (
                <div key={i} className="p-6 bg-[var(--bg)] border border-[var(--border)] rounded-2xl hover:border-[var(--accent)] transition-all group">
                  <h3 className="font-black text-lg mb-3 tracking-tight group-hover:text-[var(--accent)] flex items-center gap-3">
                    <span className="text-[var(--accent)]">Q.</span> {faq.q}
                  </h3>
                  <div className="pl-6 text-[var(--muted)] leading-relaxed border-l-2 border-[var(--border)] font-medium text-sm">
                    {faq.a}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Conclusion */}
          <section className="bg-gradient-to-br from-[#667eea] to-[#764ba2] rounded-[3rem] p-10 sm:p-16 shadow-2xl text-center text-white relative overflow-hidden border-4 border-white/10">
            <div className="relative z-10">
              <h2 className="text-3xl sm:text-5xl font-black mb-8 tracking-tighter">Conclusion</h2>
              <p className="text-lg sm:text-2xl opacity-90 leading-relaxed max-w-[900px] mx-auto font-bold uppercase tracking-tight italic">
                "The SEO Content Generator is an advanced SEO writing assistant, SEO article generator, and SEO blog generator combined into one powerful platform."
              </p>
              <p className="mt-8 text-sm sm:text-base opacity-75 max-w-[800px] mx-auto font-medium leading-relaxed">
                It helps you create optimized, structured, and search-engine-friendly content in minutes. Whether you manage a blog, business website, or online store, this AI SEO content generator simplifies content creation while improving your SEO performance and organic growth.
              </p>
            </div>
          </section>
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

export default SEOContent;

