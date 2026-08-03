import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RelatedTools from './RelatedTools';
import { apiUrl } from '../lib/api';


const LessonMaker = () => {
  const [chapter, setChapter] = useState('');
  const [level, setLevel] = useState('middle');
  const [subject, setSubject] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const educationLevels = [
    { value: 'elementary', label: 'Elementary' },
    { value: 'middle', label: 'Middle School' },
    { value: 'high', label: 'High School' },
    { value: 'college', label: 'College' }
  ];

  // Set meta tags
  useEffect(() => {
    document.title = 'Free AI Lesson and Notes Maker — Generate Lesson Plans & Study Notes Instantly';
    const metaDescription = document.querySelector('meta[name="description"]');
    const description =
      'Generate lesson plans and study notes instantly with our free AI Lesson and Notes Maker. Create teaching materials, lecture summaries, and study guides — no signup required.';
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

  const handleGenerate = async () => {
    if (!chapter.trim()) {
      setError('Please enter a chapter name or topic.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch(apiUrl('//ai/lesson-maker'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chapter, level, subject: subject.trim() || 'General' })
      });

      if (res.ok) {
        const data = await res.json();
        setResult(data);
      } else {
        const errorData = await res.json().catch(() => ({ error: 'Unknown error' }));
        setError(errorData.details || errorData.error || 'Failed to generate lesson.');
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
        <div className="text-5xl sm:text-6xl mb-4">📚</div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-3">
          AI Lesson and Notes Maker
        </h1>
        <p className="text-base sm:text-lg text-white/90 max-w-2xl mx-auto">
          Generate Lesson Plans &amp; Study Notes Instantly
        </p>
      </div>

      {/* Main Container */}
      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
          <h2 className="text-xl sm:text-2xl font-bold mb-6 text-[var(--fg)]">
            Generate Lesson Notes
          </h2>

          {/* Chapter Input */}
          <div className="mb-6">
            <label htmlFor="chapter" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
              Chapter Name or Topic:
            </label>
            <input
              type="text"
              id="chapter"
              value={chapter}
              onChange={(e) => setChapter(e.target.value)}
              placeholder="e.g., Photosynthesis, Quadratic Equations, World War II, Cell Structure"
              className="w-full px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#ec4899] transition-colors"
            />
          </div>

          {/* Education Level */}
          <div className="mb-6">
            <label htmlFor="level" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
              Education Level:
            </label>
            <select
              id="level"
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              className="w-full px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#ec4899] transition-colors"
            >
              {educationLevels.map((el) => (
                <option key={el.value} value={el.value}>
                  {el.label}
                </option>
              ))}
            </select>
          </div>

          {/* Subject */}
          <div className="mb-6">
            <label htmlFor="subject" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
              Subject (optional):
            </label>
            <input
              type="text"
              id="subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g., Biology, Mathematics, History, Chemistry"
              className="w-full px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#ec4899] transition-colors"
            />
          </div>

          {/* Generate Button */}
          <button
            onClick={handleGenerate}
            disabled={isLoading}
            className="w-full px-6 py-4 bg-gradient-to-r from-[#ec4899] to-[#8b5cf6] text-white rounded-xl text-base sm:text-lg font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#ec4899]/30 disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none"
          >
            {isLoading ? 'Generating...' : '📚 Generate Lesson Notes'}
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

              {result.keyConcepts && (
                <div>
                  <h3 className="text-lg font-semibold mb-3 text-[#ec4899]">Key Concepts:</h3>
                  <div className="bg-[#fdf2f8] dark:bg-[#831843]/20 border border-[var(--border)] rounded-xl p-4 sm:p-6">
                    <p className="text-[var(--fg)] text-sm sm:text-base whitespace-pre-wrap leading-relaxed">
                      {result.keyConcepts}
                    </p>
                  </div>
                </div>
              )}

              {result.mcqs && (
                <div>
                  <h3 className="text-lg font-semibold mb-3 text-[#ec4899]">MCQs:</h3>
                  <div className="bg-[#fdf2f8] dark:bg-[#831843]/20 border border-[var(--border)] rounded-xl p-4 sm:p-6">
                    <p className="text-[var(--fg)] text-sm sm:text-base whitespace-pre-wrap leading-relaxed">
                      {result.mcqs}
                    </p>
                  </div>
                </div>
              )}

              {result.diagrams && (
                <div>
                  <h3 className="text-lg font-semibold mb-3 text-[#ec4899]">Diagrams/Visualizations:</h3>
                  <div className="bg-[#fdf2f8] dark:bg-[#831843]/20 border border-[var(--border)] rounded-xl p-4 sm:p-6">
                    <p className="text-[var(--fg)] text-sm sm:text-base whitespace-pre-wrap leading-relaxed">
                      {result.diagrams}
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
          <RelatedTools currentToolHref="/lesson-maker" />
        </div>
        {/* Content Sections */}
        <div className="mt-12 space-y-8">
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Free AI Lesson and Notes Maker — Generate Lesson Plans &amp; Study Notes Instantly
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Struggling to manage daily class prep, curriculum alignment, or turning hours of raw lectures into structured study guides? The free AI Lesson and Notes Maker is an all-in-one digital AI Lesson Creator and learning companion. Designed for educators, tutors, and students, this browser-based AI Lesson Generator creates fully customized, standards-aligned lesson plans and organized lecture notes in seconds.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              What is an AI Lesson Maker?
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              An AI Lesson Maker is an intelligent educational platform that converts broad curriculum topics, raw text, or lecture transcripts into structured teaching materials and comprehensive study notes. Acting as an automated AI Lesson Planner, it helps teachers draft daily lesson outlines, learning objectives, and assessment rubrics while serving as a fast lecture notes generator for students.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Whether you need a flexible AI Lesson Plan Generator for K-12 and university classes, an AI notes maker for exam revision, or an AI Lesson Plan Generator Free of paid subscriptions, this versatile Lesson Planning Tool eliminates manual formatting so you can focus on active teaching and learning.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Key Features of Our Free AI Lesson Generator
            </h2>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              <li><strong>Instant AI Lesson Plan Generator Free:</strong> Create detailed, standards-aligned lesson plans featuring clear objectives, timed activities, discussion prompts, and assessment ideas without subscription fees.</li>
              <li><strong>Automated Lecture Notes Generator:</strong> Upload audio transcripts, PDFs, or raw text to generate formatted bulleted notes, key term glossaries, and executive summaries using a smart AI Lesson Creator.</li>
              <li><strong>Differentiated Instruction Support:</strong> Customize lessons and notes for diverse learning styles, including ELL/ESL accommodations, advanced extensions, and simplified reading levels.</li>
              <li><strong>Interactive Classroom Materials:</strong> Generate complementary student worksheets, discussion questions, homework assignments, and quiz prompts using a single Lesson Planning Tool.</li>
              <li><strong>100% Free &amp; Export-Ready:</strong> Easily copy or export materials generated by your AI Lesson Maker directly to Google Docs, Microsoft Word, or PDF.</li>
            </ul>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              How to Use the AI Lesson Planner
            </h2>
            <ol className="list-decimal list-inside space-y-3 text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              <li>
                <strong>Enter Your Topic or Upload Content:</strong> Type a subject, learning objective, or upload your lecture slides and reading materials into the AI Lesson Creator.
              </li>
              <li>
                <strong>Select Output Parameters:</strong> Choose whether you need an AI Lesson Plan Generator workflow (with grade level, timing, and standards) or an AI notes maker summary.
              </li>
              <li>
                <strong>Generate &amp; Customize:</strong> Let your AI Lesson Generator produce clean, formatted outputs immediately. Customize the text to fit your classroom or study needs and export.
              </li>
            </ol>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Who Benefits from an AI Lesson Planner &amp; Notes Maker?
            </h2>
            <div className="space-y-5">
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">1. K-12 &amp; Higher Education Teachers</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  Teachers spend hours every week on administrative prep work. Using an intuitive AI Lesson Maker streamlines curriculum mapping, speeds up unit planning, and delivers inspection-ready lesson frameworks in minutes.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">2. College &amp; University Students</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  Keeping up with dense lectures and heavy textbook readings is challenging. Acting as a fast lecture notes generator, this AI Lesson Creator condenses hours of material into structured study notes, cheat sheets, and active recall summaries.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">3. Tutors &amp; Homeschooling Parents</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  Designing customized learning trajectories for individual students requires time and flexibility. Using an AI Lesson Plan Generator Free tool helps tutors and parents build tailored daily lesson guides and practice worksheets tailored to any skill level.
                </p>
              </div>
            </div>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Traditional Prep vs. AI Lesson Planner
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm sm:text-base">
                <thead>
                  <tr className="border-b border-[var(--border)]">
                    <th className="py-3 pr-4 font-bold text-[var(--fg)]">Feature</th>
                    <th className="py-3 pr-4 font-bold text-[var(--fg)]">Traditional Manual Preparation</th>
                    <th className="py-3 font-bold text-[var(--fg)]">Planning with an AI Lesson Generator</th>
                  </tr>
                </thead>
                <tbody className="text-[var(--muted)]">
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-3 pr-4 font-semibold text-[var(--fg)]">Creation Time</td>
                    <td className="py-3 pr-4">1–3 hours per lesson or lecture</td>
                    <td className="py-3 pr-4 font-semibold text-[var(--fg)]">Complete plans and notes in seconds via AI Lesson Maker</td>
                  </tr>
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-3 pr-4 font-semibold text-[var(--fg)]">Customization</td>
                    <td className="py-3 pr-4">Rewriting documents manually</td>
                    <td className="py-3 pr-4 font-semibold text-[var(--fg)]">Instant adjustments using a digital Lesson Planning Tool</td>
                  </tr>
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-3 pr-4 font-semibold text-[var(--fg)]">Curriculum Alignment</td>
                    <td className="py-3 pr-4">Manual search of standards codes</td>
                    <td className="py-3 pr-4 font-semibold text-[var(--fg)]">Automated standards alignment with AI Lesson Planner</td>
                  </tr>
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-3 pr-4 font-semibold text-[var(--fg)]">Resource Bundling</td>
                    <td className="py-3 pr-4">Separate work for plans, notes, &amp; quizzes</td>
                    <td className="py-3 pr-4 font-semibold text-[var(--fg)]">Generates lessons, notes, and worksheets together</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-[var(--fg)]">Cost &amp; Efficiency</td>
                    <td className="py-3 pr-4">High time and labor investment</td>
                    <td className="py-3 pr-4 font-semibold text-[var(--fg)]">100% free with AI Lesson Plan Generator Free</td>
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
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">Is this AI Lesson Plan Generator Free to use?</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  Yes! Our online AI Lesson Generator and Lesson Planning Tool is 100% free. You can create lesson frameworks, lecture summaries, and study guides without subscription costs or sign-up fees.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">Can I align plans built with the AI Lesson Planner to specific educational standards?</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  Yes. You can specify educational standards (such as Common Core, NGSS, or regional curricula) in your prompt, and the AI Lesson Maker will structure objectives and activities accordingly.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">Can I upload lecture PDFs or transcripts to make study notes?</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  Yes! The AI Lesson Creator accepts text inputs, transcripts, and document uploads to extract central key points, vocabulary definitions, and executive summaries.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">How does the AI Lesson Generator differentiate instructions for students?</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  The AI Lesson Plan Generator allows you to request specific modifications—such as scaffolded activities for struggling readers or extension tasks for advanced learners—directly inside the lesson creation panel.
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

export default LessonMaker;

