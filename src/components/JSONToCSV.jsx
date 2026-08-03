import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RelatedTools from './RelatedTools';

const JSONToCSV = () => {
  const [json, setJson] = useState('');
  const [csv, setCsv] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    // Set meta tags
    document.title = 'JSON to CSV Converter Online Fast and Easy Export';
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 'Use our JSON to CSV converter to convert JSON to CSV online quickly and accurately. Export clean CSV files instantly with this easy tool.');
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = 'Use our JSON to CSV converter to convert JSON to CSV online quickly and accurately. Export clean CSV files instantly with this easy tool.';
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

  const handleConvert = () => {
    try {
      const data = JSON.parse(json);
      if (!Array.isArray(data) || data.length === 0) {
        setError('Error: JSON must be an array of objects.');
        setCsv('');
        return;
      }
      const headers = Object.keys(data[0]);
      const csvRows = [headers.join(',')];
      data.forEach(obj => {
        const values = headers.map(header => {
          const value = obj[header] || '';
          return `"${String(value).replace(/"/g, '""')}"`;
        });
        csvRows.push(values.join(','));
      });
      setCsv(csvRows.join('\n'));
      setError('');
    } catch (e) {
      setError(`Invalid JSON: ${e.message}`);
      setCsv('');
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(csv);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <div className="text-5xl sm:text-6xl mb-4">🔄</div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-3">
          JSON to CSV Converter
        </h1>
        <p className="text-base sm:text-lg lg:text-xl opacity-90 max-w-2xl mx-auto">
          Convert JSON arrays to CSV format.
        </p>
      </div>

      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
          <h2 className="text-xl sm:text-2xl font-bold mb-6 text-[var(--fg)]">Convert JSON to CSV</h2>

          <div className="mb-6">
            <label htmlFor="json" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
              Paste JSON (array of objects):
            </label>
            <textarea
              id="json"
              value={json}
              onChange={(e) => setJson(e.target.value)}
              placeholder='[{"name":"Alice","age":30},{"name":"Bob","age":25}]'
              className="w-full min-h-[200px] px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base font-mono resize-y focus:outline-none focus:border-[#667eea] transition-colors"
            />
          </div>

          <button
            onClick={handleConvert}
            className="w-full px-6 py-4 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-xl text-base sm:text-lg font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg mb-6"
          >
            🔄 Convert JSON to CSV
          </button>

          {error && (
            <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl">
              <p className="text-red-600 dark:text-red-400 text-sm sm:text-base">{error}</p>
            </div>
          )}

          {csv && (
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block font-semibold text-sm sm:text-base text-[var(--fg)]">
                  CSV Output:
                </label>
                <button
                  onClick={handleCopy}
                  className="px-4 py-2 bg-[var(--accent)] text-white rounded-lg font-semibold cursor-pointer transition-all hover:opacity-90 text-sm"
                >
                  📋 Copy
                </button>
              </div>
              <textarea
                value={csv}
                readOnly
                className="w-full min-h-[200px] px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base font-mono resize-y"
              />
            </div>
          )}
        </div>
<div className='mt-12'>
   {/* Related Tools */}
   <RelatedTools currentToolHref="/json-to-csv" />
</div>
        {/* Content Sections */}
        <div className="mt-12 space-y-8">
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              What Is a JSON to CSV Converter
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              A JSON to CSV converter is an online tool that helps you transform JSON data into CSV format in a quick and readable way. JSON is widely used for data exchange between applications, while CSV is preferred for spreadsheets, databases and reports. Our tool allows you to convert JSON to CSV online without installing any software, making data handling simple for developers, analysts and marketers.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Why You Need a JSON to CSV Converter
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Working with JSON files can be difficult when you need to analyze data in tools like Excel or Google Sheets. By using an online JSON to CSV converter, you can easily export structured JSON data into a tabular CSV format that is easier to view edit and share.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Key Benefits of Using Our Tool
            </h2>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              <li>Simple and fast conversion process</li>
              <li>No technical knowledge required</li>
              <li>Convert JSON to CSV online in seconds</li>
              <li>Clean and well structured CSV output</li>
              <li>Ideal for data analysis reporting and backups</li>
              <li>Supports quick JSON to CSV export for large datasets</li>
            </ul>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              How to Use the JSON to CSV Converter
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Using our tool is straightforward and user friendly.
            </p>
            <ol className="list-decimal list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              <li>Step one upload or paste your JSON data into the input box</li>
              <li>Step two click the convert button</li>
              <li>Step three download the converted CSV file instantly</li>
            </ol>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              This online JSON to CSV converter ensures accuracy while preserving the original data structure during conversion.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Who Can Use This Tool
            </h2>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              <li>Developers converting API responses</li>
              <li>Data analysts preparing reports</li>
              <li>SEO experts handling structured data</li>
              <li>Students learning data formats</li>
              <li>Businesses exporting data for spreadsheets</li>
            </ul>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Why Choose Our Online JSON to CSV Converter
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Our tool is designed for speed, reliability and ease of use. It helps you convert JSON to CSV online without errors and saves time compared to manual formatting. Whether you need a quick JSON to CSV export or regular data conversion this tool is a reliable solution.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Start Converting JSON to CSV Today
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              If you are looking for a fast and efficient way to manage your data, our JSON to CSV converter is the perfect choice. Convert your files online and get clean CSV output ready for use in any spreadsheet or database.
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

export default JSONToCSV;

