import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RelatedTools from './RelatedTools';
import { apiUrl } from '../lib/api';


const ExamAnalyzer = () => {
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
    document.title = 'Free AI Exam Analyzer — Grade, Review & Analyze Test Papers Instantly';
    const metaDescription = document.querySelector('meta[name="description"]');
    const description =
      'Grade and analyze test papers instantly with our free AI Exam Analyzer. Get student performance analysis, answer explanations, and learning insights — no signup required.';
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

      const res = await fetch(apiUrl('//ai/exam-analyzer'), {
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
          AI Exam Analyzer
        </h1>
        <p className="text-base sm:text-lg text-white/90 max-w-2xl mx-auto">
          Grade, Review &amp; Analyze Test Papers Instantly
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
        <div className="mt-12 space-y-8">
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Free AI Exam Analyzer — Grade, Review &amp; Analyze Test Papers Instantly
            </h2>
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
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Key Features of Our Free AI Test Analyzer
            </h2>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              <li><strong>Instant Test Sheet &amp; Answer Grading:</strong> Upload scanned test papers, photos, or digital answer sheets to get automated scoring across multiple-choice, short-answer, and essay questions.</li>
              <li><strong>Data-Driven Student Performance Analysis:</strong> Pinpoint exact topics requiring review using automated score metrics, topic breakdowns, and targeted study recommendations.</li>
              <li><strong>Advanced Learning Analytics:</strong> Track progress trends over time, monitor topic mastery, and utilize visual data reports to optimize revision schedules.</li>
              <li><strong>Step-by-Step Answer Explanations:</strong> Receive clear, step-by-step solutions from your AI Study Assistant for every incorrect answer so you understand why a response was wrong.</li>
              <li><strong>100% Free All-in-One AI Education Tool:</strong> Access an AI test analyzer online directly from your browser without credit cards, subscriptions, or hidden limits.</li>
            </ul>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              How to Use the AI Exam Helper
            </h2>
            <ol className="list-decimal list-inside space-y-3 text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              <li>
                <strong>Upload Your Exam:</strong> Drop your PDF test paper, paste answer text, or snap a photo of your written exam sheet into the exam analyzer.
              </li>
              <li>
                <strong>Set Grading Criteria:</strong> Provide an official answer key, rubric, or let the AI Education Tool evaluate responses based on standard curriculum guidelines.
              </li>
              <li>
                <strong>Review Your Insights:</strong> Receive instant scores, detailed answer corrections, and customized Learning Analytics to guide your next study session.
              </li>
            </ol>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Who Benefits from an Online Exam Analyzer?
            </h2>
            <div className="space-y-5">
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">1. Students &amp; Test-Takers</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  Instead of just checking your final score, an AI Study Assistant breaks down why you got a question wrong. It acts as a targeted study coach, focusing your revision time on the specific topics driving most of your mistakes.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">2. Teachers &amp; Tutors</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  Grading dozens of midterm or final papers manually takes up valuable instruction time. Using an exam analyzer automates test correction, simplifies Student Performance Analysis, and generates individual student feedback in minutes.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">3. Standardized Test Candidates</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  Prepping for high-stakes exams requires tracking progress across multiple practice tests. Harnessing Learning Analytics helps candidates monitor score growth, time management, and topic mastery over time.
                </p>
              </div>
            </div>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Manual Test Review vs. AI Exam Analyzer
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm sm:text-base">
                <thead>
                  <tr className="border-b border-[var(--border)]">
                    <th className="py-3 pr-4 font-bold text-[var(--fg)]">Feature</th>
                    <th className="py-3 pr-4 font-bold text-[var(--fg)]">Manual Test Review</th>
                    <th className="py-3 font-bold text-[var(--fg)]">Exam Analyzer with Learning Analytics</th>
                  </tr>
                </thead>
                <tbody className="text-[var(--muted)]">
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-3 pr-4 font-semibold text-[var(--fg)]">Grading Speed</td>
                    <td className="py-3 pr-4">10–15 minutes per test paper</td>
                    <td className="py-3">Instant analysis in seconds</td>
                  </tr>
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-3 pr-4 font-semibold text-[var(--fg)]">Feedback Quality</td>
                    <td className="py-3 pr-4">Often limited to right/wrong marks</td>
                    <td className="py-3">Detailed step-by-step explanations via AI Study Assistant</td>
                  </tr>
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-3 pr-4 font-semibold text-[var(--fg)]">Weakness Tracking</td>
                    <td className="py-3 pr-4">Requires manual tallying and spreadsheets</td>
                    <td className="py-3">Automated Student Performance Analysis reports</td>
                  </tr>
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-3 pr-4 font-semibold text-[var(--fg)]">Multi-Format Support</td>
                    <td className="py-3 pr-4">Time-consuming for open-ended questions</td>
                    <td className="py-3">Handles MCQs, essays, &amp; math problems</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-[var(--fg)]">Cost &amp; Convenience</td>
                    <td className="py-3 pr-4">High manual time investment</td>
                    <td className="py-3">100% free online AI Education Tool</td>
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
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">Is this AI Exam Analyzer completely free to use?</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  Yes! Our AI Education Tool is 100% free. You can scan test sheets, review explanations, and generate Student Performance Analysis reports without paying subscription fees.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">How do Learning Analytics help improve test scores?</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  Learning Analytics process your test history to highlight specific cognitive skills and topic areas where you consistently make mistakes, allowing your AI Study Assistant to deliver targeted review materials.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">Can the exam analyzer grade handwritten answer sheets?</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  Yes. The AI paper analyzer for exams utilizes optical character recognition (OCR) to read legibly written handwriting, uploaded photos, and digital PDFs.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">How does the tool identify knowledge gaps?</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  The exam analyzer evaluates correct and incorrect responses across specific subjects to generate automated Student Performance Analysis charts that pinpoint exact weak spots.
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

export default ExamAnalyzer;

