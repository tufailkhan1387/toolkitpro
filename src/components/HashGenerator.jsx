import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RelatedTools from './RelatedTools';
import { useToolFaqs } from '../hooks/useToolFaqs';

// Shown unless the FAQs are edited in the admin panel (Admin → FAQs).
const DEFAULT_FAQS = [
  { q: 'Is hashing the same as encryption?', a: 'No. Hashing is a one-way process that creates a fixed-length secure hash, while encryption can be reversed using a key.' },
  { q: 'Can I decrypt a hash value?', a: 'No. Hash functions are designed to be irreversible.' },
  { q: 'Is this online hash generator secure?', a: 'Yes, it generates hash values instantly and does not store your input data.' },
  { q: 'Is it free to use?', a: 'Yes, this hash generator tool is completely free.' }
];

const HashGenerator = () => {
  const faqs = useToolFaqs('/hash-generator', DEFAULT_FAQS);
  const [text, setText] = useState('');
  const [algorithm, setAlgorithm] = useState('SHA-256');
  const [hash, setHash] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Set meta tags
    document.title = 'Online Hash Generator – Free Hash Generator Tool to Generate Secure Hash Instantly';
    const metaDescription = document.querySelector('meta[name="description"]');
    const description = 'Generate secure hash values instantly using our free online hash generator. Supports SHA-256, SHA1, MD5, and more for passwords, files, and data integrity.';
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

  const generateHash = async () => {
    if (!text.trim()) {
      alert('Enter text to hash.');
      return;
    }

    setLoading(true);
    try {
      const encoder = new TextEncoder();
      const data = encoder.encode(text);
      const hashBuffer = await crypto.subtle.digest(algorithm, data);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
      setHash(hashHex);
    } catch (e) {
      setHash('Error: ' + e.message);
    }
    setLoading(false);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(hash);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <div className="text-5xl sm:text-6xl mb-4">🔐</div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-3">
          Online Hash Generator – Free Hash Generator Tool to Generate Secure Hash Instantly
        </h1>

      </div>

      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
          <h2 className="text-xl sm:text-2xl font-bold mb-6 text-[var(--fg)]">Generate Hash</h2>

          <div className="space-y-6 mb-6">
            <div>
              <label htmlFor="text" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                Text to hash:
              </label>
              <textarea
                id="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Enter text to generate hash..."
                className="w-full min-h-[150px] px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base resize-y focus:outline-none focus:border-[#667eea] transition-colors"
              />
            </div>

            <div>
              <label htmlFor="algorithm" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                Algorithm:
              </label>
              <select
                id="algorithm"
                value={algorithm}
                onChange={(e) => setAlgorithm(e.target.value)}
                className="w-full px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#667eea] transition-colors"
              >
                <option value="SHA-256">SHA-256</option>
                <option value="SHA-1">SHA-1</option>
                <option value="SHA-384">SHA-384</option>
                <option value="SHA-512">SHA-512</option>
              </select>
            </div>
          </div>

          <button
            onClick={generateHash}
            disabled={loading}
            className="w-full px-6 py-4 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-xl text-base sm:text-lg font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg mb-6 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Hashing...' : '🔐 Generate Hash'}
          </button>

          {hash && (
            <div>
              <label className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                Hash result:
              </label>
              <div className="relative">
                <textarea
                  value={hash}
                  readOnly
                  className="w-full min-h-[100px] px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-xs sm:text-sm font-mono resize-y"
                />
                <button
                  onClick={handleCopy}
                  className="absolute top-2 right-2 px-3 py-1 bg-[var(--accent)] text-white rounded-lg text-xs font-semibold cursor-pointer transition-all hover:opacity-90"
                >
                  📋 Copy
                </button>
              </div>
            </div>
          )}
        </div>
        <div className='mt-12'>
          {/* Related Tools */}
          <RelatedTools currentToolHref="/hash-generator" />
        </div>
        {/* Informational Content Section */}
        <div className="mt-16 space-y-12 text-left">
          {/* Introduction Section */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className='text-3xl font-bold text-[var(--fg)] mb-6 border-b-4 border-[#667eea] pb-2 inline-block'>Online Hash Generator – Free Hash Generator Tool to Generate Secure Hash Instantl</h2>
            <p className="text-[var(--fg)] opacity-90 text-lg leading-relaxed mb-6">
              Security and data integrity are essential in modern development and cybersecurity. This online hash generator is a free and powerful tool that allows you to generate hash values instantly from any text or string. Whether you need a text hash for passwords, API security, or a file hash generator for checksum verification, this tool delivers fast and reliable results.
            </p>
            <p className="text-[var(--fg)] opacity-90 text-lg leading-relaxed">
              If you are looking for a secure and efficient way to create SHA1 hash, SHA-256, MD5, or other secure hash values, this hash generator makes the process simple, accurate, and accessible directly from your browser.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-6 border-b-4 border-[#667eea] pb-2 inline-block">What is a Hash Value?</h2>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed mb-6">
              A hash value is a fixed-length string generated from input data using a hashing algorithm. A secure hash is commonly used for protecting and verifying information in digital systems.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              {[
                'Password security',
                'Data integrity verification',
                'Digital signatures',
                'File validation',
                'Cryptographic operations'
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 p-3 bg-[var(--bg)] rounded-xl border border-[var(--border)] font-medium">
                  <span className="text-[#667eea] text-xl">✓</span> {item}
                </div>
              ))}
            </div>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed">
              Even a small change in the input text produces a completely different text hash, making hashing highly reliable for data protection.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-6 border-b-4 border-[#764ba2] pb-2 inline-block">What is the Hash Generator Tool?</h2>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed mb-6">
              The Hash Generator is an advanced online hash generator that converts text into secure hash values using popular algorithms. It can also function as a lightweight file hash generator for checksum validation and integrity checks.
            </p>
            <h4 className="font-bold text-[var(--fg)] mb-4 uppercase text-sm tracking-widest text-[#764ba2]">With this tool, you can:</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              {[
                'Generate MD5 hash',
                'Generate SHA1 hash',
                'Generate SHA-256 hash',
                'Convert text into secure hash format',
                'Verify data consistency',
                'Create secure hash signatures'
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 p-4 bg-[var(--bg)] rounded-xl border border-[var(--border)]">
                  <span className="w-2 h-2 rounded-full bg-[#764ba2]"></span>
                  <span className="font-medium">{item}</span>
                </div>
              ))}
            </div>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed">
              It works instantly and does not require installation or registration.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-6 border-b-4 border-[#667eea] pb-2 inline-block">Why Use an Online Hash Generator?</h2>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed mb-6">
              Using an online hash generator helps you improve digital security and simplify encryption-related tasks.
            </p>
            <div className="space-y-4 mb-6">
              {[
                { t: 'Secure sensitive information', d: 'Protect passords and private data with one-way hashing.' },
                { t: 'Validate file integrity', d: 'Compare checksums to ensure files haven\'t been tampered with.' },
                { t: 'Protect user passwords', d: 'Never store plain-text passwords in your database.' },
                { t: 'Perform quick testing', d: 'Easily test encryption protocols and app security.' },
                { t: 'Instant generation', d: 'Generate hash values directly in your browser without code.' }
              ].map((benefit, i) => (
                <div key={i} className="flex gap-4 p-4 bg-[var(--bg)] rounded-xl border border-[var(--border)]">
                  <span className="bg-[#667eea] text-white w-8 h-8 rounded-full flex items-center justify-center font-bold flex-shrink-0">{i + 1}</span>
                  <div>
                    <h5 className="font-bold mb-1">{benefit.t}</h5>
                    <p className="opacity-70 text-sm leading-relaxed">{benefit.d}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-6 border-b-4 border-[#764ba2] pb-2 inline-block">How to Generate Hash Online?</h2>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed mb-6">
              Generating a secure hash is quick and simple:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                'Enter your text or upload your file',
                'Select the hashing algorithm (MD5, SHA1, SHA-256)',
                'Click the generate hash button',
                'Copy the generated hash value'
              ].map((step, i) => (
                <div key={i} className="flex items-center gap-4 p-5 bg-[var(--bg)] rounded-2xl border border-[var(--border)]">
                  <div className="w-10 h-10 rounded-full bg-[#764ba2]/10 text-[#764ba2] flex items-center justify-center font-bold text-xl">{i + 1}</div>
                  <p className="font-medium">{step}</p>
                </div>
              ))}
            </div>
            <p className="mt-6 text-[var(--fg)] opacity-80 text-lg leading-relaxed">
              The output appears instantly and can be used for development, cybersecurity, or validation purposes.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-8 border-b-4 border-[#667eea] pb-2 inline-block">Key Features of the Hash Generator</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { t: '1. Multiple Algorithms', d: 'Supports MD5, SHA1, SHA-256, and other secure algorithms.' },
                { t: '2. Instant Results', d: 'Generates text hash values in real time as you process them.' },
                { t: '3. Secure Processing', d: 'Ensures safe and fast secure hash generation locally in browser.' },
                { t: '4. Easy Copy Function', d: 'Copy generated hash values with just one click to your clipboard.' },
                { t: '5. Free Online Access', d: 'No installation or registration required to use the tool.' }
              ].map((feature, i) => (
                <div key={i} className="p-6 bg-gradient-to-br from-[var(--bg)] to-[var(--card-bg)] border border-[var(--border)] rounded-2xl shadow-sm hover:translate-y-[-4px] transition-all">
                  <h5 className="font-bold mb-3 text-[#667eea] text-lg">{feature.t}</h5>
                  <p className="text-sm opacity-70 leading-relaxed font-medium">{feature.d}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-6 border-b-4 border-[#764ba2] pb-2 inline-block">Who Should Use This Hash Generator?</h2>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed mb-6">
              This online hash generator is ideal for:
            </p>
            <div className="flex flex-wrap gap-4 mb-4">
              {['Developers', 'Cybersecurity Professionals', 'System Administrators', 'Students', 'QA Testers', 'IT Professionals'].map((user, i) => (
                <span key={i} className="px-6 py-3 bg-[var(--bg)] border border-[var(--border)] rounded-full font-bold text-[#764ba2] shadow-sm">
                  {user}
                </span>
              ))}
            </div>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed">
              It simplifies secure hash generation and verification for both beginners and experts.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-6 border-b-4 border-[#667eea] pb-2 inline-block">Common Use Cases of Hash Generator</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
              {[
                'Encrypting and storing passwords securely',
                'Generating API authentication signatures',
                'Verifying file checksums with a file hash generator',
                'Testing application security systems',
                'Protecting sensitive user data'
              ].map((useCase, i) => (
                <div key={i} className="flex items-center gap-3 text-lg font-medium opacity-90 border-b border-[var(--border)] pb-2">
                  <span className="text-[#667eea]">➤</span> {useCase}
                </div>
              ))}
            </div>
            <p className="mt-8 text-[var(--fg)] opacity-80 text-lg leading-relaxed">
              This tool ensures fast and reliable hashing for multiple professional and educational purposes.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg overflow-hidden">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-8 border-b-4 border-[#764ba2] pb-2 inline-block">Hash Generator vs Manual Encryption Methods</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[var(--bg)]">
                    <th className="p-4 border border-[var(--border)] font-bold text-[#764ba2] text-xl">Manual Method</th>
                    <th className="p-4 border border-[var(--border)] font-bold text-[#667eea] text-xl">Hash Generator Tool</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="p-4 border border-[var(--border)] opacity-80 text-lg">Requires coding knowledge</td>
                    <td className="p-4 border border-[var(--border)] font-semibold text-lg">Simple and user-friendly interface</td>
                  </tr>
                  <tr className="bg-[var(--bg)]/50">
                    <td className="p-4 border border-[var(--border)] opacity-80 text-lg">Time-consuming setup</td>
                    <td className="p-4 border border-[var(--border)] font-semibold text-lg">Instant hash output</td>
                  </tr>
                  <tr>
                    <td className="p-4 border border-[var(--border)] opacity-80 text-lg">Complex cryptographic libraries</td>
                    <td className="p-4 border border-[var(--border)] font-semibold text-lg">Browser-based secure hash system</td>
                  </tr>
                  <tr className="bg-[var(--bg)]/50">
                    <td className="p-4 border border-[var(--border)] opacity-80 text-lg">Higher risk of implementation errors</td>
                    <td className="p-4 border border-[var(--border)] font-semibold text-lg">Accurate and reliable results</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="mt-6 text-[var(--fg)] opacity-80 text-lg leading-relaxed font-medium text-center">
              Using an online hash generator saves time, reduces technical complexity, and improves workflow efficiency.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-6 border-b-4 border-[#667eea] pb-2 inline-block">Benefits of Using an Online Hash Generator</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                'Fast and reliable performance',
                'Enhances overall data security',
                'Easy to use for beginners and experts',
                'Supports multiple secure hash algorithms',
                'Accessible from any device with internet access'
              ].map((benefit, i) => (
                <div key={i} className="flex items-center gap-3 p-4 bg-[var(--bg)] rounded-xl border border-[var(--border)]">
                  <div className="w-8 h-8 rounded-full bg-[#667eea]/20 flex items-center justify-center text-[#667eea]">★</div>
                  <span className="font-semibold">{benefit}</span>
                </div>
              ))}
            </div>
            <p className="mt-8 text-[var(--fg)] opacity-80 text-lg leading-relaxed text-center">
              It is a practical and efficient solution for secure data handling and cryptographic testing.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-8 border-b-4 border-[#764ba2] pb-2 inline-block">Frequently Asked Questions (FAQs)</h2>
            <div className="space-y-6">
              {faqs.map((item, i) => (
                <div key={i} className="bg-[var(--bg)] rounded-2xl p-6 border border-[var(--border)] shadow-sm">
                  <h4 className="font-bold text-lg text-[#764ba2] mb-2">{item.q}</h4>
                  <p className="opacity-80 leading-relaxed text-lg">{item.a}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-gradient-to-br from-[#667eea]/10 to-[#764ba2]/10 border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg text-center">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-4">Conclusion</h2>
            <p className="text-[var(--fg)] opacity-90 text-xl leading-relaxed max-w-4xl mx-auto">
              This online hash generator is a powerful and easy-to-use tool that allows you to generate hash values instantly using secure algorithms like SHA1 hash, SHA-256, and MD5. Whether you need a text hash for passwords or a file hash generator for integrity verification, this tool provides a fast, secure, and reliable solution for all your hashing needs.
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

export default HashGenerator;

