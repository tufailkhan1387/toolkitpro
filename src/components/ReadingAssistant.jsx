import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RelatedTools from './RelatedTools';
import { useToolFaqs } from '../hooks/useToolFaqs';

// Shown unless the FAQs are edited in the admin panel (Admin → FAQs).
const DEFAULT_FAQS = [
  { q: 'Is this AI Reading Assistant completely free to use?', a: 'Yes. Our free AI Reading Assistant is 100% free to use. You can summarize articles, simplify text, and analyze documents without registering an account or paying subscription fees.' },
  { q: 'Can I upload PDFs and research papers directly to the AI reading tool?', a: 'Yes. You can drag and drop PDF files directly into the reader. The AI text reader processes the entire document and allows you to generate summaries or ask specific questions about the content.' },
  { q: 'How does an AI reading helper improve reading speed?', a: 'The tool uses natural language processing to extract primary assertions, key arguments, and central conclusions, allowing you to absorb essential facts without reading filler content word-for-word.' },
  { q: 'Is my uploaded data private and secure when using this AI reading companion?', a: 'Yes. Your uploaded files and text are processed securely and are never stored permanently or shared with third parties.' }
];

const API_BASE_URL = '';

const ReadingAssistant = () => {
  const faqs = useToolFaqs('/reading-assistant', DEFAULT_FAQS);
  const [text, setText] = useState('');
  const [level, setLevel] = useState('middle');
  const [file, setFile] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  const readingLevels = [
    { value: 'elementary', label: 'Elementary' },
    { value: 'middle', label: 'Middle School' },
    { value: 'high', label: 'High School' },
    { value: 'college', label: 'College' }
  ];

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  // Set meta tags
  useEffect(() => {
    document.title = 'Improve Literacy with AI Reading Assistant | Enhance Reading Skills';
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 'Transform your reading abilities with AI Reading Assistant. Perfect for all ages and skill levels, our innovative software helps improve literacy and enhance reading skills. Start your journey today!');
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = 'Transform your reading abilities with AI Reading Assistant. Perfect for all ages and skill levels, our innovative software helps improve literacy and enhance reading skills. Start your journey today!';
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

  const handleAnalyze = async () => {
    if (!text.trim() && !file) {
      setError('Please paste text or upload a file.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      let res;
      if (file) {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('level', level);

        res = await fetch(`${API_BASE_URL}/api/ai/reading-file`, {
          method: 'POST',
          body: formData
        });
      } else {
        res = await fetch(`${API_BASE_URL}/api/ai/reading`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text, level })
        });
      }

      if (res.ok) {
        const data = await res.json();
        setResult(data);
      } else {
        const errorData = await res.json().catch(() => ({ error: 'Unknown error' }));
        setError(errorData.details || errorData.error || 'Failed to analyze text.');
      }
    } catch (e) {
      setError(`Connection Error: ${e.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-[#ec4899] to-[#8b5cf6] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <div className="text-5xl sm:text-6xl mb-4">📖</div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-3">
          Free AI Reading Assistant — Read, Summarize &amp; Understand Text Faster
        </h1>
        <p className="max-w-3xl mx-auto text-base sm:text-lg text-white/90 leading-relaxed">
          Read faster, retain more, and extract key insights from articles, PDFs, and reports in seconds.
        </p>
      </div>

      {/* Main Container */}
      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
          <h2 className="text-xl sm:text-2xl font-bold mb-6 text-[var(--fg)]">
            Analyze Text
          </h2>

          {/* Text Input */}
          <div className="mb-6">
            <label htmlFor="text" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
              Paste text or upload a story/chapter:
            </label>
            <textarea
              id="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste your text here..."
              className="w-full min-h-[150px] px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base resize-y focus:outline-none focus:border-[#ec4899] transition-colors"
            />
          </div>

          {/* File Upload */}
          <div className="mb-6">
            <label htmlFor="file" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
              Or upload a file:
            </label>
            <input
              ref={fileInputRef}
              type="file"
              id="file"
              accept=".txt,.pdf"
              onChange={handleFileChange}
              className="w-full px-4 py-2 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#ec4899] transition-colors"
            />
            {file && (
              <p className="mt-2 text-sm text-[var(--muted)]">Selected: {file.name}</p>
            )}
          </div>

          {/* Reading Level */}
          <div className="mb-6">
            <label htmlFor="level" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
              Reading Level:
            </label>
            <select
              id="level"
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              className="w-full px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#ec4899] transition-colors"
            >
              {readingLevels.map((rl) => (
                <option key={rl.value} value={rl.value}>
                  {rl.label}
                </option>
              ))}
            </select>
          </div>

          {/* Analyze Button */}
          <button
            onClick={handleAnalyze}
            disabled={isLoading}
            className="w-full px-6 py-4 bg-gradient-to-r from-[#ec4899] to-[#8b5cf6] text-white rounded-xl text-base sm:text-lg font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#ec4899]/30 disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none"
          >
            {isLoading ? 'Analyzing...' : '📖 Analyze Text'}
          </button>

          {/* Error Display */}
          {error && (
            <div className="mt-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl">
              <p className="text-red-600 dark:text-red-400 text-sm sm:text-base">{error}</p>
            </div>
          )}

          {/* Results Display */}
          {result && (
            <div className="mt-8 space-y-6">
              {result.summary && (
                <div>
                  <h3 className="text-lg font-semibold mb-3 text-[#ec4899]">Summary:</h3>
                  <div className="bg-[#fdf2f8] dark:bg-[#831843]/20 border border-[var(--border)] rounded-xl p-4 sm:p-6">
                    <p className="text-[var(--fg)] text-sm sm:text-base whitespace-pre-wrap leading-relaxed">
                      {result.summary}
                    </p>
                  </div>
                </div>
              )}

              {result.vocabulary && (
                <div>
                  <h3 className="text-lg font-semibold mb-3 text-[#ec4899]">Vocabulary List:</h3>
                  <div className="bg-[#fdf2f8] dark:bg-[#831843]/20 border border-[var(--border)] rounded-xl p-4 sm:p-6">
                    <p className="text-[var(--fg)] text-sm sm:text-base whitespace-pre-wrap leading-relaxed">
                      {result.vocabulary}
                    </p>
                  </div>
                </div>
              )}

              {result.comprehension && (
                <div>
                  <h3 className="text-lg font-semibold mb-3 text-[#ec4899]">Reading Comprehension Questions:</h3>
                  <div className="bg-[#fdf2f8] dark:bg-[#831843]/20 border border-[var(--border)] rounded-xl p-4 sm:p-6">
                    <p className="text-[var(--fg)] text-sm sm:text-base whitespace-pre-wrap leading-relaxed">
                      {result.comprehension}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Disclaimer */}
          <div className="mt-8 pt-6 border-t border-[var(--border)]">
            <p className="text-xs sm:text-sm text-[var(--muted)] text-center">
              AI responses are generated and may contain errors. Please verify solutions independently.
            </p>
          </div>
        </div>
        <div className='mt-12'>
          {/* Related Tools */}
          <RelatedTools currentToolHref="/reading-assistant" />
        </div>
        {/* Content Sections */}
        <div className="mt-12 space-y-8">
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Struggling to get through dense research papers, long online articles, or complex reports? The free online AI Reading Assistant helps you read faster, retain more information, and extract key insights in seconds. Powered by advanced natural language processing, this versatile AI reading tool transforms hours of tedious reading into quick, actionable summaries.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              What is an AI Reading Assistant?
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              An AI Reading Assistant is an intelligent digital AI text reader designed to analyze, summarize, and explain written content automatically. Instead of reading through hundreds of pages line-by-line, users can rely on this automated AI reading helper to upload documents or paste text to receive instant executive summaries, key takeaways, and simplified explanations.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Whether you are a college student analyzing academic literature, a professional reviewing business reports, or a casual reader exploring news, a free AI Reading Assistant serves as an always-available study and productivity companion.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">
              Key Features of Our Free AI Reader
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { title: 'Instant Document Summarization', desc: 'Condense long-form PDFs, web articles, and documents into clear, bulleted summaries within seconds.' },
                { title: 'Complex Text Simplifier', desc: 'Translate dense academic jargon, legal terms, and technical prose into plain, easy-to-understand language with your personal AI reading tutor.' },
                { title: 'Interactive Document Q&A', desc: 'Ask specific questions about your uploaded text and get precise answers grounded directly in your source material.' },
                { title: 'Multi-Format Support', desc: 'Easily analyze PDFs, Word documents, plain text, and web page URLs using an all-in-one AI reading companion.' },
                { title: '100% Free & No Sign-Up Needed', desc: 'Access a powerful, browser-based AI text reader without credit cards or restrictive paywalls.' }
              ].map((f, i) => (
                <div key={i} className="p-4 bg-[var(--bg)] border border-[var(--border)] rounded-xl hover:border-[#ec4899] transition-all">
                  <h3 className="font-bold text-[var(--fg)] mb-2 text-base sm:text-lg">{f.title}</h3>
                  <p className="text-[var(--fg)] text-sm sm:text-base opacity-80 leading-relaxed">{f.desc}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4 text-center">
              How to Use the Free AI Reading Assistant
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-8">
              {[
                { step: '1', title: 'Upload or Paste', desc: 'Drag and drop your PDF document, paste a URL, or drop raw text into the input field of our AI reading tool.' },
                { step: '2', title: 'Select Analysis Mode', desc: 'Choose whether you need a quick executive summary, key takeaways, vocabulary definitions, or direct answers to specific questions.' },
                { step: '3', title: 'Review and Export', desc: 'Receive structured, accurate output immediately. Use the interactive chat feature in your AI reading companion to ask follow-up questions about your text.' }
              ].map((s, i) => (
                <div key={i} className="relative group">
                  <div className="w-14 h-14 bg-gradient-to-br from-[#ec4899] to-[#8b5cf6] text-white rounded-2xl flex items-center justify-center text-2xl font-bold mx-auto mb-4 transform transition-transform group-hover:scale-110 shadow-lg">
                    {s.step}
                  </div>
                  <h3 className="font-bold text-[var(--fg)] mb-2 text-center text-lg">{s.title}</h3>
                  <p className="text-[var(--fg)] text-sm opacity-70 text-center leading-relaxed">{s.desc}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">
              Who Benefits from a Free AI Reading Tool?
            </h2>
            <div className="space-y-6">
              {[
                { title: '1. Students and Researchers', desc: 'Academic papers and research journals are filled with complex methodology and technical terms. Using an AI reading tutor to work through research papers faster allows students to digest literature reviews, isolate core findings, and accelerate essay preparation.' },
                { title: '2. Professionals and Executives', desc: 'Business leaders, market analysts, and legal professionals deal with massive volumes of daily reading. An online AI reading helper extracts actionable data points from financial reports, contracts, and industry whitepapers, saving hours of manual review every week.' },
                { title: '3. Non-Native English Speakers', desc: 'Reading dense English texts can be challenging for non-native speakers. Working with an AI text reader simplifies vocabulary, rephrases passive structures, and translates complex ideas into accessible language.' }
              ].map((item, i) => (
                <div key={i} className="p-5 bg-[var(--bg)] border border-[var(--border)] rounded-xl">
                  <h3 className="font-bold text-[var(--fg)] mb-2 text-lg sm:text-xl">{item.title}</h3>
                  <p className="text-[var(--fg)] text-sm sm:text-base opacity-80 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">
              Traditional Reading vs. AI-Assisted Reading
            </h2>
            <div className="overflow-x-auto rounded-xl border border-[var(--border)]">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead>
                  <tr className="bg-[var(--bg)] text-[var(--fg)]">
                    <th className="py-4 px-4 sm:px-6 font-bold border-b border-[var(--border)]">Feature</th>
                    <th className="py-4 px-4 sm:px-6 font-bold border-b border-[var(--border)]">Traditional Manual Reading</th>
                    <th className="py-4 px-4 sm:px-6 font-bold border-b border-[var(--border)]">Reading with an AI Reading Tool</th>
                  </tr>
                </thead>
                <tbody className="text-[var(--fg)]">
                  {[
                    ['Speed', '200–250 words per minute', '10,000+ words analyzed in seconds'],
                    ['Comprehension', 'Varies by fatigue and complex jargon', 'Instant simplification via AI reading tutor'],
                    ['Key Extraction', 'Requires highlighting and manual note-taking', 'Automated bullet points & executive summaries'],
                    ['Interactivity', 'Static (one-way reading)', 'Dynamic (ask follow-up questions to your AI companion)'],
                    ['Cost', 'High time investment', '100% free and automated']
                  ].map((row, i) => (
                    <tr key={i} className="border-b border-[var(--border)] hover:bg-[var(--accent-soft)] transition-colors">
                      <td className="py-3 px-4 sm:px-6 font-semibold text-sm sm:text-base">{row[0]}</td>
                      <td className="py-3 px-4 sm:px-6 opacity-70 text-sm sm:text-base">{row[1]}</td>
                      <td className="py-3 px-4 sm:px-6 font-semibold text-[#ec4899] text-sm sm:text-base">{row[2]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-8 text-center">
              Frequently Asked Questions
            </h2>
            <div className="space-y-6">
              {faqs.map((faq, i) => (
                <div key={i} className="p-5 sm:p-6 bg-[var(--bg)] border border-[var(--border)] rounded-xl hover:border-[#ec4899] transition-colors group">
                  <h3 className="text-base sm:text-lg font-bold text-[var(--fg)] mb-3 flex gap-3 group-hover:text-[#ec4899] transition-colors">
                    <span className="text-[#ec4899]">Q:</span> {faq.q}
                  </h3>
                  <p className="text-[var(--fg)] text-sm sm:text-base leading-relaxed pl-7 opacity-80 border-l-2 border-[#ec4899]/20">
                    <span className="font-bold text-[#ec4899] mr-2">A:</span>{faq.a}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>



      {/* Footer */}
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

export default ReadingAssistant;

