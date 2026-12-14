import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RelatedTools from './RelatedTools';
import { useToolFaqs } from '../hooks/useToolFaqs';

// Shown unless the FAQs are edited in the admin panel (Admin → FAQs).
const DEFAULT_FAQS = [
  { q: 'Is this AI Science Lab completely free to use?', a: 'Yes. Our online AI Science Lab is 100% free to use. You can simulate experiments, analyze lab data, and generate report guides using our virtual lab simulator without registering an account or paying subscription fees.' },
  { q: 'Which science subjects does the virtual lab for students support?', a: 'The tool covers core STEM disciplines, including Chemistry, Biology, Physics, Environmental Science, and General Science for middle school through college levels.' },
  { q: 'How does an AI lab assistant help with lab report writing?', a: 'The AI lab assistant extracts key observations, assists with mathematical error analysis, formats structured data tables, and helps you synthesize clear scientific conclusions grounded in your experiment data.' },
  { q: 'Can I run interactive AI lab experiments without physical equipment?', a: 'Yes! The virtual lab simulator allows you to test hypotheses, change variables, and view real-time results completely digitally without requiring physical tools or chemicals.' }
];

const API_BASE_URL = '';

const ScienceLab = () => {
  const faqs = useToolFaqs('/science-lab', DEFAULT_FAQS);
  const [experiment, setExperiment] = useState('');
  const [type, setType] = useState('chemistry');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const experimentTypes = [
    { value: 'chemistry', label: 'Chemistry' },
    { value: 'physics', label: 'Physics' },
    { value: 'biology', label: 'Biology' },
    { value: 'general', label: 'General Science' }
  ];

  // Set meta tags
  useEffect(() => {
    document.title = 'AI Science Lab – Virtual Science Experiments & Learning Tool';
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 'Explore, simulate, and learn with AI Science Lab. Conduct virtual science experiments, understand scientific concepts, and enhance STEM learning with AI-powered guidance.');
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = 'Explore, simulate, and learn with AI Science Lab. Conduct virtual science experiments, understand scientific concepts, and enhance STEM learning with AI-powered guidance.';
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

  const handleSimulate = async () => {
    if (!experiment.trim()) {
      setError('Please enter an experiment or concept.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch(`${API_BASE_URL}/api/ai/science-lab`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ experiment, type })
      });

      if (res.ok) {
        const data = await res.json();
        setResult(data);
      } else {
        const errorData = await res.json().catch(() => ({ error: 'Unknown error' }));
        setError(errorData.details || errorData.error || 'Failed to simulate experiment.');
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
        <div className="text-5xl sm:text-6xl mb-4">🔬</div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-3">
          Free AI Science Lab — Interactive Virtual Experiments &amp; Science Helper
        </h1>
        <p className="max-w-3xl mx-auto text-base sm:text-lg text-white/90 leading-relaxed">
          Simulate experiments, analyze lab data, and understand scientific principles — free and browser-based.
        </p>
      </div>

      {/* Main Container */}
      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
          <h2 className="text-xl sm:text-2xl font-bold mb-6 text-[var(--fg)]">
            Simulate Experiment
          </h2>

          {/* Experiment Input */}
          <div className="mb-6">
            <label htmlFor="experiment" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
              Experiment or Concept:
            </label>
            <textarea
              id="experiment"
              value={experiment}
              onChange={(e) => setExperiment(e.target.value)}
              placeholder="e.g., Photosynthesis, Acid-Base Reaction, Newton's Laws, DNA Replication"
              className="w-full min-h-[120px] px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base resize-y focus:outline-none focus:border-[#ec4899] transition-colors"
            />
          </div>

          {/* Experiment Type */}
          <div className="mb-6">
            <label htmlFor="type" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
              Science Type:
            </label>
            <select
              id="type"
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#ec4899] transition-colors"
            >
              {experimentTypes.map((et) => (
                <option key={et.value} value={et.value}>
                  {et.label}
                </option>
              ))}
            </select>
          </div>

          {/* Simulate Button */}
          <button
            onClick={handleSimulate}
            disabled={isLoading}
            className="w-full px-6 py-4 bg-gradient-to-r from-[#ec4899] to-[#8b5cf6] text-white rounded-xl text-base sm:text-lg font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#ec4899]/30 disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none"
          >
            {isLoading ? 'Simulating...' : '🔬 Simulate Experiment'}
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
              {result.experiment && (
                <div>
                  <h3 className="text-lg font-semibold mb-2 text-[var(--fg)]">Experiment/Concept:</h3>
                  <p className="text-[var(--fg)] text-sm sm:text-base">{result.experiment}</p>
                </div>
              )}

              {result.steps && (
                <div>
                  <h3 className="text-lg font-semibold mb-3 text-[#ec4899]">Step-by-Step Process:</h3>
                  <div className="bg-[#fdf2f8] dark:bg-[#831843]/20 border border-[var(--border)] rounded-xl p-4 sm:p-6">
                    <p className="text-[var(--fg)] text-sm sm:text-base whitespace-pre-wrap leading-relaxed">
                      {result.steps}
                    </p>
                  </div>
                </div>
              )}

              {result.reactions && (
                <div>
                  <h3 className="text-lg font-semibold mb-3 text-[#ec4899]">Reactions/Equations:</h3>
                  <div className="bg-[#fdf2f8] dark:bg-[#831843]/20 border border-[var(--border)] rounded-xl p-4 sm:p-6">
                    <p className="text-[var(--fg)] text-sm sm:text-base whitespace-pre-wrap leading-relaxed">
                      {result.reactions}
                    </p>
                  </div>
                </div>
              )}

              {result.definitions && (
                <div>
                  <h3 className="text-lg font-semibold mb-3 text-[#ec4899]">Key Definitions:</h3>
                  <div className="bg-[#fdf2f8] dark:bg-[#831843]/20 border border-[var(--border)] rounded-xl p-4 sm:p-6">
                    <p className="text-[var(--fg)] text-sm sm:text-base whitespace-pre-wrap leading-relaxed">
                      {result.definitions}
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
          <RelatedTools currentToolHref="/science-lab" />
        </div>
        {/* Content Sections */}
        <div className="mt-12 space-y-8">
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Struggling with complex lab write-ups, hypothesis generation, or visualizing scientific experiments? The free AI Science Lab is an interactive virtual lab simulator designed to help students, educators, and researchers simulate AI lab experiments, analyze lab data, and understand scientific principles in seconds. Powered by natural language processing and advanced simulation models, this free tool brings hands-on STEM learning directly to your desktop.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              What is an AI Science Lab?
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              An AI Science Lab is a digital research and learning environment that uses artificial intelligence to simulate experiments, generate hypotheses, and simplify scientific procedures. Instead of spending hours struggling with lab report formatting, error analysis, or confusing equipment setups, users can rely on an AI lab assistant to break down chemistry, biology, physics, and environmental science concepts into accessible insights.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Whether you are a college student analyzing chemistry reactions, a teacher building a virtual lab for students, or a curious researcher running a virtual lab simulator, a free AI Science Lab serves as an always-available scientific partner.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">
              Key Features of Our Free AI Science Lab
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { title: 'Interactive AI Lab Experiments', desc: 'Test hypotheses, adjust variables, and simulate complex outcomes across chemistry, physics, and biology with an intuitive virtual lab simulator.' },
                { title: 'Automated Lab Report & Data Helper', desc: 'Work alongside a digital AI lab assistant to generate structured data tables, procedural checklists, guided analysis questions, and conclusion scaffolds.' },
                { title: 'Complex Concept & Formula Simplifier', desc: 'Translate dense lab manuals, safety standards, and scientific jargon into plain, easy-to-understand explanations.' },
                { title: 'Dedicated Virtual Lab for Students', desc: 'Engage learners with safe, interactive digital experiments designed to make STEM accessible for all grade levels.' },
                { title: '100% Free & Browser-Based', desc: 'Perform virtual experiments and generate support materials with no credit cards, subscriptions, or software downloads required.' }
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
              How to Use the AI Science Lab
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-8">
              {[
                { step: '1', title: 'Select Your Subject or Experiment', desc: 'Choose your focus area—chemistry, biology, physics, or earth science inside the virtual lab for students.' },
                { step: '2', title: 'Input Data or Hypotheses', desc: 'Enter your lab parameters, raw data, or specific questions into the AI lab assistant interface.' },
                { step: '3', title: 'Run Simulations & Export', desc: 'Launch your interactive AI lab experiments, receive real-time analysis, and export publication-ready lab report summaries to review and share.' }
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
              Who Benefits from a Free AI Science Tool?
            </h2>
            <div className="space-y-6">
              {[
                { title: '1. K-12 and College Students', desc: 'Preparing for practicals or writing post-lab reports can be overwhelming. Using a virtual lab simulator helps students digest complex methodologies, understand unexpected experimental errors, and structure clear lab conclusions effortlessly.' },
                { title: '2. Science Educators and Instructors', desc: 'Creating safe, engaging activities takes hours. Teachers can easily deploy a virtual lab for students to quickly draft lab guides, safety checklists, and differentiated worksheets tailored to different grade levels.' },
                { title: '3. Remote and Homeschool Learners', desc: 'Without access to expensive physical equipment, remote learners can run safe AI lab experiments online and build real STEM confidence through an interactive AI lab assistant.' }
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
              Traditional Science Labs vs. AI Virtual Science Labs
            </h2>
            <div className="overflow-x-auto rounded-xl border border-[var(--border)]">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead>
                  <tr className="bg-[var(--bg)] text-[var(--fg)]">
                    <th className="py-4 px-4 sm:px-6 font-bold border-b border-[var(--border)]">Feature</th>
                    <th className="py-4 px-4 sm:px-6 font-bold border-b border-[var(--border)]">Traditional Science Lab</th>
                    <th className="py-4 px-4 sm:px-6 font-bold border-b border-[var(--border)]">AI Science Lab</th>
                  </tr>
                </thead>
                <tbody className="text-[var(--fg)]">
                  {[
                    ['Accessibility', 'Restricted to physical locations & equipment', '100% online & available 24/7'],
                    ['Safety Risk', 'High (chemical handling, hazardous tools)', 'Zero risk (safe digital environment)'],
                    ['Data Analysis', 'Manual calculations & graphing', 'Automated error analysis via AI lab assistant'],
                    ['Simulation Variety', 'Limited by physical budget and space', 'Unlimited AI lab experiments & scenarios'],
                    ['Cost', 'Expensive lab kit and equipment requirements', '100% free virtual lab for students']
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

export default ScienceLab;

