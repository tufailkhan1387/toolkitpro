import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RelatedTools from './RelatedTools';

const ExtractEmails = () => {
  const [text, setText] = useState('');
  const [emails, setEmails] = useState([]);

  useEffect(() => {
    // Set meta tags
    document.title = 'Extract Emails Online - Free Email Extractor Tool';
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 'Use our online email extractor to quickly find email addresses. Bulk email extraction, email parsing, and email list management made it easy.');
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = 'Use our online email extractor to quickly find email addresses. Bulk email extraction, email parsing, and email list management made it easy.';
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

  const extractEmails = () => {
    if (!text.trim()) {
      alert('Enter text to extract emails from.');
      return;
    }

    const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
    const found = text.match(emailRegex) || [];
    const unique = [...new Set(found)];
    setEmails(unique);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(emails.join('\n'));
  };

  const handleCopyEmail = (email) => {
    navigator.clipboard.writeText(email);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <div className="text-5xl sm:text-6xl mb-4">📧</div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-3">
          Extract Emails
        </h1>

      </div>

      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
          <h2 className="text-xl sm:text-2xl font-bold mb-6 text-[var(--fg)]">Extract Email Addresses</h2>

          <div className="mb-6">
            <label htmlFor="text" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
              Enter text to extract emails from:
            </label>
            <textarea
              id="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste your text here... example@email.com or contact us at info@company.com"
              className="w-full min-h-[200px] px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base resize-y focus:outline-none focus:border-[#667eea] transition-colors"
            />
          </div>

          <button
            onClick={extractEmails}
            className="w-full px-6 py-4 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-xl text-base sm:text-lg font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg mb-6"
          >
            📧 Extract Emails
          </button>

          {emails.length > 0 && (
            <div>
              <div className="flex justify-between items-center mb-3">
                <label className="block font-semibold text-sm sm:text-base text-[var(--fg)]">
                  Found {emails.length} email{emails.length !== 1 ? 's' : ''}:
                </label>
                <button
                  onClick={handleCopy}
                  className="px-3 py-1 bg-[var(--accent)] text-white rounded-lg text-xs font-semibold cursor-pointer transition-all hover:opacity-90"
                >
                  📋 Copy All
                </button>
              </div>
              <div className="space-y-2 max-h-[400px] overflow-y-auto">
                {emails.map((email, idx) => (
                  <div
                    key={idx}
                    className="flex justify-between items-center p-3 bg-[var(--accent-soft)] border border-[var(--border)] rounded-xl"
                  >
                    <code className="text-sm text-[var(--fg)] font-mono">{email}</code>
                    <button
                      onClick={() => handleCopyEmail(email)}
                      className="px-2 py-1 bg-[var(--accent)] text-white rounded text-xs font-semibold cursor-pointer transition-all hover:opacity-90"
                    >
                      Copy
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
        <div className='mt-12'>
          {/* Related Tools */}
          <RelatedTools currentToolHref="/extract-emails" />
        </div>
        {/* Content Sections */}
        <div className="mt-12 space-y-8">
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Extract Emails Easily Using Our Online Email Extractor Tool
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              In today's digital world, connecting with the right audience is crucial. Our email extractor tool makes it effortless to find and gather email addresses from websites, documents, or online lists. Whether you are building a mailing list, conducting marketing campaigns, or simply need to organize contacts, this tool is your go-to solution.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              What is an Email Extractor?
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              An email extractor is software or an online tool designed to automatically extract emails from text, websites, or files. Instead of manually searching for email addresses, this tool helps you find email addresses efficiently and accurately.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Key Benefits of Using an Email Finder Tool
            </h2>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              <li><strong>Time-Saving:</strong> No need to manually search for emails.</li>
              <li><strong>Bulk Extraction:</strong> Use our bulk email extractor to collect hundreds of addresses at once.</li>
              <li><strong>Versatile:</strong> Works with various formats, including text, PDF, and HTML.</li>
              <li><strong>Accurate:</strong> Reduces errors in collecting email addresses.</li>
            </ul>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              How to Use an Online Email Extractor
            </h2>
            <ol className="list-decimal list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              <li>Open the online email extractor tool.</li>
              <li>Paste the text, URL, or upload the document containing email addresses.</li>
              <li>Click on "Extract" and let the email grabber do the work.</li>
              <li>Download your extracted email list for marketing or communication purposes.</li>
            </ol>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Additional Features
            </h2>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              <li><strong>Email Parser:</strong> Automatically sorts and organizes extracted emails.</li>
              <li><strong>Email List Tool:</strong> Helps you manage and export your email contacts.</li>
            </ul>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Whether you are a marketer, business owner, or researcher, our email scraper tool ensures you can find email addresses quickly and efficiently without hassle.
            </p>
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

export default ExtractEmails;

