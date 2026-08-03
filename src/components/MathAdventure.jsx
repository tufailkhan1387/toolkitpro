import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RelatedTools from './RelatedTools';
import { apiUrl } from '../lib/api';


const MathAdventure = () => {
  const [topic, setTopic] = useState('addition');
  const [level, setLevel] = useState(1);
  const [count, setCount] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [score, setScore] = useState(0);
  const [stars, setStars] = useState(0);
  const [error, setError] = useState(null);
  const [showResult, setShowResult] = useState(false);

  // Set meta tags
  useEffect(() => {
    document.title = 'Math Practice & Math Adventure: Learn Through Fun';
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 'Start a math practice math adventure that makes learning simple, fun, and engaging for kids and learners of all ages.');
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = 'Start a math practice math adventure that makes learning simple, fun, and engaging for kids and learners of all ages.';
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

  const topics = [
    { value: 'addition', label: '➕ Addition' },
    { value: 'subtraction', label: '➖ Subtraction' },
    { value: 'multiplication', label: '✖️ Multiplication' },
    { value: 'division', label: '➗ Division' },
    { value: 'fractions', label: '🍕 Fractions' }
  ];

  const handleStart = async () => {
    setIsLoading(true);
    setError(null);
    setQuestions([]);
    setCurrentQuestionIndex(0);
    setUserAnswer('');
    setScore(0);
    setStars(0);
    setShowResult(false);

    try {
      const res = await fetch(apiUrl('//ai/kids-math'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, level, count })
      });

      if (res.ok) {
        const data = await res.json();
        setQuestions(data.questions || []);
      } else {
        const errorData = await res.json().catch(() => ({ error: 'Unknown error' }));
        setError(errorData.details || errorData.error || 'Failed to generate questions.');
      }
    } catch (e) {
      setError(`Connection Error: ${e.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmitAnswer = () => {
    if (!questions[currentQuestionIndex]) return;

    const correctAnswer = questions[currentQuestionIndex].answer;
    const userAns = parseFloat(userAnswer);

    if (userAns === correctAnswer) {
      setScore(score + 1);
      setStars(stars + 1);
      setShowResult(true);
      setTimeout(() => {
        if (currentQuestionIndex < questions.length - 1) {
          setCurrentQuestionIndex(currentQuestionIndex + 1);
          setUserAnswer('');
          setShowResult(false);
        } else {
          setShowResult(false);
        }
      }, 2000);
    } else {
      setShowResult(true);
      setTimeout(() => {
        if (currentQuestionIndex < questions.length - 1) {
          setCurrentQuestionIndex(currentQuestionIndex + 1);
          setUserAnswer('');
          setShowResult(false);
        } else {
          setShowResult(false);
        }
      }, 2000);
    }
  };

  const currentQuestion = questions[currentQuestionIndex];

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-[#4facfe] to-[#00f2fe] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <div className="text-5xl sm:text-6xl mb-4">⭐</div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-3">
          Math Practice Adventure
        </h1>

      </div>

      {/* Main Container */}
      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {questions.length === 0 ? (
          <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-xl sm:text-2xl font-bold mb-6 text-[var(--fg)]">
              Start Your Adventure
            </h2>

            {/* Topic Selection */}
            <div className="mb-6">
              <label htmlFor="topic" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                📚 Choose Topic:
              </label>
              <select
                id="topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full px-4 py-3 border-2 border-[#4facfe] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#4facfe] transition-colors"
              >
                {topics.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Level Selection */}
            <div className="mb-6">
              <label htmlFor="level" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                Level:
              </label>
              <select
                id="level"
                value={level}
                onChange={(e) => setLevel(parseInt(e.target.value))}
                className="w-full px-4 py-3 border-2 border-[#4facfe] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#4facfe] transition-colors"
              >
                <option value={1}>Level 1 (Easy)</option>
                <option value={2}>Level 2 (Medium)</option>
                <option value={3}>Level 3 (Hard)</option>
              </select>
            </div>

            {/* Count Selection */}
            <div className="mb-6">
              <label htmlFor="count" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                Number of Questions:
              </label>
              <input
                type="number"
                id="count"
                value={count}
                onChange={(e) => setCount(Math.max(1, Math.min(10, parseInt(e.target.value) || 1)))}
                min="1"
                max="10"
                className="w-full px-4 py-3 border-2 border-[#4facfe] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#4facfe] transition-colors"
              />
            </div>

            {/* Start Button */}
            <button
              onClick={handleStart}
              disabled={isLoading}
              className="w-full px-6 py-4 bg-gradient-to-r from-[#4facfe] to-[#00f2fe] text-white rounded-xl text-base sm:text-lg font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#4facfe]/30 disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none"
            >
              {isLoading ? 'Loading...' : '🚀 Start Adventure!'}
            </button>

            {/* Error Display */}
            {error && (
              <div className="mt-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl">
                <p className="text-red-600 dark:text-red-400 text-sm sm:text-base">{error}</p>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            {/* Stats Display */}
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-[#fff3cd] border-2 border-[#ffc107] rounded-xl p-4 text-center">
                <div className="text-2xl font-bold text-[#ffc107] mb-1">⭐</div>
                <div className="text-sm sm:text-base font-semibold text-[var(--fg)]">{stars} Stars</div>
              </div>
              <div className="bg-[#d1ecf1] border-2 border-[#17a2b8] rounded-xl p-4 text-center">
                <div className="text-2xl font-bold text-[#17a2b8] mb-1">📊</div>
                <div className="text-sm sm:text-base font-semibold text-[var(--fg)]">Level {level}</div>
              </div>
              <div className="bg-[#d4edda] border-2 border-[#28a745] rounded-xl p-4 text-center">
                <div className="text-2xl font-bold text-[#28a745] mb-1">🎯</div>
                <div className="text-sm sm:text-base font-semibold text-[var(--fg)]">{score}/{questions.length}</div>
              </div>
            </div>

            {/* Question Display */}
            {currentQuestion && (
              <div className="bg-[var(--card-bg)] border-2 border-[#4facfe] rounded-xl p-6 sm:p-8 shadow-lg">
                <div className="text-center mb-6">
                  <p className="text-sm text-[var(--muted)] mb-2">Question {currentQuestionIndex + 1} of {questions.length}</p>
                  <p className="text-2xl sm:text-3xl font-bold text-[#4facfe] mb-4">
                    {currentQuestion.question || currentQuestion.text}
                  </p>
                </div>

                <input
                  type="number"
                  value={userAnswer}
                  onChange={(e) => setUserAnswer(e.target.value)}
                  placeholder="Type your answer here..."
                  className="w-full px-4 py-3 text-center text-xl sm:text-2xl border-2 border-[#4facfe] rounded-xl bg-[var(--bg)] text-[var(--fg)] focus:outline-none focus:border-[#4facfe] mb-4"
                />

                <button
                  onClick={handleSubmitAnswer}
                  className="w-full px-6 py-4 bg-gradient-to-r from-[#28a745] to-[#20c997] text-white rounded-xl text-base sm:text-lg font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg"
                >
                  ✅ Submit Answer
                </button>

                {showResult && (
                  <div className={`mt-4 p-4 rounded-xl text-center ${userAnswer === String(currentQuestion.answer) ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                    {userAnswer === String(currentQuestion.answer) ? (
                      <p className="text-lg font-bold">🎉 Correct! Great job!</p>
                    ) : (
                      <p className="text-lg font-bold">❌ Not quite. The answer is {currentQuestion.answer}</p>
                    )}
                  </div>
                )}

                {currentQuestionIndex === questions.length - 1 && !showResult && score === questions.length && (
                  <div className="mt-6 p-6 bg-gradient-to-r from-[#ffeaa7] to-[#fdcb6e] rounded-xl text-center">
                    <p className="text-2xl font-bold mb-2">🎉 Amazing! You got all {score} questions right!</p>
                    <p className="text-lg">You earned {stars} stars! ⭐</p>
                  </div>
                )}
              </div>
            )}

            {/* Restart Button */}
            <button
              onClick={() => {
                setQuestions([]);
                setCurrentQuestionIndex(0);
                setUserAnswer('');
                setScore(0);
                setStars(0);
                setShowResult(false);
              }}
              className="w-full px-6 py-3 bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)] rounded-xl text-base font-semibold cursor-pointer transition-all hover:bg-[var(--accent)] hover:text-white"
            >
              🔄 Start New Adventure
            </button>
          </div>
        )}

        {/* Disclaimer */}
        <div className="mt-8 pt-6 border-t border-[var(--border)]">
          <p className="text-xs sm:text-sm text-[var(--muted)] text-center">
            AI responses are generated and may contain errors. Please verify independently.
          </p>
        </div>
        <div className='mt-12'>
          {/* Related Tools */}
          <RelatedTools currentToolHref="/math-adventure" />
        </div>
        {/* Content Sections */}
        <div className="mt-12 space-y-8">
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Math Practice Adventure: Make Learning Math Fun and Engaging
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Are you looking for a way to turn math practice into an exciting journey? Math Practice Adventure is a unique platform that transforms math learning into a fun and interactive experience. With kids math games, challenges, and exercises, solving math problems no longer feels like a chore but an exciting math adventure.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              From addition and subtraction to algebra and geometry, every activity is designed to improve problem-solving and critical thinking. Students gain confidence while tackling math challenges step by step, ensuring a strong foundation for future learning.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Explore Fun Math Challenges
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Math Practice Adventure offers a variety of fun math practice activities that cater to different learning styles. Choose from multiple-choice quizzes, timed problem-solving tasks, or interactive puzzles. This approach keeps learners engaged while helping them master essential skills in a playful way.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Whether you are a beginner working on basic concepts or an advanced learner taking on higher-level math problems, this platform adapts to your skill level. Parents and teachers can also monitor progress and guide students effectively, making math learning easier and more enjoyable.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Why Math Practice Adventure Works
            </h2>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              <li>Interactive kids math games make learning engaging and reduce math anxiety.</li>
              <li>Personalized difficulty ensures learners are challenged but not overwhelmed by math challenges.</li>
              <li>Instant feedback helps correct mistakes and reinforces understanding of math problems.</li>
              <li>Gamified elements motivate learners to enjoy fun math practice consistently.</li>
            </ul>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Start your math adventure today and transform math practice into an exciting journey. Build confidence, improve skills, and experience the joy of mastering math concepts while having fun.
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

export default MathAdventure;

