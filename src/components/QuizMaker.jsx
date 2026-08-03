import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import RelatedTools from './RelatedTools';
import { apiUrl } from '../lib/api';


const QuizMaker = () => {
  const [topic, setTopic] = useState('');
  const [type, setType] = useState('mcq');
  const [count, setCount] = useState(10);
  const [timer, setTimer] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [quizData, setQuizData] = useState(null);
  const [answers, setAnswers] = useState({});
  const [score, setScore] = useState(null);
  const [error, setError] = useState(null);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const timerIntervalRef = useRef(null);

  const questionTypes = [
    { value: 'mcq', label: 'Multiple Choice (MCQ)' },
    { value: 'truefalse', label: 'True/False' },
    { value: 'short', label: 'Short Answer' },
    { value: 'mixed', label: 'Mixed' }
  ];

  useEffect(() => {
    if (timeRemaining > 0) {
      timerIntervalRef.current = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            handleSubmit();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
        timerIntervalRef.current = null;
      }
    }
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [timeRemaining]);

  // Set meta tags
  useEffect(() => {
    document.title = 'Free AI Quiz Maker: Create Interactive Quizzes Instantly';
    const metaDescription = document.querySelector('meta[name="description"]');
    const description =
      'Instantly make a quiz with our free AI quiz maker. Generate interactive MCQs, true/false, and short answer tests for classrooms or businesses in seconds.';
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

  const handleCreate = async () => {
    if (!topic.trim()) {
      setError('Please enter a quiz topic.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setScore(null);
    setAnswers({});

    try {
      const res = await fetch(apiUrl('//ai/quiz-maker'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, type, count, timer })
      });

      if (res.ok) {
        const data = await res.json();
        setQuizData(data);
        setTimeRemaining(data.timerMinutes ? data.timerMinutes * 60 : 0);
      } else {
        const errorData = await res.json().catch(() => ({ error: 'Unknown error' }));
        setError(errorData.details || errorData.error || 'Failed to create quiz.');
      }
    } catch (e) {
      setError(`Connection Error: ${e.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!quizData) return;

    const answerArray = quizData.questions.map((q, idx) => answers[idx] || '');

    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch(apiUrl('//ai/quiz-grade'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quiz: quizData, answers: answerArray })
      });

      if (res.ok) {
        const data = await res.json();
        setScore(data);
      } else {
        const errorData = await res.json().catch(() => ({ error: 'Unknown error' }));
        setError(errorData.details || errorData.error || 'Failed to grade quiz.');
      }
    } catch (e) {
      setError(`Connection Error: ${e.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-[#ec4899] to-[#8b5cf6] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <div className="text-5xl sm:text-6xl mb-4">🎯</div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-3">
          AI Quiz Maker
        </h1>
        <p className="text-base sm:text-lg text-white/90 max-w-2xl mx-auto">
          Create Interactive Quizzes Instantly
        </p>
      </div>

      {/* Main Container */}
      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {!quizData ? (
          <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-xl sm:text-2xl font-bold mb-6 text-[var(--fg)]">
              Create Quiz
            </h2>

            {/* Topic Input */}
            <div className="mb-6">
              <label htmlFor="topic" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                Quiz Topic:
              </label>
              <input
                type="text"
                id="topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g., O-Level Physics, English Vocabulary, World History"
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

            {/* Timer */}
            <div className="mb-6">
              <label htmlFor="timer" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                Time Limit (minutes, 0 = no limit):
              </label>
              <input
                type="number"
                id="timer"
                value={timer}
                onChange={(e) => setTimer(Math.max(0, Math.min(120, parseInt(e.target.value) || 0)))}
                min="0"
                max="120"
                className="w-full px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#ec4899] transition-colors"
              />
            </div>

            {/* Create Button */}
            <button
              onClick={handleCreate}
              disabled={isLoading}
              className="w-full px-6 py-4 bg-gradient-to-r from-[#ec4899] to-[#8b5cf6] text-white rounded-xl text-base sm:text-lg font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#ec4899]/30 disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none"
            >
              {isLoading ? 'Creating...' : '🎯 Create Quiz'}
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
            {/* Timer Display */}
            {timeRemaining > 0 && (
              <div className="bg-[var(--accent-soft)] border border-[var(--border)] rounded-xl p-4 text-center">
                <p className="text-2xl font-bold text-[var(--fg)]">
                  Time Remaining: {formatTime(timeRemaining)}
                </p>
              </div>
            )}

            {/* Quiz Questions */}
            <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
              <h2 className="text-xl sm:text-2xl font-bold mb-6 text-[var(--fg)]">
                Quiz Questions
              </h2>

              {quizData.questions.map((q, idx) => (
                <div key={idx} className="mb-6 p-4 bg-[var(--bg)] border border-[var(--border)] rounded-xl">
                  <p className="font-semibold mb-3 text-[var(--fg)]">
                    Question {idx + 1}: {q.question}
                  </p>

                  {q.type === 'mcq' && q.options && (
                    <div className="space-y-2">
                      {q.options.map((opt, optIdx) => (
                        <label key={optIdx} className="flex items-center cursor-pointer">
                          <input
                            type="radio"
                            name={`q${idx}`}
                            value={optIdx}
                            checked={answers[idx] === String(optIdx)}
                            onChange={(e) => setAnswers({ ...answers, [idx]: e.target.value })}
                            className="mr-3"
                          />
                          <span className="text-[var(--fg)]">{opt}</span>
                        </label>
                      ))}
                    </div>
                  )}

                  {q.type === 'truefalse' && (
                    <div className="space-y-2">
                      <label className="flex items-center cursor-pointer">
                        <input
                          type="radio"
                          name={`q${idx}`}
                          value="true"
                          checked={answers[idx] === 'true'}
                          onChange={(e) => setAnswers({ ...answers, [idx]: e.target.value })}
                          className="mr-3"
                        />
                        <span className="text-[var(--fg)]">True</span>
                      </label>
                      <label className="flex items-center cursor-pointer">
                        <input
                          type="radio"
                          name={`q${idx}`}
                          value="false"
                          checked={answers[idx] === 'false'}
                          onChange={(e) => setAnswers({ ...answers, [idx]: e.target.value })}
                          className="mr-3"
                        />
                        <span className="text-[var(--fg)]">False</span>
                      </label>
                    </div>
                  )}

                  {(q.type === 'short' || !q.type) && (
                    <textarea
                      value={answers[idx] || ''}
                      onChange={(e) => setAnswers({ ...answers, [idx]: e.target.value })}
                      placeholder="Your answer..."
                      className="w-full min-h-[80px] px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--card-bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#ec4899] transition-colors mt-2"
                    />
                  )}
                </div>
              ))}

              {/* Submit Button */}
              <button
                onClick={handleSubmit}
                disabled={isLoading}
                className="w-full px-6 py-4 bg-gradient-to-r from-[#ec4899] to-[#8b5cf6] text-white rounded-xl text-base sm:text-lg font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#ec4899]/30 disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none"
              >
                {isLoading ? 'Grading...' : '✅ Submit Quiz'}
              </button>

              {/* Score Display */}
              {score && (
                <div className="mt-6 p-4 bg-[var(--accent-soft)] border border-[var(--border)] rounded-xl">
                  <p className="text-xl font-bold mb-2 text-[var(--fg)]">
                    Score: {score.score}/{score.total} ({score.percentage}%)
                  </p>
                  {score.breakdown && (
                    <div className="mt-4 text-[var(--fg)] whitespace-pre-wrap">
                      {score.breakdown}
                    </div>
                  )}
                </div>
              )}

              {/* Error Display */}
              {error && (
                <div className="mt-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl">
                  <p className="text-red-600 dark:text-red-400 text-sm sm:text-base">{error}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Disclaimer */}
        <div className="mt-8 pt-6 border-t border-[var(--border)]">
          <p className="text-xs sm:text-sm text-[var(--muted)] text-center">
            AI responses are generated and may contain errors. Please verify solutions independently.
          </p>
        </div>
        <div className='mt-12'>
          {/* Related Tools */}
          <RelatedTools currentToolHref="/quiz-maker" />
        </div>
        {/* Content Sections */}
        <div className="mt-12 space-y-8">
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Create Interactive Quizzes Instantly with Our Advanced Tool
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Designing engaging assessments takes only a few seconds when you use a modern quiz maker ai. Whether you are an educator, a corporate trainer, a student, or a marketing professional, this intelligent platform helps you generate accurate and customized quizzes tailored to any subject. Simply type a prompt, paste your study notes, or upload your reference material to let the system generate multiple-choice questions, true or false tests, or short-answer sheets instantly.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Unlike old-school manual question generators, our free ai quiz maker grasps the target context, intended difficulty, and specific learning goals to deliver high-quality evaluations. This saves you valuable time while boosting student or employee engagement. Whether you need classroom test papers, online evaluations, job interview practice, or professional certification preparation, you can count on this tool for polished results.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Since the software runs completely in your web browser, you do not have to worry about installations or technical setups. You can generate tests for academic courses, employee onboarding, or personal improvement with just a couple of clicks.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Why Choose Our AI-Powered Generation Tool?
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Drafting high-quality assessments from scratch often requires hours of tedious work. Our system streamlines this workflow by instantly structuring relevant questions that match your target audience and topic. From basic diagnostic tests to advanced certification preparation, this platform helps you spend less time writing content and more time focusing on teaching or learning.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              The underlying technology reviews your input materials, extracts the core concepts, and builds logically structured queries with clear language. You retain full control to modify, regenerate, or adjust any item before distributing the final test.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Essential Features
            </h2>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              <li>Create assessments on any topic in a matter of seconds</li>
              <li>Support for diverse formats including multiple choice, true or false, and short answers</li>
              <li>Tailored output for educational institutions, corporate settings, and personal use</li>
              <li>Configurable difficulty settings ranging from beginner to expert</li>
              <li>Natural language understanding to maintain proper context and flow</li>
              <li>Transform documents, articles, or personal notes into interactive tests</li>
              <li>Fully web-based interface with zero software download requirements</li>
              <li>Built-in editing panel to modify questions before finalized exports</li>
              <li>Perfect for schools, universities, remote teams, and tutors</li>
              <li>Completely free quiz maker ai access with unlimited generation capabilities</li>
            </ul>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Flexible Formats for Every Assessment Need
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Our system supports multiple styles of questions to accommodate diverse testing strategies.
            </p>
            <div className="space-y-5">
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">Multiple Choice Questions</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  Generate balanced multiple-choice questions featuring one correct answer and highly realistic, contextual distractors that truly test a learner&apos;s comprehension.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">True or False Prompts</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  Create rapid-fire queries that help reinforce core concepts, perfect for quick reading checks or revision sessions.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">Short Answer Evaluations</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  Produce open-ended prompts that push students to think critically and express their understanding in their own words.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">Exam Practice Tests</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  When students need to make a quiz ai generation can convert textbooks, study guides, and lecture slides into comprehensive practice exams.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">Corporate Training and Onboarding</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  Design employee compliance checks, safety evaluations, product training assessments, and skill gaps tests within minutes.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">Interactive Worksheets</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  Turn simple lesson plans into engaging review worksheets that keep learners active during independent study periods.
                </p>
              </div>
            </div>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Who Benefits From This Tool?
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Our flexible platform serves a wide variety of users across different fields:
            </p>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              <li>K-12 teachers looking to simplify their daily grading and prep work</li>
              <li>University students using an ai study quiz maker to prepare for final exams</li>
              <li>Freelance tutors developing custom practice sheets for their clients</li>
              <li>Instructional designers and online course creators</li>
              <li>HR specialists and corporate talent developers</li>
              <li>Training coordinators handling compliance and product training</li>
              <li>Self-directed learners testing their own knowledge retention</li>
            </ul>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Main Advantages of Automated Quiz Creation
            </h2>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              <li>Reclaim valuable hours of preparation time every week</li>
              <li>Ensure objective, clear, and high-quality question formatting</li>
              <li>Produce endless unique questions to prevent cheating and encourage retakes</li>
              <li>Minimize repetitive administrative tasks</li>
              <li>Increase learner participation through interactive digital formats</li>
              <li>Enable personalized learning pathways for students of different abilities</li>
              <li>Create assessments across hundreds of diverse subjects simultaneously</li>
              <li>Maintain a highly professional standard of questioning</li>
              <li>Elevate the overall quality of online and hybrid learning environments</li>
            </ul>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Comprehensive Subject Coverage
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              This tool handles academic, scientific, and professional topics with ease. Because our platform is powered by an advanced quiz ai maker, the generation process adapts beautifully to different technical vocabularies.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-2">
              Some of the most popular subjects include:
            </p>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              <li>Mathematics and Statistics</li>
              <li>Natural Sciences, including Biology, Chemistry, and Physics</li>
              <li>Language Arts, Literature, and English Composition</li>
              <li>History, Geography, and Social Studies</li>
              <li>Computer Science, Programming, and Web Development</li>
              <li>Artificial Intelligence, Machine Learning, and Data Science</li>
              <li>Business Management, Marketing, and Corporate Finance</li>
              <li>Medicine, Nursing, and Healthcare Administration</li>
              <li>Legal Studies and Regulatory Compliance</li>
              <li>General Knowledge and Trivia</li>
            </ul>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Step-by-Step Guide to Generating a Quiz
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              If you want to use an ai quiz maker free of subscriptions or restrictions, the process is incredibly straightforward:
            </p>
            <ol className="list-decimal list-inside space-y-3 text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              <li>Provide your source content by entering a topic prompt or pasting your study materials.</li>
              <li>Choose your preferred format, such as multiple choice, true/false, or short answer.</li>
              <li>Define the difficulty level that best matches your target audience&apos;s skill level.</li>
              <li>Allow the system to analyze your input and generate the questions.</li>
              <li>Review the drafted questions, make any necessary edits, and copy or download the final output.</li>
            </ol>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Why Our Solution Stands Out
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              While many legacy platforms rely on static databases that yield repetitive questions, our generator creates dynamic, context-aware prompts aligned with your real learning objectives. The system focuses on conceptual understanding rather than simple memorization.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Because this tool lives in the cloud, you do not have to worry about complex installations or learning curves. You can start creating custom tests immediately.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Frequent Use Cases
            </h2>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              <li>Weekly classroom exit tickets</li>
              <li>Homework reinforcement activities</li>
              <li>Digital learning module checkpoints</li>
              <li>New employee onboarding surveys</li>
              <li>Mandatory safety compliance tests</li>
              <li>Study guides for professional certification exams</li>
              <li>Self-paced learning progress checks</li>
              <li>Evaluation sheets for workshops and seminars</li>
            </ul>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Frequently Asked Questions
            </h2>
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">Is this generation tool completely free?</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  Yes. You can access our services online and generate unlimited quizzes without needing to pay or sign up for a subscription.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">Can I import my own study documents?</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  Yes. Simply paste your reading materials, lecture notes, or articles directly into the prompt box, and the system will extract key concepts to build your quiz.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">What question types can I choose from?</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  You can generate multiple-choice questions, true or false prompts, and open-ended short-answer questions.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">Am I allowed to modify the questions after they are generated?</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  Yes. You have full editing rights to tweak, reword, or replace any question or answer option before you export or share the quiz.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">Is this tool effective for school teachers?</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  Absolutely. Educators use it daily to quickly draft homework assignments, classroom reviews, and custom exam preparation papers.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">Can businesses use the generator for staff training?</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  Yes. Corporate trainers and HR personnel regularly use it to build onboarding tests, skill evaluations, and compliance checks.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">Does the system support multiple difficulty settings?</h3>
                <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                  Yes. You can customize the difficulty level to generate quizzes suited for beginners, intermediate students, or advanced professionals.
                </p>
              </div>
            </div>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Start Creating Better Quizzes Today
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Stop spending your evenings manually drafting questions. Let technology handle the heavy lifting so you can focus on what matters most: teaching, studying, and training. Try our automated platform today and discover how easy test preparation can be.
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

export default QuizMaker;

