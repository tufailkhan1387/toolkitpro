import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [captcha, setCaptcha] = useState({ question: '', answer: 0, userAnswer: '' });
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState({ show: false, message: '', type: '' });

  // Generate random math captcha
  const generateCaptcha = () => {
    const num1 = Math.floor(Math.random() * 10) + 1;
    const num2 = Math.floor(Math.random() * 10) + 1;
    const answer = num1 + num2;
    setCaptcha({
      question: `${num1} + ${num2} = ?`,
      answer: answer,
      userAnswer: ''
    });
  };

  useEffect(() => {
    generateCaptcha();

    // Set meta tags
    document.title = 'Contact Us - ToolKit Pro';
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 'Contact ToolKit Pro team. Send feedback, report bugs, suggest new tools, or ask questions. We typically respond within 24-48 hours.');
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = 'Contact ToolKit Pro team. Send feedback, report bugs, suggest new tools, or ask questions. We typically respond within 24-48 hours.';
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

  const showAlert = (message, type) => {
    setAlert({ show: true, message, type });
    setTimeout(() => {
      setAlert({ show: false, message: '', type: '' });
    }, 5000);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleCaptchaChange = (e) => {
    setCaptcha(prev => ({
      ...prev,
      userAnswer: e.target.value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation
    if (!formData.name.trim() || !formData.email.trim() || !formData.subject || !formData.message.trim()) {
      showAlert('Please fill in all required fields.', 'error');
      return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      showAlert('Please enter a valid email address.', 'error');
      return;
    }

    // Validate captcha
    if (parseInt(captcha.userAnswer) !== captcha.answer) {
      showAlert('Incorrect captcha answer. Please try again.', 'error');
      generateCaptcha();
      return;
    }

    setLoading(true);

    const formId = import.meta.env.VITE_FORMSPREE_FORM_ID;

    // If Formspree is not configured, use mailto: so the form still works
    if (!formId) {
      const subjectLabels = { bug: 'Report a Bug', suggestion: 'Tool Suggestion', feedback: 'General Feedback', question: 'Question', other: 'Other' };
      const subjectText = subjectLabels[formData.subject] || formData.subject;
      const subject = encodeURIComponent(`[ToolKit Pro] ${subjectText} - ${formData.name}`);
      const body = encodeURIComponent(
        `Name: ${formData.name}\nEmail: ${formData.email}\nSubject: ${subjectText}\n\nMessage:\n${formData.message}`
      );
      const mailto = `mailto:?subject=${subject}&body=${body}`;
      window.location.href = mailto;
      showAlert('Your email client will open. Send the email to complete your message.', 'success');
      setFormData({ name: '', email: '', subject: '', message: '' });
      generateCaptcha();
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(`https://formspree.io/f/${formId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          subject: formData.subject,
          message: formData.message,
          _replyto: formData.email
        })
      });

      if (response.ok) {
        showAlert('Thank you! Your message has been sent successfully. We\'ll get back to you soon.', 'success');
        setFormData({
          name: '',
          email: '',
          subject: '',
          message: ''
        });
        generateCaptcha();
      } else {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || `Failed to send (${response.status})`);
      }
    } catch (error) {
      showAlert(error.message || 'Sorry, there was an error sending your message. Please try again later.', 'error');
      console.error('Contact form error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white py-16 sm:py-20 px-4 sm:px-6 text-center">
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold mb-4">
          Contact Us
        </h1>
        <p className="text-lg sm:text-xl lg:text-2xl opacity-90 max-w-3xl mx-auto">
          We'd love to hear from you! Send us feedback, report issues, suggest new tools, or ask questions.
        </p>
      </div>

      {/* Main Content */}
      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        {/* Info Box */}
        <div className="bg-[var(--accent-soft)] border border-[var(--border)] rounded-xl p-6 mb-8">
          <h3 className="text-lg font-bold mb-3 text-[var(--fg)]">💡 What can you contact us about?</h3>
          <ul className="space-y-2 text-sm sm:text-base text-[var(--muted)] list-disc list-inside">
            <li>Report bugs or issues with tools</li>
            <li>Suggest new tools or features</li>
            <li>Share feedback or ideas</li>
            <li>Ask questions about using tools</li>
            <li>Request help or support</li>
          </ul>
        </div>

        {/* Alert Message */}
        {alert.show && (
          <div className={`mb-6 p-4 rounded-xl border ${alert.type === 'success'
            ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800 text-green-800 dark:text-green-200'
            : 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-800 dark:text-red-200'
            }`}>
            {alert.message}
          </div>
        )}

        {/* Contact Form */}
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg mb-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="name" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                Your Name *
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                placeholder="Enter your name"
                className="w-full px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#667eea] transition-colors"
              />
            </div>

            <div>
              <label htmlFor="email" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                Your Email *
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                placeholder="your.email@example.com"
                className="w-full px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#667eea] transition-colors"
              />
            </div>

            <div>
              <label htmlFor="subject" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                Subject *
              </label>
              <select
                id="subject"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#667eea] transition-colors"
              >
                <option value="">Select a subject</option>
                <option value="bug">Report a Bug</option>
                <option value="suggestion">Tool Suggestion</option>
                <option value="feedback">General Feedback</option>
                <option value="question">Question</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div>
              <label htmlFor="message" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                Message *
              </label>
              <textarea
                id="message"
                name="message"
                value={formData.message}
                onChange={handleChange}
                required
                rows={6}
                placeholder="Tell us what's on your mind..."
                className="w-full px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#667eea] transition-colors resize-y"
              />
            </div>

            <div>
              <label className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                Verification *
              </label>
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 bg-[var(--accent-soft)] p-4 rounded-xl border border-[var(--border)]">
                <div className="text-lg font-semibold text-[var(--accent)]">
                  {captcha.question}
                </div>
                <input
                  type="text"
                  id="captcha"
                  value={captcha.userAnswer}
                  onChange={handleCaptchaChange}
                  required
                  placeholder="Enter answer"
                  className="flex-1 sm:max-w-[150px] px-4 py-2 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#667eea] transition-colors"
                />
                <button
                  type="button"
                  onClick={generateCaptcha}
                  className="px-4 py-2 bg-[var(--accent)] text-white rounded-xl font-semibold cursor-pointer transition-all hover:opacity-90"
                >
                  🔄
                </button>
              </div>
              <small className="text-xs text-[var(--muted)] mt-2 block">
                Please solve the math problem to verify you're human
              </small>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full px-6 py-4 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-xl text-base sm:text-lg font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Sending...' : '📧 Send Message'}
            </button>
          </form>
        </div>

        {/* Other Ways to Reach Us */}
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
          <h2 className="text-xl sm:text-2xl font-bold mb-4 text-[var(--fg)]">Other Ways to Reach Us</h2>
          <div className="space-y-2 text-sm sm:text-base text-[var(--muted)] leading-relaxed">
            <p>
              <strong className="text-[var(--fg)]">Response Time:</strong> We typically respond within 24-48 hours during business days.
            </p>
            <p>
              <strong className="text-[var(--fg)]">Privacy:</strong> Your information is kept confidential and used only to respond to your inquiry.
            </p>
            <p>
              <strong className="text-[var(--fg)]">Free Support:</strong> All support is completely free - no charges for help or assistance.
            </p>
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
    </div>
  );
};

export default Contact;

