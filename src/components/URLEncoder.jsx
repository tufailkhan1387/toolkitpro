import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RelatedTools from './RelatedTools';

const URLEncoder = () => {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    // Set meta tags
    document.title = 'URL Encoder Decoder – Free Online Tool to Percent Encode URL & Decode Instantly';
    const metaDescription = document.querySelector('meta[name="description"]');
    const description = 'Free URL encoder decoder tool that helps you encode URL strings and decode them quickly. Percent encode URLs, fix broken links, and handle query string parameters safely.';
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

  const handleEncode = () => {
    try {
      setOutput(encodeURIComponent(input));
      setError('');
    } catch (e) {
      setError(`Encode error: ${e.message}`);
      setOutput('');
    }
  };

  const handleDecode = () => {
    try {
      setOutput(decodeURIComponent(input));
      setError('');
    } catch (e) {
      setError(`Decode error: ${e.message}`);
      setOutput('');
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(output);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <div className="text-5xl sm:text-6xl mb-4">🔗</div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-3">
          URL Encoder / Decoder
        </h1>

      </div>

      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
          <h2 className="text-xl sm:text-2xl font-bold mb-6 text-[var(--fg)]">Encode/Decode URL</h2>

          <div className="mb-6">
            <label htmlFor="input" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
              Text or URL:
            </label>
            <textarea
              id="input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Enter text or URL to encode/decode..."
              className="w-full min-h-[150px] px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base resize-y focus:outline-none focus:border-[#667eea] transition-colors"
            />
          </div>

          <div className="flex flex-wrap gap-3 mb-6">
            <button
              onClick={handleEncode}
              className="flex-1 px-6 py-4 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-xl text-base font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg"
            >
              Encode
            </button>
            <button
              onClick={handleDecode}
              className="flex-1 px-6 py-4 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-xl text-base font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg"
            >
              Decode
            </button>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl">
              <p className="text-red-600 dark:text-red-400 text-sm sm:text-base">{error}</p>
            </div>
          )}

          {output && (
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block font-semibold text-sm sm:text-base text-[var(--fg)]">
                  Result:
                </label>
                <button
                  onClick={handleCopy}
                  className="px-4 py-2 bg-[var(--accent)] text-white rounded-lg font-semibold cursor-pointer transition-all hover:opacity-90 text-sm"
                >
                  📋 Copy
                </button>
              </div>
              <textarea
                value={output}
                readOnly
                className="w-full min-h-[150px] px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base resize-y"
              />
            </div>
          )}
        </div>
        <div className='mt-12'>
          {/* Related Tools */}
          <RelatedTools currentToolHref="/url-encoder" />
        </div>
        {/* SEO Content Sections */}
        <div className="mt-16 space-y-12">
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h1 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              URL Encoder Decoder – Free Online Tool to Percent Encode URL & Decode Instantly
            </h1>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Special characters in URLs can cause errors in browsers, APIs, and web applications. URL Encoder Decoder is a powerful URL encoder online tool that helps you encode URL strings and decode them quickly and accurately.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Whether you need to convert special characters into percent-encoded format or decode an encoded URL back to readable text, this URL decoder online tool provides a fast and reliable solution.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              If you are searching for a reliable URL encoder decoder to encode query string parameters or fix broken links, this tool makes URL conversion simple, secure, and error-free.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              What is URL Encoder Decoder?
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              URL Encoder Decoder is an online utility that allows you to:
            </p>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              <li>Percent encode URL text into standard format</li>
              <li>Decode encoded URLs back to normal readable text</li>
              <li>Fix broken links caused by special characters</li>
              <li>Encode query string parameters safely for APIs</li>
              <li>Prepare URLs for secure data transmission</li>
            </ul>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              It ensures your URLs follow proper web standards for safe and accurate communication between browsers and servers.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Why is URL Encoding and Decoding Important?
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              URLs cannot contain certain characters directly. Characters like spaces, symbols, and reserved signs must be encoded into percent format using URL encoding rules.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              For example:
            </p>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              <li>Space → %20</li>
              <li>@ → %40</li>
              <li>& → %26</li>
            </ul>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Without proper percent encoding, you may face API request errors, broken web links, incorrect query parameter handling, and even security vulnerabilities.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Using a trusted URL encoder online or URL decoder online tool prevents these issues instantly and ensures compatibility across browsers, servers, and systems.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              How to Use URL Encoder Decoder?
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Using this URL encoder decoder tool is simple:
            </p>
            <ol className="list-decimal list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              <li>Paste your URL or text into the input field.</li>
              <li>Choose whether you want to encode URL text or decode it.</li>
              <li>Click the convert button.</li>
              <li>Get instant results.</li>
            </ol>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              The tool automatically processes your input according to standard URL encoding rules and accurately converts encoded characters.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">
              Key Features of URL Encoder Decoder
            </h2>
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-bold text-[var(--fg)] mb-2">1. Instant URL Encoding</h3>
                <p className="text-[var(--fg)] text-base leading-relaxed">Quickly percent encode URL content and special characters within seconds.</p>
              </div>
              <div>
                <h3 className="text-lg font-bold text-[var(--fg)] mb-2">2. Fast URL Decoding</h3>
                <p className="text-[var(--fg)] text-base leading-relaxed">Use the URL decoder online feature to convert encoded URLs back to readable format instantly.</p>
              </div>
              <div>
                <h3 className="text-lg font-bold text-[var(--fg)] mb-2">3. Supports Full URLs & Query Parameters</h3>
                <p className="text-[var(--fg)] text-base leading-relaxed">Easily encode query string values or complete URLs without errors.</p>
              </div>
              <div>
                <h3 className="text-lg font-bold text-[var(--fg)] mb-2">4. Accurate & Standard-Based Conversion</h3>
                <p className="text-[var(--fg)] text-base leading-relaxed">Follows proper URL encoding standards to ensure full compatibility.</p>
              </div>
              <div>
                <h3 className="text-lg font-bold text-[var(--fg)] mb-2">5. Simple and User-Friendly Interface</h3>
                <p className="text-[var(--fg)] text-base leading-relaxed">No technical expertise required. Just paste, click, and convert.</p>
              </div>
            </div>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Who Should Use URL Encoder Decoder?
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              This tool is ideal for:
            </p>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              <li>Web developers</li>
              <li>Backend developers</li>
              <li>API developers</li>
              <li>Digital marketers</li>
              <li>SEO professionals</li>
              <li>Students learning web technologies</li>
            </ul>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              It is especially helpful when working with APIs, query strings, and dynamic web applications that require safe percent encoding.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              URL Encoder Decoder vs Manual Conversion
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Manual conversion of special characters into percent format can be time-consuming and risky. Errors while trying to percent encode URL content may break your URLs or API requests.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              With an online URL encoder decoder, you get instant conversion, accurate results, support for long URLs, and a simple one-click process without technical complexity. This makes it an essential tool for developers and web professionals.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Common Use Cases
            </h2>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              <li>Encoding query parameters</li>
              <li>Decoding API response URLs</li>
              <li>Fixing broken links</li>
              <li>Preparing URLs for forms</li>
              <li>Handling special characters in links</li>
              <li>Web development and testing</li>
            </ul>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              The tool ensures your URLs are properly formatted, functional, and secure.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Benefits of Using a URL Encoder Online Tool
            </h2>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              <li>Prevents URL-related errors</li>
              <li>Saves development time</li>
              <li>Ensures safe data transmission</li>
              <li>Improves API reliability</li>
              <li>Simplifies web development tasks</li>
            </ul>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Instead of manually converting characters, use this URL encoder online and URL decoder online solution to percent encode URL text and decode it instantly.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Frequently Asked Questions (FAQs)
            </h2>
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-bold text-[var(--fg)] mb-2">What does a URL encoder decoder do?</h3>
                <p className="text-[var(--fg)] text-base leading-relaxed">It converts special characters into percent-encoded format and decodes them back into readable text.</p>
              </div>
              <div>
                <h3 className="text-lg font-bold text-[var(--fg)] mb-2">Why do I need to encode URLs?</h3>
                <p className="text-[var(--fg)] text-base leading-relaxed">You need to encode query string values and special characters to prevent errors in browsers, servers, and APIs.</p>
              </div>
              <div>
                <h3 className="text-lg font-bold text-[var(--fg)] mb-2">Can I decode an already encoded URL?</h3>
                <p className="text-[var(--fg)] text-base leading-relaxed">Yes, this URL decoder online tool instantly converts encoded URLs back to normal format.</p>
              </div>
              <div>
                <h3 className="text-lg font-bold text-[var(--fg)] mb-2">Is it useful for API development?</h3>
                <p className="text-[var(--fg)] text-base leading-relaxed">Yes, percent encoding and decoding are essential for safely handling query parameters and request data in APIs.</p>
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

export default URLEncoder;

