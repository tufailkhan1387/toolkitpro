import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RelatedTools from './RelatedTools';

const Base64 = () => {
  const [text, setText] = useState('');
  const [result, setResult] = useState('');
  const [mode, setMode] = useState('encode'); // 'encode' or 'decode'
  const [copied, setCopied] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    // Set meta tags
    document.title = 'Base64 Encoder / Decoder – Convert Text and Files to Base64 Online';
    const metaDescription = document.querySelector('meta[name="description"]');
    const description = 'Encode or decode Base64 strings and text instantly. Free online Base64 translator for developers, marketers, and web designers. Fast, secure, and accurate.';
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

  const handleAction = () => {
    if (!text.trim()) return;
    setError('');
    try {
      if (mode === 'encode') {
        // handles unicode characters properly
        const encoded = btoa(unescape(encodeURIComponent(text)));
        setResult(encoded);
      } else {
        const decoded = decodeURIComponent(escape(atob(text)));
        setResult(decoded);
      }
      setShowResult(true);
      setCopied(false);
    } catch (e) {
      setError(`Error: Invalid ${mode === 'encode' ? 'text' : 'Base64 string'} format.`);
      setShowResult(false);
    }
  };

  const handleClear = () => {
    setText('');
    setResult('');
    setShowResult(false);
    setCopied(false);
    setError('');
  };

  const handleCopy = () => {
    if (!result) return;
    navigator.clipboard.writeText(result).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-6 text-white leading-tight">
          Base64 Encoder / Decoder – Online Tool
        </h1>
        <p className="text-lg sm:text-xl opacity-90 max-w-2xl mx-auto">
          A reliable tool for encoding text into Base64 formats and decoding Base64 strings back to text instantly.
        </p>
      </div>

      {/* Main Content */}
      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">

          {/* Switcher */}
          <div className="flex bg-[var(--bg)] p-1 rounded-xl mb-8 border border-[var(--border)]">
            <button
              className={`flex-1 py-3 px-4 rounded-lg font-bold transition-all ${mode === 'encode'
                ? 'bg-[#667eea] text-white shadow-md'
                : 'text-[var(--fg)] hover:bg-[var(--border)]'
                }`}
              onClick={() => {
                setMode('encode');
                setResult('');
                setShowResult(false);
                setError('');
              }}
            >
              Text to Base64
            </button>
            <button
              className={`flex-1 py-3 px-4 rounded-lg font-bold transition-all ${mode === 'decode'
                ? 'bg-[#667eea] text-white shadow-md'
                : 'text-[var(--fg)] hover:bg-[var(--border)]'
                }`}
              onClick={() => {
                setMode('decode');
                setResult('');
                setShowResult(false);
                setError('');
              }}
            >
              Base64 to Text
            </button>
          </div>

          {/* Input */}
          <div className="mb-6">
            <label className="block font-bold mb-3 text-[var(--fg)] text-lg">
              {mode === 'encode' ? 'Input Plain Text:' : 'Input Base64 String:'}
            </label>
            <textarea
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                setCopied(false);
              }}
              placeholder={mode === 'encode' ? 'e.g. hello world' : 'e.g. aGVsbG8gd29ybGQ='}
              className="w-full min-h-[180px] px-4 py-4 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base resize-y focus:outline-none focus:border-[#667eea] transition-all font-mono"
            />
          </div>

          {/* Error Display */}
          {error && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-xl">
              <p className="text-red-500 font-bold flex items-center gap-2">
                ❌ {error}
              </p>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-4 mb-8">
            <button
              onClick={handleAction}
              disabled={!text.trim()}
              className="flex-1 px-6 py-4 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-xl text-lg font-bold shadow-lg hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed transform hover:-translate-y-1"
            >
              {mode === 'encode' ? '🔐 Encode to Base64' : '🔓 Decode from Base64'}
            </button>
            <button
              onClick={handleClear}
              className="px-8 py-4 border-2 border-[var(--border)] rounded-xl text-[var(--fg)] font-bold hover:bg-[var(--border)] transition-all transform hover:-translate-y-1"
            >
              Clear
            </button>
          </div>

          {/* Result */}
          {showResult && (
            <div className="mt-8 pt-8 border-t-2 border-[var(--border)] animate-fade-in text-left">
              <div className="flex justify-between items-center mb-4">
                <label className="block font-bold text-[var(--fg)] text-lg">Converted Result:</label>
                <button
                  onClick={handleCopy}
                  className={`px-6 py-2 rounded-lg font-bold transition-all transform hover:-translate-y-1 flex items-center gap-2 ${copied ? 'bg-green-500 text-white' : 'bg-[#667eea] text-white shadow-md'
                    }`}
                >
                  {copied ? '✅ Copied!' : '📋 Copy result'}
                </button>
              </div>
              <textarea
                value={result}
                readOnly
                className="w-full min-h-[180px] px-4 py-4 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base resize-y font-mono shadow-inner border-indigo-500/30"
              />
            </div>
          )}
        </div>

        {/* Related Tools */}
        <div className="mt-12">
          <RelatedTools currentToolHref="/base64" />
        </div>

        {/* Information Sections */}
        <div className="mt-16 space-y-12 text-left">
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-8 shadow-md">
            <h2 className="text-2xl font-bold text-[var(--fg)] mb-4">What is Base64 Encoding?</h2>
            <p className="text-[var(--fg)] opacity-80 leading-relaxed mb-4">
              Base64 is a binary-to-text encoding scheme that represents binary data in an American Standard Code for Information Interchange (ASCII) string format. It's essentially a way to turn binary data into text that can be easily transmitted over the internet.
            </p>
            <p className="text-[var(--fg)] opacity-80 leading-relaxed">
              It works by dividing every three bytes of binary data into four 6-bit units. Each of these units is then mapped to a character in a 64-character set (often consisting of letters A-Z, a-z, numbers 0-9, and the characters '+' and '/').
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-8 shadow-md">
            <h2 className="text-2xl font-bold text-[var(--fg)] mb-4">Practical Uses of Base64</h2>
            <ul className="space-y-4">
              <li className="flex gap-3">
                <span className="text-green-500 font-bold">✓</span>
                <p className="text-[var(--fg)] opacity-80"><strong>Data Transmission:</strong> Securely transmit binary data via email systems that only support text.</p>
              </li>
              <li className="flex gap-3">
                <span className="text-green-500 font-bold">✓</span>
                <p className="text-[var(--fg)] opacity-80"><strong>Web Development:</strong> Embed small images directly in CSS or HTML as "Data URIs" to reduce the number of HTTP requests.</p>
              </li>
              <li className="flex gap-3">
                <span className="text-green-500 font-bold">✓</span>
                <p className="text-[var(--fg)] opacity-80"><strong>API Authentication:</strong> Standardize API keys and "Basic Auth" credentials for web services.</p>
              </li>
              <li className="flex gap-3">
                <span className="text-green-500 font-bold">✓</span>
                <p className="text-[var(--fg)] opacity-80"><strong>Storage:</strong> Store complex data structures as strings in databases or configuration files.</p>
              </li>
            </ul>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-8 shadow-md">
            <h2 className="text-2xl font-bold text-[var(--fg)] mb-6">How to Use the Base64 Tool</h2>
            <ol className="list-decimal list-inside space-y-4 text-[var(--fg)] opacity-80 leading-relaxed">
              <li>Choose between <strong>"Text to Base64"</strong> or <strong>"Base64 to Text"</strong> mode.</li>
              <li>Enter or paste your content into the input box.</li>
              <li>Click the <strong>Encode</strong> or <strong>Decode</strong> button to process your data.</li>
              <li>The result will appear instantly below—you can then copy it for use elsewhere.</li>
            </ol>
          </section>
        </div>
      </div>

      {/* Footer */}
      <footer className="text-center py-12 text-[var(--muted)] text-sm border-t border-[var(--border)] mt-auto">
        <p className="mb-4">
          <Link to="/" className="text-[#667eea] font-bold hover:underline">
            ← Back to ToolKit Pro
          </Link>
        </p>
        <p>© {new Date().getFullYear()} ToolKit Pro - Your Professional Web Utilities Hub</p>
      </footer>
    </div>
  );
};

export default Base64;
