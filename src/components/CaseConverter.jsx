import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RelatedTools from './RelatedTools';
import { useToolFaqs } from '../hooks/useToolFaqs';

// Shown unless the FAQs are edited in the admin panel (Admin → FAQs).
const DEFAULT_FAQS = [
  { q: 'Is this Case Converter free to use?', a: 'Yes, our tool is 100% free with no limits on the number of conversions or text length.' },
  { q: 'Does it support special characters?', a: 'Yes, the tool handles numbers and symbols while focusing on changing the case of alphabet letters.' },
  { q: 'What is Sentence Case?', a: 'Sentence case capitalizes only the first letter of each sentence and proper nouns, similar to standard prose.' },
  { q: 'Is my text secure?', a: 'Absolutely. All conversions happen within your browser; your text is never uploaded to any server.' }
];

const CaseConverter = () => {
  const faqs = useToolFaqs('/case-converter', DEFAULT_FAQS);
  const [text, setText] = useState('');
  const [result, setResult] = useState('');

  useEffect(() => {
    // Set meta tags
    document.title = 'Case Converter Tool: Change Text Case Instantly Online';
    const metaDescription = document.querySelector('meta[name="description"]');
    const description = 'Use our Case Converter Tool to convert text to uppercase, lowercase, title case, or sentence case instantly. Fast, accurate, and easy-to-use digital text tool.';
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

  const toSentence = (text) => {
    text = text.toLowerCase();
    return text.replace(/(^\s*\w|[.!?]\s*\w)/g, c => c.toUpperCase());
  };

  const toTitle = (text) => {
    return text.toLowerCase().replace(/\b\w+/g, w => w[0].toUpperCase() + w.slice(1));
  };

  const handleConvert = (mode) => {
    let converted = '';
    if (mode === 'upper') converted = text.toUpperCase();
    else if (mode === 'lower') converted = text.toLowerCase();
    else if (mode === 'sentence') converted = toSentence(text);
    else if (mode === 'title') converted = toTitle(text);
    setResult(converted);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(result);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-6 text-white leading-tight">
          Case Converter Tool: Change Text Case Instantly Online
        </h1>
      </div>

      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
          <h2 className="text-xl sm:text-2xl font-bold mb-6 text-[var(--fg)]">Convert Text Case</h2>

          <div className="mb-6">
            <label htmlFor="text" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
              Text to convert:
            </label>
            <textarea
              id="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste your text here..."
              className="w-full min-h-[200px] px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base resize-y focus:outline-none focus:border-[#667eea] transition-colors"
            />
          </div>

          <div className="flex flex-wrap gap-3 mb-6">
            <button
              onClick={() => handleConvert('upper')}
              className="px-4 py-2 bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)] rounded-lg font-semibold cursor-pointer transition-all hover:bg-[var(--accent)] hover:text-white"
            >
              UPPERCASE
            </button>
            <button
              onClick={() => handleConvert('lower')}
              className="px-4 py-2 bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)] rounded-lg font-semibold cursor-pointer transition-all hover:bg-[var(--accent)] hover:text-white"
            >
              lowercase
            </button>
            <button
              onClick={() => handleConvert('sentence')}
              className="px-4 py-2 bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)] rounded-lg font-semibold cursor-pointer transition-all hover:bg-[var(--accent)] hover:text-white"
            >
              Sentence case
            </button>
            <button
              onClick={() => handleConvert('title')}
              className="px-4 py-2 bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)] rounded-lg font-semibold cursor-pointer transition-all hover:bg-[var(--accent)] hover:text-white"
            >
              Title Case
            </button>
          </div>

          {result && (
            <div className="mb-6">
              <label className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                Converted text:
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
          <RelatedTools currentToolHref="/case-converter" />
        </div>
        {/* Content Sections */}
        <div className="mt-12 space-y-8">
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              How to Use the Case Converter Tool?
            </h2>
            <ol className="list-decimal list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              <li>Paste your text into the input box.</li>
              <li>Select the desired option: uppercase to lowercase converter, sentence case converter, title case generator, or others.</li>
              <li>Click "Convert."</li>
              <li>Copy your formatted text and use it wherever needed.</li>
            </ol>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Whether you're a student, content creator, or professional, this Case Converter Tool makes writing faster, easier, and error-free.
            </p>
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

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg overflow-hidden">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">
              Manual Editing vs. Case Converter Tool
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[var(--bg)]">
                    <th className="py-4 px-6 text-[var(--fg)] font-bold border-b border-[var(--border)]">Manual Text Editing</th>
                    <th className="py-4 px-6 text-[var(--fg)] font-bold border-b border-[var(--border)]">Case Converter Online</th>
                  </tr>
                </thead>
                <tbody className="text-[var(--fg)]">
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-4 px-6">Slow & Tedious process</td>
                    <td className="py-4 px-6 font-medium">Instant One-click results</td>
                  </tr>
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-4 px-6">Prone to capitalization errors</td>
                    <td className="py-4 px-6 font-medium">100% Accurate Case Logic</td>
                  </tr>
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-4 px-6">Difficult for large text blocks</td>
                    <td className="py-4 px-6 font-medium font-bold text-green-500">Perfect for all text lengths</td>
                  </tr>
                  <tr>
                    <td className="py-4 px-6">Manual typing required</td>
                    <td className="py-4 px-6 font-medium">Automated text transformation</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Who Benefits from the Case Converter?
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
              {[
                'Students for academic writing',
                'Content creators and Bloggers',
                'Social Media Managers',
                'Business professionals for emails',
                'Developers for code strings',
                'Anyone who wants clean text'
              ].map(item => (
                <div key={item} className="flex items-center gap-3 p-3 bg-[var(--bg)] border border-[var(--border)] rounded-lg text-[var(--fg)]">
                  <span className="text-green-500 font-bold shrink-0">✓</span>
                  <span className="text-sm sm:text-base">{item}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Easy Ways to Change Text Case
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { title: 'Uppercase Conversion', desc: 'Instantly convert any text to all uppercase for emphasis or document headings.' },
                { title: 'Lowercase Switch', desc: 'Quickly change text to all lowercase letters for formal or casual writing styles.' },
                { title: 'Sentence Case', desc: 'Automatically capitalize only the first letter of each sentence for better readability.' },
                { title: 'Title Case Generator', desc: 'Properly capitalize each word in your text for titles and blog post headers.' },
                { title: 'Real-Time Editing', desc: 'View changes instantly as you click different case options with no processing lag.' },
                { title: 'One-Click Copy', desc: 'Quickly copy your perfectly formatted text to use in any other application immediately.' }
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
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Case Converter Tool: Change Text Case Instantly
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Formatting text can be time-consuming, especially when you need consistency across emails, documents, or online content. A Case Converter Tool helps you transform your text quickly and effortlessly, ensuring your writing always looks polished.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <p className="text-[var(--fg)] text-lg sm:text-xl leading-relaxed">
              Quickly switch between upper, lower, sentence, and title case. Formatting text can be time-consuming; use our tool to transform your text quickly and effortlessly.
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
    </div >
  );
};

export default CaseConverter;

