import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RelatedTools from './RelatedTools';
import { apiUrl } from '../lib/api';


const PracticeGenerator = () => {
  const [topic, setTopic] = useState('');
  const [difficulty, setDifficulty] = useState('medium');
  const [count, setCount] = useState(10);
  const [type, setType] = useState('mixed');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const difficulties = [
    { value: 'easy', label: 'Easy' },
    { value: 'medium', label: 'Medium' },
    { value: 'hard', label: 'Hard' }
  ];

  const questionTypes = [
    { value: 'mixed', label: 'Mixed' },
    { value: 'mcq', label: 'Multiple Choice' },
    { value: 'short', label: 'Short Answer' },
    { value: 'long', label: 'Long Answer' }
  ];

  const handleGenerate = async () => {
    if (!topic.trim()) {
      setError('Please enter a topic.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch(apiUrl('//ai/practice-generator'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, difficulty, count, type })
      });

      if (res.ok) {
        const data = await res.json();
        setResult(data);
      } else {
        const errorData = await res.json().catch(() => ({ error: 'Unknown error' }));
        setError(errorData.details || errorData.error || 'Failed to generate worksheet.');
      }
    } catch (e) {
      setError(`Connection Error: ${e.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  // Set meta tags
  useEffect(() => {
    document.title = 'Practice Test Generator: Create Tests in Minutes';
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 'A Practice Test Generator helps you create quick quizzes, test your knowledge, and prepare better for exams with ease.');
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = 'A Practice Test Generator helps you create quick quizzes, test your knowledge, and prepare better for exams with ease.';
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

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-[#ec4899] to-[#8b5cf6] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <div className="text-5xl sm:text-6xl mb-4">📝</div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-3">
          AI Practice Generator
        </h1>
      </div>

      {/* Main Container */}
      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
          <h2 className="text-xl sm:text-2xl font-bold mb-6 text-[var(--fg)]">
            Generate Practice Worksheet
          </h2>

          {/* Topic Input */}
          <div className="mb-6">
            <label htmlFor="topic" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
              Topic:
            </label>
            <input
              type="text"
              id="topic"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g., Fractions, Algebra, Past Tense, Chemical Equations"
              className="w-full px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#ec4899] transition-colors"
            />
          </div>

          {/* Difficulty Selection */}
          <div className="mb-6">
            <label htmlFor="difficulty" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
              Difficulty Level:
            </label>
            <select
              id="difficulty"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="w-full px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#ec4899] transition-colors"
            >
              {difficulties.map((diff) => (
                <option key={diff.value} value={diff.value}>
                  {diff.label}
                </option>
              ))}
            </select>
          </div>

          {/* Number of Questions */}
          <div className="mb-6">
            <label htmlFor="count" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
              Number of Questions:
            </label>
            <input
              type="number"
              id="count"
              value={count}
              onChange={(e) => setCount(Math.max(5, Math.min(50, parseInt(e.target.value) || 10)))}
              min="5"
              max="50"
              className="w-full px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#ec4899] transition-colors"
            />
          </div>

          {/* Question Type */}
          <div className="mb-6">
            <label htmlFor="type" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
              Question Type:
            </label>
            <select
              id="type"
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#ec4899] transition-colors"
            >
              {questionTypes.map((qt) => (
                <option key={qt.value} value={qt.value}>
                  {qt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Generate Button */}
          <button
            onClick={handleGenerate}
            disabled={isLoading}
            className="w-full px-6 py-4 bg-gradient-to-r from-[#ec4899] to-[#8b5cf6] text-white rounded-xl text-base sm:text-lg font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#ec4899]/30 disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none"
          >
            {isLoading ? 'Generating...' : '📝 Generate Practice Worksheet'}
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
              {result.worksheet && (
                <div>
                  <h3 className="text-lg font-semibold mb-3 text-[#ec4899]">Practice Worksheet:</h3>
                  <div className="bg-[#fdf2f8] dark:bg-[#831843]/20 border border-[var(--border)] rounded-xl p-4 sm:p-6">
                    <p className="text-[var(--fg)] text-sm sm:text-base whitespace-pre-wrap leading-relaxed">
                      {result.worksheet}
                    </p>
                  </div>
                </div>
              )}

              {result.answers && (
                <div>
                  <h3 className="text-lg font-semibold mb-3 text-[#ec4899]">Answer Key:</h3>
                  <div className="bg-[#fdf2f8] dark:bg-[#831843]/20 border border-[var(--border)] rounded-xl p-4 sm:p-6">
                    <p className="text-[var(--fg)] text-sm sm:text-base whitespace-pre-wrap leading-relaxed">
                      {result.answers}
                    </p>
                  </div>
                </div>
              )}

              {/* Print Button */}
              <button
                onClick={handlePrint}
                className="w-full px-6 py-3 bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)] rounded-xl text-base font-semibold cursor-pointer transition-all hover:bg-[var(--accent)] hover:text-white"
              >
                🖨️ Print Worksheet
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
          <RelatedTools currentToolHref="/practice-generator" />
        </div>
        {/* Content Sections */}
        <div className="mt-12 space-y-8">
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              AI Practice Generator – Create Custom Worksheets and Practice Tests Instantly
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Learning and mastering new skills is easier than ever with the AI Practice Generator. Whether you're a student, teacher, or parent, this AI worksheet generator allows you to create unlimited practice materials quickly and efficiently.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mt-4">
              With this AI worksheet maker, you can generate worksheets on any topic you need. From fractions and algebra to past tense and chemical equations, the topic generator AI ensures that your worksheets are tailored to the exact subject and difficulty level you want.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Customize Your Practice Questions
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              The AI question generator lets you choose the difficulty level, question type, and number of questions. You can create mixed worksheets for comprehensive learning or focus on one type of question for targeted practice. It's perfect for creating practice questions generator content that is suitable for homework, classroom use, or self-study.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Whether you need 10 quick questions or a full practice test generator for exam preparation, the tool creates high-quality, customizable worksheets in seconds. This means less time planning and more time learning.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Plan and Save Time with an AI Worksheet Maker
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Creating practice material manually can be time-consuming. With an AI worksheet maker:
            </p>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              <li><strong>Save time:</strong> Generate worksheets instantly.</li>
              <li><strong>Stay flexible:</strong> Adjust topics, difficulty, and question types</li>
              <li><strong>Practice unlimited:</strong> Make as many worksheets or practice tests as needed.</li>
              <li><strong>Support all subjects:</strong> Works for math, language, science, and more.</li>
            </ul>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Transform practice into progress with this easy-to-use AI worksheet generator. Start generating custom worksheets and practice tests today and make learning more effective and enjoyable.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <p className="text-[var(--fg)] text-lg sm:text-xl leading-relaxed font-medium italic">
              Generate unlimited practice worksheets with customizable difficulty levels and topics.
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

export default PracticeGenerator;

