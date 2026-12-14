import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RelatedTools from './RelatedTools';
import { useToolFaqs } from '../hooks/useToolFaqs';

// Shown unless the FAQs are edited in the admin panel (Admin → FAQs).
const DEFAULT_FAQS = [
  { q: 'Is the QR code permanent?', a: 'Yes, static QR codes remain functional as long as the linked content is active.' },
  { q: 'Can I use it for business purposes?', a: 'Yes, QR codes are widely used for professional marketing and commercial use.' },
  { q: 'Is this free qr code generator completely free?', a: 'Yes, the tool is fully free to use online.' },
  { q: 'Do I need technical knowledge to create qr code images?', a: 'No, this qr code maker is designed to be simple and user-friendly for everyone.' }
];

const QRCodeGenerator = () => {
  const faqs = useToolFaqs('/qr-code-generator', DEFAULT_FAQS);
  const [text, setText] = useState('');
  const [size, setSize] = useState(200);
  const [qrUrl, setQrUrl] = useState('');

  useEffect(() => {
    // Set meta tags
    document.title = 'Free QR Code Generator – Create Custom QR Codes Instantly';
    const metaDescription = document.querySelector('meta[name="description"]');
    const description = 'Create custom QR codes instantly for URLs, text, Wi-Fi, and contact details with our free QR code generator. Professional, fast, and no registration required.';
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

  const generateQR = () => {
    if (!text.trim()) {
      alert('Enter text or URL to generate QR code.');
      return;
    }

    // Using a free QR code API
    const encoded = encodeURIComponent(text);
    const url = `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encoded}`;
    setQrUrl(url);
  };

  const handleDownload = () => {
    if (qrUrl) {
      const link = document.createElement('a');
      link.href = qrUrl;
      link.download = 'qrcode.png';
      link.click();
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <div className="text-5xl sm:text-6xl mb-4">📱</div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-3 leading-tight">
          Free QR Code Generator – Create Custom QR Codes Instantly
        </h1>

      </div>

      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
          <h2 className="text-xl sm:text-2xl font-bold mb-6 text-[var(--fg)]">Generate QR Code</h2>

          <div className="space-y-6 mb-6">
            <div>
              <label htmlFor="text" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                Text or URL:
              </label>
              <textarea
                id="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Enter text, URL, or any data..."
                className="w-full min-h-[100px] px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base resize-y focus:outline-none focus:border-[#667eea] transition-colors"
              />
            </div>

            <div>
              <label htmlFor="size" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                Size: {size}x{size}px
              </label>
              <input
                type="range"
                id="size"
                min="100"
                max="500"
                step="50"
                value={size}
                onChange={(e) => setSize(parseInt(e.target.value))}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-[var(--muted)] mt-1">
                <span>100px</span>
                <span>500px</span>
              </div>
            </div>
          </div>

          <button
            onClick={generateQR}
            className="w-full px-6 py-4 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-xl text-base sm:text-lg font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg mb-6"
          >
            📱 Generate QR Code
          </button>

          {qrUrl && (
            <div className="text-center">
              <div className="mb-4">
                <img
                  src={qrUrl}
                  alt="QR Code"
                  className="mx-auto border-2 border-[var(--border)] rounded-xl"
                  style={{ width: `${size}px`, height: `${size}px` }}
                />
              </div>
              <button
                onClick={handleDownload}
                className="px-6 py-3 bg-[var(--accent)] text-white rounded-xl font-semibold cursor-pointer transition-all hover:opacity-90"
              >
                💾 Download QR Code
              </button>
            </div>
          )}
        </div>
        <div className='mt-12'>
          {/* Related Tools */}
          <RelatedTools currentToolHref="/qr-code-generator" />
        </div>
        {/* Informational Content Section */}
        <div className="mt-16 space-y-12 text-left">
          {/* Introduction Section */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-6 border-b-4 border-[#667eea] pb-2 inline-block">Free QR Code Generator  – Create Custom QR Codes Instantly
            </h2>
            <p className="text-[var(--fg)] opacity-90 text-lg leading-relaxed mb-6">
              QR codes have become an essential tool for businesses, marketers, and individuals. This free QR code generator is a powerful and easy-to-use online QR generator that allows you to create QR code images instantly for URLs, text, contact details, Wi-Fi credentials, and more.
            </p>
            <p className="text-[var(--fg)] opacity-90 text-lg leading-relaxed">
              Whether you need a simple text to QR solution or a custom QR code for marketing campaigns, this QR code maker provides a fast and reliable way to generate scannable codes online. If you are looking for a professional qr code tool that works instantly without registration, this platform helps you create qr code designs quickly and efficiently.
            </p>
          </section>

          {/* What is a QR Code? */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-6 border-b-4 border-[#764ba2] pb-2 inline-block">What is a QR Code?</h2>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed mb-6">
              A QR code, short for Quick Response code, is a two-dimensional barcode that stores information and can be scanned using a smartphone camera. Unlike traditional barcodes, QR codes can hold more data and provide instant access to digital content.
            </p>
            <h4 className="font-bold text-[var(--fg)] mb-4 uppercase text-sm tracking-widest text-[#764ba2]">QR codes are commonly used for:</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mb-6">
              {[
                'Website links',
                'Business cards',
                'Payment systems',
                'Event registrations',
                'Wi-Fi sharing',
                'Product packaging'
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 p-4 bg-[var(--bg)] rounded-xl border border-[var(--border)] font-medium">
                  <span className="text-[#764ba2] text-xl">✓</span> {item}
                </div>
              ))}
            </div>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed">
              They allow users to access information immediately without typing long URLs, making them ideal for modern digital communication.
            </p>
          </section>

          {/* What is the QR Code Generator Tool? */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-6 border-b-4 border-[#667eea] pb-2 inline-block">What is the QR Code Generator Tool?</h2>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed mb-6">
              The QR Code Generator is an advanced yet simple qr code maker that converts your input data into a high-quality scannable QR code image. This qr code tool supports multiple data formats and allows you to generate both static and dynamic qr code solutions depending on your needs.
            </p>
            <h4 className="font-bold text-[var(--fg)] mb-4 uppercase text-sm tracking-widest text-[#667eea]">With this online qr generator, you can:</h4>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                'Generate QR codes for URLs',
                'Create QR code for plain text',
                'Share contact details easily',
                'Generate Wi-Fi QR codes',
                'Create custom designs for branding',
                'Download QR codes instantly'
              ].map((item, i) => (
                <li key={i} className="flex items-center gap-3 p-3 bg-[var(--bg)] rounded-xl border border-[var(--border)] font-medium">
                  <span className="w-2 h-2 rounded-full bg-[#667eea]"></span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-[var(--fg)] opacity-80 text-lg leading-relaxed">
              It works quickly, requires no technical skills, and is accessible from any device.
            </p>
          </section>

          {/* Why Use an Online QR Generator? */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-6 border-b-4 border-[#764ba2] pb-2 inline-block">Why Use an Online QR Generator?</h2>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed mb-6">
              Using an online qr generator helps improve user experience and digital engagement. Instead of manually sharing long links, you can create qr code images that users scan instantly. Key benefits include:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
              {[
                'Improve user experience',
                'Increase engagement',
                'Simplify information sharing',
                'Support contactless interactions',
                'Boost marketing campaigns',
                'Professional digital presence'
              ].map((benefit, i) => (
                <div key={i} className="p-4 bg-[var(--bg)] rounded-xl border border-[var(--border)] font-semibold text-[#764ba2] text-center shadow-sm">
                  {benefit}
                </div>
              ))}
            </div>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed">
              A free qr code generator makes digital sharing faster, smarter, and more interactive.
            </p>
          </section>

          {/* How to Create QR Code Online? */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg text-center">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-6 border-b-4 border-[#667eea] pb-2 inline-block">How to Create QR Code Online?</h2>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed mb-6">
              Creating a QR code is simple and takes only a few seconds:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6 text-left">
              {[
                'Enter your URL, text, or data',
                'Click the generate button',
                'Preview your custom qr code',
                'Download the image'
              ].map((step, i) => (
                <div key={i} className="flex items-center gap-4 p-5 bg-[var(--bg)] rounded-2xl border border-[var(--border)] flex-col text-center">
                  <div className="w-12 h-12 rounded-full bg-[#667eea]/10 text-[#667eea] flex items-center justify-center font-bold text-2xl">{i + 1}</div>
                  <p className="font-bold">{step}</p>
                </div>
              ))}
            </div>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed">
              Your QR code is ready to use immediately for print or digital distribution.
            </p>
          </section>

          {/* Key Features Section */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-8 border-b-4 border-[#764ba2] pb-2 inline-block text-balance">Key Features of the QR Code Maker</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {[
                { t: '1. Instant QR Code Creation', d: 'Generates scannable QR codes quickly.' },
                { t: '2. Multiple Data Types', d: 'Supports links, text to qr conversion, email, phone numbers, and more.' },
                { t: '3. Custom QR Code Options', d: 'Create custom qr code designs for branding and marketing.' },
                { t: '4. Dynamic QR Code Support', d: 'Generate dynamic qr code solutions for flexible campaign management.' },
                { t: '5. High-Quality Output', d: 'Download QR codes in clear image format suitable for print and web.' },
                { t: '6. Easy to Use Interface', d: 'Simple layout for fast QR code creation.' },
                { t: '7. Free and Online', d: 'No registration or software installation required.' }
              ].map((feature, i) => (
                <div key={i} className="p-6 bg-gradient-to-br from-[var(--bg)] to-[var(--card-bg)] border border-[var(--border)] rounded-2xl shadow-sm hover:translate-y-[-4px] transition-all">
                  <h3 className="text-xl font-bold mb-3 text-[#764ba2]">{feature.t}</h3>
                  <p className="opacity-70 leading-relaxed font-medium">{feature.d}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Who Should Use This Tool? */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-6 border-b-4 border-[#667eea] pb-2 inline-block">Who Should Use This QR Code Tool?</h2>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed mb-6">
              This qr code tool is ideal for:
            </p>
            <div className="flex flex-wrap gap-3 mb-6">
              {[
                'Business owners',
                'Marketers',
                'Event organizers',
                'Students',
                'Restaurants',
                'E-commerce sellers'
              ].map((user, i) => (
                <span key={i} className="px-6 py-3 bg-[var(--bg)] border border-[var(--border)] rounded-full font-bold text-[#667eea] shadow-sm">
                  {user}
                </span>
              ))}
            </div>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed">
              It helps simplify digital sharing, promotions, and contactless communication strategies.
            </p>
          </section>

          {/* Common Use Cases Section */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg text-center">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-8 border-b-4 border-[#764ba2] pb-2 inline-block">Common Use Cases of QR Codes</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 mb-8 text-left">
              {[
                'Business cards',
                'Website URLs',
                'Flyers and posters',
                'Contactless menus',
                'Social media pages',
                'Campaign tracking'
              ].map((useCase, i) => (
                <div key={i} className="flex items-center gap-3 p-4 bg-[var(--bg)] rounded-xl border border-[var(--border)] font-semibold shadow-sm">
                  <span className="text-[#764ba2]">➤</span> {useCase}
                </div>
              ))}
            </div>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed max-w-3xl mx-auto">
              They improve accessibility, engagement, and convenience.
            </p>
          </section>

          {/* Comparison Section */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg text-center">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-6 border-b-4 border-[#667eea] pb-2 inline-block text-balance">QR Code Generator vs Manual Link Sharing</h2>
            <p className="text-[var(--fg)] opacity-90 text-xl leading-relaxed max-w-4xl mx-auto italic font-medium">
              Manual link sharing often results in long URLs that are hard to type and less engaging. Using a free qr code generator provides instant scanning, quick access, and a more interactive user experience. QR codes offer immediate results and a more professional digital solution compared to manually copying and pasting links.
            </p>
          </section>

          {/* Benefits Section */}
          <section className="bg-gradient-to-br from-[#667eea]/5 to-[#764ba2]/5 border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-8 border-b-4 border-[#764ba2] pb-2 inline-block">Benefits of Using a Free QR Code Generator</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 mb-8">
              {[
                'Fast and efficient QR code creation',
                'Improves user engagement',
                'Supports marketing and advertising',
                'Easy to download and share',
                'Works across all devices and platforms'
              ].map((benefit, i) => (
                <div key={i} className="flex items-center gap-3 text-lg font-medium opacity-90 border-b border-[var(--border)] pb-2 text-left">
                  <span className="text-[#764ba2]">★</span> {benefit}
                </div>
              ))}
            </div>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed font-medium italic">
              It is a practical solution for businesses and individuals who want to create qr code assets quickly and effectively.
            </p>
          </section>

          {/* FAQ Section */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-8 border-b-4 border-[#667eea] pb-2 inline-block">Frequently Asked Questions</h2>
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
              The <strong>Free QR Code Generator</strong> is a fast, reliable, and easy-to-use online qr generator designed to help you create qr code images instantly. Whether you need text to qr conversion, a custom qr code for branding, or a dynamic qr code for marketing campaigns, this qr code tool provides a complete solution. It simplifies information sharing, enhances digital interaction, and delivers professional results in seconds.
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

export default QRCodeGenerator;

