import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RelatedTools from './RelatedTools';
import { useToolFaqs } from '../hooks/useToolFaqs';

// Shown unless the FAQs are edited in the admin panel (Admin → FAQs).
const DEFAULT_FAQS = [
  { q: 'Can I sort lines alphabetically only?', a: 'Yes, the tool allows alphabetical sorting in both ascending (A-Z) and descending (Z-A) order.' },
  { q: 'Does it preserve the original formatting?', a: 'Yes, your text structure and line spacing remain exactly as pasted while sorting.' },
  { q: 'Can it remove duplicates while sorting?', a: 'Yes, you can enable the "Remove Duplicates" option to generate unique lines automatically.' },
  { q: 'Is it suitable for large datasets?', a: 'Yes, the tool efficiently processes large text inputs, long lists, and data-heavy files.' }
];

const SortLines = () => {
  const faqs = useToolFaqs('/sort-lines', DEFAULT_FAQS);
  const [text, setText] = useState('');
  const [result, setResult] = useState('');
  const [sortType, setSortType] = useState('asc'); // asc, desc, numeric, length, random
  const [removeDuplicates, setRemoveDuplicates] = useState(false);
  const [caseSensitive, setCaseSensitive] = useState(false);

  useEffect(() => {
    // Set meta tags
    document.title = 'Sort Text Online: Free Tool to Organize Lines Instantly';
    const metaDescription = document.querySelector('meta[name="description"]');
    const description = 'Sort lines alphabetically, numerically, or by length with our free online text line sorter. Organize lists instantly and improve document structure efficiently.';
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

  const handleSort = () => {
    if (!text.trim()) {
      setResult('');
      return;
    }

    let lines = text.split(/\r?\n/);

    // Optional Duplicate Removal
    if (removeDuplicates) {
      const seen = new Set();
      lines = lines.filter(line => {
        const compareValue = caseSensitive ? line : line.toLowerCase();
        if (seen.has(compareValue)) return false;
        seen.add(compareValue);
        return true;
      });
    }

    // Sorting Logic
    lines.sort((a, b) => {
      let aVal = a;
      let bVal = b;

      if (!caseSensitive && sortType !== 'numeric') {
        aVal = a.toLowerCase();
        bVal = b.toLowerCase();
      }

      switch (sortType) {
        case 'asc':
          return aVal.localeCompare(bVal);
        case 'desc':
          return bVal.localeCompare(aVal);
        case 'numeric':
          const numA = parseFloat(a.replace(/[^\d.-]/g, '')) || 0;
          const numB = parseFloat(b.replace(/[^\d.-]/g, '')) || 0;
          return numA - numB;
        case 'length':
          return a.length - b.length;
        case 'random':
          return Math.random() - 0.5;
        default:
          return 0;
      }
    });

    setResult(lines.join('\n'));
  };

  const handleCopy = () => {
    if (!result) return;
    navigator.clipboard.writeText(result);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-6 text-white leading-tight">
          Sort Text Online: Free Tool to Organize Lines Instantly
        </h1>

      </div>

      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <div>
              <label htmlFor="text" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                Input Text (One item per line):
              </label>
              <textarea
                id="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Paste your unordered list here..."
                className="w-full min-h-[300px] px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base resize-y focus:outline-none focus:border-[#667eea] transition-colors"
              />
            </div>
            <div>
              <label className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                Sorted Result:
              </label>
              <textarea
                value={result}
                readOnly
                placeholder="Organized text will appear here..."
                className="w-full min-h-[300px] px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base resize-y focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-4 mb-6 p-4 bg-[var(--bg)] rounded-xl border border-[var(--border)]">
            <div className="flex flex-col gap-2 min-w-[200px]">
              <label className="text-sm font-semibold text-[var(--fg)]">Sort Method:</label>
              <select
                value={sortType}
                onChange={(e) => setSortType(e.target.value)}
                className="px-3 py-2 border border-[var(--border)] rounded-lg bg-[var(--card-bg)] text-[var(--fg)] focus:outline-none focus:border-[#667eea]"
              >
                <option value="asc">Alphabetical (A-Z)</option>
                <option value="desc">Reverse Alphabetical (Z-A)</option>
                <option value="numeric">Numerical Order</option>
                <option value="length">By Line Length</option>
                <option value="random">Shuffle (Random)</option>
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-6">
              <label className="flex items-center gap-2 text-sm sm:text-base text-[var(--fg)] cursor-pointer mt-6">
                <input
                  type="checkbox"
                  checked={removeDuplicates}
                  onChange={(e) => setRemoveDuplicates(e.target.checked)}
                  className="w-4 h-4 rounded border-[var(--border)] text-[#667eea]"
                />
                Remove Duplicates
              </label>
              <label className="flex items-center gap-2 text-sm sm:text-base text-[var(--fg)] cursor-pointer mt-6">
                <input
                  type="checkbox"
                  checked={caseSensitive}
                  onChange={(e) => setCaseSensitive(e.target.checked)}
                  className="w-4 h-4 rounded border-[var(--border)] text-[#667eea]"
                />
                Case Sensitive
              </label>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            <button
              onClick={handleSort}
              className="flex-1 px-6 py-4 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-xl text-base sm:text-lg font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg shadow-[#667eea]/20"
            >
              🔄 Sort Lines Now
            </button>
            <button
              onClick={handleCopy}
              disabled={!result}
              className="px-6 py-4 bg-[var(--bg)] border-2 border-[var(--border)] text-[var(--fg)] rounded-xl text-base sm:text-lg font-semibold cursor-pointer transition-all hover:border-[#667eea] hover:text-[#667eea] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              📋 Copy Sorted Result
            </button>
          </div>

          <div className="mt-8 pt-6 border-t border-[var(--border)]">
            <p className="text-xs sm:text-sm text-[var(--muted)] text-center">
              All sorting happens in your browser—your data stays private!
            </p>
          </div>
        </div>

        <div className='mt-12'>
          <RelatedTools currentToolHref="/sort-lines" />
        </div>

        {/* Informational Content Sections */}
        <div className="mt-12 space-y-10">
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h1 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Sort Text Online: Free Tool to Organize Lines Instantly
            </h1>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Managing unordered text can be time-consuming, especially with long lists or copied content. <strong>Sort Text Online</strong> is a fast, reliable tool that helps you sort lines alphabetically, act as a text line sorter, and use an alphabetical order tool for clear, organized content.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              It also works as a sort list online tool to make your text structured, readable, and easy to manage. Whether you are preparing CSV files, organizing notes, or cleaning lists, this sort text online tool saves time and improves efficiency.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              What is the Sort Text Online Tool?
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Sort Text Online is an online text management tool designed to sort lines alphabetically, arrange text in ascending or descending order, remove duplicates while sorting, and improve document structure and readability. It is perfect for students, writers, developers, marketers, and data analysts who need clean, organized text.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              How Does the Sort Text Online Tool Work?
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Using the tool is simple:
            </p>
            <ol className="list-decimal list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              <li>Paste your text, list, or data into the input box.</li>
              <li>Select your sorting method (Alphabetical, Numerical, etc.).</li>
              <li>Click the sort button and get organized content instantly.</li>
            </ol>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mt-4">
              This text line sorter automatically arranges your content while preserving the original formatting. You can choose alphabetical order or numerical sorting depending on your data.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">
              Key Features of Sort Text Online
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { title: 'Sort Alphabetically', desc: 'Arrange lines from A to Z or Z to A instantly with one click.' },
                { title: 'Numerical Sorting', desc: 'Sort numbers or numeric entries accurately based on their value.' },
                { title: 'Remove Duplicates', desc: 'Optional feature to generate unique lines automatically while sorting.' },
                { title: 'Case Sensitivity', desc: 'Choose whether to treat uppercase and lowercase text differently.' },
                { title: 'Large Data Support', desc: 'Efficiently handle long lists, CSV files, or copied content without lag.' },
                { title: 'Instant Results', desc: 'Get your text organized perfectly within seconds without manual effort.' }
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
              Why Use a Sort Text Online Tool?
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Unordered text can lead to confusion in lists, errors in data processing, and poor readability. Using this sort text online tool helps organize text quickly and accurately, save time on manual editing, improve readability and data management, and ensure consistent formatting across documents.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Instead of manually arranging every line, this tool sorts lines alphabetically or numerically in seconds.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Who Can Benefit from Sort Text Online?
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
              {[
                'Content writers cleaning lists',
                'Students organizing notes',
                'Developers managing snippets',
                'Data analysts preparing datasets',
                'SEO professionals sorting keywords',
                'Anyone handling unordered text'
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
              Sort Text Online vs Manual Sorting
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[var(--bg)]">
                    <th className="py-4 px-6 text-[var(--fg)] font-bold border-b border-[var(--border)]">Manual Sorting</th>
                    <th className="py-4 px-6 text-[var(--fg)] font-bold border-b border-[var(--border)]">Sort Text Online Tool</th>
                  </tr>
                </thead>
                <tbody className="text-[var(--fg)]">
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-4 px-6">Time-consuming & tedious</td>
                    <td className="py-4 px-6 font-medium">Instant sorting engine</td>
                  </tr>
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-4 px-6">High risk of errors</td>
                    <td className="py-4 px-6 font-medium">Accurate and consistent</td>
                  </tr>
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-4 px-6">Not practical for large data</td>
                    <td className="py-4 px-6 font-medium font-bold text-green-500">Handles long lists easily</td>
                  </tr>
                  <tr>
                    <td className="py-4 px-6">Requires intense focus</td>
                    <td className="py-4 px-6 font-medium">One-click automated solution</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mt-6 italic">
              This makes Sort Text Online an efficient and practical tool for organizing content.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Common Use Cases
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Sorting email lists alphabetically, organizing keywords for SEO, structuring research notes, preparing CSV or TXT files, cleaning and arranging copied content, and managing product lists or inventories. The tool works well for both simple text and structured lists.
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
              Sort Text Online is a fast, reliable, and easy-to-use text line sorter for organizing lines, lists, or datasets. Whether you are managing data, editing documents, or arranging content, this tool helps you save time, improve accuracy, and generate unique, structured text effortlessly.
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

export default SortLines;
