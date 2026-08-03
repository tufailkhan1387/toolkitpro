import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RelatedTools from './RelatedTools';

const URLParser = () => {
  const [url, setUrl] = useState('');
  const [parsed, setParsed] = useState(null);

  useEffect(() => {
    // Set meta tags
    document.title = 'URL Parser – Free Online Tool to Parse and Analyze URLs Instantly';
    const metaDescription = document.querySelector('meta[name="description"]');
    const description = 'Free online URL parser tool that breaks down URLs into components like protocol, domain, path, query parameters, and fragment. Perfect for web development, SEO, and API integration.';
    if (metaDescription) {
      metaDescription.setAttribute('content', description);
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = description;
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

  const handleParse = () => {
    try {
      const urlObj = new URL(url);
      const params = {};
      urlObj.searchParams.forEach((value, key) => {
        params[key] = value;
      });
      setParsed({
        protocol: urlObj.protocol,
        host: urlObj.host,
        hostname: urlObj.hostname,
        port: urlObj.port,
        pathname: urlObj.pathname,
        search: urlObj.search,
        hash: urlObj.hash,
        origin: urlObj.origin,
        params
      });
    } catch (e) {
      setParsed({ error: `Invalid URL: ${e.message}` });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <div className="text-5xl sm:text-6xl mb-4">🔍</div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-3">
          URL Parser
        </h1>

      </div>

      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
          <h2 className="text-xl sm:text-2xl font-bold mb-6 text-[var(--fg)]">Parse URL</h2>

          <div className="mb-6">
            <label htmlFor="url" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
              Enter URL:
            </label>
            <input
              type="text"
              id="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com/path?param=value#hash"
              className="w-full px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#667eea] transition-colors"
            />
          </div>

          <button
            onClick={handleParse}
            className="w-full px-6 py-4 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-xl text-base sm:text-lg font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg mb-6"
          >
            Parse URL
          </button>

          {parsed && (
            <div className="space-y-4">
              {parsed.error ? (
                <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl">
                  <p className="text-red-600 dark:text-red-400 text-sm sm:text-base">{parsed.error}</p>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="p-4 bg-[var(--accent-soft)] border border-[var(--border)] rounded-xl">
                    <p className="font-semibold mb-1 text-[var(--fg)]">Protocol:</p>
                    <p className="text-[var(--fg)] font-mono text-sm">{parsed.protocol}</p>
                  </div>
                  <div className="p-4 bg-[var(--accent-soft)] border border-[var(--border)] rounded-xl">
                    <p className="font-semibold mb-1 text-[var(--fg)]">Host:</p>
                    <p className="text-[var(--fg)] font-mono text-sm">{parsed.host}</p>
                  </div>
                  <div className="p-4 bg-[var(--accent-soft)] border border-[var(--border)] rounded-xl">
                    <p className="font-semibold mb-1 text-[var(--fg)]">Hostname:</p>
                    <p className="text-[var(--fg)] font-mono text-sm">{parsed.hostname}</p>
                  </div>
                  {parsed.port && (
                    <div className="p-4 bg-[var(--accent-soft)] border border-[var(--border)] rounded-xl">
                      <p className="font-semibold mb-1 text-[var(--fg)]">Port:</p>
                      <p className="text-[var(--fg)] font-mono text-sm">{parsed.port}</p>
                    </div>
                  )}
                  <div className="p-4 bg-[var(--accent-soft)] border border-[var(--border)] rounded-xl">
                    <p className="font-semibold mb-1 text-[var(--fg)]">Pathname:</p>
                    <p className="text-[var(--fg)] font-mono text-sm">{parsed.pathname}</p>
                  </div>
                  {parsed.search && (
                    <div className="p-4 bg-[var(--accent-soft)] border border-[var(--border)] rounded-xl">
                      <p className="font-semibold mb-1 text-[var(--fg)]">Search:</p>
                      <p className="text-[var(--fg)] font-mono text-sm">{parsed.search}</p>
                    </div>
                  )}
                  {parsed.hash && (
                    <div className="p-4 bg-[var(--accent-soft)] border border-[var(--border)] rounded-xl">
                      <p className="font-semibold mb-1 text-[var(--fg)]">Hash:</p>
                      <p className="text-[var(--fg)] font-mono text-sm">{parsed.hash}</p>
                    </div>
                  )}
                  {Object.keys(parsed.params).length > 0 && (
                    <div className="p-4 bg-[var(--accent-soft)] border border-[var(--border)] rounded-xl">
                      <p className="font-semibold mb-2 text-[var(--fg)]">Query Parameters:</p>
                      <div className="space-y-1">
                        {Object.entries(parsed.params).map(([key, value]) => (
                          <p key={key} className="text-[var(--fg)] font-mono text-sm">
                            <span className="font-semibold">{key}:</span> {value}
                          </p>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
        <div className='mt-12'>
          <RelatedTools currentToolHref="/url-parser" />
        </div>
      </div>

      {/* SEO Content Sections */}
      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 pb-8 sm:pb-12">
        <div className="mt-16 space-y-12">
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h1 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              URL Parser – Free Online Tool to Parse and Analyze URLs Instantly
            </h1>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Understanding the structure of a URL is important for web development, SEO, and API integration. URL Parser is a free online tool that breaks down a URL into its individual components, helping you analyze and understand every part of a web address.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              If you are searching for an online URL parser, this tool allows you to instantly extract protocol, domain, path, query parameters, and more.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              What is a URL Parser?
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              A URL Parser is a tool that analyzes a complete URL and separates it into structured components such as:
            </p>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              <li>Protocol (HTTP or HTTPS)</li>
              <li>Domain name</li>
              <li>Subdomain</li>
              <li>Port</li>
              <li>Path</li>
              <li>Query parameters</li>
              <li>Fragment</li>
            </ul>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              It helps developers and SEO professionals understand how a URL is structured.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Why Use a URL Parser?
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              URLs contain multiple elements that serve different purposes. Manually analyzing them can be time-consuming and confusing.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Using a URL parser tool helps you:
            </p>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              <li>Identify domain and subdomain</li>
              <li>Extract query parameters</li>
              <li>Analyze URL structure</li>
              <li>Debug web applications</li>
              <li>Improve SEO optimization</li>
              <li>Understand tracking parameters</li>
            </ul>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              It provides a clear breakdown of complex URLs instantly.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              How to Use the URL Parser Tool?
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Using the tool is simple:
            </p>
            <ol className="list-decimal list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              <li>Paste the complete URL into the input box.</li>
              <li>Click the parse button.</li>
              <li>View each URL component separately.</li>
            </ol>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              The tool automatically divides the URL into structured segments for easy understanding.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">
              Key Features of URL Parser
            </h2>
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-bold text-[var(--fg)] mb-2">1. Complete URL Breakdown</h3>
                <p className="text-[var(--fg)] text-base leading-relaxed">Extract protocol, hostname, port, path, query string, and fragment.</p>
              </div>
              <div>
                <h3 className="text-lg font-bold text-[var(--fg)] mb-2">2. Query Parameter Extraction</h3>
                <p className="text-[var(--fg)] text-base leading-relaxed">View individual query parameters and their values clearly.</p>
              </div>
              <div>
                <h3 className="text-lg font-bold text-[var(--fg)] mb-2">3. Instant Results</h3>
                <p className="text-[var(--fg)] text-base leading-relaxed">Analyze URLs within seconds without manual effort.</p>
              </div>
              <div>
                <h3 className="text-lg font-bold text-[var(--fg)] mb-2">4. Supports Long URLs</h3>
                <p className="text-[var(--fg)] text-base leading-relaxed">Handles complex and lengthy URLs efficiently.</p>
              </div>
              <div>
                <h3 className="text-lg font-bold text-[var(--fg)] mb-2">5. Developer-Friendly Interface</h3>
                <p className="text-[var(--fg)] text-base leading-relaxed">Clean layout for easy debugging and testing.</p>
              </div>
            </div>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Who Can Benefit from URL Parser?
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              This tool is ideal for:
            </p>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              <li>Web developers</li>
              <li>Backend developers</li>
              <li>API developers</li>
              <li>SEO professionals</li>
              <li>Digital marketers</li>
              <li>Students learning web technologies</li>
            </ul>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              It is especially useful when working with tracking URLs or debugging web applications.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">
              URL Parser vs Manual URL Analysis
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--border)]">
                    <th className="py-3 px-4 text-[var(--fg)] font-bold bg-[var(--bg)] border-b border-[var(--border)]">Manual Analysis</th>
                    <th className="py-3 px-4 text-[var(--fg)] font-bold bg-[var(--bg)] border-b border-[var(--border)]">URL Parser Tool</th>
                  </tr>
                </thead>
                <tbody className="text-[var(--fg)]">
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-3 px-4">Time-consuming</td>
                    <td className="py-3 px-4">Instant parsing</td>
                  </tr>
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-3 px-4">Easy to miss parameters</td>
                    <td className="py-3 px-4">Accurate extraction</td>
                  </tr>
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-3 px-4">Difficult for long URLs</td>
                    <td className="py-3 px-4">Handles complex URLs easily</td>
                  </tr>
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-3 px-4">Requires technical knowledge</td>
                    <td className="py-3 px-4">Simple one-click process</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mt-4">
              This makes URL Parser an essential tool for developers and marketers.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Common Use Cases
            </h2>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              <li>Analyzing tracking parameters</li>
              <li>Debugging API requests</li>
              <li>Extracting UTM parameters</li>
              <li>Understanding website structure</li>
              <li>Testing web applications</li>
              <li>SEO URL optimization</li>
            </ul>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              The tool simplifies URL structure analysis and improves workflow efficiency.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Benefits of Using an Online URL Parser
            </h2>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              <li>Saves time</li>
              <li>Improves debugging accuracy</li>
              <li>Helps optimize URLs for SEO</li>
              <li>Extracts parameters quickly</li>
              <li>Simplifies development tasks</li>
            </ul>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Instead of manually separating URL components, the tool does it instantly and accurately.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Frequently Asked Questions (FAQs)
            </h2>
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-bold text-[var(--fg)] mb-2">What does a URL parser do?</h3>
                <p className="text-[var(--fg)] text-base leading-relaxed">It breaks down a URL into individual components like protocol, domain, path, and query parameters.</p>
              </div>
              <div>
                <h3 className="text-lg font-bold text-[var(--fg)] mb-2">Can it extract query parameters?</h3>
                <p className="text-[var(--fg)] text-base leading-relaxed">Yes, the tool clearly displays each parameter and its value.</p>
              </div>
              <div>
                <h3 className="text-lg font-bold text-[var(--fg)] mb-2">Is it useful for SEO?</h3>
                <p className="text-[var(--fg)] text-base leading-relaxed">Yes, it helps analyze URL structure and tracking parameters.</p>
              </div>
              <div>
                <h3 className="text-lg font-bold text-[var(--fg)] mb-2">Does it support complex URLs?</h3>
                <p className="text-[var(--fg)] text-base leading-relaxed">Yes, it can handle long and multi-parameter URLs efficiently.</p>
              </div>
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

export default URLParser;

