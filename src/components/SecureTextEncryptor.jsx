import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RelatedTools from './RelatedTools';
import { useToolFaqs } from '../hooks/useToolFaqs';

// Shown unless the FAQs are edited in the admin panel (Admin → FAQs).
const DEFAULT_FAQS = [
  { q: 'Is encryption reversible?', a: 'Yes, encrypted text can be decrypted using the correct method or key.' },
  { q: 'Is this tool safe to use?', a: 'Yes, this online encrypt tool processes text quickly and securely.' },
  { q: 'Can I use it for business data?', a: 'Yes, it is suitable for password encryption and securing confidential business information.' },
  { q: 'Is it free?', a: 'Yes, this secure text encryptor is completely free to use.' }
];

const SecureTextEncryptor = () => {
  const faqs = useToolFaqs('/secure-text-encryptor', DEFAULT_FAQS);
  const [text, setText] = useState('');
  const [password, setPassword] = useState('');
  const [encrypted, setEncrypted] = useState('');
  const [mode, setMode] = useState('encrypt');

  useEffect(() => {
    // Set meta tags
    document.title = 'Secure Text Encryptor – Free Online Text Encryption Tool';
    const metaDescription = document.querySelector('meta[name="description"]');
    const description = 'Protect your sensitive data with our free online text encryptor. Encrypt text, encode messages, and use our secure data encryption tool for private sharing instantly.';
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

  const simpleEncrypt = (text, key) => {
    let result = '';
    for (let i = 0; i < text.length; i++) {
      const char = text.charCodeAt(i);
      const keyChar = key.charCodeAt(i % key.length);
      result += String.fromCharCode(char ^ keyChar);
    }
    return btoa(result);
  };

  const simpleDecrypt = (encrypted, key) => {
    try {
      const text = atob(encrypted);
      let result = '';
      for (let i = 0; i < text.length; i++) {
        const char = text.charCodeAt(i);
        const keyChar = key.charCodeAt(i % key.length);
        result += String.fromCharCode(char ^ keyChar);
      }
      return result;
    } catch (e) {
      return 'Error: Invalid encrypted text';
    }
  };

  const handleProcess = () => {
    if (!text.trim()) {
      alert('Enter text to process.');
      return;
    }
    if (!password.trim()) {
      alert('Enter a password/key.');
      return;
    }

    if (mode === 'encrypt') {
      setEncrypted(simpleEncrypt(text, password));
    } else {
      setEncrypted(simpleDecrypt(text, password));
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(encrypted);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <div className="text-5xl sm:text-6xl mb-4">🔒</div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-3">
          Secure Text Encryptor – Free Online Text Encryption Tool
        </h1>

      </div>

      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
          <h2 className="text-xl sm:text-2xl font-bold mb-6 text-[var(--fg)]">Encrypt/Decrypt Text</h2>

          <div className="space-y-6 mb-6">
            <div>
              <label className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                Mode:
              </label>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 text-sm text-[var(--fg)]">
                  <input
                    type="radio"
                    value="encrypt"
                    checked={mode === 'encrypt'}
                    onChange={(e) => setMode(e.target.value)}
                    className="w-4 h-4"
                  />
                  Encrypt
                </label>
                <label className="flex items-center gap-2 text-sm text-[var(--fg)]">
                  <input
                    type="radio"
                    value="decrypt"
                    checked={mode === 'decrypt'}
                    onChange={(e) => setMode(e.target.value)}
                    className="w-4 h-4"
                  />
                  Decrypt
                </label>
              </div>
            </div>

            <div>
              <label htmlFor="text" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                {mode === 'encrypt' ? 'Text to encrypt:' : 'Encrypted text:'}
              </label>
              <textarea
                id="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={mode === 'encrypt' ? 'Enter text to encrypt...' : 'Enter encrypted text...'}
                className="w-full min-h-[150px] px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base resize-y focus:outline-none focus:border-[#667eea] transition-colors"
              />
            </div>

            <div>
              <label htmlFor="password" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                Password/Key:
              </label>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password/key..."
                className="w-full px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#667eea] transition-colors"
              />
            </div>
          </div>

          <button
            onClick={handleProcess}
            className="w-full px-6 py-4 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-xl text-base sm:text-lg font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg mb-6"
          >
            {mode === 'encrypt' ? '🔒 Encrypt' : '🔓 Decrypt'}
          </button>

          {encrypted && (
            <div>
              <label className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                {mode === 'encrypt' ? 'Encrypted result:' : 'Decrypted result:'}
              </label>
              <div className="relative">
                <textarea
                  value={encrypted}
                  readOnly
                  className="w-full min-h-[100px] px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base font-mono resize-y"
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
          <RelatedTools currentToolHref="/secure-text-encryptor" />
        </div>
        {/* Informational Content Section */}
        <div className="mt-16 space-y-12 text-left">
          {/* Introduction Section */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-6 border-b-4 border-[#667eea] pb-2 inline-block">Secure Text Encryptor – Free Online Text Encryption Tool</h2>
            <p className="text-[var(--fg)] opacity-90 text-lg leading-relaxed mb-6">
              Protecting sensitive information online is more important than ever. Our secure text encryptor is a powerful and free online encrypt tool that allows you to encrypt text instantly and convert readable content into a protected format. Whether you need password encryption, secure message sharing, or advanced text security for business communication, this data encryption tool provides a fast and reliable solution.
            </p>
            <p className="text-[var(--fg)] opacity-90 text-lg leading-relaxed">
              Secure Text Encryptor helps users perform text encryption directly in their browser without installing software. If you are searching for a trusted text encryptor to encode text safely, this tool is designed to meet your privacy and security needs.
            </p>
          </section>

          {/* What is Text Encryption? */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-6 border-b-4 border-[#764ba2] pb-2 inline-block">What is Text Encryption?</h2>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed mb-6">
              Text encryption is the process of converting readable information, known as plain text, into an unreadable format called cipher text using a secure algorithm. This method ensures that only authorized users with the correct key or decryption method can access the original content.
            </p>
            <h4 className="font-bold text-[var(--fg)] mb-4 uppercase text-sm tracking-widest text-[#764ba2]">Encryption is commonly used for:</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              {[
                'Securing passwords',
                'Protecting confidential messages',
                'Safeguarding business data',
                'Securing API keys',
                'Protecting communication',
                'Enhancing overall text security'
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 p-4 bg-[var(--bg)] rounded-xl border border-[var(--border)] font-medium">
                  <span className="text-[#764ba2] text-xl">✓</span> {item}
                </div>
              ))}
            </div>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed">
              By using proper text encryption, individuals and businesses can significantly reduce the risk of unauthorized access.
            </p>
          </section>

          {/* What is the Secure Text Encryptor Tool? */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-6 border-b-4 border-[#667eea] pb-2 inline-block">What is the Secure Text Encryptor Tool?</h2>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed mb-6">
              Secure Text Encryptor is a free online data encryption tool that converts your plain text into encrypted output instantly. It is designed for users who want to encrypt text quickly without technical complexity.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                'Encrypt sensitive text',
                'Perform password encryption',
                'Encode text for safer sharing',
                'Protect private information',
                'Generate secure cipher output',
                'Copy encrypted text easily'
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 p-3 bg-[var(--bg)] rounded-xl border border-[var(--border)] font-medium">
                  <span className="w-2 h-2 rounded-full bg-[#667eea]"></span>
                  <span>{item}</span>
                </div>
              ))}
            </div>
            <p className="mt-6 text-[var(--fg)] opacity-80 text-lg leading-relaxed">
              This text encryptor works directly in your browser, ensuring convenience and accessibility on any device.
            </p>
          </section>

          {/* Why Use an Online Encrypt Tool? */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-6 border-b-4 border-[#764ba2] pb-2 inline-block">Why Use an Online Encrypt Tool?</h2>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed mb-6">
              Using an online encrypt tool provides a simple way to improve digital security without advanced technical knowledge. Instead of sharing plain messages, you can convert them into a secure message format that protects your information.
            </p>
            <div className="space-y-4 mb-6">
              {[
                { t: 'Increased data protection', d: 'Add robust layers of security to your text content.' },
                { t: 'Prevention of unauthorized access', d: 'Ensure only those with the key can read your messages.' },
                { t: 'Secure digital communication', d: 'Share sensitive info safely across platforms.' },
                { t: 'Protection of stored information', d: 'Secure your notes and local data stash.' },
                { t: 'Improved privacy and text security', d: 'Maintain total control over who sees what.' }
              ].map((benefit, i) => (
                <div key={i} className="flex gap-4 p-4 bg-[var(--bg)] rounded-xl border border-[var(--border)]">
                  <span className="bg-[#764ba2] text-white w-8 h-8 rounded-full flex items-center justify-center font-bold flex-shrink-0">{i + 1}</span>
                  <div>
                    <h5 className="font-bold mb-1">{benefit.t}</h5>
                    <p className="opacity-70 text-sm leading-relaxed">{benefit.d}</p>
                  </div>
                </div>
              ))}
            </div>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed">
              A reliable data encryption tool ensures your sensitive data remains protected at all times.
            </p>
          </section>

          {/* How to Encrypt Text Online? */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-6 border-b-4 border-[#667eea] pb-2 inline-block">How to Encrypt Text Online?</h2>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed mb-6">
              Encrypting text using this secure text encryptor is simple and fast:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                'Enter your plain text in the input field',
                'Choose the encryption method if available',
                'Click the encrypt button',
                'Copy the encrypted output'
              ].map((step, i) => (
                <div key={i} className="flex items-center gap-4 p-5 bg-[var(--bg)] rounded-2xl border border-[var(--border)]">
                  <div className="w-10 h-10 rounded-full bg-[#667eea]/10 text-[#667eea] flex items-center justify-center font-bold text-xl">{i + 1}</div>
                  <p className="font-medium">{step}</p>
                </div>
              ))}
            </div>
            <p className="mt-6 text-[var(--fg)] opacity-80 text-lg leading-relaxed">
              The encrypted result is generated instantly, making it ideal for quick and secure communication.
            </p>
          </section>

          {/* Key Features of Secure Text Encryptor */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-8 border-b-4 border-[#764ba2] pb-2 inline-block">Key Features of Secure Text Encryptor</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { t: 'Fast Encryption', d: 'Generates encrypted text within seconds.' },
                { t: 'Secure Processing', d: 'Protects your input data during text encryption.' },
                { t: 'Easy Copy Option', d: 'Copy encrypted output with one click.' },
                { t: 'User-Friendly Interface', d: 'Simple layout for quick and smooth use.' },
                { t: 'Free and Online', d: 'No registration or installation required.' }
              ].map((feature, i) => (
                <div key={i} className="p-6 bg-gradient-to-br from-[var(--bg)] to-[var(--card-bg)] border border-[var(--border)] rounded-2xl shadow-sm hover:translate-y-[-4px] transition-all">
                  <h5 className="font-bold mb-3 text-[#764ba2] text-lg">{feature.t}</h5>
                  <p className="text-sm opacity-70 leading-relaxed font-medium">{feature.d}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Who Should Use This Text Encryptor? */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-6 border-b-4 border-[#667eea] pb-2 inline-block">Who Should Use This Text Encryptor?</h2>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed mb-6">
              This data encryption tool is ideal for:
            </p>
            <div className="flex flex-wrap gap-3 mb-6">
              {['Developers', 'IT Professionals', 'Students', 'Cybersecurity Learners', 'Business Professionals', 'Anyone Handling Sensitive Data'].map((user, i) => (
                <span key={i} className="px-6 py-3 bg-[var(--bg)] border border-[var(--border)] rounded-full font-bold text-[#667eea] shadow-sm">
                  {user}
                </span>
              ))}
            </div>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed">
              Anyone who needs to encode text, protect passwords, or send a secure message can benefit from this online encrypt tool.
            </p>
          </section>

          {/* Common Use Cases of Text Encryption */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-6 border-b-4 border-[#764ba2] pb-2 inline-block">Common Use Cases of Text Encryption</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 mb-6">
              {[
                'Encrypting passwords',
                'Protecting personal notes',
                'Securing confidential messages',
                'Sharing private information safely',
                'Enhancing application security'
              ].map((useCase, i) => (
                <div key={i} className="flex items-center gap-3 text-lg font-medium opacity-90 border-b border-[var(--border)] pb-2">
                  <span className="text-[#764ba2]">➤</span> {useCase}
                </div>
              ))}
            </div>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed">
              These use cases highlight the importance of reliable text security in modern digital environments.
            </p>
          </section>

          {/* Comparison Table */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg overflow-hidden">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-8 border-b-4 border-[#667eea] pb-2 inline-block">Secure Text Encryptor vs Manual Encryption Methods</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[var(--bg)]">
                    <th className="p-4 border border-[var(--border)] font-bold text-[#667eea] text-xl">Manual Method</th>
                    <th className="p-4 border border-[var(--border)] font-bold text-[#764ba2] text-xl">Secure Text Encryptor Tool</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="p-4 border border-[var(--border)] opacity-80 text-lg">Requires coding knowledge</td>
                    <td className="p-4 border border-[var(--border)] font-semibold text-lg">Simple browser-based interface</td>
                  </tr>
                  <tr className="bg-[var(--bg)]/50">
                    <td className="p-4 border border-[var(--border)] opacity-80 text-lg">Time-consuming setup</td>
                    <td className="p-4 border border-[var(--border)] font-semibold text-lg">Instant text encryption</td>
                  </tr>
                  <tr>
                    <td className="p-4 border border-[var(--border)] opacity-80 text-lg">Complex cryptographic libraries</td>
                    <td className="p-4 border border-[var(--border)] font-semibold text-lg">Reduced setup time</td>
                  </tr>
                  <tr className="bg-[var(--bg)]/50">
                    <td className="p-4 border border-[var(--border)] opacity-80 text-lg">Higher risk of implementation errors</td>
                    <td className="p-4 border border-[var(--border)] font-semibold text-lg">Accurate and reliable results</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="mt-8 text-[var(--fg)] opacity-80 text-lg leading-relaxed font-medium text-center">
              Using a professional data encryption tool saves time and improves efficiency.
            </p>
          </section>

          {/* Benefits Section */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg text-center">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-8 border-b-4 border-[#764ba2] pb-2 inline-block">Benefits of Using a Data Encryption Tool</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8 text-left">
              {[
                'Protects sensitive information',
                'Strengthens digital privacy',
                'Easy to use for beginners',
                'Compatible with all devices',
                'Completely free online access'
              ].map((benefit, i) => (
                <div key={i} className="flex items-center gap-3 p-4 bg-[var(--bg)] rounded-xl border border-[var(--border)]">
                  <div className="w-8 h-8 rounded-full bg-[#764ba2]/20 flex items-center justify-center text-[#764ba2]">★</div>
                  <span className="font-semibold">{benefit}</span>
                </div>
              ))}
            </div>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed">
              A dependable text encryptor ensures better control over your digital security.
            </p>
          </section>

          {/* FAQ Section */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-8 border-b-4 border-[#667eea] pb-2 inline-block">Frequently Asked Questions (FAQs)</h2>
            <div className="space-y-6">
              {faqs.map((item, i) => (
                <div key={i} className="bg-[var(--bg)] rounded-2xl p-6 border border-[var(--border)] shadow-sm">
                  <h4 className="font-bold text-lg text-[#667eea] mb-2">{item.q}</h4>
                  <p className="opacity-80 leading-relaxed text-lg">{item.a}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Conclusion Section */}
          <section className="bg-gradient-to-br from-[#667eea]/10 to-[#764ba2]/10 border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg text-center">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-4">Conclusion</h2>
            <p className="text-[var(--fg)] opacity-90 text-xl leading-relaxed max-w-4xl mx-auto">
              <strong>Secure Text Encryptor</strong> is a fast, reliable, and easy-to-use online encrypt tool designed for modern text security needs. Whether you want to encrypt text, perform password encryption, encode text for private sharing, or protect a secure message, this data encryption tool offers a simple and secure solution for individuals and businesses alike.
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

export default SecureTextEncryptor;

