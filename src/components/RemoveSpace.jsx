import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RelatedTools from './RelatedTools';
import { useToolFaqs } from '../hooks/useToolFaqs';

// Shown unless the FAQs are edited in the admin panel (Admin → FAQs).
const DEFAULT_FAQS = [
  { q: 'Does the tool remove all spaces?', a: 'By default, it removes only "extra" spaces (multiple spaces collapsed into one), but you can select the "Remove All Whitespace" option if you need to strip everything.' },
  { q: 'Can it delete blank lines between paragraphs?', a: 'Yes, the "Delete Blank Lines" feature specifically targets and removes empty lines to condense your text.' },
  { q: 'Is there a limit to how much text I can clean?', a: 'No, our Remove Space tool is completely free and can handle long documents and large data blocks efficiently.' },
  { q: 'Is my text safe during formatting?', a: 'Absolutely. All processing happens locally in your browser. Your data is never uploaded to any server or stored anywhere.' }
];

const RemoveSpace = () => {
  const faqs = useToolFaqs('/remove-space', DEFAULT_FAQS);
  const [text, setText] = useState('');
  const [result, setResult] = useState('');
  const [stats, setStats] = useState({ original: 0, after: 0, removed: 0 });

  useEffect(() => {
    // Set meta tags
    document.title = 'Remove Space Online: Free Online Tool to Remove Extra Spaces Fast';
    const metaDescription = document.querySelector('meta[name="description"]');
    const description = "Remove whitespace, delete extra spaces, remove leading and trailing spaces from text instantly. A free online tool for perfect text formatting and cleaning.";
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

  const processText = (type) => {
    let processed = text;
    const originalLength = text.length;

    switch (type) {
      case 'extra':
        // Remove extra spaces (collapse multiple spaces into one)
        processed = text.replace(/[ ]+/g, ' ');
        break;
      case 'leading-trailing':
        // Remove leading and trailing spaces from each line
        processed = text.split('\n').map(line => line.trim()).join('\n');
        break;
      case 'all-whitespace':
        // Remove all whitespace
        processed = text.replace(/\s+/g, '');
        break;
      case 'blank-lines':
        // Delete all blank lines
        processed = text.split('\n').filter(line => line.trim() !== '').join('\n');
        break;
      case 'clean-all':
        // Combination: trim lines, collapse spaces, and remove blank lines
        processed = text
          .split('\n')
          .filter(line => line.trim() !== '')
          .map(line => line.trim().replace(/[ ]+/g, ' '))
          .join('\n');
        break;
      default:
        break;
    }

    setResult(processed);
    setStats({
      original: originalLength,
      after: processed.length,
      removed: originalLength - processed.length
    });
  };

  const handleCopy = () => {
    if (result) {
      navigator.clipboard.writeText(result);
    }
  };

  const handleClear = () => {
    setText('');
    setResult('');
    setStats({ original: 0, after: 0, removed: 0 });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-6 text-white leading-tight">
          Remove Space Online: Cleanup & Format Text Instantly
        </h1>
      </div>

      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-xl">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <div>
              <div className="flex justify-between items-center mb-2">
                <label htmlFor="text" className="font-semibold text-sm sm:text-base text-[var(--fg)]">
                  Input Text:
                </label>
                <button
                  onClick={handleClear}
                  className="text-xs text-[var(--accent)] hover:underline"
                >
                  Clear All
                </button>
              </div>
              <textarea
                id="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Paste your messy text here..."
                className="w-full min-h-[300px] px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base resize-none focus:outline-none focus:border-[#667eea] transition-colors"
              />
            </div>
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="font-semibold text-sm sm:text-base text-[var(--fg)]">
                  Cleaned Result:
                </label>
                {result && (
                  <span className="text-xs text-green-500 font-medium">✨ Formatting fixed!</span>
                )}
              </div>
              <textarea
                value={result}
                readOnly
                placeholder="Formatted text will appear here..."
                className="w-full min-h-[300px] px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base resize-none focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-8">
            <button
              onClick={() => processText('extra')}
              className="px-4 py-3 bg-[var(--bg)] border-2 border-[var(--border)] text-[var(--fg)] rounded-xl text-sm font-semibold hover:border-[#667eea] hover:text-[#667eea] transition-all"
            >
              Remove Extra Spaces
            </button>
            <button
              onClick={() => processText('leading-trailing')}
              className="px-4 py-3 bg-[var(--bg)] border-2 border-[var(--border)] text-[var(--fg)] rounded-xl text-sm font-semibold hover:border-[#667eea] hover:text-[#667eea] transition-all"
            >
              Trim Edge Spaces
            </button>
            <button
              onClick={() => processText('blank-lines')}
              className="px-4 py-3 bg-[var(--bg)] border-2 border-[var(--border)] text-[var(--fg)] rounded-xl text-sm font-semibold hover:border-[#667eea] hover:text-[#667eea] transition-all"
            >
              Delete Blank Lines
            </button>
            <button
              onClick={() => processText('all-whitespace')}
              className="px-4 py-3 bg-[var(--bg)] border-2 border-[var(--border)] text-[var(--fg)] rounded-xl text-sm font-semibold hover:border-[#667eea] hover:text-[#667eea] transition-all"
            >
              Remove All Whitespace
            </button>
            <button
              onClick={() => processText('clean-all')}
              className="sm:col-span-2 lg:col-span-2 px-4 py-3 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-xl text-sm font-bold shadow-lg hover:-translate-y-0.5 transition-all"
            >
              ⚡ Complete Formatting (Trim + Extra + Blanks)
            </button>
          </div>

          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-6 border-t border-[var(--border)]">
            <div className="flex gap-4 text-xs sm:text-sm text-[var(--muted)]">
              <span>Original: <strong>{stats.original}</strong> chars</span>
              <span>After: <strong>{stats.after}</strong> chars</span>
              <span className="text-[#667eea]">Removed: <strong>{stats.removed}</strong></span>
            </div>
            <button
              onClick={handleCopy}
              disabled={!result}
              className="w-full sm:w-auto px-8 py-3 bg-[var(--accent)] text-white rounded-xl font-bold hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              📋 Copy Result
            </button>
          </div>
        </div>

        <div className='mt-12'>
          <RelatedTools currentToolHref="/remove-space" />
        </div>

        {/* SEO Content Sections */}
        <div className="mt-16 space-y-12">
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">
              Key Features of Remove Space
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { title: 'Remove Extra Spaces', desc: 'Instantly collapse multiple consecutive spaces into a single space for clean word separation.' },
                { title: 'Trim Edge Spaces', desc: 'Delete unwanted whitespace from the beginning and end of every line in your document.' },
                { title: 'Delete Blank Lines', desc: 'Remove completely empty lines to tighten your content and improve overall document flow.' },
                { title: 'Purge All Whitespace', desc: 'Completely remove every single space, tab, and break to create a continuous string of text.' },
                { title: 'Complete Formatting', desc: 'Perform a full cleanup including trimming, space collapsing, and blank line removal in one click.' },
                { title: 'Instant Character Stats', desc: 'Track exactly how many characters were removed and view the before/after counts automatically.' }
              ].map((feature, i) => (
                <div key={i} className="p-5 bg-[var(--bg)] border border-[var(--border)] rounded-xl">
                  <h3 className="font-bold text-[var(--fg)] mb-2 flex items-center gap-2">
                    <span className="flex items-center justify-center w-6 h-6 rounded-full bg-[#667eea] text-white text-xs shrink-0">{i + 1}</span>
                    <span className="truncate">{feature.title}</span>
                  </h3>
                  <p className="text-[var(--fg)] text-sm leading-relaxed">{feature.desc}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">
              Who Should Use the Space Remover?
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
              {[
                'Content writers and bloggers',
                'Students submitting research papers',
                'Developers cleaning variable list data',
                'Data analysts sanitizing raw text',
                'SEO specialists optimizing metadata',
                'Anyone editing copied web content'
              ].map(item => (
                <div key={item} className="flex items-center gap-3 p-3 bg-[var(--bg)] border border-[var(--border)] rounded-lg text-[var(--fg)]">
                  <span className="text-green-500 font-bold shrink-0">✓</span>
                  <span className="text-sm sm:text-base">{item}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg overflow-hidden">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">
              Manual Spacing vs. Remove Space Tool
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[var(--bg)]">
                    <th className="py-4 px-6 text-[var(--fg)] font-bold border-b border-[var(--border)]">Manual Text Formatting</th>
                    <th className="py-4 px-6 text-[var(--fg)] font-bold border-b border-[var(--border)]">Remove Space Online Tool</th>
                  </tr>
                </thead>
                <tbody className="text-[var(--fg)]">
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-4 px-6">Frustrating & Time-consuming</td>
                    <td className="py-4 px-6 font-medium">Instant One-click Results</td>
                  </tr>
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-4 px-6">Missed double spaces are common</td>
                    <td className="py-4 px-6 font-medium">100% Reliable Cleaning</td>
                  </tr>
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-4 px-6">Difficult for multi-page documents</td>
                    <td className="py-4 px-6 font-medium font-bold text-green-500">Perfect for any document size</td>
                  </tr>
                  <tr>
                    <td className="py-4 px-6">Repetitive backspacing effort</td>
                    <td className="py-4 px-6 font-medium">Automated whitespace removal</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-8">
              Frequently Asked Questions (FAQs)
            </h2>
            <div className="space-y-8">
              {faqs.map((faq, i) => (
                <div key={i}>
                  <h3 className="text-lg font-bold text-[var(--fg)] mb-2 flex gap-3">
                    <span className="text-[#667eea]">{i + 1}.</span> {faq.q}
                  </h3>
                  <p className="text-[var(--fg)] text-base leading-relaxed pl-7 border-l-2 border-[#667eea]/20 ml-2">
                    {faq.a}
                  </p>
                </div>
              ))}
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

export default RemoveSpace;
