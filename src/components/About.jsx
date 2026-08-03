import { useEffect } from 'react';
import { Link } from 'react-router-dom';

const About = () => {
  useEffect(() => {
    // Set meta tags
    document.title = 'About ToolKit Pro - Free Online Tools Collection';
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 'Learn about ToolKit Pro - a comprehensive collection of 100% free online tools for developers, writers, students, and professionals. No registration required.');
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = 'Learn about ToolKit Pro - a comprehensive collection of 100% free online tools for developers, writers, students, and professionals. No registration required.';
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

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white py-16 sm:py-20 px-4 sm:px-6 text-center">
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold mb-4">
          About <span className="text-yellow-300">ToolKit Pro</span>
        </h1>
        <p className="text-lg sm:text-xl lg:text-2xl opacity-90 max-w-3xl mx-auto">
          ToolKit Pro is a comprehensive collection of <strong>100% free online tools</strong> designed for developers, writers, students, and professionals.
        </p>
      </div>

      {/* Main Content */}
      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 lg:p-12 shadow-lg mb-8">
          <p className="text-lg sm:text-xl text-[var(--fg)] mb-8 leading-relaxed">
            Our mission is to provide instant access to powerful utilities without any barriers. All tools work directly in your browser - no downloads or installations required.
          </p>

          {/* Key Features Box */}
          <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white p-6 sm:p-8 rounded-xl mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4">✨ Key Features</h2>
            <ul className="space-y-3 text-base sm:text-lg">
              <li className="flex items-start gap-3">
                <span className="text-2xl">✓</span>
                <span><strong>100% Free:</strong> No registration, no fees, no hidden costs - completely free forever</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-2xl">✓</span>
                <span><strong>No Registration:</strong> Start using tools immediately without creating an account</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-2xl">✓</span>
                <span><strong>Privacy First:</strong> Most tools process data locally in your browser - your data stays private</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-2xl">✓</span>
                <span><strong>30+ Tools:</strong> Comprehensive collection of professional utilities across multiple categories</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-2xl">✓</span>
                <span><strong>Mobile Friendly:</strong> All tools are optimized for mobile, tablet, and desktop devices</span>
              </li>
            </ul>
          </div>

          {/* Our Tools Section */}
          <h2 className="text-2xl sm:text-3xl font-bold mb-6 text-[var(--fg)]">Our Tools</h2>
          <p className="text-base sm:text-lg text-[var(--muted)] mb-8">
            ToolKit Pro offers <strong className="text-[var(--fg)]">30+ professional tools</strong> across multiple categories:
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
            <div className="p-6 bg-[var(--bg)] border border-[var(--border)] rounded-xl hover:shadow-lg transition-shadow">
              <h3 className="text-xl font-bold mb-3 text-[var(--fg)]">📝 Text Tools</h3>
              <p className="text-sm sm:text-base text-[var(--muted)] leading-relaxed">
                Word counter, case converter, text reverser, find & replace, and more text manipulation utilities.
              </p>
            </div>

            <div className="p-6 bg-[var(--bg)] border border-[var(--border)] rounded-xl hover:shadow-lg transition-shadow">
              <h3 className="text-xl font-bold mb-3 text-[var(--fg)]">💻 Developer Tools</h3>
              <p className="text-sm sm:text-base text-[var(--muted)] leading-relaxed">
                JSON formatter, CSV converter, URL encoder, Base64 encoder, regex tester, and hash generator.
              </p>
            </div>

            <div className="p-6 bg-[var(--bg)] border border-[var(--border)] rounded-xl hover:shadow-lg transition-shadow">
              <h3 className="text-xl font-bold mb-3 text-[var(--fg)]">🔒 Security Tools</h3>
              <p className="text-sm sm:text-base text-[var(--muted)] leading-relaxed">
                Password generator, secure text encryptor, random number generator, and QR code generator.
              </p>
            </div>

            <div className="p-6 bg-[var(--bg)] border border-[var(--border)] rounded-xl hover:shadow-lg transition-shadow">
              <h3 className="text-xl font-bold mb-3 text-[var(--fg)]">🧮 Calculators</h3>
              <p className="text-sm sm:text-base text-[var(--muted)] leading-relaxed">
                Percentage calculator, unit converter, time duration calculator, and number base converter.
              </p>
            </div>

            <div className="p-6 bg-[var(--bg)] border border-[var(--border)] rounded-xl hover:shadow-lg transition-shadow">
              <h3 className="text-xl font-bold mb-3 text-[var(--fg)]">🤖 AI Tools</h3>
              <p className="text-sm sm:text-base text-[var(--muted)] leading-relaxed">
                AI chat assistant, AI homework solver, AI quiz maker, AI reading assistant, and more AI-powered tools.
              </p>
            </div>

            <div className="p-6 bg-[var(--bg)] border border-[var(--border)] rounded-xl hover:shadow-lg transition-shadow">
              <h3 className="text-xl font-bold mb-3 text-[var(--fg)]">🎨 Utility Tools</h3>
              <p className="text-sm sm:text-base text-[var(--muted)] leading-relaxed">
                Color converter, typing speed test, word counter, lorem ipsum generator, and SEO tools.
              </p>
            </div>
          </div>

          {/* Why ToolKit Pro Section */}
          <h2 className="text-2xl sm:text-3xl font-bold mb-6 text-[var(--fg)]">Why ToolKit Pro?</h2>
          <ul className="space-y-4 text-base sm:text-lg leading-relaxed mb-12">
            <li className="flex items-start gap-3">
              <span className="text-[var(--accent)] font-bold text-xl">→</span>
              <span><strong className="text-[var(--fg)]">Instant Access:</strong> All tools work directly in your browser - no downloads or installations required</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-[var(--accent)] font-bold text-xl">→</span>
              <span><strong className="text-[var(--fg)]">Privacy First:</strong> Your data never leaves your browser for most tools - we respect your privacy</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-[var(--accent)] font-bold text-xl">→</span>
              <span><strong className="text-[var(--fg)]">Always Available:</strong> Access tools 24/7 from any device with an internet connection</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-[var(--accent)] font-bold text-xl">→</span>
              <span><strong className="text-[var(--fg)]">Regular Updates:</strong> We continuously add new tools and improve existing ones</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-[var(--accent)] font-bold text-xl">→</span>
              <span><strong className="text-[var(--fg)]">Mobile Friendly:</strong> All tools are optimized for mobile, tablet, and desktop devices</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-[var(--accent)] font-bold text-xl">→</span>
              <span><strong className="text-[var(--fg)]">No Ads Interruption:</strong> Clean interface focused on productivity</span>
            </li>
          </ul>

          {/* Our Commitment Section */}
          <h2 className="text-2xl sm:text-3xl font-bold mb-6 text-[var(--fg)]">Our Commitment</h2>
          <p className="text-base sm:text-lg text-[var(--fg)] mb-12 leading-relaxed">
            ToolKit Pro is committed to providing <strong>free, accessible, and reliable tools</strong> for everyone. We believe that powerful utilities should be available to all, regardless of budget or location. Our platform will always remain free, with no plans to introduce paid features or premium subscriptions.
          </p>

          {/* Who Uses ToolKit Pro Section */}
          <h2 className="text-2xl sm:text-3xl font-bold mb-6 text-[var(--fg)]">Who Uses ToolKit Pro?</h2>
          <ul className="space-y-4 text-base sm:text-lg leading-relaxed mb-12">
            <li className="flex items-start gap-3">
              <span className="text-[var(--accent)] font-bold">•</span>
              <span><strong className="text-[var(--fg)]">Developers:</strong> Format JSON, encode URLs, test regex, generate hashes, and more</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-[var(--accent)] font-bold">•</span>
              <span><strong className="text-[var(--fg)]">Writers:</strong> Count words, check readability, convert text cases, and rewrite content</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-[var(--accent)] font-bold">•</span>
              <span><strong className="text-[var(--fg)]">Students:</strong> Solve math problems, convert units, calculate percentages, and format data</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-[var(--accent)] font-bold">•</span>
              <span><strong className="text-[var(--fg)]">Professionals:</strong> Generate passwords, encrypt text, create QR codes, and convert files</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-[var(--accent)] font-bold">•</span>
              <span><strong className="text-[var(--fg)]">Anyone:</strong> Who needs quick, reliable tools for everyday tasks</span>
            </li>
          </ul>

          {/* CTA Section */}
          <div className="text-center mt-12">
            <Link
              to="/"
              className="inline-block px-8 py-4 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-xl text-lg font-semibold no-underline transition-all hover:-translate-y-1 hover:shadow-lg"
            >
              🚀 Start Using Free Tools
            </Link>
          </div>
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

export default About;

