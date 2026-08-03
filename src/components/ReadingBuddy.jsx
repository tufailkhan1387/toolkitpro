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
    document.title = 'AI Reading Assistant: Read Faster, Understand Better';
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 'An AI reading assistant helps you understand content quickly, highlight key points, and save time while studying or researching.');
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = 'An AI reading assistant helps you understand content quickly, highlight key points, and save time while studying or researching.';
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
              Why Choose an AI Reading Tool?
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              An advanced AI reading tool combines the benefits of a reading helper and word explainer in one smart platform. It turns traditional reading into a guided experience, helping users read faster, understand better, and retain more information. This AI reading assistant is the perfect companion for modern, stress free learning.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Key Benefits of an Online Reading Buddy
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              As an online reading buddy, this AI reading assistant makes reading more interactive and engaging. It improves focus, boosts vocabulary, and enhances overall understanding. The reading assistant adapts to different learning levels, making it suitable for kids, students, and lifelong learners.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              How an AI Story Assistant Improves Reading Skills
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              An AI Story Assistant works as a reliable reading helper by breaking down complex stories and passages into simple, easy to understand insights. It highlights key ideas, explains difficult words, and supports smoother reading flow. With built in word explainer features, readers can learn new vocabulary without leaving the page.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              What Is an AI Reading Assistant?
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              An AI Reading Assistant is a powerful AI reading tool designed to help users understand text more easily. Acting as an online reading buddy, it supports readers with instant summaries, clear explanations, and context based help. This reading assistant is useful for students, teachers, and anyone who wants to improve reading comprehension.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              AI Reading Assistant for Smarter and Faster Learning
            </h2>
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

