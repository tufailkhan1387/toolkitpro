import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RelatedTools from './RelatedTools';

const API_BASE_URL = '';

const FlashcardBuilder = () => {
  const [content, setContent] = useState('');
  const [count, setCount] = useState(0);
  const [file, setFile] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  // Set meta tags
  useEffect(() => {
    document.title = 'AI Flashcards with Pictures | Fun Visual Learning';
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 'Create AI flashcards with pictures for vocabulary, kids, words, and more. Make flashcard learning fun, visual, and easier to remember.');
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = 'Create AI flashcards with pictures for vocabulary, kids, words, and more. Make flashcard learning fun, visual, and easier to remember.';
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

  const handleBuild = async () => {
    if (!content.trim() && !file) {
      setError('Please enter content or upload a file.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      let res;
      if (file) {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('count', count);

        res = await fetch(`${API_BASE_URL}/api/ai/flashcard-file`, {
          method: 'POST',
          body: formData
        });
      } else {
        res = await fetch(`${API_BASE_URL}/api/ai/flashcard`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ content, count: count || 0 })
        });
      }

      if (res.ok) {
        const data = await res.json();
        setResult(data);
      } else {
        const errorData = await res.json().catch(() => ({ error: 'Unknown error' }));
        setError(errorData.details || errorData.error || 'Failed to build flashcards.');
      }
    } catch (e) {
      setError(`Connection Error: ${e.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleExport = () => {
    if (result?.flashcards) {
      const text = result.flashcards.map((card, idx) =>
        `Card ${idx + 1}\nFront: ${card.front}\nBack: ${card.back}\n\n`
      ).join('');
      const blob = new Blob([text], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'flashcards.txt';
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-[#ec4899] to-[#8b5cf6] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <div className="text-5xl sm:text-6xl mb-4">📇</div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-3">
          Free AI Flashcard Builder — Convert Notes &amp; PDFs to AI Flashcards Instantly
        </h1>
        <p className="max-w-3xl mx-auto text-base sm:text-lg text-white/90 leading-relaxed">
          Turn lecture notes, PDFs, and textbooks into interactive study flashcards in seconds.
        </p>
      </div>

      {/* Main Container */}
      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
          <h2 className="text-xl sm:text-2xl font-bold mb-6 text-[var(--fg)]">
            Build Flashcards
          </h2>

          {/* Content Input */}
          <div className="mb-6">
            <label htmlFor="content" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
              Enter content (book chapter, notes, PDF text, or lecture slides):
            </label>
            <textarea
              id="content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Paste your content here. The AI will automatically create flashcards from it..."
              className="w-full min-h-[200px] px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base resize-y focus:outline-none focus:border-[#ec4899] transition-colors"
            />
          </div>

          {/* File Upload */}
          <div className="mb-6">
            <label htmlFor="file" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
              Or upload a file:
            </label>
            <input
              ref={fileInputRef}
              type="file"
              id="file"
              accept=".txt,.pdf"
              onChange={handleFileChange}
              className="w-full px-4 py-2 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#ec4899] transition-colors"
            />
            {file && (
              <p className="mt-2 text-sm text-[var(--muted)]">Selected: {file.name}</p>
            )}
          </div>

          {/* Count Input */}
          <div className="mb-6">
            <label htmlFor="count" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
              Number of Flashcards (0 = auto):
            </label>
            <input
              type="number"
              id="count"
              value={count}
              onChange={(e) => setCount(Math.max(0, Math.min(100, parseInt(e.target.value) || 0)))}
              min="0"
              max="100"
              className="w-full px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#ec4899] transition-colors"
            />
          </div>

          {/* Build Button */}
          <button
            onClick={handleBuild}
            disabled={isLoading}
            className="w-full px-6 py-4 bg-gradient-to-r from-[#ec4899] to-[#8b5cf6] text-white rounded-xl text-base sm:text-lg font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#ec4899]/30 disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none"
          >
            {isLoading ? 'Building...' : '📇 Build Flashcards'}
          </button>

          {/* Error Display */}
          {error && (
            <div className="mt-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl">
              <p className="text-red-600 dark:text-red-400 text-sm sm:text-base">{error}</p>
            </div>
          )}

          {/* Results Display */}
          {result && result.flashcards && (
            <div className="mt-8 space-y-6">
              <div className="grid gap-4">
                {result.flashcards.map((card, idx) => (
                  <div key={idx} className="p-6 bg-[var(--card-bg)] border-2 border-[var(--border)] rounded-xl">
                    <div className="text-xs text-[var(--muted)] mb-2">Card {idx + 1}</div>
                    <div className="mb-4">
                      <strong className="text-[var(--fg)]">Front:</strong>
                      <div className="mt-2 p-4 bg-[#fdf2f8] dark:bg-[#831843]/20 border border-[var(--border)] rounded-xl">
                        <p className="text-[var(--fg)] text-sm sm:text-base">{card.front}</p>
                      </div>
                    </div>
                    <div>
                      <strong className="text-[var(--fg)]">Back:</strong>
                      <div className="mt-2 p-4 bg-[#fdf2f8] dark:bg-[#831843]/20 border border-[var(--border)] rounded-xl">
                        <p className="text-[var(--fg)] text-sm sm:text-base">{card.back}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Export Button */}
              <button
                onClick={handleExport}
                className="w-full px-6 py-3 bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)] rounded-xl text-base font-semibold cursor-pointer transition-all hover:bg-[var(--accent)] hover:text-white"
              >
                💾 Export Flashcards
              </button>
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
          <RelatedTools currentToolHref="/flashcard-builder" />
        </div>
        {/* Content Sections */}
        <div className="mt-12 space-y-8">
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Learn Faster With Visual, AI-Powered Flashcards
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Learn faster with visual, AI-powered flashcards that make studying more engaging and easier to remember. Create personalized AI flashcards with clear explanations and helpful pictures for better learning and recall.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Learn with Visual Flashcards
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              AI Flashcards with Pictures combines smart flashcard creation with visual learning to make studying easier and more memorable. Create picture flashcards with key terms, definitions, facts, and concepts to support better understanding.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Whether you are studying vocabulary, science, history, or new concepts, flashcard learning makes it easier to review important information. You can also create vocabulary flashcards, word flashcards, and engaging visual flashcards for different learning needs.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Create Flashcards in Seconds
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Enter a topic, question, lesson, or study material and let AI organize it into useful flashcards. Each card can include a question, answer, explanation, and picture to make learning more interactive.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Visual Learning Made Simple
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Pictures provide useful visual context and help connect new information with something learners can recognize. Fun flashcards can make practice more enjoyable while helping learners remember key concepts.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Study Any Subject
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Use AI flashcards for vocabulary, science, history, geography, mathematics, languages, and more. Kids flashcards can also help younger learners practice letters, words, numbers, animals, and basic concepts through simple visual learning.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Improve Memory and Recall
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Review important information with visual cues that make key concepts easier to remember. Combining words and pictures can make flashcard learning more engaging and useful for regular study sessions.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Personalized Study Practice
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Create flashcards around the topics you actually need to learn. Build a custom set of vocabulary flashcards, word flashcards, or picture flashcards and focus your practice on areas that need more attention.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Why Use AI Flashcards with Pictures?
            </h2>
            <ul className="list-disc list-inside space-y-3 text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              <li><strong>Learn visually:</strong> Use visual flashcards with helpful pictures.</li>
              <li><strong>Save study time:</strong> Generate AI flashcards quickly.</li>
              <li><strong>Build vocabulary:</strong> Create vocabulary flashcards for words and definitions.</li>
              <li><strong>Support kids' learning:</strong> Make simple and engaging kids flashcards.</li>
              <li><strong>Make studying fun:</strong> Use fun flashcards to turn revision into interactive practice.</li>
            </ul>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Start Learning with Visual Flashcards
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Make studying easier with AI-powered flashcards that combine useful information and pictures. Create personalized AI flashcards, practice with picture flashcards, and strengthen your learning through engaging visual review.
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

export default FlashcardBuilder;

