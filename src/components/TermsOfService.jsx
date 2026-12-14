import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RelatedTools from './RelatedTools';
import { useToolFaqs } from '../hooks/useToolFaqs';

// Shown unless the FAQs are edited in the admin panel (Admin → FAQs).
const DEFAULT_FAQS = [
  { q: 'Are Terms of Service legally required?', a: 'While not always mandatory by law, they are highly recommended to legally protect your website and business.' },
  { q: 'Can I edit the generated Terms of Service?', a: 'Yes, the generated content can be fully customized according to your business needs.' },
  { q: 'Does this replace legal advice?', a: 'This tool provides a structured template. For complex legal situations, professional legal consultation is recommended.' },
  { q: 'Is this tool free?', a: 'Yes, this is a completely free terms of service generator available online.' }
];

const TermsOfService = () => {
  const faqs = useToolFaqs('/terms-of-service', DEFAULT_FAQS);
  const [siteName, setSiteName] = useState('');
  const [siteUrl, setSiteUrl] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [country, setCountry] = useState('');
  const [serviceType, setServiceType] = useState('website');
  const [terms, setTerms] = useState('');

  useEffect(() => {
    // Set meta tags
    document.title = 'Free Terms of Service Generator – Create Professional Website Terms and Conditions';
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 'Generate professional and legally structured Terms & Conditions for your website quickly. Perfect for blogs, e-commerce, and SaaS platforms.');
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = 'Generate professional and legally structured Terms & Conditions for your website quickly. Perfect for blogs, e-commerce, and SaaS platforms.';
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

  const generateTerms = () => {
    const siteNameVal = siteName || 'Our Website';
    const siteUrlVal = siteUrl || 'https://example.com';
    const companyNameVal = companyName || 'Our Company';
    const emailVal = email || 'contact@example.com';
    const countryVal = country || 'United States';

    const termsText = `TERMS OF SERVICE

Last updated: ${new Date().toLocaleDateString()}

Please read these Terms of Service ("Terms") carefully before using ${siteNameVal} (${siteUrlVal}) operated by ${companyNameVal} ("we", "us", or "our").

1. ACCEPTANCE OF TERMS

By accessing or using our Service, you agree to be bound by these Terms. If you disagree with any part of the terms, you may not access the Service.

2. USE OF SERVICE

You agree to use the Service only for lawful purposes and in accordance with these Terms. You agree not to:
• Use the Service in any way that violates applicable laws
• Engage in any conduct that restricts or inhibits anyone's use of the Service
• Attempt to gain unauthorized access to any portion of the Service
• Use any automated means to access the Service

3. INTELLECTUAL PROPERTY

The Service and its original content, features, and functionality are owned by ${companyNameVal} and are protected by international copyright, trademark, patent, trade secret, and other intellectual property laws.

4. USER ACCOUNTS

When you create an account with us, you must provide accurate and complete information. You are responsible for safeguarding your account password and for any activities under your account.

5. TERMINATION

We may terminate or suspend your access immediately, without prior notice or liability, for any reason, including breach of these Terms.

6. LIMITATION OF LIABILITY

In no event shall ${companyNameVal}, its directors, employees, partners, agents, suppliers, or affiliates, be liable for any indirect, incidental, special, consequential, or punitive damages.

7. DISCLAIMER

The Service is provided on an "AS IS" and "AS AVAILABLE" basis. We do not warrant that the Service will be uninterrupted, timely, secure, or error-free.

8. GOVERNING LAW

These Terms shall be governed by the laws of ${countryVal}, without regard to its conflict of law provisions.

9. CHANGES TO TERMS

We reserve the right to modify or replace these Terms at any time. We will provide notice of any changes by posting the new Terms on this page.

10. CONTACT US

If you have any questions about these Terms, please contact us:
Email: ${emailVal}
Website: ${siteUrlVal}

---
© ${new Date().getFullYear()} ${companyNameVal}. All rights reserved.`;

    setTerms(termsText);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(terms);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <div className="text-5xl sm:text-6xl mb-4">📜</div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-3">
          Free Terms of Service Generator
        </h1>
      </div>

      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
          <h2 className="text-xl sm:text-2xl font-bold mb-6 text-[var(--fg)]">Create Professional Website Terms and Conditions</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
            <div>
              <label htmlFor="siteName" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                Website/App Name:
              </label>
              <input
                type="text"
                id="siteName"
                value={siteName}
                onChange={(e) => setSiteName(e.target.value)}
                placeholder="My Website"
                className="w-full px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#667eea] transition-colors"
              />
            </div>

            <div>
              <label htmlFor="siteUrl" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                Website URL:
              </label>
              <input
                type="text"
                id="siteUrl"
                value={siteUrl}
                onChange={(e) => setSiteUrl(e.target.value)}
                placeholder="https://example.com"
                className="w-full px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#667eea] transition-colors"
              />
            </div>

            <div>
              <label htmlFor="companyName" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                Company Name:
              </label>
              <input
                type="text"
                id="companyName"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Your Company LLC"
                className="w-full px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#667eea] transition-colors"
              />
            </div>

            <div>
              <label htmlFor="email" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                Contact Email:
              </label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="legal@example.com"
                className="w-full px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#667eea] transition-colors"
              />
            </div>

            <div>
              <label htmlFor="country" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                Governing Law Country:
              </label>
              <input
                type="text"
                id="country"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                placeholder="United States"
                className="w-full px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#667eea] transition-colors"
              />
            </div>

            <div>
              <label htmlFor="serviceType" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                Service Type:
              </label>
              <select
                id="serviceType"
                value={serviceType}
                onChange={(e) => setServiceType(e.target.value)}
                className="w-full px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#667eea] transition-colors"
              >
                <option value="website">Website</option>
                <option value="saas">SaaS Application</option>
                <option value="ecommerce">E-commerce Store</option>
                <option value="blog">Blog/Content Site</option>
              </select>
            </div>
          </div>

          <button
            onClick={generateTerms}
            className="w-full px-8 py-5 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-xl text-lg sm:text-xl font-bold cursor-pointer transition-all hover:-translate-y-1 hover:shadow-2xl active:scale-[0.98] mb-8"
          >
            📜 Generate Terms of Service Now
          </button>

          {terms && (
            <div className="mt-8 animate-fade-in">
              <label className="block font-bold mb-4 text-sm sm:text-base text-[var(--fg)] flex items-center gap-2">
                <span>📄</span> Your Professional Terms of Service
              </label>
              <div className="relative group">
                <textarea
                  value={terms}
                  readOnly
                  className="w-full min-h-[450px] px-6 py-5 border-2 border-[var(--border)] rounded-2xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base resize-y font-mono leading-relaxed shadow-inner focus:outline-none"
                />
                <button
                  onClick={handleCopy}
                  className="absolute top-4 right-4 px-5 py-3 bg-[var(--accent)] text-white rounded-xl font-bold shadow-lg hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
                >
                  📋 Copy Content
                </button>
              </div>
            </div>
          )}
        </div>

        <div className='mt-12'>
          {/* Related Tools */}
          <RelatedTools currentToolHref="/terms-of-service" />
        </div>

        {/* Content Sections */}
        <div className="mt-16 space-y-12">
          {/* H1 Intro Section */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-10 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">
              Free Terms of Service Generator – Create Professional Website Terms and Conditions
            </h2>
            <div className="space-y-4">
              <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                Every website or online platform needs clear rules that define how users can access and use the service. Our free terms of service generator helps you create professional and legally structured Terms & Conditions for your website quickly and easily.
              </p>
              <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                Whether you run a blog, e-commerce store, SaaS platform, or digital service, this website terms of service generator allows you to generate a customized agreement in minutes. If you are searching for an easy and reliable online terms of service generator, this tool provides a fast and effective solution for creating legally structured website terms and conditions.
              </p>
            </div>
          </section>

          {/* What Are Terms of Service? */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-10 shadow-lg px-4 sm:px-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">What Are Terms of Service?</h2>
            <p className="text-[var(--muted)] text-base leading-relaxed mb-8">
              Terms of Service, also known as Terms & Conditions or Terms of Use, is a legal agreement between a website owner and users. It outlines the rules, responsibilities, and limitations regarding the use of your website or service. A properly written website terms and conditions page protects both your business and your users while setting clear expectations.
            </p>
            <h4 className="font-bold text-[var(--fg)] mb-6 uppercase tracking-widest text-sm opacity-60 italic">A typical Terms of Service document includes:</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                'User responsibilities',
                'Acceptable use policy',
                'Intellectual property rights',
                'Limitation of liability',
                'Account termination rules',
                'Dispute resolution terms'
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 p-4 bg-[var(--bg)] border border-[var(--border)] rounded-xl shadow-sm">
                  <span className="w-2 h-2 rounded-full bg-[var(--accent)]"></span>
                  <span className="text-sm font-medium opacity-80">{item}</span>
                </div>
              ))}
            </div>
            <p className="mt-8 text-[var(--muted)] border-l-4 border-[var(--accent)] pl-6">
              Having clear and structured website terms of service helps reduce legal risk and improves transparency.
            </p>
          </section>

          {/* What Is the Terms of Service Generator Tool? */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-10 shadow-lg px-4 sm:px-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6 text-[#764ba2]">What Is the Terms of Service Generator Tool?</h2>
            <p className="text-[var(--muted)] text-base leading-relaxed mb-8">
              The terms of service generator is an online utility that helps you instantly create a ready-to-publish Terms & Conditions document based on your website details. This terms and conditions generator simplifies the legal documentation process without requiring legal drafting experience.
            </p>
            <h4 className="font-bold text-[var(--fg)] mb-6 uppercase tracking-widest text-sm opacity-60">With this tool, you can:</h4>
            <div className="flex flex-wrap gap-4">
              {[
                'Generate custom Terms of Service',
                'Add your business or website name',
                'Define user obligations',
                'Include limitation of liability clauses',
                'Cover intellectual property protection',
                'Copy or download the generated terms instantly'
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-2 p-3 bg-blue-500/5 border border-blue-500/10 rounded-xl text-sm font-bold text-[var(--fg)]">
                  <span className="text-blue-500">▶</span> {item}
                </div>
              ))}
            </div>
            <p className="mt-8 text-[var(--muted)] italic">
              It acts as a complete terms of use generator designed for modern websites and online businesses.
            </p>
          </section>

          {/* Why Do You Need Website Terms of Service? */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-10 shadow-lg px-4 sm:px-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">Why Do You Need Website Terms of Service?</h2>
            <p className="text-[var(--muted)] mb-8">A professionally written website terms of service page is important because it:</p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                'Protects your website legally',
                'Defines acceptable user behavior',
                'Limits business liability',
                'Protects intellectual property',
                'Helps resolve disputes',
                'Builds trust with users'
              ].map((item, i) => (
                <div key={i} className="p-5 bg-[var(--bg)] border border-[var(--border)] rounded-2xl text-center group hover:border-[var(--accent)] transition-all">
                  <p className="font-black text-sm opacity-60 group-hover:text-[var(--accent)] group-hover:opacity-100 uppercase tracking-tighter mb-1">Benefit {i + 1}</p>
                  <p className="font-bold text-[var(--fg)]">{item}</p>
                </div>
              ))}
            </div>
            <p className="mt-10 text-[var(--muted)] leading-relaxed p-6 bg-[var(--accent-soft)] rounded-2xl font-medium">
              Many payment gateways, advertising platforms, and affiliate programs require websites to publish clear website terms and conditions before approval.
            </p>
          </section>

          {/* How to Generate */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-10 shadow-lg px-4 sm:px-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-10 text-center">How to Generate Terms of Service Online</h2>
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-4 relative">
              {[
                'Enter Details',
                'Provide Info',
                'Select Clauses',
                'Generate',
                'Copy/Use'
              ].map((step, i) => (
                <div key={i} className="flex flex-col items-center">
                  <div className="w-12 h-12 bg-gradient-to-br from-[#667eea] to-[#764ba2] text-white rounded-full flex items-center justify-center font-black text-xl mb-4 shadow-xl">
                    {i + 1}
                  </div>
                  <p className="text-xs font-bold text-center uppercase tracking-tight opacity-70 group-hover:opacity-100 transition-opacity">
                    {step}
                  </p>
                </div>
              ))}
            </div>
            <p className="mt-12 text-center text-[var(--muted)] font-medium italic">
              The tool instantly creates a structured and professional legal agreement ready for publishing on your website.
            </p>
          </section>

          {/* Key Features */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-10 shadow-lg px-4 sm:px-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-8">Key Features of the Website Terms and Conditions Generator</h2>
            <div className="space-y-6">
              {[
                { t: 'Customizable Template', d: 'Generate terms tailored to your website type and business model.' },
                { f: 'Covers Essential Legal Sections', d: 'Includes liability clauses, user conduct rules, and intellectual property protection.' },
                { f: 'Quick and Easy Process', d: 'Create complete website terms of service within minutes.' },
                { f: 'Beginner-Friendly Interface', d: 'No legal drafting or technical experience required.' },
                { f: '100% Free to Use', d: 'Generate professional Terms & Conditions without any cost.' }
              ].map((feature, i) => (
                <div key={i} className="flex gap-6 p-6 bg-[var(--bg)] border border-[var(--border)] rounded-2xl hover:scale-[1.01] transition-transform">
                  <div className="text-3xl">🛡️</div>
                  <div>
                    <h3 className="font-bold text-lg mb-1">{feature.t || feature.f}</h3>
                    <p className="text-sm opacity-70">{feature.d}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Who Should Use */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-10 shadow-lg px-4 sm:px-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-8">Who Should Use This Terms of Use Generator?</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
              {[
                'Bloggers',
                'E-commerce store owners',
                'Online service providers',
                'App developers',
                'SaaS platforms',
                'Digital businesses'
              ].map((item, i) => (
                <div key={i} className="p-6 bg-[var(--bg)] border border-[var(--border)] rounded-2xl text-center shadow-sm">
                  <div className="w-10 h-10 bg-[var(--accent-soft)] text-[var(--accent)] rounded-lg flex items-center justify-center mx-auto mb-4 font-black">
                    {i + 1}
                  </div>
                  <p className="font-bold text-sm tracking-tight">{item}</p>
                </div>
              ))}
            </div>
            <p className="mt-8 text-[var(--muted)] font-medium text-center">
              It ensures your website operates with clearly defined rules, policies, and legal protections.
            </p>
          </section>

          {/* Comparison */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-10 shadow-lg px-4 sm:px-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-8 text-center uppercase tracking-tighter">Generator vs Manual Drafting</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="p-8 bg-black/5 rounded-3xl border border-[var(--border)] grayscale">
                <h4 className="font-black mb-4 uppercase opacity-50">Manual Drafting</h4>
                <ul className="space-y-3 opacity-60 text-sm">
                  <li>• Time-consuming</li>
                  <li>• Expensive legal fees</li>
                  <li>• High risk of missing clauses</li>
                  <li>• Complex legal language</li>
                </ul>
              </div>
              <div className="p-8 bg-[var(--accent-soft)] rounded-3xl border border-[var(--accent)]">
                <h4 className="font-black mb-4 uppercase text-[var(--accent)]">ToS Generator Tool</h4>
                <ul className="space-y-3 text-[var(--fg)] text-sm font-bold">
                  <li>✨ Instant results</li>
                  <li>✨ Structured legal sections</li>
                  <li>✨ Beginner-friendly</li>
                  <li>✨ 100% Free</li>
                </ul>
              </div>
            </div>
          </section>

          {/* FAQ */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-10 shadow-lg px-4 sm:px-12">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[var(--fg)] mb-10 text-center uppercase tracking-tighter">Frequently Asked Questions (FAQs)</h2>
            <div className="space-y-4">
              {faqs.map((faq, i) => (
                <div key={i} className="p-6 bg-[var(--bg)] border border-[var(--border)] rounded-2xl hover:border-[var(--accent)] transition-colors group">
                  <h3 className="font-black text-lg mb-3 tracking-tight group-hover:text-[var(--accent)] transition-colors flex items-center gap-3">
                    <span className="text-[var(--accent)]">Q:</span> {faq.q}
                  </h3>
                  <div className="pl-8 text-[var(--muted)] leading-relaxed border-l-2 border-[var(--border)] font-medium">
                    {faq.a}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Conclusion */}
          <section className="bg-gradient-to-br from-[#667eea] to-[#764ba2] rounded-[2.5rem] p-10 sm:p-16 shadow-2xl text-center text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl"></div>
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-black/10 rounded-full -ml-32 -mb-32 blur-3xl"></div>
            <div className="relative z-10">
              <h2 className="text-3xl sm:text-5xl font-black mb-8 tracking-tighter">Conclusion</h2>
              <p className="text-lg sm:text-2xl opacity-90 leading-relaxed max-w-[900px] mx-auto font-extrabold italic tracking-tight uppercase">
                "The free terms of service generator is a fast, reliable, and easy-to-use tool that helps you create professional website terms and conditions in minutes."
              </p>
              <p className="mt-8 text-base opacity-70 max-w-[800px] mx-auto">
                Whether you operate a blog, online store, SaaS platform, or digital business, this online terms of service generator ensures your website is protected with clear, structured, and legally organized policies. Start using the website terms of service generator today and create your professional Terms & Conditions page instantly.
              </p>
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

export default TermsOfService;

