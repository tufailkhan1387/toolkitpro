import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RelatedTools from './RelatedTools';
import { apiUrl } from '../lib/api';


const SpellingCoach = () => {
  const [word, setWord] = useState('');
  const [action, setAction] = useState('check');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  // Set meta tags
  useEffect(() => {
    document.title = 'Spelling Checker: Fix Mistakes Fast';
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 'Use a spelling checker to catch errors, improve clarity, and write confidently in seconds.');
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = 'Use a spelling checker to catch errors, improve clarity, and write confidently in seconds.';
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

  const actions = [
    { value: 'check', label: 'Check Spelling' },
    { value: 'flashcard', label: 'Create Flashcard' }
  ];

  const handleProcess = async () => {
    if (!word.trim()) {
      setError('Please enter a word.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch(apiUrl('//ai/kids-spelling'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ word, action })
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
      <div className="bg-gradient-to-r from-[#f093fb] to-[#f5576c] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <div className="text-5xl sm:text-6xl mb-4">📝</div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-3">
          AI Spelling & Vocabulary
        </h1>

      </div>

      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
          <h2 className="text-xl sm:text-2xl font-bold mb-6 text-[var(--fg)]">Spelling Helper</h2>

          <div className="mb-6">
            <label htmlFor="word" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
              Enter a word:
            </label>
            <input
              type="text"
              id="word"
              value={word}
              onChange={(e) => setWord(e.target.value)}
              placeholder="e.g., beautiful, elephant, adventure"
              className="w-full px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#f5576c] transition-colors"
            />
          </div>

          <div className="mb-6">
            <label htmlFor="action" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
              Action:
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

          <button
            onClick={handleProcess}
            disabled={isLoading}
            className="w-full px-6 py-4 bg-gradient-to-r from-[#f093fb] to-[#f5576c] text-white rounded-xl text-base sm:text-lg font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#f5576c]/30 disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none"
          >
            {isLoading ? 'Processing...' : '📝 Check Word'}
          </button>

          {error && (
            <div className="mt-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl">
              <p className="text-red-600 dark:text-red-400 text-sm sm:text-base">{error}</p>
            </div>
          )}

          {result && (
            <div className="mt-8 space-y-4">
              {result.correct !== undefined && (
                <div className={`p-4 rounded-xl ${result.correct ? 'bg-green-100 dark:bg-green-900/20' : 'bg-yellow-100 dark:bg-yellow-900/20'}`}>
                  <p className={`font-bold text-lg ${result.correct ? 'text-green-800 dark:text-green-400' : 'text-yellow-800 dark:text-yellow-400'}`}>
                    {result.correct ? '✅ Correct Spelling!' : '❌ Incorrect Spelling'}
                  </p>
                  {!result.correct && result.correctSpelling && (
                    <p className="mt-2 text-[var(--fg)]">Correct spelling: <strong>{result.correctSpelling}</strong></p>
                  )}
                </div>
              )}

              {result.phonetic && (
                <div className="bg-gradient-to-r from-[#ffeaa7] to-[#fdcb6e] border border-[var(--border)] rounded-xl p-4">
                  <p className="font-semibold mb-1 text-[var(--fg)]">Pronunciation:</p>
                  <p className="text-[var(--fg)]">{result.phonetic}</p>
                </div>
              )}

              {result.meaning && (
                <div className="bg-gradient-to-r from-[#ffeaa7] to-[#fdcb6e] border border-[var(--border)] rounded-xl p-4">
                  <p className="font-semibold mb-1 text-[var(--fg)]">Meaning:</p>
                  <p className="text-[var(--fg)]">{result.meaning}</p>
                </div>
              )}

              {result.example && (
                <div className="bg-gradient-to-r from-[#ffeaa7] to-[#fdcb6e] border border-[var(--border)] rounded-xl p-4">
                  <p className="font-semibold mb-1 text-[var(--fg)]">Example:</p>
                  <p className="text-[var(--fg)]">{result.example}</p>
                </div>
              )}

              {result.suggestion && (
                <div className="bg-[var(--accent-soft)] border border-[var(--border)] rounded-xl p-4">
                  <p className="font-semibold mb-1 text-[var(--fg)]">💡 Suggestion:</p>
                  <p className="text-[var(--fg)]">{result.suggestion}</p>
                </div>
              )}
            </div>
          )}

          <div className="mt-8 pt-6 border-t border-[var(--border)]">
            <p className="text-xs sm:text-sm text-[var(--muted)] text-center">
              AI responses are generated and may contain errors. Please verify independently.
            </p>
          </div>
        </div>
        <div className='mt-12'>
          {/* Related Tools */}
          <RelatedTools currentToolHref="/spelling-coach" />
        </div>
        {/* Content Sections */}
        <div className="mt-12 space-y-8">
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              AI Spelling: Your Smart Spelling Assistant
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Struggling with spelling mistakes while writing emails, essays, or social media posts? AI Spelling tools can help you write perfectly every time. By using artificial intelligence, these tools instantly detect errors, act as a spelling checker, and even improve your overall writing style.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              How AI Spelling Tools Work
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              AI spelling assistants analyze your text in real-time. They not only correct misspelled words but also act as a vocabulary builder by suggesting new words and meanings. Whether you want to enhance your word learning or improve writing accuracy, these tools provide instant guidance.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Key Benefits of AI Spelling
            </h2>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              <li><strong>Instant Corrections:</strong> Get suggestions as you type, avoiding embarrassing mistakes with a smart spelling checker.</li>
              <li><strong>Contextual Understanding:</strong> Advanced AI understands context, so corrections are accurate and help with spelling practice.</li>
              <li><strong>Enhanced Vocabulary:</strong> Learn new words and improve your vocab practice while writing.</li>
            </ul>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Using AI spelling tools is like having a personal writing coach. They are accessible online, easy to use, and compatible with most devices. With AI-powered spelling assistants, you can focus on your ideas while the tool ensures your writing is flawless and helps with continuous word learning.
            </p>
          </section>
        </div>
      </div>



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

export default SpellingCoach;

