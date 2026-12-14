import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RelatedTools from './RelatedTools';
import { useToolFaqs } from '../hooks/useToolFaqs';

// Shown unless the FAQs are edited in the admin panel (Admin → FAQs).
const DEFAULT_FAQS = [
  { q: 'Is this Difference Checker free?', a: 'Yes, our online text comparison tool is 100% free for all users.' },
  { q: 'Can it compare code files?', a: 'Absolutely. It is excellent for comparing scripts, HTML, CSS, or any other code snippets accurately.' },
  { q: 'How many lines can I compare?', a: 'There are no hard limits. The tool can efficiently process a large number of lines directly in your browser.' },
  { q: 'Is my data safe with this comparator?', a: 'Yes. All comparison logic happens locally on your computer. We never store or transmit your text data.' }
];

const DifferenceChecker = () => {
  const faqs = useToolFaqs('/difference-checker', DEFAULT_FAQS);
  const [text1, setText1] = useState('');
  const [text2, setText2] = useState('');
  const [result, setResult] = useState('');
  const [stats, setStats] = useState('');

  useEffect(() => {
    // Set meta tags
    document.title = 'Difference Checker: Compare Text Online Effortlessly';
    const metaDescription = document.querySelector('meta[name="description"]');
    const description = 'Use our Difference Checker to compare texts online, find differences, and ensure accurate content. A reliable tool for text comparison and content verification.';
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

  const handleCompare = () => {
    const lines1 = text1.split('\n');
    const lines2 = text2.split('\n');

    let resultHtml = '';
    let added = 0, removed = 0, same = 0;
    const maxLines = Math.max(lines1.length, lines2.length);

    for (let i = 0; i < maxLines; i++) {
      const line1 = lines1[i] || '';
      const line2 = lines2[i] || '';

      if (line1 === line2) {
        resultHtml += line1 + '\n';
        same++;
      } else {
        if (line1) {
          resultHtml += `<span class="text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 px-1 rounded">${line1}</span>\n`;
          removed++;
        }
        if (line2) {
          resultHtml += `<span class="text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 px-1 rounded">${line2}</span>\n`;
          added++;
        }
      }
    }

    setResult(resultHtml || 'No differences found!');
    setStats(`Same: ${same} | Added: ${added} | Removed: ${removed}`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-6 text-white leading-tight">
          Difference Checker: Compare Text Online Effortlessly
        </h1>

      </div>

      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
          <h2 className="text-xl sm:text-2xl font-bold mb-6 text-[var(--fg)]">Compare Two Texts</h2>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <div>
              <label htmlFor="text1" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                Text 1:
              </label>
              <textarea
                id="text1"
                value={text1}
                onChange={(e) => setText1(e.target.value)}
                placeholder="First text..."
                className="w-full min-h-[200px] px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base resize-y focus:outline-none focus:border-[#667eea] transition-colors"
              />
            </div>
            <div>
              <label htmlFor="text2" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                Text 2:
              </label>
              <textarea
                id="text2"
                value={text2}
                onChange={(e) => setText2(e.target.value)}
                placeholder="Second text..."
                className="w-full min-h-[200px] px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base resize-y focus:outline-none focus:border-[#667eea] transition-colors"
              />
            </div>
          </div>

          <button
            onClick={handleCompare}
            className="w-full px-6 py-4 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-xl text-base sm:text-lg font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg mb-6"
          >
            🔍 Compare Texts
          </button>

          {result && (
            <div>
              <label className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                Comparison result:
              </label>
              <div
                className="w-full min-h-[200px] px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base whitespace-pre-wrap"
                dangerouslySetInnerHTML={{ __html: result }}
              />
              {stats && (
                <div className="mt-3 text-sm text-[var(--muted)]">
                  {stats}
                </div>
              )}
            </div>
          )}
        </div>
        <div className='mt-12'>
          {/* Related Tools */}
          <RelatedTools currentToolHref="/difference-checker" />
        </div>
        {/* Content Sections */}
        <div className="mt-12 space-y-8">
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Difference Checker – Compare Text Online Effortlessly
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              In today's fast-paced digital world, ensuring the accuracy and uniqueness of your content is more important than ever. Our Difference Checker tool makes it easy to spot variations between texts quickly and efficiently. Whether you're proofreading, editing, or verifying content, this tool helps you identify even the smallest differences with precision.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              With this text difference checker, you can compare two texts side by side, highlight changes, and detect discrepancies instantly. It's perfect for writers, editors, educators, and anyone who needs a reliable text comparison tool.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Using our online text comparer, you can save time and avoid errors by quickly finding differences between texts. The tool is intuitive, user-friendly, and provides a clear visual comparison, making content verification simpler than ever.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Whether you want to find text variations, check revisions, or review updates, the content comparison tool ensures your work is consistent and accurate every time. Try our text diff checker today and experience seamless text comparison online.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">
              Key Features of Difference Checker
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { title: 'Side-by-Side View', desc: 'Easily compare two blocks of text side-by-side to spot even the smallest changes.' },
                { title: 'Visual Highlighting', desc: 'Added text is highlighted in green, while removed text is shown in red for quick scanning.' },
                { title: 'Line Statistics', desc: 'Get immediate counts of how many lines are identical, added, or removed.' },
                { title: 'Browser-Based', desc: 'Perform secure text comparison directly in your browser without any file uploads.' },
                { title: 'Privacy Focused', desc: 'Your content stays on your machine; we never store or transmit your sensitive text data.' },
                { title: 'Completely Free', desc: 'Unlimited comparisons with no subscription or hidden paywalls for all users.' }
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
              Who Can Benefit from Text Comparison?
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
              {[
                'Writers proofreading draft revisions',
                'Developers checking code changes',
                'Legal professionals comparing contracts',
                'Editors verifying content updates',
                'Students checking citation accuracy',
                'Anyone managing document versions'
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
              Manual Comparison vs. Difference Checker Tool
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[var(--bg)]">
                    <th className="py-4 px-6 text-[var(--fg)] font-bold border-b border-[var(--border)]">Manual Review Task</th>
                    <th className="py-4 px-6 text-[var(--fg)] font-bold border-b border-[var(--border)]">Difference Checker Online</th>
                  </tr>
                </thead>
                <tbody className="text-[var(--fg)]">
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-4 px-6">extremely Slow & Mistake-prone</td>
                    <td className="py-4 px-6 font-medium">Instant Visual Feedback</td>
                  </tr>
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-4 px-6">Hard to track tiny punctuation changes</td>
                    <td className="py-4 px-6 font-medium">Highlights changes with 100% Accuracy</td>
                  </tr>
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-4 px-6">Frustrating for long documents</td>
                    <td className="py-4 px-6 font-medium font-bold text-green-500">Effortless for thousands of lines</td>
                  </tr>
                  <tr>
                    <td className="py-4 px-6">Mental fatigue during review</td>
                    <td className="py-4 px-6 font-medium">Automated & Stress-free</td>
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

export default DifferenceChecker;

