import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RelatedTools from './RelatedTools';
import { useToolFaqs } from '../hooks/useToolFaqs';

// Shown unless the FAQs are edited in the admin panel (Admin → FAQs).
const DEFAULT_FAQS = [
  { q: 'Is this AI Exam Analyzer completely free to use?', a: 'Yes! Our AI Education Tool is 100% free. You can scan test sheets, review explanations, and generate Student Performance Analysis reports without paying subscription fees.' },
  { q: 'How do Learning Analytics help improve test scores?', a: 'Learning Analytics process your test history to highlight specific cognitive skills and topic areas where you consistently make mistakes, allowing your AI Study Assistant to deliver targeted review materials.' },
  { q: 'Can the exam analyzer grade handwritten answer sheets?', a: 'Yes. The AI paper analyzer for exams utilizes optical character recognition (OCR) to read legibly written handwriting, uploaded photos, and digital PDFs.' },
  { q: 'How does the tool identify knowledge gaps?', a: 'The exam analyzer evaluates correct and incorrect responses across specific subjects to generate automated Student Performance Analysis charts that pinpoint exact weak spots.' }
];

const API_BASE_URL = '';

const ExamAnalyzer = () => {
  const faqs = useToolFaqs('/exam-analyzer', DEFAULT_FAQS);
  const [file, setFile] = useState(null);
  const [type, setType] = useState('olevel');
  const [subject, setSubject] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  const examTypes = [
    { value: 'olevel', label: 'O-Level' },
    { value: 'alevel', label: 'A-Level' },
    { value: 'general', label: 'General' }
  ];

  // Set meta tags
  useEffect(() => {
    document.title = 'AI Exam Analyzer – Analyze Exam Performance with AI';
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 'Use AI Exam Analyzer to evaluate exam results, identify strengths and weaknesses, and receive personalized insights to improve your performance and study strategy.');
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = 'Use AI Exam Analyzer to evaluate exam results, identify strengths and weaknesses, and receive personalized insights to improve your performance and study strategy.';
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

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleAnalyze = async () => {
    if (!file) {
      setError('Please upload an exam file.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('type', type);
      formData.append('subject', subject.trim() || 'General');

      const res = await fetch(`${API_BASE_URL}/api/ai/exam-analyzer`, {
        method: 'POST',
        body: formData
      });

      if (res.ok) {
        const data = await res.json();
        setResult(data);
      } else {
        const errorData = await res.json().catch(() => ({ error: 'Unknown error' }));
        setError(errorData.details || errorData.error || 'Failed to analyze exam.');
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
        <div className="text-5xl sm:text-6xl mb-4">📊</div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-3">
          Free AI Exam Analyzer — Grade, Review &amp; Analyze Test Papers Instantly
        </h1>
        <p className="max-w-3xl mx-auto text-base sm:text-lg text-white/90 leading-relaxed">
          Scan exam sheets, grade answers, and get student performance insights in seconds.
        </p>
      </div>

      {/* Main Container */}
      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
          <h2 className="text-xl sm:text-2xl font-bold mb-6 text-[var(--fg)]">
            Analyze Exam
          </h2>

          {/* File Upload */}
          <div className="mb-6">
            <label htmlFor="file" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
              Upload your exam (past paper, practice test, or mock exam):
            </label>
            <input
              ref={fileInputRef}
              type="file"
              id="file"
              accept=".pdf,.txt,.doc,.docx"
              onChange={handleFileChange}
              className="w-full px-4 py-2 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#ec4899] transition-colors"
            />
            {file && (
              <p className="mt-2 text-sm text-[var(--muted)]">Selected: {file.name}</p>
            )}
          </div>

          {/* Exam Type */}
          <div className="mb-6">
            <label htmlFor="type" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
              Exam Type:
            </label>
            <select
              id="type"
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#ec4899] transition-colors"
            >
              {examTypes.map((et) => (
                <option key={et.value} value={et.value}>
                  {et.label}
                </option>
              ))}
            </select>
          </div>

          {/* Subject */}
          <div className="mb-6">
            <label htmlFor="subject" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
              Subject:
            </label>
            <input
              type="text"
              id="subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g., Physics, Mathematics, Chemistry"
              className="w-full px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#ec4899] transition-colors"
            />
          </div>

          {/* Analyze Button */}
          <button
            onClick={handleAnalyze}
            disabled={isLoading}
            className="w-full px-6 py-4 bg-gradient-to-r from-[#ec4899] to-[#8b5cf6] text-white rounded-xl text-base sm:text-lg font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#ec4899]/30 disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none"
          >
            {isLoading ? 'Analyzing...' : '📊 Analyze Exam'}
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
              {result.topics && (
                <div>
                  <h3 className="text-lg font-semibold mb-3 text-[#ec4899]">Topic Breakdown:</h3>
                  <div className="bg-[#fdf2f8] dark:bg-[#831843]/20 border border-[var(--border)] rounded-xl p-4 sm:p-6">
                    <p className="text-[var(--fg)] text-sm sm:text-base whitespace-pre-wrap leading-relaxed">
                      {result.topics}
                    </p>
                  </div>
                </div>
              )}

              {result.difficulty && (
                <div>
                  <h3 className="text-lg font-semibold mb-3 text-[#ec4899]">Difficulty Assessment:</h3>
                  <div className="bg-[#fdf2f8] dark:bg-[#831843]/20 border border-[var(--border)] rounded-xl p-4 sm:p-6">
                    <p className="text-[var(--fg)] text-sm sm:text-base whitespace-pre-wrap leading-relaxed">
                      {result.difficulty}
                    </p>
                  </div>
                </div>
              )}

              {result.suggestions && (
                <div>
                  <h3 className="text-lg font-semibold mb-3 text-[#ec4899]">Improvement Suggestions:</h3>
                  <div className="bg-[#fdf2f8] dark:bg-[#831843]/20 border border-[var(--border)] rounded-xl p-4 sm:p-6">
                    <p className="text-[var(--fg)] text-sm sm:text-base whitespace-pre-wrap leading-relaxed">
                      {result.suggestions}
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
          <RelatedTools currentToolHref="/exam-analyzer" />
        </div>
        {/* Content Sections */}
        <div className="mt-16 space-y-8">
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Struggling to figure out where you lost points on a mock test, or spending hours grading stacks of student papers? The free AI Exam Analyzer is an intelligent AI Education Tool designed to scan exam sheets, grade answers, and perform comprehensive Student Performance Analysis in seconds. Powered by natural language processing and computer vision, this browser-based exam analyzer helps students study smarter and allows teachers to automate test evaluation effortlessly.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              What is an AI Exam Analyzer?
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              An AI Exam Analyzer is an automated educational platform that evaluates student answers, practice tests, and past papers. Acting as an intelligent AI Study Assistant, it identifies incorrect responses, explains core concepts behind missed questions, and leverages Learning Analytics to provide a clear breakdown of subject strengths and weaknesses.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Whether you are a student looking for an AI paper analyzer for exams to boost test scores, an applicant preparing for standardized tests, or an educator seeking an online exam analyzer, this platform provides actionable feedback to turn test mistakes into learning opportunities.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">
              Key Features of Our Free AI Test Analyzer
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { title: 'Instant Test Sheet & Answer Grading', desc: 'Upload scanned test papers, photos, or digital answer sheets to get automated scoring across multiple-choice, short-answer, and essay questions.' },
                { title: 'Data-Driven Student Performance Analysis', desc: 'Pinpoint exact topics requiring review using automated score metrics, topic breakdowns, and targeted study recommendations.' },
                { title: 'Advanced Learning Analytics', desc: 'Track progress trends over time, monitor topic mastery, and utilize visual data reports to optimize revision schedules.' },
                { title: 'Step-by-Step Answer Explanations', desc: 'Receive clear, step-by-step solutions from your AI Study Assistant for every incorrect answer so you understand why a response was wrong.' },
                { title: '100% Free All-in-One AI Education Tool', desc: 'Access an AI test analyzer online directly from your browser without credit cards, subscriptions, or hidden limits.' }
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
              How to Use the AI Exam Helper
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-8">
              {[
                { step: '1', title: 'Upload Your Exam', desc: 'Drop your PDF test paper, paste answer text, or snap a photo of your written exam sheet into the exam analyzer.' },
                { step: '2', title: 'Set Grading Criteria', desc: 'Provide an official answer key, rubric, or let the AI Education Tool evaluate responses based on standard curriculum guidelines.' },
                { step: '3', title: 'Review Your Insights', desc: 'Receive instant scores, detailed answer corrections, and customized Learning Analytics to guide your next study session.' }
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
              Who Benefits from an Online Exam Analyzer?
            </h2>
            <div className="space-y-6">
              {[
                { title: '1. Students & Test-Takers', desc: 'Instead of just checking your final score, an AI Study Assistant breaks down why you got a question wrong. It acts as a targeted study coach, focusing your revision time on the specific topics driving most of your mistakes.' },
                { title: '2. Teachers & Tutors', desc: 'Grading dozens of midterm or final papers manually takes up valuable instruction time. Using an exam analyzer automates test correction, simplifies Student Performance Analysis, and generates individual student feedback in minutes.' },
                { title: '3. Standardized Test Candidates', desc: 'Prepping for high-stakes exams requires tracking progress across multiple practice tests. Harnessing Learning Analytics helps candidates monitor score growth, time management, and topic mastery over time.' }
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
              Manual Test Review vs. AI Exam Analyzer
            </h2>
            <div className="overflow-x-auto rounded-xl border border-[var(--border)]">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead>
                  <tr className="bg-[var(--bg)] text-[var(--fg)]">
                    <th className="py-4 px-4 sm:px-6 font-bold border-b border-[var(--border)]">Feature</th>
                    <th className="py-4 px-4 sm:px-6 font-bold border-b border-[var(--border)]">Manual Test Review</th>
                    <th className="py-4 px-4 sm:px-6 font-bold border-b border-[var(--border)]">Exam Analyzer with Learning Analytics</th>
                  </tr>
                </thead>
                <tbody className="text-[var(--fg)]">
                  {[
                    ['Grading Speed', '10–15 minutes per test paper', 'Instant analysis in seconds'],
                    ['Feedback Quality', 'Often limited to right/wrong marks', 'Detailed step-by-step explanations via AI Study Assistant'],
                    ['Weakness Tracking', 'Requires manual tallying and spreadsheets', 'Automated Student Performance Analysis reports'],
                    ['Multi-Format Support', 'Time-consuming for open-ended questions', 'Handles MCQs, essays, & math problems'],
                    ['Cost & Convenience', 'High manual time investment', '100% free online AI Education Tool']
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

export default ExamAnalyzer;

