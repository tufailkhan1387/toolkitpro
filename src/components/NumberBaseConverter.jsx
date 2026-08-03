import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RelatedTools from './RelatedTools';

const NumberBaseConverter = () => {
  const [decimal, setDecimal] = useState('');
  const [binary, setBinary] = useState('');
  const [hex, setHex] = useState('');
  const [octal, setOctal] = useState('');

  useEffect(() => {
    // Set meta tags
    document.title = 'Number Base Converter – Free Online Base Converter Calculator & Number System Tool';
    const metaDescription = document.querySelector('meta[name="description"]');
    const description = 'Free online base converter calculator that converts numbers between binary, decimal, octal, and hexadecimal. Perfect for students, developers, and programmers.';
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

  const handleDecimalChange = (value) => {
    setDecimal(value);
    const num = parseInt(value, 10);
    if (!isNaN(num)) {
      setBinary(num.toString(2));
      setHex(num.toString(16).toUpperCase());
      setOctal(num.toString(8));
    } else if (value === '') {
      setBinary('');
      setHex('');
      setOctal('');
    }
  };

  const handleBinaryChange = (value) => {
    setBinary(value);
    const num = parseInt(value, 2);
    if (!isNaN(num)) {
      setDecimal(num.toString(10));
      setHex(num.toString(16).toUpperCase());
      setOctal(num.toString(8));
    } else if (value === '') {
      setDecimal('');
      setHex('');
      setOctal('');
    }
  };

  const handleHexChange = (value) => {
    setHex(value);
    const num = parseInt(value, 16);
    if (!isNaN(num)) {
      setDecimal(num.toString(10));
      setBinary(num.toString(2));
      setOctal(num.toString(8));
    } else if (value === '') {
      setDecimal('');
      setBinary('');
      setOctal('');
    }
  };

  const handleOctalChange = (value) => {
    setOctal(value);
    const num = parseInt(value, 8);
    if (!isNaN(num)) {
      setDecimal(num.toString(10));
      setBinary(num.toString(2));
      setHex(num.toString(16).toUpperCase());
    } else if (value === '') {
      setDecimal('');
      setBinary('');
      setHex('');
    }
  };

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <div className="text-5xl sm:text-6xl mb-4">🔢</div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-3">
          Number Base Converter
        </h1>

      </div>

      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
          <h2 className="text-xl sm:text-2xl font-bold mb-6 text-[var(--fg)]">Convert Number Bases</h2>

          <div className="space-y-6">
            <div>
              <label htmlFor="decimal" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                Decimal (Base 10):
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  id="decimal"
                  value={decimal}
                  onChange={(e) => handleDecimalChange(e.target.value)}
                  placeholder="255"
                  className="flex-1 px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base font-mono focus:outline-none focus:border-[#667eea] transition-colors"
                />
                {decimal && (
                  <button
                    onClick={() => handleCopy(decimal)}
                    className="px-4 py-2 bg-[var(--accent)] text-white rounded-lg font-semibold cursor-pointer transition-all hover:opacity-90"
                  >
                    📋
                  </button>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="binary" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                Binary (Base 2):
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  id="binary"
                  value={binary}
                  onChange={(e) => handleBinaryChange(e.target.value)}
                  placeholder="11111111"
                  className="flex-1 px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base font-mono focus:outline-none focus:border-[#667eea] transition-colors"
                />
                {binary && (
                  <button
                    onClick={() => handleCopy(binary)}
                    className="px-4 py-2 bg-[var(--accent)] text-white rounded-lg font-semibold cursor-pointer transition-all hover:opacity-90"
                  >
                    📋
                  </button>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="hex" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                Hexadecimal (Base 16):
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  id="hex"
                  value={hex}
                  onChange={(e) => handleHexChange(e.target.value.toUpperCase())}
                  placeholder="FF"
                  className="flex-1 px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base font-mono focus:outline-none focus:border-[#667eea] transition-colors"
                />
                {hex && (
                  <button
                    onClick={() => handleCopy(hex)}
                    className="px-4 py-2 bg-[var(--accent)] text-white rounded-lg font-semibold cursor-pointer transition-all hover:opacity-90"
                  >
                    📋
                  </button>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="octal" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                Octal (Base 8):
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  id="octal"
                  value={octal}
                  onChange={(e) => handleOctalChange(e.target.value)}
                  placeholder="377"
                  className="flex-1 px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base font-mono focus:outline-none focus:border-[#667eea] transition-colors"
                />
                {octal && (
                  <button
                    onClick={() => handleCopy(octal)}
                    className="px-4 py-2 bg-[var(--accent)] text-white rounded-lg font-semibold cursor-pointer transition-all hover:opacity-90"
                  >
                    📋
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
        <div className='mt-12'>
          {/* Related Tools */}
          <RelatedTools currentToolHref="/number-base-converter" />
        </div>
        {/* SEO Content Sections */}
        <div className="mt-16 space-y-12">
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h1 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Number Base Converter – Free Online Base Converter Calculator & Number System Tool
            </h1>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Working with different number systems like binary, decimal, octal, and hexadecimal is common in mathematics and computer science. This number base converter is a free online base converter calculator that helps you convert numbers between different bases quickly and accurately.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Whether you are a student learning number systems or a developer working with binary and hexadecimal values, this base conversion online tool simplifies calculations instantly. If you are searching for a reliable base n converter or base converter calculator, this tool provides a fast and accurate solution.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              What is a Number Base Converter?
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              A number base converter is an online calculator that converts numbers from one base, also known as radix, to another. It supports conversions between:
            </p>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              <li>Binary (Base 2)</li>
              <li>Decimal (Base 10)</li>
              <li>Octal (Base 8)</li>
              <li>Hexadecimal (Base 16)</li>
            </ul>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              You can easily use it as a binary to decimal converter, decimal to binary converter, hex to decimal converter, or decimal to hex converter. This tool makes it simple to switch between number systems without manual calculations.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Why Are Number Base Conversions Important?
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Different fields use different number systems:
            </p>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              <li>Binary is used in computer systems and digital electronics.</li>
              <li>Decimal is used in everyday mathematics and calculations.</li>
              <li>Octal is used in some computing environments.</li>
              <li>Hexadecimal is commonly used in programming, color codes, and memory addressing.</li>
            </ul>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Using a base converter calculator helps you avoid calculation errors, save time, understand number systems better, and perform accurate programming tasks. It is especially useful when performing base conversion online for coding or exam preparation.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              How to Use the Number Base Converter Tool?
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Using this base converter online is simple:
            </p>
            <ol className="list-decimal list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              <li>Enter the number you want to convert.</li>
              <li>Select the input base such as binary, decimal, octal, or hexadecimal.</li>
              <li>Choose the target base.</li>
              <li>Click convert to see instant results.</li>
            </ol>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              The tool automatically performs accurate base conversion and displays results immediately.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">
              Key Features of Number Base Converter
            </h2>
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-bold text-[var(--fg)] mb-2">Supports Multiple Number Systems</h3>
                <p className="text-[var(--fg)] text-base leading-relaxed">Convert between binary, decimal, octal, and hexadecimal easily using this base n converter.</p>
              </div>
              <div>
                <h3 className="text-lg font-bold text-[var(--fg)] mb-2">Instant Base Conversion</h3>
                <p className="text-[var(--fg)] text-base leading-relaxed">Get real-time results when you convert decimal to binary, binary to decimal, or decimal to hex.</p>
              </div>
              <div>
                <h3 className="text-lg font-bold text-[var(--fg)] mb-2">Accurate and Reliable</h3>
                <p className="text-[var(--fg)] text-base leading-relaxed">Provides correct results using standard mathematical conversion rules, making it a dependable hex to decimal converter and decimal to binary converter.</p>
              </div>
              <div>
                <h3 className="text-lg font-bold text-[var(--fg)] mb-2">Simple and User-Friendly Interface</h3>
                <p className="text-[var(--fg)] text-base leading-relaxed">Designed for students, developers, and beginners who need a quick base converter calculator.</p>
              </div>
              <div>
                <h3 className="text-lg font-bold text-[var(--fg)] mb-2">Handles Large Numbers</h3>
                <p className="text-[var(--fg)] text-base leading-relaxed">Efficiently processes both small and large numeric values without errors.</p>
              </div>
            </div>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Common Number Base Conversions
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Here are some common examples you can perform with this number base converter:
            </p>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              <li>Convert decimal to binary</li>
              <li>Use it as a binary to decimal converter</li>
              <li>Use it as a hex to decimal converter</li>
              <li>Use it as a decimal to hex converter</li>
              <li>Binary to hexadecimal conversion</li>
              <li>Octal to decimal conversion</li>
            </ul>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              The tool handles all these base conversion online tasks instantly.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Who Can Benefit from This Base Converter Calculator?
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              This base converter online tool is ideal for:
            </p>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              <li>Computer science students</li>
              <li>Mathematics students</li>
              <li>Software developers</li>
              <li>Programmers</li>
              <li>IT professionals</li>
              <li>Competitive exam aspirants</li>
            </ul>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              It is especially useful for learning digital logic, number systems, and programming fundamentals.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Number Base Converter vs Manual Conversion
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Manual conversion is time-consuming and increases the risk of calculation errors. It requires knowledge of formulas and can be difficult when working with large numbers.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Using a number base converter provides instant results, accurate conversion, an easy one-click process, and the ability to handle large numeric values efficiently.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Benefits of Using a Base Conversion Online Tool
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Using a base converter calculator saves time, improves accuracy, helps students learn faster, supports programming tasks, and simplifies digital system calculations.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Instead of manually applying formulas to convert decimal to binary or using complex steps for hex to decimal conversion, this base n converter performs calculations instantly and reliably.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Frequently Asked Questions (FAQs)
            </h2>
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-bold text-[var(--fg)] mb-2">What is a number base?</h3>
                <p className="text-[var(--fg)] text-base leading-relaxed">A number base, also known as radix, determines how many unique digits are used to represent numbers. For example, binary uses 2 digits, 0 and 1, while decimal uses 10 digits from 0 to 9.</p>
              </div>
              <div>
                <h3 className="text-lg font-bold text-[var(--fg)] mb-2">Can I convert decimal to binary and binary to decimal?</h3>
                <p className="text-[var(--fg)] text-base leading-relaxed">Yes, this tool works as a decimal to binary converter and a binary to decimal converter, along with supporting other base conversions.</p>
              </div>
              <div>
                <h3 className="text-lg font-bold text-[var(--fg)] mb-2">Can I use it as a hex to decimal converter?</h3>
                <p className="text-[var(--fg)] text-base leading-relaxed">Yes, you can easily convert hexadecimal values to decimal and vice versa using this decimal to hex converter and hex to decimal converter feature.</p>
              </div>
              <div>
                <h3 className="text-lg font-bold text-[var(--fg)] mb-2">Is this base converter calculator accurate for large numbers?</h3>
                <p className="text-[var(--fg)] text-base leading-relaxed">Yes, the tool handles large numeric values efficiently and provides accurate results.</p>
              </div>
              <div>
                <h3 className="text-lg font-bold text-[var(--fg)] mb-2">Is this tool useful for programming?</h3>
                <p className="text-[var(--fg)] text-base leading-relaxed">Yes, developers frequently use base conversion online tools to switch between binary, decimal, octal, and hexadecimal during programming and debugging.</p>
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

export default NumberBaseConverter;

