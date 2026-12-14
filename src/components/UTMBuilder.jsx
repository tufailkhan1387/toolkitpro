import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RelatedTools from './RelatedTools';
import { useToolFaqs } from '../hooks/useToolFaqs';

// Shown unless the FAQs are edited in the admin panel (Admin → FAQs).
const DEFAULT_FAQS = [
  { q: 'Do UTM parameters affect SEO?', a: 'No, UTM parameters are used for tracking purposes and do not directly impact search engine rankings.' },
  { q: 'Can I use UTM links on social media?', a: 'Yes, UTM links are commonly used to track social media campaigns and paid advertisements.' },
  { q: 'Do I need Google Analytics to use UTM links?', a: 'You need an analytics platform such as Google Analytics to properly track and analyze campaign data.' },
  { q: 'Is this UTM builder free?', a: 'Yes, this UTM generator tool is completely free to use.' }
];

const UTMBuilder = () => {
  const faqs = useToolFaqs('/utm-builder', DEFAULT_FAQS);
  const [baseUrl, setBaseUrl] = useState('');
  const [utmSource, setUtmSource] = useState('');
  const [utmMedium, setUtmMedium] = useState('');
  const [utmCampaign, setUtmCampaign] = useState('');
  const [utmTerm, setUtmTerm] = useState('');
  const [utmContent, setUtmContent] = useState('');
  const [generatedUrl, setGeneratedUrl] = useState('');

  useEffect(() => {
    // Set meta tags
    document.title = 'UTM Builder Tool – Create Trackable Campaign URLs Easily';
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 'Create trackable campaign URLs in seconds with our free UTM builder tool. Properly structure parameters for better analytics reporting and campaign tracking.');
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = 'Create trackable campaign URLs in seconds with our free UTM builder tool. Properly structure parameters for better analytics reporting and campaign tracking.';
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

  useEffect(() => {
    buildUrl();
  }, [baseUrl, utmSource, utmMedium, utmCampaign, utmTerm, utmContent]);

  const buildUrl = () => {
    if (!baseUrl || !utmSource || !utmMedium || !utmCampaign) {
      setGeneratedUrl('');
      return;
    }

    let url = baseUrl;
    url += baseUrl.includes('?') ? '&' : '?';
    url += 'utm_source=' + encodeURIComponent(utmSource);
    url += '&utm_medium=' + encodeURIComponent(utmMedium);
    url += '&utm_campaign=' + encodeURIComponent(utmCampaign);
    if (utmTerm) url += '&utm_term=' + encodeURIComponent(utmTerm);
    if (utmContent) url += '&utm_content=' + encodeURIComponent(utmContent);

    setGeneratedUrl(url);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedUrl);
  };

  const handleOpen = () => {
    if (generatedUrl) {
      window.open(generatedUrl, '_blank');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <div className="text-5xl sm:text-6xl mb-4">🔗</div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-3">
          UTM Builder Tool
        </h1>
      </div>

      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
          <h2 className="text-xl sm:text-2xl font-bold mb-6 text-[var(--fg)]">Create Trackable Campaign URLs Easily</h2>

          <div className="space-y-6 mb-6">
            <div>
              <label htmlFor="baseUrl" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                Website URL <span className="text-red-500">*</span>
              </label>
              <input
                type="url"
                id="baseUrl"
                value={baseUrl}
                onChange={(e) => setBaseUrl(e.target.value)}
                placeholder="https://example.com/page"
                className="w-full px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#667eea] transition-colors"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label htmlFor="utmSource" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                  Campaign Source <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="utmSource"
                  value={utmSource}
                  onChange={(e) => setUtmSource(e.target.value)}
                  placeholder="google, facebook, newsletter"
                  className="w-full px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#667eea] transition-colors"
                />
                <small className="text-xs text-[var(--muted)] mt-1 block">Traffic source (e.g. google, newsletter)</small>
              </div>

              <div>
                <label htmlFor="utmMedium" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                  Campaign Medium <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="utmMedium"
                  value={utmMedium}
                  onChange={(e) => setUtmMedium(e.target.value)}
                  placeholder="cpc, email, social"
                  className="w-full px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#667eea] transition-colors"
                />
                <small className="text-xs text-[var(--muted)] mt-1 block">Marketing medium (e.g. cpc, email)</small>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div>
                <label htmlFor="utmCampaign" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                  Campaign Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="utmCampaign"
                  value={utmCampaign}
                  onChange={(e) => setUtmCampaign(e.target.value)}
                  placeholder="spring_sale"
                  className="w-full px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#667eea] transition-colors"
                />
              </div>

              <div>
                <label htmlFor="utmTerm" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                  Campaign Term
                </label>
                <input
                  type="text"
                  id="utmTerm"
                  value={utmTerm}
                  onChange={(e) => setUtmTerm(e.target.value)}
                  placeholder="running+shoes"
                  className="w-full px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#667eea] transition-colors"
                />
              </div>

              <div>
                <label htmlFor="utmContent" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                  Campaign Content
                </label>
                <input
                  type="text"
                  id="utmContent"
                  value={utmContent}
                  onChange={(e) => setUtmContent(e.target.value)}
                  placeholder="logolink"
                  className="w-full px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#667eea] transition-colors"
                />
              </div>
            </div>
          </div>

          {generatedUrl && (
            <div className="mt-8 p-6 bg-[var(--accent-soft)] border border-[var(--border)] rounded-2xl animate-fade-in shadow-inner">
              <label className="block font-bold mb-3 text-sm sm:text-base text-[var(--fg)] flex items-center gap-2">
                <span>✅</span> Generated Campaign URL
              </label>
              <div className="p-4 bg-[var(--bg)] border border-[var(--border)] rounded-xl mb-6 break-all">
                <code className="text-[var(--accent)] font-mono text-xs sm:text-sm">{generatedUrl}</code>
              </div>
              <div className="flex flex-wrap gap-4">
                <button
                  onClick={handleCopy}
                  className="flex-1 px-8 py-4 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-xl font-bold cursor-pointer transition-all hover:-translate-y-1 hover:shadow-lg flex items-center justify-center gap-2"
                >
                  📋 Copy Link
                </button>
                <button
                  onClick={handleOpen}
                  className="flex-1 px-8 py-4 bg-white text-[#667eea] border-2 border-[#667eea] rounded-xl font-bold cursor-pointer transition-all hover:bg-[#667eea] hover:text-white flex items-center justify-center gap-2"
                >
                  🔗 Open Test
                </button>
              </div>
            </div>
          )}
        </div>

        <div className='mt-12'>
          {/* Related Tools */}
          <RelatedTools currentToolHref="/utm-builder" />
        </div>

        {/* Content Sections */}
        <div className="mt-16 space-y-12">
          {/* H1 / Intro */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">
              UTM Builder Tool – Create Trackable Campaign URLs Easily
            </h2>
            <div className="space-y-4">
              <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                Tracking your marketing campaigns accurately is essential for measuring performance and ROI. The UTM builder tool is a free and powerful UTM link builder that helps you create trackable campaign URLs with properly structured parameters for better analytics reporting. Whether you need a UTM URL builder, UTM parameter generator, or UTM tracking link builder, this tool provides everything in one place.
              </p>
              <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                Whether you're running social media ads, email marketing campaigns, or paid search promotions, this UTM generator tool allows you to generate properly formatted campaign URLs in seconds. If you are looking for a fast and reliable campaign URL builder, this solution is simple, accurate, and beginner-friendly.
              </p>
            </div>
          </section>

          {/* What Are UTM Parameters? */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-10 shadow-lg px-4 sm:px-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">What Are UTM Parameters?</h2>
            <p className="text-[var(--muted)] text-base leading-relaxed mb-8">
              UTM, which stands for Urchin Tracking Module, refers to tags added to a URL to help track traffic sources in analytics platforms such as Google Analytics. A Google UTM builder ensures these parameters are formatted correctly for accurate reporting.
            </p>
            <h4 className="font-bold text-[var(--fg)] mb-6 uppercase tracking-widest text-sm opacity-60">Common UTM parameters include:</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { p: 'utm_source', d: 'Identifies traffic source such as Facebook, Google, or newsletter' },
                { p: 'utm_medium', d: 'Defines marketing medium such as CPC, email, or social' },
                { p: 'utm_campaign', d: 'Specifies the campaign name' },
                { p: 'utm_term', d: 'Tracks paid keywords' },
                { p: 'utm_content', d: 'Differentiates ads or link variations' }
              ].map((item, i) => (
                <div key={i} className="flex gap-4 p-4 bg-[var(--bg)] border border-[var(--border)] rounded-xl">
                  <span className="font-mono text-[var(--accent)] font-bold shrink-0">{item.p}</span>
                  <p className="text-sm opacity-80">{item.d}</p>
                </div>
              ))}
            </div>
            <p className="mt-8 text-[var(--muted)] italic">
              These parameters help marketers clearly understand where traffic is coming from and which campaigns perform best.
            </p>
          </section>

          {/* What is the UTM Builder Tool? */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-10 shadow-lg px-4 sm:px-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">What is the UTM Builder Tool?</h2>
            <p className="text-[var(--muted)] text-base leading-relaxed mb-8">
              The UTM Builder Tool is an online UTM link generator that creates properly formatted campaign URLs with tracking parameters. It functions as a complete UTM URL builder and UTM parameter generator designed to simplify campaign tracking.
            </p>
            <h4 className="font-bold text-[var(--fg)] mb-6 uppercase tracking-widest text-sm opacity-60">With this tool, you can:</h4>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                'Create custom UTM links',
                'Add campaign source, medium, and campaign name',
                'Track paid and organic campaigns',
                'Avoid formatting and syntax errors',
                'Generate clean, trackable URLs instantly'
              ].map((item, i) => (
                <li key={i} className="flex items-center gap-3 p-4 bg-[var(--bg)] border border-[var(--border)] rounded-xl font-medium">
                  <span className="text-green-500 font-bold">✓</span> {item}
                </li>
              ))}
            </ul>
            <p className="mt-8 text-[var(--muted)]">
              It ensures accurate tracking for all your marketing campaigns.
            </p>
          </section>

          {/* Why Use a UTM Link Builder? */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-10 shadow-lg px-4 sm:px-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">Why Use a UTM Link Builder?</h2>
            <p className="text-[var(--muted)] text-base leading-relaxed mb-8">
              Manually creating UTM URLs often leads to mistakes such as incorrect formatting, missing parameters, or inconsistent naming conventions. A professional UTM tracking link builder eliminates these issues.
            </p>
            <h4 className="font-bold text-[var(--fg)] mb-6 uppercase tracking-widest text-sm opacity-60">Using a UTM builder tool helps you:</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                'Improve campaign tracking accuracy',
                'Maintain consistent naming conventions',
                'Analyze traffic sources clearly',
                'Measure marketing ROI effectively',
                'Optimize advertising performance'
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 p-4 bg-[var(--accent-soft)] border border-[var(--border)] rounded-xl text-[var(--fg)]">
                  <span className="text-[var(--accent)] font-bold text-xl">✦</span>
                  <span className="font-bold">{item}</span>
                </div>
              ))}
            </div>
            <p className="mt-8 text-[var(--muted)] leading-relaxed italic">
              Accurate UTM tracking improves data-driven decision making and campaign optimization.
            </p>
          </section>

          {/* How to Use the UTM Generator Tool */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-10 shadow-lg px-4 sm:px-12 text-center">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[var(--fg)] mb-10 tracking-tight">How to Use the UTM Generator Tool</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 relative">
              {[
                { step: '1', title: 'URL', desc: 'Enter your website URL' },
                { step: '2', title: 'Params', desc: 'Fill in UTM parameters' },
                { step: '3', title: 'Click', desc: 'Click generate button' },
                { step: '4', title: 'Copy', desc: 'Copy trackable URL' },
                { step: '5', title: 'Use', desc: 'Use in your campaign' }
              ].map((s, i) => (
                <div key={i} className="relative z-10 group">
                  <div className="w-16 h-16 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-2xl flex items-center justify-center text-3xl font-black mx-auto mb-4 group-hover:scale-110 transition-transform shadow-lg">
                    {s.step}
                  </div>
                  <h4 className="font-bold text-[var(--fg)] mb-2 text-sm">{s.title}</h4>
                  <p className="text-xs opacity-60 leading-relaxed font-medium">{s.desc}</p>
                </div>
              ))}
            </div>
            <p className="mt-12 text-[var(--muted)] font-medium">
              The tool instantly creates a properly structured UTM tracking link ready for use.
            </p>
          </section>

          {/* Key Features */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-10 shadow-lg px-4 sm:px-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-8">Key Features of the UTM URL Builder</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { title: '1. Easy Creation', desc: 'Generate UTM links in seconds' },
                { title: '2. Proper Formatting', desc: 'Prevents syntax and formatting errors' },
                { title: '3. Custom Tracking', desc: 'Track sources, mediums, and content' },
                { title: '4. Beginner-Friendly', desc: 'No technical knowledge required' },
                { title: '5. Completely Free', desc: 'Use it anytime without registration' }
              ].map((f, i) => (
                <div key={i} className="p-6 bg-[var(--bg)] border border-[var(--border)] rounded-2xl hover:border-[var(--accent)] transition-all group">
                  <h3 className="font-bold mb-3 text-lg group-hover:text-[var(--accent)]">{f.title}</h3>
                  <p className="text-sm opacity-70 leading-relaxed">{f.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Who Should Use */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-10 shadow-lg px-4 sm:px-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-8">Who Should Use This Campaign URL Builder?</h2>
            <p className="text-[var(--muted)] mb-8 text-base">This UTM link builder is ideal for:</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 font-bold">
              {[
                'Digital marketers',
                'Social media managers',
                'PPC advertisers',
                'Email marketers',
                'E-commerce store owners',
                'Affiliate marketers'
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 p-4 bg-[var(--bg)] border border-[var(--border)] rounded-xl hover:translate-x-1 transition-transform border-l-4 border-l-[var(--accent)]">
                  <span className="text-green-500">✓</span> {item}
                </div>
              ))}
            </div>
            <p className="mt-8 text-[var(--muted)] leading-relaxed">
              It helps anyone running online campaigns track performance effectively and improve marketing insights.
            </p>
          </section>

          {/* Table Comparison */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-10 shadow-lg px-4 sm:px-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-8 text-center uppercase tracking-tighter">UTM Builder vs Manual URL Creation</h2>
            <div className="overflow-x-auto rounded-xl border border-[var(--border)] shadow-xl">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[var(--bg)]">
                    <th className="py-5 px-6 font-black text-[var(--fg)] uppercase text-xs opacity-50">Manual URL Creation</th>
                    <th className="py-5 px-6 font-black text-[var(--accent)] uppercase text-xs">UTM Builder Tool</th>
                  </tr>
                </thead>
                <tbody className="text-[var(--fg)]">
                  {[
                    ['Formatting errors', 'Accurate URL generation'],
                    ['Inconsistent naming', 'Structured campaign tags'],
                    ['Time-consuming setup', 'Instant creation'],
                    ['Difficulty managing links', 'Organized tracking']
                  ].map((row, i) => (
                    <tr key={i} className="border-b border-[var(--border)] hover:bg-[var(--accent-soft)] transition-colors">
                      <td className="py-4 px-6 opacity-60 text-sm italic">{row[0]}</td>
                      <td className="py-4 px-6 font-extrabold text-sm">{row[1]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-8 text-[var(--muted)] font-medium leading-relaxed">
              Using a Google UTM builder ensures reliable and consistent campaign measurement across all channels.
            </p>
          </section>

          {/* Common Use Cases */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-10 shadow-lg px-4 sm:px-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">Common Use Cases for UTM Tracking Links</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                'Tracking Facebook ad campaigns',
                'Monitoring email marketing traffic',
                'Measuring Google Ads performance',
                'Tracking influencer promotions',
                'Comparing multiple ad variations'
              ].map((item, i) => (
                <div key={i} className="p-5 bg-[var(--bg)] border border-[var(--border)] rounded-2xl hover:border-[var(--accent)] transition-all shadow-sm">
                  <p className="font-bold text-sm leading-relaxed">{item}</p>
                </div>
              ))}
            </div>
            <p className="mt-8 text-[var(--muted)] leading-relaxed italic border-l-4 border-[var(--accent)] pl-6">
              This UTM link generator ensures clear and organized campaign data inside your analytics reports.
            </p>
          </section>

          {/* Benefits */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-10 shadow-lg px-4 sm:px-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6 text-[#764ba2]">Benefits of Using an Online UTM Parameter Generator</h2>
            <div className="flex flex-wrap gap-4">
              {[
                'Accurate traffic tracking',
                'Easy campaign management',
                'Improved marketing analysis',
                'Saves time',
                'Completely free to use'
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-2 p-4 bg-green-500/5 border border-green-500/20 rounded-2xl text-[var(--fg)] font-black text-sm uppercase tracking-tight">
                  <span className="text-green-500">✓</span> {item}
                </div>
              ))}
            </div>
            <p className="mt-8 text-[var(--muted)] leading-relaxed font-bold">
              You can create trackable URLs anytime using this UTM URL builder and improve your marketing performance instantly.
            </p>
          </section>

          {/* FAQ */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-10 shadow-lg px-4 sm:px-12">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[var(--fg)] mb-10 text-center uppercase tracking-tighter">Frequently Asked Questions (FAQs)</h2>
            <div className="space-y-6">
              {faqs.map((faq, i) => (
                <div key={i} className="p-6 bg-[var(--bg)] border border-[var(--border)] rounded-xl border-l-[6px] border-l-[var(--accent)] hover:shadow-lg transition-all">
                  <h3 className="text-lg font-black text-[var(--fg)] mb-3">{faq.q}</h3>
                  <p className="text-[var(--muted)] text-base leading-relaxed pl-4 border-l-2 border-[var(--border)]">{faq.a}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Conclusion */}
          <section className="bg-gradient-to-r from-[#667eea] to-[#764ba2] rounded-3xl p-8 sm:p-12 shadow-2xl text-center text-white relative overflow-hidden">
            <div className="absolute inset-0 bg-black/10 backdrop-blur-[2px]"></div>
            <div className="relative z-10">
              <h2 className="text-3xl sm:text-4xl font-black mb-6">Conclusion</h2>
              <p className="text-lg sm:text-xl opacity-90 leading-relaxed max-w-[850px] mx-auto font-bold italic tracking-tight">
                The UTM Builder Tool is a fast, reliable, and SEO-friendly UTM link builder that helps you create trackable campaign URLs with accuracy and consistency. Whether you need a campaign URL builder, UTM tracking link builder, or Google UTM builder, this tool simplifies campaign management and ensures better marketing analytics. Use this powerful UTM URL builder today to improve tracking accuracy and maximize your marketing ROI.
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

export default UTMBuilder;

