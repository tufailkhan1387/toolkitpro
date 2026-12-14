import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RelatedTools from './RelatedTools';
import { useToolFaqs } from '../hooks/useToolFaqs';

// Shown unless the FAQs are edited in the admin panel (Admin → FAQs).
const DEFAULT_FAQS = [
  { q: 'Can I generate a specific word count?', a: 'Yes, just switch the "Type" to "Words" and input your desired number.' },
  { q: 'Is it free for commercial use?', a: 'Absolutely. Use it for client mockups, presentations, and any professional project.' },
  { q: 'Is this the best placeholder text?', a: 'We offer three styles to ensure your mockup looks as realistic as possible.' },
  { q: 'Does it require registration?', a: 'No, it is a fully browser-based tool with no sign-up required.' }
];

const LoremIpsum = () => {
  const faqs = useToolFaqs('/lorem-ipsum', DEFAULT_FAQS);
  const [count, setCount] = useState(5);
  const [type, setType] = useState('paragraphs');
  const [style, setStyle] = useState('classic');
  const [startWithLorem, setStartWithLorem] = useState(true);
  const [output, setOutput] = useState('Click "Generate" to create Lorem Ipsum text...');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    // Set meta tags
    document.title = 'Lorem Ipsum Text Generator – Free Dummy Text & Placeholder Text Generator Online';
    const metaDescription = document.querySelector('meta[name="description"]');
    const description = 'Generate clean placeholder text instantly with our Lorem Ipsum Generator. Create dummy text, sample text, and lorem ipsum paragraphs for designers and developers.';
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

  const loremWords = ['lorem', 'ipsum', 'dolor', 'sit', 'amet', 'consectetur', 'adipiscing', 'elit', 'sed', 'do', 'eiusmod', 'tempor', 'incididunt', 'ut', 'labore', 'et', 'dolore', 'magna', 'aliqua', 'enim', 'ad', 'minim', 'veniam', 'quis', 'nostrud', 'exercitation', 'ullamco', 'laboris', 'nisi', 'aliquip', 'ex', 'ea', 'commodo', 'consequat', 'duis', 'aute', 'irure', 'in', 'reprehenderit', 'voluptate', 'velit', 'esse', 'cillum', 'fugiat', 'nulla', 'pariatur', 'excepteur', 'sint', 'occaecat', 'cupidatat', 'non', 'proident', 'sunt', 'culpa', 'qui', 'officia', 'deserunt', 'mollit', 'anim', 'id', 'est', 'laborum'];
  const hipsterWords = ['artisan', 'craft', 'organic', 'sustainable', 'vinyl', 'aesthetic', 'brooklyn', 'authentic', 'ethical', 'vegan', 'gluten-free', 'raw', 'denim', 'sriracha', 'kombucha', 'selfie', 'mixtape', 'polaroid', 'hashtag', 'literally', 'whatever', 'meditation', 'mindful', 'curated', 'bespoke', 'truffle', 'thundercats', 'twee', 'vlog', 'wayfarers'];
  const businessWords = ['synergy', 'leverage', 'optimize', 'streamline', 'innovative', 'scalable', 'robust', 'enterprise', 'solution', 'strategy', 'growth', 'market', 'revenue', 'stakeholder', 'deliverable', 'milestone', 'benchmark', 'analytics', 'metrics', 'ROI', 'KPI', 'agile', 'pivot', 'disrupt', 'ecosystem', 'paradigm'];

  const getWords = (styleType) => {
    if (styleType === 'hipster') return [...loremWords, ...hipsterWords];
    if (styleType === 'business') return [...loremWords, ...businessWords];
    return loremWords;
  };

  const generateSentence = (words, startWithLoremText, isFirst) => {
    const len = Math.floor(Math.random() * 10) + 7;
    let sentence = [];
    if (startWithLoremText && isFirst) {
      sentence = ['Lorem', 'ipsum', 'dolor', 'sit', 'amet'];
    }
    while (sentence.length < len) {
      sentence.push(words[Math.floor(Math.random() * words.length)]);
    }
    sentence[0] = sentence[0].charAt(0).toUpperCase() + sentence[0].slice(1);
    return sentence.join(' ') + '.';
  };

  const generateParagraph = (words, startWithLoremText, isFirst) => {
    const sentenceCount = Math.floor(Math.random() * 4) + 4;
    let sentences = [];
    for (let i = 0; i < sentenceCount; i++) {
      sentences.push(generateSentence(words, startWithLoremText && isFirst, i === 0 && isFirst));
    }
    return sentences.join(' ');
  };

  const generateLorem = () => {
    const words = getWords(style);
    let result = [];
    if (type === 'words') {
      let wordList = startWithLorem ? ['Lorem', 'ipsum', 'dolor', 'sit', 'amet'] : [];
      while (wordList.length < count) {
        wordList.push(words[Math.floor(Math.random() * words.length)]);
      }
      result = [wordList.slice(0, count).join(' ')];
    } else if (type === 'sentences') {
      for (let i = 0; i < count; i++) {
        result.push(generateSentence(words, startWithLorem, i === 0));
      }
    } else {
      for (let i = 0; i < count; i++) {
        result.push(generateParagraph(words, startWithLorem, i === 0));
      }
    }
    setOutput(result.join('\n\n'));
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(output).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      {/* Hero Header */}
      <div className="bg-gradient-to-r from-[#f59e0b] to-[#ef4444] text-white py-12 sm:py-20 px-4 sm:px-6 text-center">
        <div className="text-5xl sm:text-7xl mb-6 drop-shadow-lg">📄</div>
        <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold mb-4 text-white drop-shadow-md leading-tight">
          Lorem Ipsum Generator
        </h1>
        <p className="text-lg sm:text-2xl opacity-90 max-w-2xl mx-auto font-medium">
          Generate professional placeholder text for your design and development projects instantly.
        </p>
      </div>

      <div className="flex-1 max-w-[1000px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-16">
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-10 shadow-2xl space-y-8">
          {/* Controls Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="block text-sm font-bold text-[var(--fg)] uppercase tracking-wider opacity-70">
                Quantity
              </label>
              <input
                type="number"
                value={count}
                onChange={(e) => setCount(Math.max(1, parseInt(e.target.value) || 1))}
                min="1"
                max="100"
                className="w-full px-5 py-4 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-lg font-bold focus:outline-none focus:border-[#f59e0b] transition-all shadow-sm"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-bold text-[var(--fg)] uppercase tracking-wider opacity-70">
                Type
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full px-5 py-4 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-lg font-bold focus:outline-none focus:border-[#f59e0b] transition-all cursor-pointer shadow-sm"
              >
                <option value="paragraphs">Paragraphs</option>
                <option value="sentences">Sentences</option>
                <option value="words">Words</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-bold text-[var(--fg)] uppercase tracking-wider opacity-70">
                Style
              </label>
              <select
                value={style}
                onChange={(e) => setStyle(e.target.value)}
                className="w-full px-5 py-4 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-lg font-bold focus:outline-none focus:border-[#f59e0b] transition-all cursor-pointer shadow-sm"
              >
                <option value="classic">Classic Latin</option>
                <option value="hipster">Hipster Modern</option>
                <option value="business">Business Corporate</option>
              </select>
            </div>
          </div>

          {/* Options */}
          <div className="flex items-center gap-3 bg-[var(--bg)] p-4 rounded-xl border border-[var(--border)]">
            <input
              type="checkbox"
              id="startWithLorem"
              checked={startWithLorem}
              onChange={(e) => setStartWithLorem(e.target.checked)}
              className="w-6 h-6 cursor-pointer accent-[#f59e0b] rounded-lg"
            />
            <label htmlFor="startWithLorem" className="text-base font-bold text-[var(--fg)] cursor-pointer select-none">
              Start with "Lorem ipsum dolor sit amet..."
            </label>
          </div>

          {/* Buttons */}
          <div className="flex flex-col sm:flex-row gap-4">
            <button
              onClick={generateLorem}
              className="flex-1 px-8 py-5 bg-gradient-to-r from-[#f59e0b] to-[#ef4444] text-white rounded-2xl font-black text-xl shadow-xl hover:translate-y-[-2px] hover:shadow-[#f59e0b]/20 transition-all active:scale-[0.98]"
            >
              ⚡ Generate Placeholder
            </button>
            <button
              onClick={handleCopy}
              className={`px-10 py-5 rounded-2xl font-black text-xl border-2 transition-all flex items-center justify-center gap-2 ${copied
                  ? 'bg-green-500 border-green-500 text-white shadow-lg'
                  : 'border-[#f59e0b] text-[#f59e0b] hover:bg-[#f59e0b] hover:text-white'
                }`}
            >
              {copied ? '✅ COPIED!' : '📋 COPY'}
            </button>
          </div>

          {/* Output Area */}
          <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-[#f59e0b] to-[#ef4444] rounded-2xl blur opacity-10 group-hover:opacity-20 transition duration-1000"></div>
            <div className="relative p-6 sm:p-10 bg-[var(--bg)] border-2 border-[var(--border)] rounded-2xl min-h-[400px] whitespace-pre-wrap text-[var(--fg)] leading-relaxed text-base sm:text-xl font-medium shadow-inner overflow-hidden">
              {output}
            </div>
          </div>
        </div>

        <div className="mt-16">
          <RelatedTools currentToolHref="/lorem-ipsum" />
        </div>

        {/* SEO Content Sections */}
        <div className="mt-20 space-y-16">
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-3xl p-8 sm:p-12 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#f59e0b]/5 rounded-bl-full"></div>
            <h2 className="text-3xl font-extrabold text-[var(--fg)] mb-8 border-l-8 border-[#f59e0b] pl-6">
              Lorem Ipsum Text Generator – Professional Tool
            </h2>
            <div className="space-y-6 text-lg text-[var(--fg)] opacity-80 leading-relaxed">
              <p>
                Designers and developers often need placeholder content while building websites, apps, or print layouts. Our <strong>lorem ipsum text generator</strong> is a free and powerful dummy text generator that helps you create filler text instantly for any design or development project.
              </p>
              <p className="font-bold text-[var(--fg)]">
                Whether you are designing a website mockup, app interface, landing page, or brochure layout, this sample text generator provides ready-to-use lorem ipsum text in seconds.
              </p>
            </div>
          </section>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-3xl p-8 shadow-lg">
              <h3 className="text-2xl font-bold mb-6 text-[#f59e0b]">What is Lorem Ipsum?</h3>
              <p className="text-[var(--fg)] opacity-70 leading-relaxed mb-6">
                Lorem ipsum text is standard dummy text used in web design, publishing, and graphic design to fill content areas before final copy is available. It allows teams to focus on visual structure without being distracted by readable content.
              </p>
              <ul className="space-y-3">
                {['Visualize layout structure', 'Maintain design balance', 'Focus on typography', 'Professional presentations'].map((item, i) => (
                  <li key={i} className="flex items-center gap-3 font-bold opacity-80">
                    <span className="text-[#f59e0b]">✓</span> {item}
                  </li>
                ))}
              </ul>
            </section>

            <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-3xl p-8 shadow-lg">
              <h3 className="text-2xl font-bold mb-6 text-[#ef4444]">Why Use Our Tool?</h3>
              <p className="text-[var(--fg)] opacity-70 leading-relaxed mb-6">
                Manually copying and pasting dummy text can be inconsistent. Our generator provides three distinct styles to match your project's tone:
              </p>
              <div className="space-y-4">
                <div className="p-3 bg-[var(--bg)] rounded-xl border border-[var(--border)]">
                  <span className="font-bold text-[#f59e0b]">Classic:</span> Standard Latin text.
                </div>
                <div className="p-3 bg-[var(--bg)] rounded-xl border border-[var(--border)]">
                  <span className="font-bold text-[#f59e0b]">Hipster:</span> Trendy, modern vocabulary.
                </div>
                <div className="p-3 bg-[var(--bg)] rounded-xl border border-[var(--border)]">
                  <span className="font-bold text-[#f59e0b]">Business:</span> Professional corporate jargon.
                </div>
              </div>
            </section>
          </div>

          {/* FAQ & Final CTA */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-3xl p-8 sm:p-12 shadow-lg">
            <h2 className="text-3xl font-bold text-center mb-12">Frequently Asked Questions</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {faqs.map((faq, i) => (
                <div key={i} className="p-6 bg-[var(--bg)] rounded-2xl border border-[var(--border)]">
                  <h4 className="font-bold text-[#f59e0b] mb-2">Q: {faq.q}</h4>
                  <p className="opacity-70 text-sm leading-relaxed">{faq.a}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      <footer className="text-center py-12 text-[var(--muted)] text-sm border-t border-[var(--border)] mt-auto bg-[var(--bg)]">
        <p className="mb-4">
          <Link to="/" className="text-[#f59e0b] font-extrabold hover:underline">
            ← Back to ToolKit Pro
          </Link>
        </p>
        <p>© {new Date().getFullYear()} ToolKit Pro - Your Professional Web Utilities Hub</p>
      </footer>
    </div>
  );
};

export default LoremIpsum;
