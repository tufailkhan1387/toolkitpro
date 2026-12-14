import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RelatedTools from './RelatedTools';
import { useToolFaqs } from '../hooks/useToolFaqs';

// Shown unless the FAQs are edited in the admin panel (Admin → FAQs).
const DEFAULT_FAQS = [
  { q: 'Is this Text Cleaner tool free to use?', a: 'Yes, our tool is 100% free with no limits on how much text you can clean at once.' },
  { q: 'Can it remove all spaces or just extra ones?', a: 'By default, it removes "extra" spaces (double or more), but you can combine options for specialized cleanup.' },
  { q: 'Will it change my actual words?', a: 'No, the text cleaner only affects whitespace (spaces, tabs, breaks) and does not modify your alphanumeric content.' },
  { q: 'Is my text safe during cleaning?', a: 'Absolutely. All processing is done locally in your browser session. Your content is never stored on our servers.' }
];

const TextCleaner = () => {
  const faqs = useToolFaqs('/text-cleaner', DEFAULT_FAQS);
  const [text, setText] = useState('');
  const [trimSpaces, setTrimSpaces] = useState(true);
  const [removeBreaks, setRemoveBreaks] = useState(false);
  const [removeTabs, setRemoveTabs] = useState(false);
  const [trimLines, setTrimLines] = useState(false);
  const [result, setResult] = useState('');

  useEffect(() => {
    // Set meta tags
    document.title = 'Text Cleaner Tool: Clean and Format Text Online Fast';
    const metaDescription = document.querySelector('meta[name="description"]');
    const description = 'Clean and format your text online with our Text Cleaner Tool. Remove unwanted characters, extra spaces, tabs, and line breaks instantly for professional results.';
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

  const handleClean = () => {
    let cleaned = text;
    if (trimSpaces) cleaned = cleaned.replace(/  +/g, ' ');
    if (removeBreaks) cleaned = cleaned.replace(/\n+/g, ' ');
    if (removeTabs) cleaned = cleaned.replace(/\t/g, ' ');
    if (trimLines) cleaned = cleaned.split('\n').map(l => l.trim()).join('\n');
    setResult(cleaned.trim());
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(result);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-6 text-white leading-tight">
          Text Cleaner Tool: Clean and Format Text Online
        </h1>

      </div>

      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
          <h2 className="text-xl sm:text-2xl font-bold mb-6 text-[var(--fg)]">Clean Your Text</h2>

          <div className="mb-6">
            <label htmlFor="text" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
              Text to clean:
            </label>
            <textarea
              id="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste your text here..."
              className="w-full min-h-[200px] px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base resize-y focus:outline-none focus:border-[#667eea] transition-colors"
            />
          </div>

          <div className="mb-6 space-y-2">
            <label className="flex items-center gap-2 text-sm sm:text-base text-[var(--fg)]">
              <input
                type="checkbox"
                checked={trimSpaces}
                onChange={(e) => setTrimSpaces(e.target.checked)}
                className="w-4 h-4"
              />
              Remove extra spaces
            </label>
            <label className="flex items-center gap-2 text-sm sm:text-base text-[var(--fg)]">
              <input
                type="checkbox"
                checked={removeBreaks}
                onChange={(e) => setRemoveBreaks(e.target.checked)}
                className="w-4 h-4"
              />
              Remove line breaks
            </label>
            <label className="flex items-center gap-2 text-sm sm:text-base text-[var(--fg)]">
              <input
                type="checkbox"
                checked={removeTabs}
                onChange={(e) => setRemoveTabs(e.target.checked)}
                className="w-4 h-4"
              />
              Remove tabs
            </label>
            <label className="flex items-center gap-2 text-sm sm:text-base text-[var(--fg)]">
              <input
                type="checkbox"
                checked={trimLines}
                onChange={(e) => setTrimLines(e.target.checked)}
                className="w-4 h-4"
              />
              Trim each line
            </label>
          </div>

          <button
            onClick={handleClean}
            className="w-full px-6 py-4 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-xl text-base sm:text-lg font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg mb-6"
          >
            🧹 Clean Text
          </button>

          {result && (
            <div>
              <label className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                Cleaned result:
              </label>
              <textarea
                value={result}
                readOnly
                className="w-full min-h-[200px] px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base resize-y"
              />
              <button
                onClick={handleCopy}
                className="mt-3 px-4 py-2 bg-[var(--accent)] text-white rounded-lg font-semibold cursor-pointer transition-all hover:opacity-90"
              >
                📋 Copy to Clipboard
              </button>
            </div>
          )}
        </div>
        <div className='mt-12'>
          {/* Related Tools */}
          <RelatedTools currentToolHref="/text-cleaner" />
        </div>
        {/* Content Sections */}
        <div className="mt-12 space-y-8">
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Text Cleaner Tool: Clean and Format Text Online
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Messy text can slow you down and make reading difficult. A Text Cleaner Tool helps you fix text quickly. It allows you to clean text online, remove unwanted characters, and format your content neatly for easy use.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Why Use a Text Cleaner Tool
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Manually fixing text can be time-consuming. With a text formatting cleaner, you can remove extra spaces, line breaks, and errors in seconds. This tool is helpful for writers, students, marketers, and anyone working with large amounts of text. Using it ensures your content is easy to read and looks professional.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">
              Key Features of Text Cleaner Tool
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { title: 'Extra Space Removal', desc: 'Instantly collapse multiple consecutive spaces into a single space for consistent formatting.' },
                { title: 'Strip Line Breaks', desc: 'Remove all unnecessary line breaks and join text into a single cohesive paragraph automatically.' },
                { title: 'Tab Elimination', desc: 'Quickly find and remove all tab characters that often cause layout issues in different editors.' },
                { title: 'Line-by-Line Trim', desc: 'Clean up the start and end of every single line in your document to remove invisible clutter.' },
                { title: 'Privacy First', desc: 'Your text is processed locally in your browser—it is never uploaded or stored on any server.' },
                { title: '100% Free Access', desc: 'Clean as much text as you need with no subscription, registration, or hidden usage limits.' }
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
              Who Should Use the Text Cleaner?
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
              {[
                'Bloggers and Content Writers',
                'Developers cleaning code comments',
                'Students formatting bibliography',
                'Data analysts cleaning records',
                'Digital marketers for clean ads',
                'Anyone working with copied text'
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
              Manual Cleaning vs. Text Cleaner Tool
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[var(--bg)]">
                    <th className="py-4 px-6 text-[var(--fg)] font-bold border-b border-[var(--border)]">Manual Text Cleanup</th>
                    <th className="py-4 px-6 text-[var(--fg)] font-bold border-b border-[var(--border)]">Text Cleaner Online Tool</th>
                  </tr>
                </thead>
                <tbody className="text-[var(--fg)]">
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-4 px-6">extremely Slow & Tedious</td>
                    <td className="py-4 px-6 font-medium">Instant Bulk Cleaning</td>
                  </tr>
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-4 px-6">Easy to miss hidden characters</td>
                    <td className="py-4 px-6 font-medium">Automated detection of clutter</td>
                  </tr>
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-4 px-6">Frustrating for large datasets</td>
                    <td className="py-4 px-6 font-medium font-bold text-green-500">Perfect for thousands of lines</td>
                  </tr>
                  <tr>
                    <td className="py-4 px-6">Manual backspacing required</td>
                    <td className="py-4 px-6 font-medium">Click once for clean output</td>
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

export default TextCleaner;

