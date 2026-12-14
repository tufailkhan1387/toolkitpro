import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RelatedTools from './RelatedTools';
import { useToolFaqs } from '../hooks/useToolFaqs';

// Shown unless the FAQs are edited in the admin panel (Admin → FAQs).
const DEFAULT_FAQS = [
  { q: 'Can I remove duplicate lines only?', a: 'Yes, the tool can detect and remove repeated lines from your text automatically.' },
  { q: 'Does it change the original formatting?', a: 'No, it keeps the structure and spacing intact while removing duplicate entries.' },
  { q: 'Is it useful for SEO content?', a: 'Yes, removing repeated keywords and duplicate lines improves readability and SEO structure significantly.' },
  { q: 'Can I use it for large data files?', a: 'Yes, the tool supports large text inputs efficiently without slowing down your browser.' }
];

const RemoveDuplicates = () => {
  const faqs = useToolFaqs('/remove-duplicates', DEFAULT_FAQS);
  const [text, setText] = useState('');
  const [result, setResult] = useState('');
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [removeEmpty, setRemoveEmpty] = useState(true);

  useEffect(() => {
    // Set meta tags
    document.title = 'Duplicate Line Remover: Free Online Tool to Remove Duplicate Text Instantly';
    const metaDescription = document.querySelector('meta[name="description"]');
    const description = 'Remove duplicates instantly with our powerful online tool. Delete duplicate lines, repeated words, and entries. Perfect for cleaning lists, data, and improving content clarity.';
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

  const handleRemove = () => {
    if (!text.trim()) {
      setResult('');
      return;
    }

    const lines = text.split(/\r?\n/);
    const seen = new Set();
    const unique = [];

    for (let line of lines) {
      if (removeEmpty && !line.trim()) continue;

      const compareValue = caseSensitive ? line : line.toLowerCase();

      if (!seen.has(compareValue)) {
        seen.add(compareValue);
        unique.push(line);
      }
    }
    setResult(unique.join('\n'));
  };

  const handleCopy = () => {
    if (!result) return;
    navigator.clipboard.writeText(result);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-6 text-white leading-tight">
          Duplicate Line Remover: Free Online Tool to Remove Duplicate Text Instantly
        </h1>
      </div>

      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <div>
              <label htmlFor="text" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                Input Text (Paste your list or paragraph here):
              </label>
              <textarea
                id="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Paste your text with duplicates here..."
                className="w-full min-h-[300px] px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base resize-y focus:outline-none focus:border-[#667eea] transition-colors"
              />
            </div>
            <div>
              <label className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                Unique Results:
              </label>
              <textarea
                value={result}
                readOnly
                placeholder="Unique text will appear here..."
                className="w-full min-h-[300px] px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base resize-y focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-4 mb-6">
            <label className="flex items-center gap-2 text-sm sm:text-base text-[var(--fg)] cursor-pointer">
              <input
                type="checkbox"
                checked={caseSensitive}
                onChange={(e) => setCaseSensitive(e.target.checked)}
                className="w-4 h-4 rounded border-[var(--border)] text-[#667eea] focus:ring-[#667eea]"
              />
              Case Sensitive
            </label>
            <label className="flex items-center gap-2 text-sm sm:text-base text-[var(--fg)] cursor-pointer">
              <input
                type="checkbox"
                checked={removeEmpty}
                onChange={(e) => setRemoveEmpty(e.target.checked)}
                className="w-4 h-4 rounded border-[var(--border)] text-[#667eea] focus:ring-[#667eea]"
              />
              Remove Empty Lines
            </label>
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            <button
              onClick={handleRemove}
              className="flex-1 px-6 py-4 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-xl text-base sm:text-lg font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg shadow-[#667eea]/20"
            >
              🚀 Remove Duplicates
            </button>
            <button
              onClick={handleCopy}
              disabled={!result}
              className="px-6 py-4 bg-[var(--bg)] border-2 border-[var(--border)] text-[var(--fg)] rounded-xl text-base sm:text-lg font-semibold cursor-pointer transition-all hover:border-[#667eea] hover:text-[#667eea] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              📋 Copy Result
            </button>
          </div>

          <div className="mt-8 pt-6 border-t border-[var(--border)]">
            <p className="text-xs sm:text-sm text-[var(--muted)] text-center">
              Works locally in your browser. Your data is not sent to any server.
            </p>
          </div>
        </div>

        <div className='mt-12'>
          <RelatedTools currentToolHref="/remove-duplicates" />
        </div>

        {/* Content Sections */}
        <div className="mt-12 space-y-10">
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h1 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Duplicate Line Remover: Free Online Tool to Remove Duplicate Text Instantly
            </h1>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Duplicate content can make your document messy, unorganized, and difficult to manage. <strong>Remove Duplicates</strong> is a powerful online tool that helps you remove duplicate text, delete duplicate lines, remove repeated words, and remove duplicate entries in seconds. It also acts as a unique text generator, helping you clean your content efficiently. Whether you are organizing a list, cleaning up a text file, or preparing data for analysis, this <strong>duplicate line remover</strong> saves time and improves accuracy.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              How Does the Remove Duplicates Tool Work?
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Using the tool is simple:
            </p>
            <ol className="list-decimal list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              <li>Paste your text, list, or data into the input box.</li>
              <li>Click the remove duplicates button.</li>
              <li>Get unique text instantly.</li>
            </ol>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mt-4">
              The system automatically detects repeated entries and removes them while keeping the original formatting intact.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">
              Key Features of Remove Duplicates
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { title: 'Remove Duplicate Lines', desc: 'Quickly eliminate repeated lines from large text blocks and lists.' },
                { title: 'Remove Duplicate Words', desc: 'Clean up repeated words within a paragraph or document easily.' },
                { title: 'Case Settings', desc: 'Choose whether uppercase and lowercase words are treated as same.' },
                { title: 'Large File Support', desc: 'Process long documents and data lists without performance lag.' },
                { title: 'Instant Processing', desc: 'Get results accurately within seconds with one-click removal.' },
                { title: 'Formatting Safe', desc: 'Your original structure and spacing are preserved perfectly.' }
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
              What is the Remove Duplicates Tool?
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Remove Duplicates is an online text cleaning tool designed to remove duplicate lines from text, eliminate repeated words, clean up lists and datasets, and improve document organization. It is ideal for students, writers, developers, marketers, and data analysts who need clean and structured content.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Why Use an Online Duplicate Remover?
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Duplicate text can cause data errors, SEO issues, poor document formatting, and confusion in lists or records. Using a duplicate line remover helps improve content clarity, organize data properly, save editing time, increase productivity, and maintain clean datasets.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Instead of manually checking each line, the tool removes duplicate sentences and repeated entries automatically in seconds.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Who Can Benefit from Remove Duplicates?
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
              {[
                'Content writers cleaning text',
                'Students organizing notes',
                'Developers managing snippets',
                'Data analysts preparing data',
                'SEO professionals removing keywords',
                'Anyone handling large text files'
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
              Remove Duplicates vs Manual Editing
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[var(--bg)]">
                    <th className="py-4 px-6 text-[var(--fg)] font-bold border-b border-[var(--border)]">Manual Editing</th>
                    <th className="py-4 px-6 text-[var(--fg)] font-bold border-b border-[var(--border)]">Remove Duplicates Tool</th>
                  </tr>
                </thead>
                <tbody className="text-[var(--fg)]">
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-4 px-6">Time-consuming & tedious</td>
                    <td className="py-4 px-6 font-medium">Instant processing</td>
                  </tr>
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-4 px-6">Risk of missing duplicates</td>
                    <td className="py-4 px-6 font-medium">Accurate detection</td>
                  </tr>
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-4 px-6">Not practical for large data</td>
                    <td className="py-4 px-6 font-medium font-bold text-green-500">Handles large text easily</td>
                  </tr>
                  <tr>
                    <td className="py-4 px-6">Requires focus and effort</td>
                    <td className="py-4 px-6 font-medium">One-click solution</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mt-6 italic">
              This makes Remove Duplicates a practical and efficient text cleaning tool.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Common Use Cases
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Cleaning email lists, removing duplicate keywords, organizing research data, preparing CSV text files, cleaning copied content, and managing product lists. The tool works well for both simple text and structured lists.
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

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed text-center font-medium">
              Remove Duplicates is a fast, reliable, and easy-to-use duplicate line remover for cleaning repeated text, words, lines, or entries. Whether you are managing data, editing documents, or organizing content, this tool helps you save time, maintain accuracy, and generate unique text effortlessly.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <p className="text-[var(--fg)] text-lg sm:text-xl leading-relaxed">
              Clean your content and remove duplicate lines or text instantly! Duplicate content can make your document messy and unorganized. Use this tool to clean your content efficiently.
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

export default RemoveDuplicates;
