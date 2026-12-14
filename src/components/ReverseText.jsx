import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RelatedTools from './RelatedTools';
import { useToolFaqs } from '../hooks/useToolFaqs';

// Shown unless the FAQs are edited in the admin panel (Admin → FAQs).
const DEFAULT_FAQS = [
  { q: 'Is this Reverse Text generator free?', a: 'Yes, our generator is 100% free with no limits on the length of text or number of flips.' },
  { q: 'What can I reverse with this tool?', a: 'You can reverse individual characters, change the order of words, or flip the sequence of lines in a list.' },
  { q: 'Can I use this for social media bios?', a: 'Absolutely! It is widely used for creating unique looking text for platform profiles and captions.' },
  { q: 'Is my text secure with this online tool?', a: 'Yes. All transformations are performed locally in your browser session. Your text is never sent to any server.' }
];

const ReverseText = () => {
  const faqs = useToolFaqs('/reverse-text', DEFAULT_FAQS);
  const [text, setText] = useState('');
  const [result, setResult] = useState('');

  useEffect(() => {
    // Set meta tags
    document.title = 'Reverse Text Generator Online: Flip Text, Mirror Text & Reverse Words';
    const metaDescription = document.querySelector('meta[name="description"]');
    const description = 'Easily reverse text online with our Reverse Text Generator. Flip text, create mirror text, reverse words, or reverse strings instantly. Fast, free, and secure digital tool.';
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

  const handleReverse = (mode) => {
    let reversed = '';
    if (mode === 'chars') reversed = text.split('').reverse().join('');
    else if (mode === 'words') reversed = text.split(/\s+/).reverse().join(' ');
    else if (mode === 'lines') reversed = text.split(/\r?\n/).reverse().join('\n');
    setResult(reversed);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(result);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-6 text-white leading-tight">
          Reverse Text Generator: Flip Your Text Online Instantly
        </h1>

      </div>

      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
          <h2 className="text-xl sm:text-2xl font-bold mb-6 text-[var(--fg)]">Reverse Your Text</h2>

          <div className="mb-6">
            <label htmlFor="text" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
              Text to reverse:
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
              onClick={() => handleReverse('chars')}
              className="px-4 py-2 bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)] rounded-lg font-semibold cursor-pointer transition-all hover:bg-[var(--accent)] hover:text-white"
            >
              Reverse characters
            </button>
            <button
              onClick={() => handleReverse('words')}
              className="px-4 py-2 bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)] rounded-lg font-semibold cursor-pointer transition-all hover:bg-[var(--accent)] hover:text-white"
            >
              Reverse word order
            </button>
            <button
              onClick={() => handleReverse('lines')}
              className="px-4 py-2 bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)] rounded-lg font-semibold cursor-pointer transition-all hover:bg-[var(--accent)] hover:text-white"
            >
              Reverse line order
            </button>
          </div>

          {result && (
            <div className="mb-6">
              <label className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                Reversed result:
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
          <RelatedTools currentToolHref="/reverse-text" />
        </div>
        {/* Content Sections */}
        <div className="mt-12 space-y-8">
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Reverse Text Generator: Flip Your Text Online Instantly
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Looking for a fun and easy way to play with text? Our Reverse Text Generator lets you flip your words in seconds. Whether it's for a playful message, a social media post, or just experimenting with text, this tool makes it simple to turn ordinary text into something eye-catching.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              What Is a Reverse Text Generator?
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              A reverse text generator takes your regular text and flips it backward. You can reverse words online, create mirror text, or even reverse strings for coding practice. It's fast, simple, and works for anything from a single word to full paragraphs.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">
              Key Features of Reverse Text Generator
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { title: 'Character Reversal', desc: 'Flip every single character in your text backwards to create a mirror or secret message.' },
                { title: 'Word Order Flip', desc: 'Reverse the order of words in a sentence while keeping the character order within words intact.' },
                { title: 'Reverse Lines', desc: 'Flip the order of lines in a list or multi-paragraph document instantly without manual cutting.' },
                { title: 'Instant Processing', desc: 'Get results immediately as you click—no waiting for server-side processing or loading.' },
                { title: 'Privacy Focused', desc: 'Processing happens entirely in your browser; your text is never stored or sent to any server.' },
                { title: '100% Free', desc: 'Enjoy unlimited transformations with no hidden fees, registration, or usage limits.' }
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
              Who Can Benefit from Flipping Text?
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
              {[
                'Social Media Managers for unique bios',
                'Developers testing string manipulations',
                'Content creators for creative headers',
                'Designers needing mirrored text elements',
                'Students and educators for puzzles',
                'Anyone sending playful messages'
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
              How to Use the Reverse Text Generator
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Using the tool couldn't be simpler:
            </p>
            <ol className="list-decimal list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              <li>Type your text into the input box.</li>
              <li>Click the "Reverse Text" button.</li>
              <li>Copy your reversed text and use it anywhere you like.</li>
            </ol>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              It's quick, free, and works on any device—no downloads required.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg overflow-hidden">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">
              Manual Reversal vs. Online Reverse Tool
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[var(--bg)]">
                    <th className="py-4 px-6 text-[var(--fg)] font-bold border-b border-[var(--border)]">Manual Text Reversal</th>
                    <th className="py-4 px-6 text-[var(--fg)] font-bold border-b border-[var(--border)]">Reverse Text Generator Tool</th>
                  </tr>
                </thead>
                <tbody className="text-[var(--fg)]">
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-4 px-6">extremely Slow & Tedious</td>
                    <td className="py-4 px-6 font-medium">Instant One-click transformation</td>
                  </tr>
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-4 px-6">High probability of typing errors</td>
                    <td className="py-4 px-6 font-medium">100% Precise Character Logic</td>
                  </tr>
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-4 px-6">Impractical for long sentences</td>
                    <td className="py-4 px-6 font-medium font-bold text-green-500">Effortlessly handles long text blocks</td>
                  </tr>
                  <tr>
                    <td className="py-4 px-6">Requires careful manual focus</td>
                    <td className="py-4 px-6 font-medium">Automated & Hassle-free</td>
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
    </div >
  );
};

export default ReverseText;

