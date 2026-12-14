import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RelatedTools from './RelatedTools';
import { useToolFaqs } from '../hooks/useToolFaqs';

// Shown unless the FAQs are edited in the admin panel (Admin → FAQs).
const DEFAULT_FAQS = [
  { q: 'Is this JSON formatter and validator free?', a: 'Yes, our JSON formatter online is 100% free to use with no limits on data size.' },
  { q: 'Can it detect invalid JSON syntax?', a: 'Yes, the tool automatically performs a JSON format check and highlights errors instantly.' },
  { q: 'Does it support large JSON files?', a: 'Absolutely. It is optimized to process large datasets efficiently directly in your browser.' },
  { q: 'Is my data safe with this tool?', a: 'Yes. All data processing is done locally on your machine. We never store or transmit your JSON content to any server.' }
];

const JSONFormatter = () => {
  const faqs = useToolFaqs('/json-formatter', DEFAULT_FAQS);
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    // Set meta tags
    document.title = 'JSON Formatter Online – Free JSON Formatter and Validator Tool';
    const metaDescription = document.querySelector('meta[name="description"]');
    const description = 'Free JSON formatter and validator tool that helps you format, beautify, validate, and perform a complete JSON format check instantly. Perfect for developers, data analysts, and students.';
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

  const handleFormat = () => {
    try {
      const obj = JSON.parse(input);
      const pretty = JSON.stringify(obj, null, 2);
      setOutput(pretty);
      setError('');
    } catch (e) {
      setError(`Invalid JSON: ${e.message}`);
      setOutput('');
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(output);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-6 text-white leading-tight">
          JSON Formatter Online: Free JSON Formatter & Validator Tool
        </h1>

      </div>

      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
          <h2 className="text-xl sm:text-2xl font-bold mb-6 text-[var(--fg)]">Format JSON</h2>

          <div className="mb-6">
            <label htmlFor="input" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
              Paste JSON:
            </label>
            <textarea
              id="input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder='{"raw":"json"}'
              className="w-full min-h-[200px] px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base font-mono resize-y focus:outline-none focus:border-[#667eea] transition-colors"
            />
          </div>

          <button
            onClick={handleFormat}
            className="w-full px-6 py-4 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-xl text-base sm:text-lg font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg mb-6"
          >
            Format JSON
          </button>

          {error && (
            <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl">
              <p className="text-red-600 dark:text-red-400 text-sm sm:text-base">{error}</p>
            </div>
          )}

          {output && (
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block font-semibold text-sm sm:text-base text-[var(--fg)]">
                  Formatted JSON:
                </label>
                <button
                  onClick={handleCopy}
                  className="px-4 py-2 bg-[var(--accent)] text-white rounded-lg font-semibold cursor-pointer transition-all hover:opacity-90 text-sm"
                >
                  📋 Copy
                </button>
              </div>
              <textarea
                value={output}
                readOnly
                className="w-full min-h-[300px] px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base font-mono resize-y"
              />
            </div>
          )}
        </div>
        <div className='mt-12'>
          {/* Related Tools */}
          <RelatedTools currentToolHref="/json-formatter" />
        </div>
        {/* SEO Content Sections */}
        <div className="mt-16 space-y-12">
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h1 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              JSON Formatter Online – Free JSON Formatter and Validator Tool
            </h1>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Working with JSON data can become difficult when the structure is messy or compressed into a single line. JSON Formatter Online is a free JSON formatter and validator tool that helps you format, beautify, validate, and perform a complete JSON format check instantly.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Whether you are a developer, data analyst, or student, this online JSON editor makes JSON readable, structured, and error-free in seconds. If you are searching for a reliable JSON validator and formatter, this tool provides a fast and accurate solution.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              What is a JSON Formatter and Validator?
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              A JSON formatter and validator is an online JSON viewer and JSON syntax checker that helps you:
            </p>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              <li>Format JSON data</li>
              <li>Beautify compressed JSON</li>
              <li>Validate JSON structure</li>
              <li>Perform JSON format check</li>
              <li>Detect syntax errors instantly</li>
              <li>View JSON in a structured layout</li>
            </ul>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              It converts unstructured or minified JSON into a properly indented and organized format that is easy to read and debug.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Why Use a JSON Formatter Online?
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Raw JSON often appears like this:
            </p>
            <pre className="bg-[var(--bg)] border border-[var(--border)] rounded-lg p-4 mb-4 text-sm font-mono text-[var(--fg)] overflow-x-auto">
              {`{"name":"John","age":25,"city":"New York"}`}
            </pre>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              After formatting, it becomes structured and readable:
            </p>
            <pre className="bg-[var(--bg)] border border-[var(--border)] rounded-lg p-4 mb-4 text-sm font-mono text-[var(--fg)] overflow-x-auto">
              {`{
 "name": "John",
 "age": 25,
 "city": "New York"
}`}
            </pre>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Using a JSON formatter online improves readability and makes debugging simple. Instead of manually fixing indentation, you can rely on an advanced JSON validator and formatter to check syntax and highlight errors immediately.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { title: 'Format & Beautify', desc: 'Convert messy or minified JSON into clean, indented code with proper spacing.' },
                { title: 'Syntax Validation', desc: 'Automatically highlight structural errors like missing brackets or misplaced commas.' },
                { title: 'Online JSON Editor', desc: 'Edit your data directly inside the tool with instant validation and re-formatting.' },
                { title: 'Large File Support', desc: 'Process massive JSON datasets efficiently without slowing down your browser.' },
                { title: 'Quick Copy/Download', desc: 'Easily copy formatted JSON or download it as a file for your development projects.' },
                { title: 'Secure & Private', desc: 'All processing happens locally in your browser session—your data is never stored.' }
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
              Who Can Benefit from This JSON Viewer?
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
              {[
                'Full-stack Web Developers',
                'Backend & API Engineers',
                'Data Analysts handling JSON',
                'Software Quality Analysts',
                'Students learning data formats',
                'System Administrators'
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
              How to Use the JSON Formatter Online Tool
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Using this JSON validator and formatter is simple:
            </p>
            <ol className="list-decimal list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              <li>Paste your JSON data into the input box.</li>
              <li>Click the Format or Validate button.</li>
              <li>View properly structured JSON instantly.</li>
            </ol>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              The tool automatically beautifies the data, performs a JSON format check, and highlights structural errors if any exist.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Who Can Benefit from This JSON Viewer Online?
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              This tool is ideal for:
            </p>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              <li>Web developers</li>
              <li>Backend developers</li>
              <li>API developers</li>
              <li>Data analysts</li>
              <li>Software engineers</li>
              <li>Students learning JSON</li>
            </ul>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              It is especially useful when working with APIs, configuration files, exported database data, or when you need a quick JSON syntax checker.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg overflow-hidden">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">
              Manual JSON Formatting vs. JSON Formatter Tool
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[var(--bg)]">
                    <th className="py-4 px-6 text-[var(--fg)] font-bold border-b border-[var(--border)]">Manual JSON Indentation</th>
                    <th className="py-4 px-6 text-[var(--fg)] font-bold border-b border-[var(--border)]">JSON Formatter Online</th>
                  </tr>
                </thead>
                <tbody className="text-[var(--fg)]">
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-4 px-6">extremely Slow & Error-prone</td>
                    <td className="py-4 px-6 font-medium">Instant One-click results</td>
                  </tr>
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-4 px-6">Hard to track nesting errors</td>
                    <td className="py-4 px-6 font-medium">Auto-detection of syntax errors</td>
                  </tr>
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-4 px-6">Difficult for large datasets</td>
                    <td className="py-4 px-6 font-medium font-bold text-green-500">Smooth handling of large files</td>
                  </tr>
                  <tr>
                    <td className="py-4 px-6">Manual space counting required</td>
                    <td className="py-4 px-6 font-medium">Perfect indentation automatically</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Common Use Cases
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Formatting API responses, debugging JSON errors, performing JSON format check before deployment, beautifying minified JSON, validating configuration files, cleaning exported database data, and viewing structured data using a JSON viewer online.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Benefits of Using JSON Formatter and Validator
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Improves readability, saves development time, reduces debugging errors, enhances productivity, ensures valid JSON structure, and works as both JSON syntax checker and online JSON editor.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Instead of manually checking brackets, commas, and nesting levels, this JSON formatter online does everything instantly and accurately.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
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

export default JSONFormatter;

