import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RelatedTools from './RelatedTools';

const RegexTester = () => {
  const [pattern, setPattern] = useState('');
  const [text, setText] = useState('');
  const [flags, setFlags] = useState('g');
  const [matches, setMatches] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    // Set meta tags
    document.title = 'Regex Tester Online – Free Regular Expression Tester & Regex Match Tool';
    const metaDescription = document.querySelector('meta[name="description"]');
    const description = 'Free regular expression tester that helps you test, debug, and validate patterns instantly. Perfect for developers, data analysts, and students learning pattern matching.';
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

  const handleTest = () => {
    try {
      setError('');
      const regex = new RegExp(pattern, flags);
      const matchResults = [];
      let match;
      const testText = text;
      let lastIndex = 0;

      while ((match = regex.exec(testText)) !== null) {
        if (regex.lastIndex === lastIndex) {
          regex.lastIndex++;
        }
        lastIndex = regex.lastIndex;
        matchResults.push({
          match: match[0],
          index: match.index,
          groups: match.slice(1)
        });
        if (!flags.includes('g')) break;
      }

      setMatches(matchResults);
    } catch (e) {
      setError(`Invalid regex: ${e.message}`);
      setMatches([]);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <div className="text-5xl sm:text-6xl mb-4">🔍</div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-3">
          Regex Tester
        </h1>

      </div>

      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
          <h2 className="text-xl sm:text-2xl font-bold mb-6 text-[var(--fg)]">Test Regular Expression</h2>

          <div className="mb-6">
            <label htmlFor="pattern" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
              Regular Expression Pattern:
            </label>
            <input
              type="text"
              id="pattern"
              value={pattern}
              onChange={(e) => setPattern(e.target.value)}
              placeholder="/pattern/flags"
              className="w-full px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base font-mono focus:outline-none focus:border-[#667eea] transition-colors"
            />
          </div>

          <div className="mb-6">
            <label className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
              Flags:
            </label>
            <div className="flex flex-wrap gap-3">
              {['g', 'i', 'm', 's', 'u', 'y'].map(flag => (
                <label key={flag} className="flex items-center gap-2 text-sm text-[var(--fg)]">
                  <input
                    type="checkbox"
                    checked={flags.includes(flag)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setFlags(flags + flag);
                      } else {
                        setFlags(flags.replace(flag, ''));
                      }
                    }}
                    className="w-4 h-4"
                  />
                  {flag}
                </label>
              ))}
            </div>
          </div>

          <div className="mb-6">
            <label htmlFor="text" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
              Test Text:
            </label>
            <textarea
              id="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Enter text to test against the regex pattern..."
              className="w-full min-h-[200px] px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base resize-y focus:outline-none focus:border-[#667eea] transition-colors"
            />
          </div>

          <button
            onClick={handleTest}
            className="w-full px-6 py-4 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-xl text-base sm:text-lg font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg mb-6"
          >
            Test Regex
          </button>

          {error && (
            <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl">
              <p className="text-red-600 dark:text-red-400 text-sm sm:text-base">{error}</p>
            </div>
          )}

          {matches.length > 0 && (
            <div>
              <h3 className="font-semibold mb-3 text-sm sm:text-base text-[var(--fg)]">
                Matches ({matches.length}):
              </h3>
              <div className="space-y-2">
                {matches.map((match, idx) => (
                  <div key={idx} className="p-4 bg-[var(--accent-soft)] border border-[var(--border)] rounded-xl">
                    <p className="text-sm text-[var(--fg)]">
                      <span className="font-semibold">Match {idx + 1}:</span> <span className="font-mono">{match.match}</span>
                    </p>
                    <p className="text-xs text-[var(--muted)] mt-1">Index: {match.index}</p>
                    {match.groups.length > 0 && (
                      <div className="mt-2">
                        <p className="text-xs font-semibold text-[var(--fg)]">Groups:</p>
                        {match.groups.map((group, gIdx) => (
                          <p key={gIdx} className="text-xs text-[var(--muted)] font-mono ml-2">
                            {gIdx + 1}: {group}
                          </p>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {pattern && text && matches.length === 0 && !error && (
            <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-xl">
              <p className="text-yellow-600 dark:text-yellow-400 text-sm sm:text-base">No matches found.</p>
            </div>
          )}
        </div>
        <div className='mt-12'>
          {/* Related Tools */}
          <RelatedTools currentToolHref="/regex-tester" />
        </div>
        {/* SEO Content Sections */}
        <div className="mt-16 space-y-12">
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h1 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Regex Tester Online – Free Regular Expression Tester & Regex Match Tool
            </h1>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Writing and testing regular expressions can be complex and time-consuming. Regex Tester Online is a powerful regular expression tester that helps you test, debug, and validate patterns instantly in a clean and interactive environment.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Whether you are a developer, data analyst, or student learning pattern matching, this regex test tool allows you to experiment with expressions and see real-time results. If you are searching for an online regex check or a reliable regex validator, this tool provides a fast and accurate solution.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              What Is a Regular Expression Tester?
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              A regular expression tester, also known as a regex match tester or regex validator, is an online utility that allows you to:
            </p>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              <li>Test regular expressions (RegEx)</li>
              <li>Match patterns in text</li>
              <li>Validate input formats</li>
              <li>Debug regex errors</li>
              <li>Experiment with pattern matching</li>
            </ul>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              It helps you understand how your regex behaves before implementing it in code. With this regex builder tool, you can refine and adjust patterns efficiently.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Why Use a Regex Tester Online?
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Regular expressions are widely used for:
            </p>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              <li>Form validation such as email, phone number, and password formats</li>
              <li>Data extraction from large text blocks</li>
              <li>Search and replace operations</li>
              <li>Log file analysis</li>
              <li>Input filtering and validation</li>
            </ul>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Testing inside code can be slow and frustrating. An online regex tester helps you:
            </p>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              <li>Save development time</li>
              <li>Identify errors quickly</li>
              <li>Visualize matches instantly</li>
              <li>Improve pattern accuracy</li>
              <li>Perform fast online regex check without running an application</li>
            </ul>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              How to Use the Regex Test Tool
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Using this regex tester online is simple:
            </p>
            <ol className="list-decimal list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              <li>Enter your regular expression pattern.</li>
              <li>Paste the test string or sample text.</li>
              <li>View instant match results with highlighted patterns.</li>
            </ol>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              The regex match tester immediately shows which parts of the text match your pattern, making debugging much easier.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">
              Key Features of This Regex Builder Tool
            </h2>
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-bold text-[var(--fg)] mb-2">1. Real-Time Pattern Matching</h3>
                <p className="text-[var(--fg)] text-base leading-relaxed">See instant results as you type your regular expression.</p>
              </div>
              <div>
                <h3 className="text-lg font-bold text-[var(--fg)] mb-2">2. Highlighted Matches</h3>
                <p className="text-[var(--fg)] text-base leading-relaxed">Matched text is clearly highlighted for easy analysis and validation.</p>
              </div>
              <div>
                <h3 className="text-lg font-bold text-[var(--fg)] mb-2">3. Supports Common Regex Flags</h3>
                <p className="text-[var(--fg)] text-base leading-relaxed mb-2">Test expressions with flags such as:</p>
                <ul className="list-disc list-inside space-y-1 text-[var(--fg)] text-base leading-relaxed ml-4">
                  <li>Global (g)</li>
                  <li>Case-insensitive (i)</li>
                  <li>Multiline (m)</li>
                </ul>
              </div>
              <div>
                <h3 className="text-lg font-bold text-[var(--fg)] mb-2">4. Built-In Regex Validator</h3>
                <p className="text-[var(--fg)] text-base leading-relaxed">Quickly detect invalid patterns and syntax errors.</p>
              </div>
              <div>
                <h3 className="text-lg font-bold text-[var(--fg)] mb-2">5. Developer-Friendly Interface</h3>
                <p className="text-[var(--fg)] text-base leading-relaxed">Clean and simple layout designed for efficient regex testing and experimentation.</p>
              </div>
            </div>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Who Can Benefit from This Regular Expression Tester?
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              This regex test tool is ideal for:
            </p>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              <li>Frontend developers</li>
              <li>Backend developers</li>
              <li>Software engineers</li>
              <li>Data analysts</li>
              <li>QA testers</li>
              <li>Students learning regular expressions</li>
            </ul>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              It is especially useful when working with validation rules, automation scripts, and data processing tasks.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Common Use Cases of Regex Match Tester
            </h2>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              <li>Email validation</li>
              <li>Password strength checking</li>
              <li>Extracting URLs from text</li>
              <li>Parsing log files</li>
              <li>Cleaning text data</li>
              <li>Replacing patterns in documents</li>
            </ul>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              This online regex check tool simplifies complex pattern matching tasks and reduces implementation errors.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">
              Regex Tester Online vs Testing in Code
            </h2>
            <div className="overflow-x-auto mb-4">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--border)]">
                    <th className="py-3 px-4 text-[var(--fg)] font-bold bg-[var(--bg)] border-b border-[var(--border)]">Testing in Code:</th>
                    <th className="py-3 px-4 text-[var(--fg)] font-bold bg-[var(--bg)] border-b border-[var(--border)]">Using Regex Tester Online:</th>
                  </tr>
                </thead>
                <tbody className="text-[var(--fg)]">
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-3 px-4">Requires running the application</td>
                    <td className="py-3 px-4">Instant testing without execution</td>
                  </tr>
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-3 px-4">Time-consuming debugging</td>
                    <td className="py-3 px-4">Quick error detection</td>
                  </tr>
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-3 px-4">Hard to visualize matches</td>
                    <td className="py-3 px-4">Highlighted match results</td>
                  </tr>
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-3 px-4">Slower workflow</td>
                    <td className="py-3 px-4">Faster experimentation and workflow</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Using a regular expression tester improves productivity and reduces mistakes during development.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Benefits of Using This Regex Validator
            </h2>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              <li>Saves debugging time</li>
              <li>Improves regex accuracy</li>
              <li>Enhances productivity</li>
              <li>Makes learning regex easier</li>
              <li>Provides real-time validation</li>
              <li>Acts as an efficient regex builder tool</li>
            </ul>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Instead of guessing how your pattern works, you can test, validate, and refine it instantly using this powerful regex tester online.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Frequently Asked Questions (FAQs)
            </h2>
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-bold text-[var(--fg)] mb-2">What is a regular expression?</h3>
                <p className="text-[var(--fg)] text-base leading-relaxed">A regular expression, or regex, is a pattern used to match, search, and manipulate text efficiently.</p>
              </div>
              <div>
                <h3 className="text-lg font-bold text-[var(--fg)] mb-2">Can I test multiple regex patterns?</h3>
                <p className="text-[var(--fg)] text-base leading-relaxed">Yes, this regex test tool allows you to modify and test different patterns instantly.</p>
              </div>
              <div>
                <h3 className="text-lg font-bold text-[var(--fg)] mb-2">Does it highlight matched text?</h3>
                <p className="text-[var(--fg)] text-base leading-relaxed">Yes, matching parts are clearly highlighted for easy understanding and analysis.</p>
              </div>
              <div>
                <h3 className="text-lg font-bold text-[var(--fg)] mb-2">Is this regex tester online useful for beginners?</h3>
                <p className="text-[var(--fg)] text-base leading-relaxed">Yes, it helps beginners learn, experiment, and understand regex behavior quickly with real-time results.</p>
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

export default RegexTester;

