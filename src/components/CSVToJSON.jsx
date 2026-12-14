import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RelatedTools from './RelatedTools';
import { useToolFaqs } from '../hooks/useToolFaqs';

// Shown unless the FAQs are edited in the admin panel (Admin → FAQs).
const DEFAULT_FAQS = [
  { q: 'Is this CSV to JSON converter free?', a: 'Yes, our CSV to JSON online tool is 100% free to use with no hidden charges or limits.' },
  { q: 'Can I convert large CSV files?', a: 'Absolutely. The tool is optimized to process large datasets directly in your browser efficiently.' },
  { q: 'Does it support comma and semi-colon delimiters?', a: 'Currently, it primarily supports standard comma-delimited CSV, but it handles most common formats automatically.' },
  { q: 'Is my data secure?', a: 'Yes, processing happens locally in your browser. Your data is never uploaded to our servers, ensuring total privacy.' }
];

const CSVToJSON = () => {
  const faqs = useToolFaqs('/csv-to-json', DEFAULT_FAQS);
  const [csv, setCsv] = useState('');
  const [json, setJson] = useState('');
  const [error, setError] = useState('');
  const [filename, setFilename] = useState('No file selected');
  const fileInputRef = useRef(null);

  useEffect(() => {
    // Set meta tags
    document.title = 'CSV to JSON Converter Online Tool for Easy Data Conversion';
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 'Use our CSV to JSON Converter to convert csv to json online quickly and accurately. Simple csv to json tool for clean structured data.');
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = 'Use our CSV to JSON Converter to convert csv to json online quickly and accurately. Simple csv to json tool for clean structured data.';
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

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) {
      setFilename('No file selected');
      return;
    }
    setFilename(`Selected: ${file.name}`);
    try {
      const text = await file.text();
      setCsv(text);
      handleConvert(text);
    } catch (err) {
      setError('Failed to read file. Please paste the content manually.');
    }
  };

  const handleConvert = (csvText = csv) => {
    try {
      const lines = csvText.trim().split(/\r?\n/);
      if (lines.length < 2) {
        setError('Error: Need at least header row + one data row.');
        setJson('');
        return;
      }
      const headers = lines[0].split(',').map(h => h.trim());
      const arr = [];
      for (let i = 1; i < lines.length; i++) {
        if (!lines[i].trim()) continue;
        const parts = lines[i].split(',');
        const obj = {};
        headers.forEach((h, idx) => obj[h] = parts[idx] ? parts[idx].trim() : "");
        arr.push(obj);
      }
      const jsonStr = JSON.stringify(arr, null, 2);
      setJson(jsonStr);
      setError('');
    } catch (e) {
      setError(`Error: ${e.message}`);
      setJson('');
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(json);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-6 text-white leading-tight">
          CSV to JSON Converter Online Tool for Easy Data Conversion
        </h1>

      </div>

      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
          <h2 className="text-xl sm:text-2xl font-bold mb-6 text-[var(--fg)]">Convert CSV to JSON</h2>

          <div className="mb-6">
            <label className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
              Upload CSV File or Paste Text
            </label>
            <div className="border-2 border-dashed border-[var(--border)] rounded-xl p-6 sm:p-8 text-center bg-[var(--accent-soft)] mb-4">
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,.txt"
                onChange={handleFileChange}
                className="hidden"
                id="csv-file"
              />
              <label
                htmlFor="csv-file"
                className="inline-block px-6 py-3 bg-[var(--accent)] text-white rounded-xl font-semibold cursor-pointer transition-all hover:opacity-90"
              >
                📁 Upload CSV File
              </label>
              <p className="mt-2 text-sm text-[var(--muted)]">{filename}</p>
            </div>
            <div className="text-center my-4 text-[var(--muted)] font-semibold">OR</div>
            <label htmlFor="csv" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
              Paste CSV Text:
            </label>
            <textarea
              id="csv"
              value={csv}
              onChange={(e) => setCsv(e.target.value)}
              placeholder="Paste your CSV data here (first row should be headers):&#10;&#10;Example:&#10;name,age,city&#10;Alice,30,New York&#10;Bob,25,London"
              className="w-full min-h-[150px] px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base resize-y focus:outline-none focus:border-[#667eea] transition-colors"
            />
          </div>

          <button
            onClick={() => handleConvert()}
            className="w-full px-6 py-4 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-xl text-base sm:text-lg font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg mb-6"
          >
            🔄 Convert CSV to JSON
          </button>

          {error && (
            <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl">
              <p className="text-red-600 dark:text-red-400 text-sm sm:text-base">{error}</p>
            </div>
          )}

          {json && (
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block font-semibold text-sm sm:text-base text-[var(--fg)]">
                  JSON Output:
                </label>
                <button
                  onClick={handleCopy}
                  className="px-4 py-2 bg-[var(--accent)] text-white rounded-lg font-semibold cursor-pointer transition-all hover:opacity-90 text-sm"
                >
                  📋 Copy
                </button>
              </div>
              <textarea
                value={json}
                readOnly
                className="w-full min-h-[300px] px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base font-mono resize-y"
              />
            </div>
          )}
        </div>
        <div className='mt-12'>
          {/* Related Tools */}
          <RelatedTools currentToolHref="/csv-to-json" />
        </div>
        {/* Content Sections */}
        <div className="mt-12 space-y-8">
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              What is a CSV to JSON Converter?
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              A CSV to JSON Converter is an online tool that helps you change CSV data into JSON format quickly and accurately. CSV files store data in rows and columns while JSON organizes data in a structured and readable format that is widely used in web applications APIs and modern software systems. Using a csv to json converter saves time and removes the need for manual data formatting.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Why is converting CSV to JSON important?
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              CSV files are easy to create but they are not always suitable for applications that need structured data. JSON is preferred by developers because it is lightweight, easy to read and simple to integrate with programming languages. A reliable csv to json tool makes data more flexible and ready for modern use.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { title: 'Easy Transformation', desc: 'Transform complex CSV data into clean JSON format without any technical skills or coding.' },
                { title: 'Proper Structure', desc: 'Ensure accurate conversion with properly nested key-value pairs and structured arrays.' },
                { title: 'Time Efficient', desc: 'Save hours of manual data entry and formatting with our instant conversion engine.' },
                { title: 'Browser Based', desc: 'Works directly in your web browser with no installation, ensuring privacy and speed.' },
                { title: 'Large Dataset Support', desc: 'Efficiently handle large CSV files and datasets without performance lags or crashes.' },
                { title: 'Copy or Download', desc: 'Quickly copy the resulting JSON string or download it for immediate project use.' }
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
              How to use a CSV to JSON Converter?
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Using a csv to json tool is simple and user friendly
            </p>
            <ol className="list-decimal list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              <li>Upload or paste your CSV data into the tool</li>
              <li>Click the convert option to process the file</li>
              <li>Instantly view the converted JSON output</li>
              <li>Copy or download the JSON file for your project</li>
            </ol>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              This quick process allows you to convert csv to json online in just a few seconds.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Who can use a CSV to JSON Converter?
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
              {[
                'Web developers working with APIs',
                'Data analysts handling datasets',
                'Students learning data formats',
                'Businesses managing structured info',
                'Software engineers preparing tests',
                'Anyone processing spreadsheet data'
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
              Manual Conversion vs. CSV to JSON Tool
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[var(--bg)]">
                    <th className="py-4 px-6 text-[var(--fg)] font-bold border-b border-[var(--border)]">Manual Data Formatting</th>
                    <th className="py-4 px-6 text-[var(--fg)] font-bold border-b border-[var(--border)]">CSV to JSON Online Tool</th>
                  </tr>
                </thead>
                <tbody className="text-[var(--fg)]">
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-4 px-6">Complex & Error-prone</td>
                    <td className="py-4 px-6 font-medium">Instant & Precise results</td>
                  </tr>
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-4 px-6">Difficult with large files</td>
                    <td className="py-4 px-6 font-medium">Effortless with large data</td>
                  </tr>
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-4 px-6">Requires technical knowledge</td>
                    <td className="py-4 px-6 font-medium font-bold text-green-500">User-friendly for everyone</td>
                  </tr>
                  <tr>
                    <td className="py-4 px-6">Manual syntax management</td>
                    <td className="py-4 px-6 font-medium">Auto-generated JSON syntax</td>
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

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Conclusion
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              A CSV to JSON Converter is an essential tool for transforming data into a modern and usable format. Whether you need a csv to json converter for development analysis or data sharing this tool ensures fast accurate and efficient conversion with minimal effort.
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

export default CSVToJSON;

