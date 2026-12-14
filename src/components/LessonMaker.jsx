import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RelatedTools from './RelatedTools';
import { useToolFaqs } from '../hooks/useToolFaqs';

// Shown unless the FAQs are edited in the admin panel (Admin → FAQs).
const DEFAULT_FAQS = [
  { q: 'Is this AI Lesson Plan Generator Free to use?', a: 'Yes! Our online AI Lesson Generator and Lesson Planning Tool is 100% free. You can create lesson frameworks, lecture summaries, and study guides without subscription costs or sign-up fees.' },
  { q: 'Can I align plans built with the AI Lesson Planner to specific educational standards?', a: 'Yes. You can specify educational standards (such as Common Core, NGSS, or regional curricula) in your prompt, and the AI Lesson Maker will structure objectives and activities accordingly.' },
  { q: 'Can I upload lecture PDFs or transcripts to make study notes?', a: 'Yes! The AI Lesson Creator accepts text inputs, transcripts, and document uploads to extract central key points, vocabulary definitions, and executive summaries.' },
  { q: 'How does the AI Lesson Generator differentiate instructions for students?', a: 'The AI Lesson Plan Generator allows you to request specific modifications—such as scaffolded activities for struggling readers or extension tasks for advanced learners—directly inside the lesson creation panel.' }
];

const API_BASE_URL = '';

const LessonMaker = () => {
  const faqs = useToolFaqs('/lesson-maker', DEFAULT_FAQS);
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
    document.title = 'AI Lesson Maker – Create Engaging Lesson Plans with AI';
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 'Create structured lesson plans in minutes with AI Lesson Maker. Generate engaging lessons, learning objectives, activities, and teaching materials for any subject or grade level.');
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = 'Create structured lesson plans in minutes with AI Lesson Maker. Generate engaging lessons, learning objectives, activities, and teaching materials for any subject or grade level.';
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
      const res = await fetch(`${API_BASE_URL}/api/ai/lesson-maker`, {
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
          Free AI Lesson and Notes Maker — Generate Lesson Plans &amp; Study Notes Instantly
        </h1>
        <p className="max-w-3xl mx-auto text-base sm:text-lg text-white/90 leading-relaxed">
          Create standards-aligned lesson plans and organized lecture notes in seconds — free and browser-based.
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
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">
              Key Features of Our Free AI Lesson Generator
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { title: 'Instant AI Lesson Plan Generator Free', desc: 'Create detailed, standards-aligned lesson plans featuring clear objectives, timed activities, discussion prompts, and assessment ideas without subscription fees.' },
                { title: 'Automated Lecture Notes Generator', desc: 'Upload audio transcripts, PDFs, or raw text to generate formatted bulleted notes, key term glossaries, and executive summaries using a smart AI Lesson Creator.' },
                { title: 'Differentiated Instruction Support', desc: 'Customize lessons and notes for diverse learning styles, including ELL/ESL accommodations, advanced extensions, and simplified reading levels.' },
                { title: 'Interactive Classroom Materials', desc: 'Generate complementary student worksheets, discussion questions, homework assignments, and quiz prompts using a single Lesson Planning Tool.' },
                { title: '100% Free & Export-Ready', desc: 'Easily copy or export materials generated by your AI Lesson Maker directly to Google Docs, Microsoft Word, or PDF.' }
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
              How to Use the AI Lesson Planner
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-8">
              {[
                { step: '1', title: 'Enter Your Topic or Upload Content', desc: 'Type a subject, learning objective, or upload your lecture slides and reading materials into the AI Lesson Creator.' },
                { step: '2', title: 'Select Output Parameters', desc: 'Choose whether you need an AI Lesson Plan Generator workflow (with grade level, timing, and standards) or an AI notes maker summary.' },
                { step: '3', title: 'Generate & Customize', desc: 'Let your AI Lesson Generator produce clean, formatted outputs immediately. Customize the text to fit your classroom or study needs and export.' }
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
              Who Benefits from an AI Lesson Planner &amp; Notes Maker?
            </h2>
            <div className="space-y-6">
              {[
                { title: '1. K-12 & Higher Education Teachers', desc: 'Teachers spend hours every week on administrative prep work. Using an intuitive AI Lesson Maker streamlines curriculum mapping, speeds up unit planning, and delivers inspection-ready lesson frameworks in minutes.' },
                { title: '2. College & University Students', desc: 'Keeping up with dense lectures and heavy textbook readings is challenging. Acting as a fast lecture notes generator, this AI Lesson Creator condenses hours of material into structured study notes, cheat sheets, and active recall summaries.' },
                { title: '3. Tutors & Homeschooling Parents', desc: 'Designing customized learning trajectories for individual students requires time and flexibility. Using an AI Lesson Plan Generator Free tool helps tutors and parents build tailored daily lesson guides and practice worksheets tailored to any skill level.' }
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
              Traditional Prep vs. AI Lesson Planner
            </h2>
            <div className="overflow-x-auto rounded-xl border border-[var(--border)]">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead>
                  <tr className="bg-[var(--bg)] text-[var(--fg)]">
                    <th className="py-4 px-4 sm:px-6 font-bold border-b border-[var(--border)]">Feature</th>
                    <th className="py-4 px-4 sm:px-6 font-bold border-b border-[var(--border)]">Traditional Manual Preparation</th>
                    <th className="py-4 px-4 sm:px-6 font-bold border-b border-[var(--border)]">Planning with an AI Lesson Generator</th>
                  </tr>
                </thead>
                <tbody className="text-[var(--fg)]">
                  {[
                    ['Creation Time', '1–3 hours per lesson or lecture', 'Complete plans and notes in seconds via AI Lesson Maker'],
                    ['Customization', 'Rewriting documents manually', 'Instant adjustments using a digital Lesson Planning Tool'],
                    ['Curriculum Alignment', 'Manual search of standards codes', 'Automated standards alignment with AI Lesson Planner'],
                    ['Resource Bundling', 'Separate work for plans, notes, & quizzes', 'Generates lessons, notes, and worksheets together'],
                    ['Cost & Efficiency', 'High time and labor investment', '100% free with AI Lesson Plan Generator Free']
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

export default LessonMaker;

