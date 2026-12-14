import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RelatedTools from './RelatedTools';
import { useToolFaqs } from '../hooks/useToolFaqs';

// Shown unless the FAQs are edited in the admin panel (Admin → FAQs).
const DEFAULT_FAQS = [
  { q: 'Is a privacy policy legally required?', a: 'In many regions, yes. If your website collects user data, publishing a privacy policy is generally required by law.' },
  { q: 'Can I edit the generated privacy policy?', a: 'Yes, you can fully customize the generated content to match your specific business practices.' },
  { q: 'Does this tool replace legal advice?', a: 'It provides a structured template, but for complex legal matters, consulting a professional is recommended.' },
  { q: 'Is this privacy policy generator free?', a: 'Yes, this privacy policy generator online free tool is completely free to use.' }
];

const PrivacyPolicy = () => {
  const faqs = useToolFaqs('/privacy-policy', DEFAULT_FAQS);
  const [siteName, setSiteName] = useState('');
  const [siteUrl, setSiteUrl] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [collectEmail, setCollectEmail] = useState(true);
  const [collectName, setCollectName] = useState(true);
  const [collectAnalytics, setCollectAnalytics] = useState(true);
  const [collectCookies, setCollectCookies] = useState(true);
  const [collectPayment, setCollectPayment] = useState(false);
  const [policy, setPolicy] = useState('');

  useEffect(() => {
    // Set meta tags
    document.title = 'Free Privacy Policy Generator – Create a Privacy Policy for Your Website Online';
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 'Every website that collects user data needs a clear and legally compliant privacy policy. Our Free Privacy Policy Generator helps you create a professional, customized privacy policy page quickly and easily.');
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = 'Every website that collects user data needs a clear and legally compliant privacy policy. Our Free Privacy Policy Generator helps you create a professional, customized privacy policy page quickly and easily.';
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

  const generatePolicy = () => {
    const siteNameVal = siteName || 'Our Website';
    const siteUrlVal = siteUrl || 'https://example.com';
    const companyNameVal = companyName || 'Our Company';
    const emailVal = email || 'contact@example.com';

    const dataTypes = [];
    if (collectEmail) dataTypes.push('email addresses');
    if (collectName) dataTypes.push('names');
    if (collectAnalytics) dataTypes.push('usage analytics');
    if (collectCookies) dataTypes.push('cookies and tracking data');
    if (collectPayment) dataTypes.push('payment information');

    const policyText = `PRIVACY POLICY

Last updated: ${new Date().toLocaleDateString()}

${companyNameVal} ("we", "our", or "us") operates ${siteNameVal} (${siteUrlVal}). This Privacy Policy explains how we collect, use, and protect your personal information.

1. INFORMATION WE COLLECT

We may collect the following types of information:
${dataTypes.map(t => '• ' + t.charAt(0).toUpperCase() + t.slice(1)).join('\n')}

2. HOW WE USE YOUR INFORMATION

We use the collected information to:
• Provide and maintain our services
• Improve user experience
• Send periodic emails and updates
• Process transactions (if applicable)

3. DATA PROTECTION

We implement appropriate security measures to protect your personal information against unauthorized access, alteration, disclosure, or destruction.

4. COOKIES

${collectCookies ? `We use cookies to enhance your browsing experience. You can choose to disable cookies through your browser settings, though this may affect site functionality.` : 'We do not use cookies on this website.'}

5. THIRD-PARTY SERVICES

We may use third-party services that collect, monitor, and analyze data to improve our service.

6. YOUR RIGHTS

You have the right to:
• Access your personal data
• Request correction of your data
• Request deletion of your data
• Opt-out of marketing communications

7. CONTACT US

If you have questions about this Privacy Policy, please contact us at:
Email: ${emailVal}

8. CHANGES TO THIS POLICY

We may update this Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on this page.

---
© ${new Date().getFullYear()} ${companyNameVal}. All rights reserved.`;

    setPolicy(policyText);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(policy);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <div className="text-5xl sm:text-6xl mb-4">📜</div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-3">
          Free Privacy Policy Generator – Create a Privacy Policy for Your Website Online
        </h1>
      </div>

      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
          <h2 className="text-xl sm:text-2xl font-bold mb-6 text-[var(--fg)]">Generate Privacy Policy</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
            <div>
              <label htmlFor="siteName" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                Website Name:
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
                Company/Owner Name:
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
                placeholder="privacy@example.com"
                className="w-full px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#667eea] transition-colors"
              />
            </div>
          </div>

          <div className="mb-6">
            <label className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
              Data Collection:
            </label>
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm text-[var(--fg)]">
                <input
                  type="checkbox"
                  checked={collectEmail}
                  onChange={(e) => setCollectEmail(e.target.checked)}
                  className="w-4 h-4"
                />
                Email addresses
              </label>
              <label className="flex items-center gap-2 text-sm text-[var(--fg)]">
                <input
                  type="checkbox"
                  checked={collectName}
                  onChange={(e) => setCollectName(e.target.checked)}
                  className="w-4 h-4"
                />
                Names
              </label>
              <label className="flex items-center gap-2 text-sm text-[var(--fg)]">
                <input
                  type="checkbox"
                  checked={collectAnalytics}
                  onChange={(e) => setCollectAnalytics(e.target.checked)}
                  className="w-4 h-4"
                />
                Analytics data
              </label>
              <label className="flex items-center gap-2 text-sm text-[var(--fg)]">
                <input
                  type="checkbox"
                  checked={collectCookies}
                  onChange={(e) => setCollectCookies(e.target.checked)}
                  className="w-4 h-4"
                />
                Cookies
              </label>
              <label className="flex items-center gap-2 text-sm text-[var(--fg)]">
                <input
                  type="checkbox"
                  checked={collectPayment}
                  onChange={(e) => setCollectPayment(e.target.checked)}
                  className="w-4 h-4"
                />
                Payment info
              </label>
            </div>
          </div>

          <button
            onClick={generatePolicy}
            className="w-full px-6 py-4 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-xl text-base sm:text-lg font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg mb-6"
          >
            📜 Generate Privacy Policy
          </button>

          {policy && (
            <div>
              <label className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                Generated Privacy Policy:
              </label>
              <textarea
                value={policy}
                readOnly
                className="w-full min-h-[400px] px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base resize-y font-mono"
              />
              <button
                onClick={handleCopy}
                className="mt-4 px-6 py-3 bg-[var(--accent)] text-white rounded-xl font-semibold cursor-pointer transition-all hover:opacity-90"
              >
                📋 Copy
              </button>
            </div>
          )}
        </div>

        <div className='mt-12'>
          {/* Related Tools */}
          <RelatedTools currentToolHref="/privacy-policy" />
        </div>

        {/* Content Sections */}
        <div className="mt-16 space-y-12">
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <div className="space-y-4 text-center">
              <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed font-medium">
                Every website that collects user data needs a clear and legally compliant privacy policy. Our Free Privacy Policy Generator helps you create a professional, customized privacy policy page quickly and easily.
              </p>
              <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed opacity-90">
                Whether you run a blog, business website, e-commerce store, SaaS platform, or mobile app, this online privacy policy generator creates a ready-to-use document tailored to your needs.
              </p>
              <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed opacity-90 font-bold">
                If you are searching for a privacy policy generator online free, this tool provides a fast, reliable, and beginner-friendly solution.
              </p>
            </div>
          </section>
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-10 shadow-lg px-4 sm:px-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">What Is a Privacy Policy?</h2>
            <p className="text-[var(--fg)] text-base opacity-80 leading-relaxed mb-6">
              A privacy policy is a legal document that explains how your website collects, uses, stores, and protects user information. It ensures transparency and helps businesses comply with data protection regulations worldwide.
            </p>
            <h4 className="font-bold text-[var(--fg)] mb-4 uppercase tracking-wider text-sm">A standard privacy policy typically includes:</h4>
            <ul className="space-y-3 mb-6">
              {[
                'Types of data collected',
                'How data is used',
                'Cookie usage',
                'Third-party services',
                'Data protection measures',
                'User rights'
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-3 text-[var(--fg)]">
                  <span className="flex items-center justify-center w-5 h-5 rounded-full bg-[#667eea] text-white text-[10px] shrink-0 mt-1">✓</span>
                  <span className="text-sm sm:text-base opacity-90">{item}</span>
                </li>
              ))}
            </ul>
            <p className="text-[var(--fg)] text-base opacity-80 leading-relaxed font-bold">
              Having a privacy policy builds user trust and ensures compliance with global regulations.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-10 shadow-lg px-4 sm:px-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">What Is the Privacy Policy Generator Tool?</h2>
            <p className="text-[var(--fg)] text-base opacity-80 leading-relaxed mb-6">
              The Privacy Policy Generator tool is an online utility that creates a ready-to-use privacy policy document based on your website or business details.
            </p>
            <h4 className="font-bold text-[var(--fg)] mb-4 uppercase tracking-wider text-sm">With this website privacy policy generator, you can:</h4>
            <ul className="space-y-3 mb-6">
              {[
                'Generate a custom privacy policy',
                'Add your business or website name',
                'Include third-party services like analytics or advertising networks',
                'Mention cookie usage and tracking technologies',
                'Copy or download your policy instantly'
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-3 text-[var(--fg)]">
                  <span className="flex items-center justify-center w-5 h-5 rounded-full bg-[#667eea] text-white text-[10px] shrink-0 mt-1">✓</span>
                  <span className="text-sm sm:text-base opacity-90">{item}</span>
                </li>
              ))}
            </ul>
            <p className="text-[var(--fg)] text-base opacity-80 leading-relaxed">
              This privacy policy creator simplifies the legal documentation process for website owners without requiring legal expertise.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-10 shadow-lg px-4 sm:px-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">Why Do You Need a Privacy Policy?</h2>
            <p className="text-[var(--fg)] text-base opacity-80 leading-relaxed mb-6">
              A privacy policy is essential for:
            </p>
            <ul className="space-y-3 mb-6">
              {[
                'Legal compliance',
                'Transparency with users',
                'Building trust and credibility',
                'Protecting your business',
                'Meeting ad network and platform requirements'
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-3 text-[var(--fg)]">
                  <span className="flex items-center justify-center w-5 h-5 rounded-full bg-[#667eea] text-white text-[10px] shrink-0 mt-1">✓</span>
                  <span className="text-sm sm:text-base opacity-90">{item}</span>
                </li>
              ))}
            </ul>
            <p className="text-[var(--fg)] text-base opacity-80 leading-relaxed">
              Many services, including advertising networks and analytics providers, require websites to publish a privacy policy page before approval.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-10 shadow-lg px-4 sm:px-12 text-center">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-10 uppercase tracking-tight">How to Generate a Privacy Policy Online</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8">
              {[
                { step: '1', title: 'Enter Details', desc: 'Enter your website or business name' },
                { step: '2', title: 'Data Info', desc: 'Provide basic details about data collection' },
                { step: '3', title: 'Select Services', desc: 'Select third-party services used' },
                { step: '4', title: 'Generate', desc: 'Click Generate to create document' },
                { step: '5', title: 'Copy/Save', desc: 'Copy or download your privacy policy' }
              ].map((s, i) => (
                <div key={i} className="relative group">
                  <div className="w-14 h-14 bg-gradient-to-br from-[#667eea] to-[#764ba2] text-white rounded-2xl flex items-center justify-center text-2xl font-extrabold mx-auto mb-4 transform transition-transform group-hover:scale-110 shadow-lg">
                    {s.step}
                  </div>
                  <h3 className="font-bold text-[var(--fg)] mb-2 text-sm tracking-tight">{s.title}</h3>
                  <p className="text-[var(--fg)] text-xs opacity-70 leading-relaxed">{s.desc}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-10 shadow-lg px-4 sm:px-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-8">Key Features of the Privacy Policy Generator</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { title: 'Customizable Template', desc: 'Create a privacy policy tailored to your website’s specific needs.' },
                { title: 'Quick and Easy Process', desc: 'Generate your policy within minutes using our privacy policy generator tool.' },
                { title: 'Covers Essential Sections', desc: 'Includes data collection, cookies, third-party services, disclaimers, and user rights.' },
                { title: 'No Legal Expertise Required', desc: 'Beginner-friendly interface designed for website owners and entrepreneurs.' },
                { title: 'Completely Free', desc: 'Use this privacy policy generator online free without hidden costs.' }
              ].map((f, i) => (
                <div key={i} className="p-6 bg-[var(--bg)] border border-[var(--border)] rounded-2xl hover:border-[#667eea] transition-all group relative">
                  <div className="text-4xl font-black text-[#667eea] opacity-10 absolute top-4 right-6 group-hover:opacity-20 transition-opacity">0{i + 1}</div>
                  <h3 className="font-bold mb-3 text-lg group-hover:text-[#667eea] transition-colors">{f.title}</h3>
                  <p className="text-sm opacity-75 leading-relaxed font-medium">{f.desc}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-10 shadow-lg px-4 sm:px-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-8">Who Should Use This Privacy Policy Creator?</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                'Bloggers',
                'E-commerce store owners',
                'SaaS businesses',
                'Mobile app developers',
                'Digital marketers',
                'Corporate and small business websites'
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 p-4 bg-[var(--bg)] border border-[var(--border)] rounded-xl text-[var(--fg)] hover:translate-x-1 transition-transform border-l-4 border-l-transparent hover:border-l-[#667eea]">
                  <span className="text-green-500 font-black">✓</span>
                  <span className="text-sm font-bold opacity-90">{item}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-10 shadow-lg overflow-hidden">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-8">Privacy Policy Generator vs Manual Drafting</h2>
            <div className="overflow-x-auto rounded-xl border border-[var(--border)]">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[var(--bg)]">
                    <th className="py-5 px-6 font-extrabold text-[var(--fg)] border-b border-[var(--border)] uppercase text-xs opacity-60">Manual Drafting</th>
                    <th className="py-5 px-6 font-extrabold text-[#667eea] border-b border-[var(--border)] uppercase text-xs">Privacy Policy Generator Tool</th>
                  </tr>
                </thead>
                <tbody className="text-[var(--fg)]">
                  {[
                    ['Time-consuming', 'Instant generation'],
                    ['Requires legal knowledge', 'Beginner-friendly'],
                    ['Risk of missing important sections', 'Structured and comprehensive'],
                    ['Expensive if hiring a lawyer', 'Free to use']
                  ].map((row, i) => (
                    <tr key={i} className="border-b border-[var(--border)] hover:bg-[var(--accent-soft)] transition-colors">
                      <td className="py-4 px-6 opacity-60 text-sm italic">{row[0]}</td>
                      <td className="py-4 px-6 font-extrabold text-sm">{row[1]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-10 shadow-lg px-4 sm:px-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">Common Use Cases</h2>
            <ul className="space-y-3 mb-6">
              {[
                'Creating a privacy policy for a new website',
                'Meeting advertising network requirements',
                'Adding compliance documentation',
                'Updating privacy terms',
                'Launching an online store or application'
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-3 text-[var(--fg)]">
                  <span className="flex items-center justify-center w-5 h-5 rounded-full bg-[#667eea] text-white text-[10px] shrink-0 mt-1">✓</span>
                  <span className="text-sm sm:text-base opacity-90">{item}</span>
                </li>
              ))}
            </ul>
            <p className="text-[var(--fg)] text-base opacity-80 leading-relaxed">
              This online privacy policy generator ensures your website stays compliant and professional.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-10 shadow-lg px-4 sm:px-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6 text-[#764ba2]">Benefits of Using a Free Privacy Policy Generator</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {[
                'Saves time',
                'Easy to use',
                'Covers essential legal sections',
                'No installation required',
                'Works on desktop and mobile devices'
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-2 p-3.5 bg-green-500/5 border border-green-500/20 rounded-xl text-[var(--fg)] font-bold">
                  <span className="text-green-500 font-black shrink-0 text-sm">✓</span>
                  <span className="text-xs uppercase tracking-tight">{item}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-10 shadow-lg px-4 sm:px-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-10 text-center uppercase tracking-tighter">Frequently Asked Questions (FAQs)</h2>
            <div className="space-y-6">
              {faqs.map((faq, i) => (
                <div key={i} className="p-6 bg-[var(--bg)] border border-[var(--border)] rounded-xl hover:border-[#667eea] transition-colors group">
                  <h3 className="text-lg font-extrabold text-[var(--fg)] mb-3 flex gap-4 group-hover:text-[#667eea] transition-colors">
                    <span className="text-[#667eea]">Q:</span> {faq.q}
                  </h3>
                  <div className="text-[var(--fg)] text-base opacity-75 border-l-2 border-[#667eea]/20 pl-8 leading-relaxed flex gap-4">
                    <span className="font-extrabold text-[#764ba2]">A:</span> {faq.a}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-12 shadow-lg text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#667eea] to-[#764ba2]"></div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">Conclusion</h2>
            <p className="text-[var(--fg)] text-lg opacity-80 leading-relaxed max-w-[900px] mx-auto italic font-bold">
              Our Free Privacy Policy Generator is a fast, reliable, and user-friendly tool that helps you create a professional privacy policy in minutes. Whether you need a privacy policy creator for a blog, e-commerce website, SaaS platform, or mobile app, this website privacy policy generator ensures transparency, compliance, and user trust.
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

export default PrivacyPolicy;

