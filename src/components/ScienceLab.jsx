import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RelatedTools from './RelatedTools';
import { apiUrl } from '../lib/api';


const ScienceLab = () => {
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
    document.title = 'Free AI Science Lab — Interactive Virtual Experiments & Science Helper';
    const metaDescription = document.querySelector('meta[name="description"]');
    const description =
      'Use our free AI Science Lab to simulate virtual experiments, analyze lab data, and write lab reports. Safe interactive STEM learning for chemistry, biology, and physics — no signup required.';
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

  const handleSimulate = async () => {
    if (!experiment.trim()) {
      setError('Please enter an experiment or concept.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch(apiUrl('//ai/science-lab'), {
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
          AI Science Lab
        </h1>
        <p className="text-base sm:text-lg text-white/90 max-w-2xl mx-auto">
          Interactive Virtual Experiments &amp; Science Helper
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
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Free AI Science Lab — Interactive Virtual Experiments &amp; Science Helper
            </h2>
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
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Key Features of Our Free AI Science Lab
            </h2>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              <li><strong>Interactive AI Lab Experiments:</strong> Test hypotheses, adjust variables, and simulate complex outcomes across chemistry, physics, and biology with an intuitive virtual lab simulator.</li>
              <li><strong>Automated Lab Report &amp; Data Helper:</strong> Work alongside a digital AI lab assistant to generate structured data tables, procedural checklists, guided analysis questions, and conclusion scaffolds.</li>
              <li><strong>Complex Concept &amp; Formula Simplifier:</strong> Translate dense lab manuals, safety standards, and scientific jargon into plain, easy-to-understand explanations.</li>
              <li><strong>Dedicated Virtual Lab for Students:</strong> Engage learners with safe, interactive digital experiments designed to make STEM accessible for all grade levels.</li>
              <li><strong>100% Free &amp; Browser-Based:</strong> Perform virtual experiments and generate support materials with no credit cards, subscriptions, or software downloads required.</li>
            </ul>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              How to Use the AI Science Lab
            </h2>
            <ol className="list-decimal list-inside space-y-3 text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              <li>
                <strong>Select Your Subject or Experiment:</strong> Choose your focus area—chemistry, biology, physics, or earth science inside the virtual lab for students.
              </li>
              <li>
                <strong>Input Data or Hypotheses:</strong> Enter your lab parameters, raw data, or specific questions into the AI lab assistant interface.
              </li>
              <li>
                <strong>Run Simulations &amp; Export:</strong> Launch your interactive AI lab experiments, receive real-time analysis, and export publication-ready lab report summaries to review and share.
              </li>
            </ol>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Who Benefits from a Free AI Science Tool?
            </h2>
            <div className="space-y-5">
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">1. K-12 and College Students</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  Preparing for practicals or writing post-lab reports can be overwhelming. Using a virtual lab simulator helps students digest complex methodologies, understand unexpected experimental errors, and structure clear lab conclusions effortlessly.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">2. Science Educators and Instructors</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  Creating safe, engaging activities takes hours. Teachers can easily deploy a virtual lab for students to quickly draft lab guides, safety checklists, and differentiated worksheets tailored to different grade levels.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">3. Remote and Homeschool Learners</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  Without access to expensive physical equipment, remote learners can run safe AI lab experiments online and build real STEM confidence through an interactive AI lab assistant.
                </p>
              </div>
            </div>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Traditional Science Labs vs. AI Virtual Science Labs
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm sm:text-base">
                <thead>
                  <tr className="border-b border-[var(--border)]">
                    <th className="py-3 pr-4 font-bold text-[var(--fg)]">Feature</th>
                    <th className="py-3 pr-4 font-bold text-[var(--fg)]">Traditional Science Lab</th>
                    <th className="py-3 font-bold text-[var(--fg)]">AI Science Lab</th>
                  </tr>
                </thead>
                <tbody className="text-[var(--muted)]">
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-3 pr-4 font-semibold text-[var(--fg)]">Accessibility</td>
                    <td className="py-3 pr-4">Restricted to physical locations &amp; equipment</td>
                    <td className="py-3">100% online &amp; available 24/7</td>
                  </tr>
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-3 pr-4 font-semibold text-[var(--fg)]">Safety Risk</td>
                    <td className="py-3 pr-4">High (chemical handling, hazardous tools)</td>
                    <td className="py-3">Zero risk (safe digital environment)</td>
                  </tr>
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-3 pr-4 font-semibold text-[var(--fg)]">Data Analysis</td>
                    <td className="py-3 pr-4">Manual calculations &amp; graphing</td>
                    <td className="py-3">Automated error analysis via AI lab assistant</td>
                  </tr>
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-3 pr-4 font-semibold text-[var(--fg)]">Simulation Variety</td>
                    <td className="py-3 pr-4">Limited by physical budget and space</td>
                    <td className="py-3">Unlimited AI lab experiments &amp; scenarios</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-[var(--fg)]">Cost</td>
                    <td className="py-3 pr-4">Expensive lab kit and equipment requirements</td>
                    <td className="py-3">100% free virtual lab for students</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Frequently Asked Questions
            </h2>
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">Is this AI Science Lab completely free to use?</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  Yes. Our online AI Science Lab is 100% free to use. You can simulate experiments, analyze lab data, and generate report guides using our virtual lab simulator without registering an account or paying subscription fees.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">Which science subjects does the virtual lab for students support?</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  The tool covers core STEM disciplines, including Chemistry, Biology, Physics, Environmental Science, and General Science for middle school through college levels.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">How does an AI lab assistant help with lab report writing?</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  The AI lab assistant extracts key observations, assists with mathematical error analysis, formats structured data tables, and helps you synthesize clear scientific conclusions grounded in your experiment data.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">Can I run interactive AI lab experiments without physical equipment?</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  Yes! The virtual lab simulator allows you to test hypotheses, change variables, and view real-time results completely digitally without requiring physical tools or chemicals.
                </p>
              </div>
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

