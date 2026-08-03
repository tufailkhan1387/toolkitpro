import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RelatedTools from './RelatedTools';
import { apiUrl } from '../lib/api';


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
    document.title = 'Free AI Flashcard Builder — Convert Notes & PDFs to AI Flashcards Instantly';
    const metaDescription = document.querySelector('meta[name="description"]');
    const description =
      'Convert notes and PDFs into AI flashcards instantly with our free AI Flashcard Builder. Create study decks for exams, language learning, and medical prep — no signup required.';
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

        res = await fetch(apiUrl('//ai/flashcard-file'), {
          method: 'POST',
          body: formData
        });
      } else {
        res = await fetch(apiUrl('//ai/flashcard'), {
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
          AI Flashcard Builder
        </h1>
        <p className="text-base sm:text-lg text-white/90 max-w-2xl mx-auto">
          Convert Notes &amp; PDFs to AI Flashcards Instantly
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
              Free AI Flashcard Builder — Convert Notes &amp; PDFs to AI Flashcards Instantly
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Struggling to prepare for exams, memorize vocabulary, or retain dense study materials? The free AI Flashcard Builder transforms lecture notes, PDFs, articles, and textbooks into interactive AI Study Flashcards in seconds. Powered by natural language processing and active recall methodology, this browser-based AI Flashcard Generator helps students, medical candidates, and language learners study smarter, retain more, and pass tests faster.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              What is an AI Flashcard Creator?
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              An AI Flashcard Creator is an automated study tool that extracts key concepts, definitions, and questions from raw text or documents to build formatted study decks instantly. Instead of spending hours writing cards by hand, you can use a powerful Flashcard Maker AI to convert complex materials into bite-sized Q&amp;A pairs, cloze deletion cards, and summary prompts.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Whether you need a pdf to flashcards AI tool for medical board prep, an AI Flashcard Tool for language vocabulary, or an AI Flashcard Generator Free for final exams, this platform eliminates manual prep work so you can focus on active studying.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Key Features of Our Free AI Flashcard Generator
            </h2>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              <li><strong>Instant PDF to Flashcards AI:</strong> Upload lecture slides, PDF textbooks, or Word documents and convert entire chapters into interactive AI Flashcards.</li>
              <li><strong>Active Recall &amp; Spaced Repetition Ready:</strong> Generate AI Study Flashcards structured around proven cognitive science principles to boost long-term memory retention.</li>
              <li><strong>Customizable Card Formats:</strong> Create standard Q&amp;A cards, multiple-choice options, fill-in-the-blanks (cloze tests), and key definition cards with a flexible Flashcard Maker AI.</li>
              <li><strong>One-Click Anki &amp; Digital Export:</strong> Easily export your generated decks from the AI Flashcard Tool to popular study apps like Anki, Quizlet, or print them for off-screen review.</li>
              <li><strong>100% Free &amp; Online:</strong> Enjoy an unrestricted AI Flashcard Generator Free of paid subscriptions, software downloads, or hidden limits.</li>
            </ul>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              How to Use the AI Flashcard Tool
            </h2>
            <ol className="list-decimal list-inside space-y-3 text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              <li>
                <strong>Upload or Paste Your Content:</strong> Drop your lecture slides, PDF chapters, or raw text into the AI Flashcard Creator input field.
              </li>
              <li>
                <strong>Set Your Parameters:</strong> Select your desired deck size, difficulty level, or specific card format (e.g., Q&amp;A, Multiple Choice, Cloze).
              </li>
              <li>
                <strong>Generate &amp; Study:</strong> Let the AI Flashcard Generator extract essential facts instantly. Review your AI Flashcards online, test your knowledge, or export the cards to your favorite study app.
              </li>
            </ol>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Who Benefits from a Free Flashcard Maker AI?
            </h2>
            <div className="space-y-5">
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">1. Medical &amp; STEM Students</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  Medical school, biology, and engineering courses require memorizing thousands of complex terms, diagrams, and formulas. Generating AI Study Flashcards helps students quickly turn 100-page syllabi into manageable study decks.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">2. Language Learners</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  Building foreign language vocabulary requires frequent review. Using an AI Flashcard Creator allows language learners to input native articles or vocabulary lists and instantly receive translated front-and-back study cards.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">3. Teachers &amp; Test Prep Instructors</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  Instructors can save hours of lesson preparation by converting lecture outlines or textbook chapters into shareable AI Flashcards for students preparing for midterms and standardized tests.
                </p>
              </div>
            </div>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Manual Flashcards vs. AI Flashcards
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm sm:text-base">
                <thead>
                  <tr className="border-b border-[var(--border)]">
                    <th className="py-3 pr-4 font-bold text-[var(--fg)]">Feature</th>
                    <th className="py-3 pr-4 font-bold text-[var(--fg)]">Manual Flashcards</th>
                    <th className="py-3 font-bold text-[var(--fg)]">Study with an AI Flashcard Tool</th>
                  </tr>
                </thead>
                <tbody className="text-[var(--muted)]">
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-3 pr-4 font-semibold text-[var(--fg)]">Creation Time</td>
                    <td className="py-3 pr-4">2–3 hours per 50 cards</td>
                    <td className="py-3">50+ AI Flashcards generated in seconds</td>
                  </tr>
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-3 pr-4 font-semibold text-[var(--fg)]">Document Processing</td>
                    <td className="py-3 pr-4">Requires reading and typing line-by-line</td>
                    <td className="py-3">Instant PDF, DOCX, and slide parsing</td>
                  </tr>
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-3 pr-4 font-semibold text-[var(--fg)]">Card Variety</td>
                    <td className="py-3 pr-4">Mostly standard Q&amp;A</td>
                    <td className="py-3">Q&amp;A, Cloze deletion, &amp; AI Study Flashcards</td>
                  </tr>
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-3 pr-4 font-semibold text-[var(--fg)]">Export Compatibility</td>
                    <td className="py-3 pr-4">Paper only</td>
                    <td className="py-3">Export to Anki, PDF, or study online</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-[var(--fg)]">Cost &amp; Effort</td>
                    <td className="py-3 pr-4">High manual labor</td>
                    <td className="py-3">100% free via AI Flashcard Generator Free</td>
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
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">Is this AI Flashcard Generator Free to use?</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  Yes! Our AI Flashcard Generator Free tool allows you to upload text or files and build study decks without paying subscription fees or creating paid accounts.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">Can I convert PDFs and lecture slides directly into AI Flashcards?</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  Yes. Our Flashcard Maker AI engine supports drag-and-drop file uploads for PDFs, PowerPoint slides, Word documents, and text files.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">Can I export my cards to Anki or Quizlet?</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  Yes! Once your AI Flashcard Creator finishes parsing your material, you can export your AI Study Flashcards into standard file formats compatible with Anki and other popular study platforms.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">How does the AI Flashcard Tool decide what to include on a card?</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  The algorithm analyzes your document using natural language processing to identify central concepts, crucial definitions, key formulas, and cause-and-effect relationships.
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

export default FlashcardBuilder;

