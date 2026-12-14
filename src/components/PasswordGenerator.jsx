import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RelatedTools from './RelatedTools';
import { useToolFaqs } from '../hooks/useToolFaqs';

// Shown unless the FAQs are edited in the admin panel (Admin → FAQs).
const DEFAULT_FAQS = [
  { q: 'What makes a password strong?', a: 'A strong password includes a mix of uppercase letters, lowercase letters, numbers, and special characters. It should be at least 12 characters long and completely random.' },
  { q: 'Can I use the same password for multiple accounts?', a: 'No, it is not recommended. Always generate a unique and secure password for each account using a strong password generator.' },
  { q: 'Is this online password generator free?', a: 'Yes, this online password generator is completely free to use.' },
  { q: 'Does the password generator store my passwords?', a: 'No, passwords are generated instantly in your browser and are not stored.' }
];

const PasswordGenerator = () => {
  const faqs = useToolFaqs('/password-generator', DEFAULT_FAQS);
  const [length, setLength] = useState(16);
  const [uppercase, setUppercase] = useState(true);
  const [lowercase, setLowercase] = useState(true);
  const [digits, setDigits] = useState(true);
  const [symbols, setSymbols] = useState(true);
  const [password, setPassword] = useState('');

  useEffect(() => {
    // Set meta tags
    document.title = 'Online Password Generator – Free Strong & Secure Password Generator';
    const metaDescription = document.querySelector('meta[name="description"]');
    const description = 'Create highly secure and random passwords instantly with our free online password generator. Perfect for email, banking, and social media security.';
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

  const generatePassword = () => {
    const L = Math.min(64, Math.max(6, length));
    let chars = '';
    if (uppercase) chars += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    if (lowercase) chars += 'abcdefghijklmnopqrstuvwxyz';
    if (digits) chars += '0123456789';
    if (symbols) chars += '!@#$%^&*()-_=+[]{};:,.<>?';

    if (!chars) {
      alert('Select at least one character set.');
      return;
    }

    let pass = '';
    for (let i = 0; i < L; i++) {
      const idx = Math.floor(Math.random() * chars.length);
      pass += chars[idx];
    }
    setPassword(pass);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(password);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <div className="text-5xl sm:text-6xl mb-4">🔑</div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-3 leading-tight">
          Online Password Generator – Free Strong & Secure Password Generator
        </h1>

      </div>

      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
          <h2 className="text-xl sm:text-2xl font-bold mb-6 text-[var(--fg)]">Generate Password</h2>

          <div className="space-y-6 mb-6">
            <div>
              <label htmlFor="length" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                Password length:
              </label>
              <input
                type="number"
                id="length"
                value={length}
                onChange={(e) => setLength(parseInt(e.target.value) || 16)}
                min="6"
                max="64"
                className="w-full px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#667eea] transition-colors"
              />
            </div>

            <div>
              <label className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                Character sets:
              </label>
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm text-[var(--fg)]">
                  <input
                    type="checkbox"
                    checked={uppercase}
                    onChange={(e) => setUppercase(e.target.checked)}
                    className="w-4 h-4"
                  />
                  Uppercase (A-Z)
                </label>
                <label className="flex items-center gap-2 text-sm text-[var(--fg)]">
                  <input
                    type="checkbox"
                    checked={lowercase}
                    onChange={(e) => setLowercase(e.target.checked)}
                    className="w-4 h-4"
                  />
                  Lowercase (a-z)
                </label>
                <label className="flex items-center gap-2 text-sm text-[var(--fg)]">
                  <input
                    type="checkbox"
                    checked={digits}
                    onChange={(e) => setDigits(e.target.checked)}
                    className="w-4 h-4"
                  />
                  Digits (0-9)
                </label>
                <label className="flex items-center gap-2 text-sm text-[var(--fg)]">
                  <input
                    type="checkbox"
                    checked={symbols}
                    onChange={(e) => setSymbols(e.target.checked)}
                    className="w-4 h-4"
                  />
                  Symbols (!@#$%...)
                </label>
              </div>
            </div>
          </div>

          <button
            onClick={generatePassword}
            className="w-full px-6 py-4 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-xl text-base sm:text-lg font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg mb-6"
          >
            🔑 Generate Password
          </button>

          {password && (
            <div>
              <label className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                Generated password:
              </label>
              <div className="relative">
                <textarea
                  value={password}
                  readOnly
                  className="w-full min-h-[80px] px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base font-mono resize-y"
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
          <RelatedTools currentToolHref="/password-generator" />
        </div>
        {/* Informational Content Section */}
        <div className="mt-16 space-y-12 text-left">
          {/* Introduction Section */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-6 border-b-4 border-[#667eea] pb-2 inline-block">Online Password Generator  – Free Strong & Secure Password Generator
            </h2>
            <p className="text-[var(--fg)] opacity-90 text-lg leading-relaxed mb-6">
              Creating secure passwords is essential to protect your online accounts and sensitive information. Our online password generator is a free tool that helps you instantly create a strong password, random password, and highly secure password for any platform.
            </p>
            <p className="text-[var(--fg)] opacity-90 text-lg leading-relaxed">
              Whether you need a password for email, social media, banking, WiFi, or business accounts, this strong password generator produces complex combinations that reduce the risk of hacking and unauthorized access. If you are searching for a reliable password generator, password maker, or password creator, this tool provides a fast, safe, and effective solution.
            </p>
          </section>

          {/* Why Strong Passwords Matter */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-6 border-b-4 border-[#764ba2] pb-2 inline-block">Why Strong Passwords Matter</h2>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed mb-6">
              Weak passwords are one of the biggest causes of cyber attacks. Using a safe password generator helps protect your digital identity and sensitive information. A strong and complex password:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              {[
                'Protects personal data',
                'Prevents unauthorized access',
                'Reduces the risk of cyber attacks',
                'Secures financial and banking accounts',
                'Strengthens online privacy'
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 p-4 bg-[var(--bg)] rounded-xl border border-[var(--border)] font-medium">
                  <span className="text-[#764ba2] text-xl">✓</span> {item}
                </div>
              ))}
            </div>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed">
              Simple passwords like "123456" or "password" are easy to guess. A random password generator ensures your passwords are unique, unpredictable, and difficult to crack.
            </p>
          </section>

          {/* What is the Online Password Generator Tool? */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-6 border-b-4 border-[#667eea] pb-2 inline-block">What is the Online Password Generator Tool?</h2>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed mb-6">
              The online password generator is a browser-based utility designed to create highly secure and randomized passwords instantly. This advanced auto password tool allows you to generate customized credentials based on your security needs.
            </p>
            <h4 className="font-bold text-[var(--fg)] mb-4 uppercase text-sm tracking-widest text-[#667eea]">With this password creator, you can:</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                'Generate strong passwords instantly',
                'Customize password length',
                'Include uppercase and lowercase letters',
                'Add numbers and special characters',
                'Create highly secure and complex combinations'
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 p-3 bg-[var(--bg)] rounded-xl border border-[var(--border)] font-medium">
                  <span className="w-2 h-2 rounded-full bg-[#667eea]"></span>
                  <span>{item}</span>
                </div>
              ))}
            </div>
            <p className="mt-6 text-[var(--fg)] opacity-80 text-lg leading-relaxed">
              This password maker ensures maximum protection while keeping the process simple and user-friendly.
            </p>
          </section>

          {/* How to Generate a Strong Password? */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-6 border-b-4 border-[#764ba2] pb-2 inline-block">How to Generate a Strong Password?</h2>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed mb-6">
              Using this random password generator is quick and easy:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              {[
                'Choose your desired password length',
                'Select character options (uppercase, lowercase, numbers, symbols)',
                'Click on generate',
                'Copy your secure password instantly'
              ].map((step, i) => (
                <div key={i} className="flex items-center gap-4 p-5 bg-[var(--bg)] rounded-2xl border border-[var(--border)]">
                  <div className="w-10 h-10 rounded-full bg-[#764ba2]/10 text-[#764ba2] flex items-center justify-center font-bold text-xl">{i + 1}</div>
                  <p className="font-medium">{step}</p>
                </div>
              ))}
            </div>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed">
              Within seconds, you get a powerful and secure password ready to use for any account.
            </p>
          </section>

          {/* Key Features Section */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-8 border-b-4 border-[#667eea] pb-2 inline-block">Key Features of the Strong Password Generator</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {[
                { t: '1. Custom Length Control', d: 'Choose the exact number of characters for your password to increase complexity.' },
                { t: '2. Multiple Character Options', d: 'Include letters, numbers, and special symbols for a stronger combination.' },
                { t: '3. Randomized Secure Output', d: 'Generates unpredictable combinations using advanced logic for better protection.' },
                { t: '4. One-Click Copy', d: 'Copy your generated password instantly without manual typing.' },
                { t: '5. Free and Browser-Based', d: 'No installation, downloads, or registration required.' }
              ].map((feature, i) => (
                <div key={i} className="p-6 bg-gradient-to-br from-[var(--bg)] to-[var(--card-bg)] border border-[var(--border)] rounded-2xl shadow-sm hover:translate-y-[-4px] transition-all">
                  <h3 className="text-xl font-bold mb-3 text-[#667eea]">{feature.t}</h3>
                  <p className="opacity-70 leading-relaxed font-medium">{feature.d}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Who Should Use This Password Generator? */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-6 border-b-4 border-[#764ba2] pb-2 inline-block">Who Should Use This Password Generator?</h2>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed mb-6">
              This secure password generator is ideal for:
            </p>
            <div className="flex flex-wrap gap-3 mb-6">
              {[
                'Individuals managing accounts',
                'Business professionals',
                'Web Developers',
                'IT Administrators',
                'Cybersecurity Students',
                'General Security-Minded Users'
              ].map((user, i) => (
                <span key={i} className="px-6 py-3 bg-[var(--bg)] border border-[var(--border)] rounded-full font-bold text-[#764ba2] shadow-sm">
                  {user}
                </span>
              ))}
            </div>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed">
              Anyone who values online protection can benefit from using a reliable auto password tool.
            </p>
          </section>

          {/* Common Use Cases */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-6 border-b-4 border-[#667eea] pb-2 inline-block">Common Use Cases</h2>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed mb-6">
              A password creator can be used for:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
              {[
                'Creating secure email account passwords',
                'Securing online banking accounts',
                'Generating strong WiFi passwords',
                'Protecting social media profiles',
                'Creating admin panel and hosting credentials'
              ].map((useCase, i) => (
                <div key={i} className="flex items-center gap-3 text-lg font-medium opacity-90 border-b border-[var(--border)] pb-2">
                  <span className="text-[#667eea]">➤</span> {useCase}
                </div>
              ))}
            </div>
            <p className="mt-6 text-[var(--fg)] opacity-80 text-lg leading-relaxed">
              Using a complex password significantly improves digital security.
            </p>
          </section>

          {/* Table Comparison */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg overflow-hidden">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-8 border-b-4 border-[#764ba2] pb-2 inline-block">Password Generator vs Manual Creation</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[var(--bg)] text-[var(--fg)]">
                    <th className="p-4 border border-[var(--border)] font-extrabold text-[#ed4e50] text-xl">Manual Creation</th>
                    <th className="p-4 border border-[var(--border)] font-extrabold text-[#22c55e] text-xl">Password Generator</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="p-4 border border-[var(--border)] opacity-80 text-lg">Often weak passwords</td>
                    <td className="p-4 border border-[var(--border)] font-semibold text-lg">Strong random passwords</td>
                  </tr>
                  <tr className="bg-[var(--bg)]/50">
                    <td className="p-4 border border-[var(--border)] opacity-80 text-lg">Easy to guess</td>
                    <td className="p-4 border border-[var(--border)] font-semibold text-lg">Hard to crack</td>
                  </tr>
                  <tr>
                    <td className="p-4 border border-[var(--border)] opacity-80 text-lg">Reused across accounts</td>
                    <td className="p-4 border border-[var(--border)] font-semibold text-lg">Unique combinations</td>
                  </tr>
                  <tr className="bg-[var(--bg)]/50">
                    <td className="p-4 border border-[var(--border)] opacity-80 text-lg">Higher security risk</td>
                    <td className="p-4 border border-[var(--border)] font-semibold text-lg text-[#22c55e]">Improved protection</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="mt-8 text-[var(--fg)] opacity-80 text-lg leading-relaxed font-medium text-center">
              Using an online password generator dramatically enhances password strength and account safety.
            </p>
          </section>

          {/* Benefits Section */}
          <section className="bg-gradient-to-br from-[#667eea]/5 to-[#764ba2]/5 border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg text-center">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-8 border-b-4 border-[#667eea] pb-2 inline-block">Benefits of Using a Safe Password Generator</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8 text-left">
              {[
                'Enhances account security',
                'Saves time',
                'Reduces hacking risk',
                'Creates complex passwords instantly',
                'Works on all devices'
              ].map((benefit, i) => (
                <div key={i} className="flex items-center gap-3 p-4 bg-[var(--card-bg)] rounded-xl border border-[var(--border)]">
                  <div className="w-8 h-8 rounded-full bg-[#667eea]/20 flex items-center justify-center text-[#667eea]">★</div>
                  <span className="font-semibold">{benefit}</span>
                </div>
              ))}
            </div>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed max-w-3xl mx-auto">
              It delivers a secure and convenient solution for modern cybersecurity needs.
            </p>
          </section>

          {/* FAQ Section */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-8 border-b-4 border-[#764ba2] pb-2 inline-block">Frequently Asked Questions</h2>
            <div className="space-y-6">
              {faqs.map((item, i) => (
                <div key={i} className="bg-[var(--bg)] rounded-2xl p-6 border border-[var(--border)] shadow-sm">
                  <h4 className="font-bold text-lg text-[#764ba2] mb-2">{item.q}</h4>
                  <p className="opacity-80 leading-relaxed text-lg">{item.a}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Conclusion Section */}
          <section className="bg-gradient-to-br from-[#667eea]/10 to-[#764ba2]/10 border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg text-center">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-4">Conclusion</h2>
            <p className="text-[var(--fg)] opacity-90 text-xl leading-relaxed max-w-4xl mx-auto">
              The <strong>Online Password Generator</strong> is a powerful, fast, and easy-to-use tool that helps you create highly secure and random passwords instantly. Whether you need a password creator for personal use or a password maker for business security, this tool ensures maximum protection with minimal effort. Start using this safe password generator today and strengthen your digital security with a reliable auto password solution.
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

export default PasswordGenerator;

