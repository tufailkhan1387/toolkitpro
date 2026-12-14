import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RelatedTools from './RelatedTools';
import { apiUrl } from '../lib/api';


const ReadingBuddy = () => {
  const [text, setText] = useState('');
  const [action, setAction] = useState('explain');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const actions = [
    { value: 'explain', label: 'Explain Words' },
    { value: 'quiz', label: 'Create Quiz' }
  ];

  // Set meta tags
  useEffect(() => {
    document.title = 'AI Reading Buddy: Interactive Reading Companion & Comprehension Assistant';
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 'Enhance literacy skills and reading comprehension with an AI Reading Buddy. Discover how real-time guidance, vocabulary support, and interactive quizzes build confident readers.');
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = 'Enhance literacy skills and reading comprehension with an AI Reading Buddy. Discover how real-time guidance, vocabulary support, and interactive quizzes build confident readers.';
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
    if (!text.trim()) {
      setError('Please enter some text.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch(apiUrl('//ai/kids-reading'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, action })
      });

      if (res.ok) {
        const data = await res.json();
        setResult(data);
      } else {
        const errorData = await res.json().catch(() => ({ error: 'Unknown error' }));
        setError(errorData.details || errorData.error || 'Failed to process.');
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
      <div className="bg-gradient-to-r from-[#f093fb] to-[#f5576c] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <div className="text-5xl sm:text-6xl mb-4">📖</div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-3">
          AI Reading Buddy
        </h1>

      </div>

      {/* Main Container */}
      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
          <h2 className="text-xl sm:text-2xl font-bold mb-6 text-[var(--fg)]">
            Enter Your Story
          </h2>

          {/* Text Input */}
          <div className="mb-6">
            <label htmlFor="text" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
              Paste your story or text:
            </label>
            <textarea
              id="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste your story here..."
              className="w-full min-h-[200px] px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base resize-y focus:outline-none focus:border-[#f5576c] transition-colors"
            />
          </div>

          {/* Action Selection */}
          <div className="mb-6">
            <label htmlFor="action" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
              What would you like to do?
            </label>
            <select
              id="action"
              value={action}
              onChange={(e) => setAction(e.target.value)}
              className="w-full px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#f5576c] transition-colors"
            >
              {actions.map((act) => (
                <option key={act.value} value={act.value}>
                  {act.label}
                </option>
              ))}
            </select>
          </div>

          {/* Analyze Button */}
          <button
            onClick={handleAnalyze}
            disabled={isLoading}
            className="w-full px-6 py-4 bg-gradient-to-r from-[#f093fb] to-[#f5576c] text-white rounded-xl text-base sm:text-lg font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#f5576c]/30 disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none"
          >
            {isLoading ? 'Processing...' : '📖 Analyze Text'}
          </button>

          {/* Error Display */}
          {error && (
            <div className="mt-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl">
              <p className="text-red-600 dark:text-red-400 text-sm sm:text-base">{error}</p>
            </div>
          )}

          {/* Results Display */}
          {result && (
            <div className="mt-8">
              {result.explanations && (
                <div>
                  <h3 className="text-lg font-semibold mb-3 text-[#f5576c]">Word Explanations:</h3>
                  <div className="bg-gradient-to-r from-[#ffeaa7] to-[#fdcb6e] border border-[var(--border)] rounded-xl p-4 sm:p-6">
                    <p className="text-[var(--fg)] text-sm sm:text-base whitespace-pre-wrap leading-relaxed">
                      {result.explanations}
                    </p>
                  </div>
                </div>
              )}

              {result.quiz && (
                <div>
                  <h3 className="text-lg font-semibold mb-3 text-[#f5576c]">Fun Quiz:</h3>
                  <div className="bg-gradient-to-r from-[#ffeaa7] to-[#fdcb6e] border border-[var(--border)] rounded-xl p-4 sm:p-6">
                    <p className="text-[var(--fg)] text-sm sm:text-base whitespace-pre-wrap leading-relaxed">
                      {result.quiz}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Disclaimer */}
          <div className="mt-8 pt-6 border-t border-[var(--border)]">
            <p className="text-xs sm:text-sm text-[var(--muted)] text-center">
              AI responses are generated and may contain errors. Please verify independently.
            </p>
          </div>
        </div>
        <div className='mt-12'>
          {/* Related Tools */}
          <RelatedTools currentToolHref="/reading-buddy" />
        </div>
        {/* Content Sections */}
        <div className="mt-12 space-y-8">
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Build Reading Confidence and Deepen Comprehension: How an AI Reading Buddy Transforms the Reading Experience
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Reading is the gateway to all learning, yet mastering text comprehension, vocabulary, and active engagement can often feel overwhelming. Whether it's a student tackling academic textbooks, a young reader developing foundational literacy, a non-native speaker mastering a new language, or an avid reader navigating dense non-fiction, having personalized support makes all the difference. Using a dedicated AI reading tool like an AI Reading Buddy transforms reading from a passive chore into an interactive, engaging dialogue. By leveraging Natural Language Processing (NLP) and adaptive learning algorithms, an AI reading assistant acts as a 24/7 personal tutor—guiding readers before, during, and after they read to ensure maximum comprehension and retentiveness.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              What Is an AI Reading Buddy?
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              An AI Reading Buddy is an intelligent, conversational learning assistant designed to support readers across every stage of the reading process. Acting as both a comprehensive reading assistant and an engaging AI story assistant, it adaptively serves as an online reading buddy for learners of all ages. Unlike standard reading apps or static text-to-speech tools, an AI reading partner actively interacts with the reader. It asks thought-provoking questions, serves as an instant word explainer by offering contextual vocabulary definitions, provides real-time explanations, and adapts its scaffolding to match the reader's proficiency level.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              How It Works in 4 Simple Steps
            </h2>
            <ol className="list-decimal list-inside space-y-3 text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              <li><strong>Select or Upload Your Material:</strong> Choose a book, chapter, academic article, or text passage, or scan/upload your document directly into the tool.</li>
              <li><strong>Set Your Reading Goals &amp; Level:</strong> Customize the assistant's tone, difficulty level, and primary focus—such as vocabulary building, deep analysis, or read-aloud practice.</li>
              <li><strong>Engage in Real-Time Reading:</strong> As you read, activate your reading helper to ask questions, clarify confusing passages, or hear words pronounced in context.</li>
              <li><strong>Reflect &amp; Assess:</strong> Conclude your session with automated recaps, interactive comprehension quizzes, and custom flashcards based on missed vocabulary.</li>
            </ol>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Key Features of an AI Reading Buddy
            </h2>
            <ul className="list-disc list-inside space-y-3 text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              <li><strong>3-Stage Reading Support:</strong> Guides readers through before-reading prep (predictions &amp; context), during-reading checks (clarification &amp; vocabulary), and after-reading reflection (summaries &amp; quizzes).</li>
              <li><strong>In-Context Vocabulary Assistant:</strong> Click or highlight any unfamiliar word to receive instant, age-appropriate definitions, synonyms, and contextual examples with the built-in word explainer.</li>
              <li><strong>Adaptive Scaffolding:</strong> Dynamically adjusts prompt complexity and hint depth depending on the reader's performance and confidence level.</li>
              <li><strong>Read-Aloud &amp; Fluency Tracking:</strong> Speech-recognition capabilities monitor pronunciation, reading speed, and fluency, providing real-time feedback.</li>
              <li><strong>Personalized Progress Recaps:</strong> Tracks vocabulary growth, comprehension trends, and session history to build steady habits and long-term retention.</li>
            </ul>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">
              Who Benefits from an AI Reading Buddy?
            </h2>
            <div className="overflow-x-auto rounded-xl border border-[var(--border)]">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead>
                  <tr className="bg-[var(--bg)] text-[var(--fg)]">
                    <th className="py-4 px-4 sm:px-6 font-bold border-b border-[var(--border)]">User Group</th>
                    <th className="py-4 px-4 sm:px-6 font-bold border-b border-[var(--border)]">Primary Benefit</th>
                  </tr>
                </thead>
                <tbody className="text-[var(--fg)]">
                  {[
                    ['K–12 Students & Young Readers', 'Builds early literacy skills, reading fluency, and independent reading habits through fun, interactive feedback with an online reading buddy.'],
                    ['Language Learners (ESL/EFL)', 'Provides contextual vocabulary explanations, pronunciation guidance, and stress-free conversational practice using a supportive AI reading assistant.'],
                    ['Students with Dyslexia & Neurodivergent Learners', 'Offers customizable text pacing, step-by-step scaffolding, and interactive engagement as a gentle reading helper to reduce reading fatigue.'],
                    ['Parents & Educators', 'Delivers detailed insight reports, automated comprehension quizzes, and progress analytics without requiring constant supervision.'],
                    ['Lifelong Learners & Researchers', 'Accelerates non-fiction reading comprehension using an advanced AI reading tool, helping break down dense topics and complex arguments effortlessly.']
                  ].map((row, i) => (
                    <tr key={i} className="border-b border-[var(--border)] hover:bg-[var(--accent-soft)] transition-colors">
                      <td className="py-3 px-4 sm:px-6 font-semibold text-sm sm:text-base">{row[0]}</td>
                      <td className="py-3 px-4 sm:px-6 opacity-80 text-sm sm:text-base">{row[1]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Elevate Literacy and Unlock Potential Today
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Reading comprehension isn't just about sounding out words on a page—it's about understanding, connecting, and retaining ideas. An AI Reading Buddy removes the frustration from challenging texts, turning reading into a supportive, interactive conversation that builds confidence and inspires a lifelong love of learning.
            </p>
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

export default ReadingBuddy;

