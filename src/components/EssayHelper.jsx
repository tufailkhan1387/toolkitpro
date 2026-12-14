import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RelatedTools from './RelatedTools';
import { useToolFaqs } from '../hooks/useToolFaqs';

// Shown unless the FAQs are edited in the admin panel (Admin → FAQs).
const DEFAULT_FAQS = [
  { q: 'Is this AI Essay Writing Tool completely free?', a: 'Yes! Our online AI Essay Generator is 100% free to use. You can create essay outlines, draft papers, and refine arguments without subscription fees.' },
  { q: 'Can an AI essay writer replace my own writing?', a: 'No. An essay generator AI is designed to inspire ideas, eliminate writer\'s block, and structure your papers. You should always review, edit, and add your own personal insights before submitting academic work.' },
  { q: 'What types of essays can I create with this AI essay creator?', a: 'The AI Essay Maker supports all major format types, including Argumentative, Narrative, Descriptive, Analytical, Expository, and Research Essays.' },
  { q: 'How does an AI Essay Assistant work?', a: 'Simply paste your topic into the AI Essay Tool. The algorithm analyzes the prompt\'s intent and uses an advanced essay writer AI to generate a logical structure featuring an introduction, thesis statement, body paragraphs, and a conclusion.' }
];

const API_BASE_URL = '';

const EssayHelper = () => {
  const faqs = useToolFaqs('/essay-helper', DEFAULT_FAQS);
  const [text, setText] = useState('');
  const [mode, setMode] = useState('structure');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const helpModes = [
    { value: 'structure', label: 'Essay Structure' },
    { value: 'grammar', label: 'Grammar Correction' },
    { value: 'paragraph', label: 'Paragraph Improvement' },
    { value: 'vocabulary', label: 'Vocabulary Suggestions' },
    { value: 'rewrite', label: 'Plagiarism-Safe Rewriting' }
  ];

  // Set meta tags
  useEffect(() => {
    document.title = 'AI Essay Generator – Write High-Quality Essays in Minutes';
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 'Generate well-structured, plagiarism-free essays with AI Essay Generator. Create academic, persuasive, narrative, and research essays quickly with AI-powered writing assistance.');
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = 'Generate well-structured, plagiarism-free essays with AI Essay Generator. Create academic, persuasive, narrative, and research essays quickly with AI-powered writing assistance.';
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

  const handleGetHelp = async () => {
    if (!text.trim()) {
      setError('Please enter your essay or writing.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch(`${API_BASE_URL}/api/ai/essay-helper`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, mode })
      });

      if (res.ok) {
        const data = await res.json();
        setResult(data);
      } else {
        const errorData = await res.json().catch(() => ({ error: 'Unknown error' }));
        setError(errorData.details || errorData.error || 'Failed to get help.');
      }
    } catch (e) {
      setError(`Connection Error: ${e.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = () => {
    if (result?.improved) {
      navigator.clipboard.writeText(result.improved);
      alert('Copied to clipboard!');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-[#ec4899] to-[#8b5cf6] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <div className="text-5xl sm:text-6xl mb-4">✍️</div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-3">
          Free AI Essay Writing Tool — Generate, Outline &amp; Draft Essays Instantly
        </h1>
        <p className="max-w-3xl mx-auto text-base sm:text-lg text-white/90 leading-relaxed">
          Turn messy ideas into polished essays, thesis outlines, and research drafts in seconds.
        </p>
      </div>

      {/* Main Container */}
      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
          <h2 className="text-xl sm:text-2xl font-bold mb-6 text-[var(--fg)]">
            Improve Your Writing
          </h2>

          {/* Text Input */}
          <div className="mb-6">
            <label htmlFor="text" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
              Your essay or writing:
            </label>
            <textarea
              id="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste your essay or writing here..."
              className="w-full min-h-[200px] px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base resize-y focus:outline-none focus:border-[#ec4899] transition-colors"
            />
          </div>

          {/* Help Mode */}
          <div className="mb-6">
            <label htmlFor="mode" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
              Help Mode:
            </label>
            <select
              id="mode"
              value={mode}
              onChange={(e) => setMode(e.target.value)}
              className="w-full px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#ec4899] transition-colors"
            >
              {helpModes.map((hm) => (
                <option key={hm.value} value={hm.value}>
                  {hm.label}
                </option>
              ))}
            </select>
          </div>

          {/* Get Help Button */}
          <button
            onClick={handleGetHelp}
            disabled={isLoading}
            className="w-full px-6 py-4 bg-gradient-to-r from-[#ec4899] to-[#8b5cf6] text-white rounded-xl text-base sm:text-lg font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#ec4899]/30 disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none"
          >
            {isLoading ? 'Processing...' : '✍️ Get Help'}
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
              {result.feedback && (
                <div>
                  <h3 className="text-lg font-semibold mb-3 text-[#ec4899]">Feedback:</h3>
                  <div className="bg-[#fdf2f8] dark:bg-[#831843]/20 border border-[var(--border)] rounded-xl p-4 sm:p-6">
                    <p className="text-[var(--fg)] text-sm sm:text-base whitespace-pre-wrap leading-relaxed">
                      {result.feedback}
                    </p>
                  </div>
                </div>
              )}

              {result.improved && (
                <div>
                  <h3 className="text-lg font-semibold mb-3 text-[#ec4899]">Improved Text:</h3>
                  <div className="bg-[#fdf2f8] dark:bg-[#831843]/20 border border-[var(--border)] rounded-xl p-4 sm:p-6">
                    <p className="text-[var(--fg)] text-sm sm:text-base whitespace-pre-wrap leading-relaxed">
                      {result.improved}
                    </p>
                  </div>
                  <button
                    onClick={handleCopy}
                    className="mt-4 w-full px-6 py-3 bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)] rounded-xl text-base font-semibold cursor-pointer transition-all hover:bg-[var(--accent)] hover:text-white"
                  >
                    📋 Copy Improved Text
                  </button>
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
          <RelatedTools currentToolHref="/essay-helper" />
        </div>
        {/* Content Sections */}
        <div className="mt-12 space-y-8">
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Struggling with writer's block, strict deadlines, or structuring a compelling thesis statement? The free AI Essay Writing Tool helps students, researchers, and writers generate well-researched, structured, and engaging academic essays in seconds. Powered by advanced natural language models, this free browser-based AI essay writer transforms messy ideas into polished essays, thesis outlines, and research drafts.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              What is an AI Essay Writer?
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              An AI Essay Generator is an intelligent digital AI writing assistant designed to help users draft, structure, and refine academic and creative writing. Instead of spending hours staring at a blank page, you can rely on this AI essay creator to convert simple prompts into organized outlines, persuasive body paragraphs, and strong concluding statements.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Whether you need a versatile essay writer AI for high school assignments, an AI Essay Assistant for college literature reviews, or a fast essay generator AI, this free AI essay maker guides your writing process without replacing your unique voice.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">
              Key Features of Our Free AI Essay Creator
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { title: 'Instant Essay & Paper Generation', desc: 'Create comprehensive drafts for persuasive, argumentative, narrative, and analytical essays in seconds with our powerful AI Essay Generator.' },
                { title: 'Smart Essay Outline Generator', desc: 'Instantly build clear H2 and H3 thesis structures, topic sentences, and logical paragraph transitions using an intelligent essay writer AI.' },
                { title: 'Academic Style & Citation Support', desc: 'Refine academic tone, simplify complex arguments, and generate ideas backed by credible sources with a reliable AI Essay Assistant.' },
                { title: 'Plagiarism-Conscious Drafts', desc: 'Use our AI Essay Maker as a starting companion to generate 100% original inspiration, structured notes, and writing templates.' },
                { title: '100% Free & No Sign-Up Needed', desc: 'Experience full AI Essay Writing Tool features directly in your browser without credit cards or hidden paywalls.' }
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
              How to Use the AI Essay Generator
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-8">
              {[
                { step: '1', title: 'Enter Your Topic or Prompt', desc: 'Type your essay question, research topic, or thesis statement into the essay generator AI.' },
                { step: '2', title: 'Customize Tone & Format', desc: 'Choose your required word count, academic level, essay style (e.g., Argumentative, Research, Analytical), and preferred tone in the AI Essay Tool.' },
                { step: '3', title: 'Generate, Edit & Export', desc: 'Let your AI writing assistant craft a structured draft. Refine the text, add your personal observations, and export your completed essay.' }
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
              Who Benefits from a Free AI Writing Assistant?
            </h2>
            <div className="space-y-6">
              {[
                { title: '1. High School & College Students', desc: 'Juggling multiple classes and tight assignment deadlines can be exhausting. Using an AI essay writer speeds up brainstorming, formats thesis statements, and reduces academic stress.' },
                { title: '2. Academics & Researchers', desc: 'Drafting literature reviews or research papers requires structured arguments. An AI essay assistant acts as a brainstorming co-pilot, organizing complex ideas into clear, readable sections.' },
                { title: '3. Non-Native English Speakers', desc: 'Writing essays in a second language can make conveying complex arguments difficult. Working with an AI essay creator improves sentence variety, grammar accuracy, and vocabulary flow.' }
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
              Manual Essay Writing vs. AI Essay Writing
            </h2>
            <div className="overflow-x-auto rounded-xl border border-[var(--border)]">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead>
                  <tr className="bg-[var(--bg)] text-[var(--fg)]">
                    <th className="py-4 px-4 sm:px-6 font-bold border-b border-[var(--border)]">Feature</th>
                    <th className="py-4 px-4 sm:px-6 font-bold border-b border-[var(--border)]">Manual Essay Writing</th>
                    <th className="py-4 px-4 sm:px-6 font-bold border-b border-[var(--border)]">Writing with an AI Essay Maker</th>
                  </tr>
                </thead>
                <tbody className="text-[var(--fg)]">
                  {[
                    ['Drafting Speed', '3–5 hours per 1,000 words', 'Full outline & draft in seconds via AI Essay Generator'],
                    ["Writer's Block", 'High risk of staring at blank pages', 'Instant prompt ideas using an AI writing assistant'],
                    ['Structure & Flow', 'Requires manual outlining', 'Automated structure with essay writer AI'],
                    ['Academic Tone', 'Hard to maintain consistency', 'Customizable tones built into the AI essay creator'],
                    ['Cost & Effort', 'High time investment', '100% free online AI Essay Assistant']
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

export default EssayHelper;

