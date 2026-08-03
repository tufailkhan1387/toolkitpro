import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const currentYear = new Date().getFullYear();

  // Close modals on Escape key
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        setShowTermsModal(false);
        setShowPrivacyModal(false);
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, []);

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (showTermsModal || showPrivacyModal) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [showTermsModal, showPrivacyModal]);

  return (
    <>
      <footer className="relative border-t-2 border-[var(--border)] bg-gradient-to-b from-[var(--card-bg)] to-[var(--bg)] py-12 sm:py-16 mt-16 overflow-hidden">
        {/* Decorative background elements */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-0 left-0 w-64 h-64 bg-[var(--accent)] rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 right-0 w-64 h-64 bg-[var(--accent)] rounded-full blur-3xl"></div>
        </div>

        <div className="relative max-w-full mx-auto px-4 sm:px-6 lg:px-8">
          {/* Main Footer Content */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
            {/* Brand Section */}
            <div className="text-center md:text-left">
              <h3 className="text-xl font-bold mb-3 bg-gradient-to-r from-[var(--accent)] to-[#764ba2] bg-clip-text text-transparent">
                ToolKit Pro
              </h3>
              <p className="text-sm text-[var(--muted)] leading-relaxed mb-4">
                Free online tools for developers, writers, and students. All tools work instantly in your browser.
              </p>
              <p className="text-xs text-[var(--muted)]">
                © {currentYear} ToolKit Pro. All rights reserved.
              </p>
            </div>

            {/* Quick Links Section */}
            <div className="text-center md:text-left">
              <h4 className="text-base font-semibold mb-4 text-[var(--fg)]">Quick Links</h4>
              <div className="flex flex-col sm:flex-row md:flex-col gap-3 sm:justify-center md:justify-start">
                <Link
                  to="/"
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="text-sm text-[var(--muted)] no-underline hover:text-[var(--accent)] transition-all duration-300 hover:translate-x-1 inline-flex items-center gap-2 group"
                >
                  <span className="opacity-0 group-hover:opacity-100 transition-opacity">→</span>
                  <span>Home</span>
                </Link>
                <Link
                  to="/about"
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="text-sm text-[var(--muted)] no-underline hover:text-[var(--accent)] transition-all duration-300 hover:translate-x-1 inline-flex items-center gap-2 group"
                >
                  <span className="opacity-0 group-hover:opacity-100 transition-opacity">→</span>
                  <span>About</span>
                </Link>
                <Link
                  to="/blog"
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="text-sm text-[var(--muted)] no-underline hover:text-[var(--accent)] transition-all duration-300 hover:translate-x-1 inline-flex items-center gap-2 group"
                >
                  <span className="opacity-0 group-hover:opacity-100 transition-opacity">→</span>
                  <span>Blog</span>
                </Link>
                <Link
                  to="/contact"
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="text-sm text-[var(--muted)] no-underline hover:text-[var(--accent)] transition-all duration-300 hover:translate-x-1 inline-flex items-center gap-2 group"
                >
                  <span className="opacity-0 group-hover:opacity-100 transition-opacity">→</span>
                  <span>Contact</span>
                </Link>
              </div>
            </div>

            {/* Tools Section */}
            <div className="text-center md:text-left">
              <h4 className="text-base font-semibold mb-4 text-[var(--fg)]">Tools</h4>
              <div className="flex flex-col sm:flex-row md:flex-col gap-3 sm:justify-center md:justify-start">
                <Link
                  to="/blog/homework-solver-guide"
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="text-sm text-[var(--muted)] no-underline hover:text-[var(--accent)] transition-all duration-300 hover:translate-x-1 inline-flex items-center gap-2 group"
                >
                  <span className="opacity-0 group-hover:opacity-100 transition-opacity">→</span>
                  <span>AI Homework Solver</span>
                </Link>
                <Link
                  to="/blog/grammar-spell-checker-guide"
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="text-sm text-[var(--muted)] no-underline hover:text-[var(--accent)] transition-all duration-300 hover:translate-x-1 inline-flex items-center gap-2 group"
                >
                  <span className="opacity-0 group-hover:opacity-100 transition-opacity">→</span>
                  <span>AI Grammar & Spell Checker</span>
                </Link>
                <Link
                  to="/blog/plagiarism-checker-guide"
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="text-sm text-[var(--muted)] no-underline hover:text-[var(--accent)] transition-all duration-300 hover:translate-x-1 inline-flex items-center gap-2 group"
                >
                  <span className="opacity-0 group-hover:opacity-100 transition-opacity">→</span>
                  <span>AI Plagiarism Checker</span>
                </Link>
                <Link
                  to="/blog/sticker-maker-guide"
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="text-sm text-[var(--muted)] no-underline hover:text-[var(--accent)] transition-all duration-300 hover:translate-x-1 inline-flex items-center gap-2 group"
                >
                  <span className="opacity-0 group-hover:opacity-100 transition-opacity">→</span>
                  <span>Sticker Maker</span>
                </Link>
              </div>
            </div>

            {/* Legal Section */}
            <div className="text-center md:text-left">
              <h4 className="text-base font-semibold mb-4 text-[var(--fg)]">Legal</h4>
              <div className="flex flex-col sm:flex-row md:flex-col gap-3 sm:justify-center md:justify-start">
                <button
                  onClick={() => setShowTermsModal(true)}
                  className="text-sm text-[var(--muted)] bg-transparent border-none cursor-pointer hover:text-[var(--accent)] transition-all duration-300 hover:translate-x-1 text-left inline-flex items-center gap-2 group"
                >
                  <span className="opacity-0 group-hover:opacity-100 transition-opacity">→</span>
                  <span>Terms & Conditions</span>
                </button>
                <button
                  onClick={() => setShowPrivacyModal(true)}
                  className="text-sm text-[var(--muted)] bg-transparent border-none cursor-pointer hover:text-[var(--accent)] transition-all duration-300 hover:translate-x-1 text-left inline-flex items-center gap-2 group"
                >
                  <span className="opacity-0 group-hover:opacity-100 transition-opacity">→</span>
                  <span>Privacy Policy</span>
                </button>
              </div>
            </div>
          </div>

          {/* Divider */}
          <div className="border-t border-[var(--border)] my-8"></div>

          {/* Bottom Section */}
          <div className="text-center space-y-4">
            {/* Developer Credit */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-2">
              <span className="text-sm text-[var(--muted)]">Developed by</span>
              <a
                href="https://qubetech.us"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-semibold bg-gradient-to-r from-[var(--accent)] to-[#764ba2] bg-clip-text text-transparent hover:from-[#764ba2] hover:to-[var(--accent)] transition-all duration-300 inline-flex items-center gap-1 group"
              >
                <span>Qubetech</span>
                <span className="opacity-0 group-hover:opacity-100 transition-opacity">↗</span>
              </a>
            </div>

            {/* Disclaimer */}
            <div className="pt-4 border-t border-[var(--border)]">
              <p className="text-xs text-[var(--muted)] leading-relaxed max-w-3xl mx-auto">
                <strong className="text-[var(--fg)]">Disclaimer:</strong> Results from these tools are provided "as is" and may not be 100% accurate. Please verify important calculations and conversions independently.
              </p>
            </div>
          </div>
        </div>
      </footer>

      {/* Terms & Conditions Modal */}
      {showTermsModal && (
        <div
          className="fixed inset-0 bg-black/50 z-[10000] overflow-y-auto p-4 sm:p-8"
          onClick={() => setShowTermsModal(false)}
        >
          <div
            className="max-w-[900px] mx-auto bg-[var(--card-bg)] rounded-xl p-6 sm:p-8 shadow-lg my-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-[var(--fg)]">Terms & Conditions</h2>
              <button
                onClick={() => setShowTermsModal(false)}
                className="w-8 h-8 flex items-center justify-center bg-transparent border border-[var(--border)] rounded-lg text-[var(--fg)] cursor-pointer transition-all hover:bg-[var(--accent-soft)] hover:border-[var(--accent)]"
                aria-label="Close"
              >
                ✕
              </button>
            </div>
            <div className="max-h-[70vh] overflow-y-auto leading-relaxed text-sm text-[var(--fg)]">
              <p className="mb-4">
                <strong>Last Updated:</strong> {new Date().toLocaleDateString()}
              </p>
              <h3 className="text-lg font-semibold mt-6 mb-2">1. Acceptance of Terms</h3>
              <p className="mb-4">
                By accessing and using ToolKit Pro, you accept and agree to be bound by the terms and provision of this agreement.
              </p>
              <h3 className="text-lg font-semibold mt-6 mb-2">2. Use License</h3>
              <p className="mb-4">
                Permission is granted to temporarily use ToolKit Pro for personal, non-commercial transitory viewing only. This is the grant of a license, not a transfer of title.
              </p>
              <h3 className="text-lg font-semibold mt-6 mb-2">3. Disclaimer</h3>
              <p className="mb-4">
                The materials on ToolKit Pro are provided on an 'as is' basis. ToolKit Pro makes no warranties, expressed or implied, and hereby disclaims and negates all other warranties including, without limitation, implied warranties or conditions of merchantability, fitness for a particular purpose, or non-infringement of intellectual property or other violation of rights.
              </p>
              <h3 className="text-lg font-semibold mt-6 mb-2">4. Limitations</h3>
              <p className="mb-4">
                In no event shall ToolKit Pro or its suppliers be liable for any damages (including, without limitation, damages for loss of data or profit, or due to business interruption) arising out of the use or inability to use the materials on ToolKit Pro.
              </p>
              <h3 className="text-lg font-semibold mt-6 mb-2">5. Accuracy of Materials</h3>
              <p className="mb-4">
                The materials appearing on ToolKit Pro could include technical, typographical, or photographic errors. ToolKit Pro does not warrant that any of the materials on its website are accurate, complete, or current.
              </p>
              <h3 className="text-lg font-semibold mt-6 mb-2">6. Links</h3>
              <p className="mb-4">
                ToolKit Pro has not reviewed all of the sites linked to its website and is not responsible for the contents of any such linked site. The inclusion of any link does not imply endorsement by ToolKit Pro of the site.
              </p>
              <h3 className="text-lg font-semibold mt-6 mb-2">7. Modifications</h3>
              <p className="mb-4">
                ToolKit Pro may revise these terms of service for its website at any time without notice. By using this website you are agreeing to be bound by the then current version of these terms of service.
              </p>
              <h3 className="text-lg font-semibold mt-6 mb-2">8. Governing Law</h3>
              <p className="mb-4">
                These terms and conditions are governed by and construed in accordance with applicable laws.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Privacy Policy Modal */}
      {showPrivacyModal && (
        <div
          className="fixed inset-0 bg-black/50 z-[10000] overflow-y-auto p-4 sm:p-8"
          onClick={() => setShowPrivacyModal(false)}
        >
          <div
            className="max-w-[900px] mx-auto bg-[var(--card-bg)] rounded-xl p-6 sm:p-8 shadow-lg my-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-[var(--fg)]">Privacy Policy</h2>
              <button
                onClick={() => setShowPrivacyModal(false)}
                className="w-8 h-8 flex items-center justify-center bg-transparent border border-[var(--border)] rounded-lg text-[var(--fg)] cursor-pointer transition-all hover:bg-[var(--accent-soft)] hover:border-[var(--accent)]"
                aria-label="Close"
              >
                ✕
              </button>
            </div>
            <div className="max-h-[70vh] overflow-y-auto leading-relaxed text-sm text-[var(--fg)]">
              <p className="mb-4">
                <strong>Last Updated:</strong> {new Date().toLocaleDateString()}
              </p>
              <h3 className="text-lg font-semibold mt-6 mb-2">1. Information We Collect</h3>
              <p className="mb-4">
                ToolKit Pro is designed to work entirely in your browser. We do not collect, store, or transmit your personal data or the content you process through our tools. All processing happens locally in your browser.
              </p>
              <h3 className="text-lg font-semibold mt-6 mb-2">2. Local Storage</h3>
              <p className="mb-4">
                We use browser local storage only to remember your theme preference (light/dark mode). This data never leaves your device.
              </p>
              <h3 className="text-lg font-semibold mt-6 mb-2">3. Third-Party Services</h3>
              <p className="mb-4">Our website may use third-party services including:</p>
              <ul className="list-disc ml-6 mb-4">
                <li className="mb-2">
                  <strong>Google AdSense:</strong> For displaying advertisements. Google may use cookies and collect data according to their privacy policy.
                </li>
                <li className="mb-2">
                  <strong>CDN Services:</strong> For loading libraries (e.g., QR code generator). These services may log standard web server information.
                </li>
              </ul>
              <h3 className="text-lg font-semibold mt-6 mb-2">4. Cookies</h3>
              <p className="mb-4">
                We use minimal cookies for functionality (theme preference). Third-party advertisers may use cookies for ad personalization.
              </p>
              <h3 className="text-lg font-semibold mt-6 mb-2">5. Data Security</h3>
              <p className="mb-4">
                Since we don't collect your data, there's no data to secure. All tool processing happens in your browser, ensuring your privacy.
              </p>
              <h3 className="text-lg font-semibold mt-6 mb-2">6. Your Rights</h3>
              <p className="mb-4">
                You have the right to clear your browser's local storage at any time, which will reset your theme preference.
              </p>
              <h3 className="text-lg font-semibold mt-6 mb-2">7. Changes to This Policy</h3>
              <p className="mb-4">
                We may update this Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on this page.
              </p>
              <h3 className="text-lg font-semibold mt-6 mb-2">8. Contact Us</h3>
              <p className="mb-4">
                If you have any questions about this Privacy Policy, please contact us through our contact page.
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Footer;

