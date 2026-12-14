import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RelatedTools from './RelatedTools';
import { apiUrl } from '../lib/api';


const EmotionTutor = () => {
  const [subject, setSubject] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  // Set meta tags
  useEffect(() => {
    document.title = 'Emotion-Friendly AI Tutor | Friendly AI Learning Coach';
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 'Learn with an emotion-friendly AI tutor that offers patient explanations, personalized guidance, and supportive learning help for homework, study, and difficult topics.');
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = 'Learn with an emotion-friendly AI tutor that offers patient explanations, personalized guidance, and supportive learning help for homework, study, and difficult topics.';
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

  const handleStartLesson = async () => {
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch(apiUrl('//ai/kids-tutor'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subject: subject.trim() || 'General', action: 'start' })
      });

      if (res.ok) {
        const data = await res.json();
        setResult(data);
      } else {
        const errorData = await res.json().catch(() => ({ error: 'Unknown error' }));
        setError(errorData.details || errorData.error || 'Failed to start lesson.');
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
        <div className="text-5xl sm:text-6xl mb-4">💝</div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-3">
          Emotion-Friendly AI Tutor
        </h1>

      </div>

      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
          <h2 className="text-xl sm:text-2xl font-bold mb-6 text-[var(--fg)]">Start Learning</h2>

          <div className="mb-6">
            <label htmlFor="subject" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
              What would you like to learn about?
            </label>
            <input
              type="text"
              id="subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g., Math, Reading, Science, History"
              className="w-full px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#f5576c] transition-colors"
            />
          </div>

          <button
            onClick={handleStartLesson}
            disabled={isLoading}
            className="w-full px-6 py-4 bg-gradient-to-r from-[#f093fb] to-[#f5576c] text-white rounded-xl text-base sm:text-lg font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#f5576c]/30 disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none"
          >
            {isLoading ? 'Starting...' : '💝 Start Lesson'}
          </button>

          {error && (
            <div className="mt-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl">
              <p className="text-red-600 dark:text-red-400 text-sm sm:text-base">{error}</p>
            </div>
          )}

          {result && result.content && (
            <div className="mt-8">
              <h3 className="text-lg font-semibold mb-3 text-[#f5576c]">Your Lesson:</h3>
              <div className="bg-gradient-to-r from-[#ffeaa7] to-[#fdcb6e] border border-[var(--border)] rounded-xl p-4 sm:p-6">
                <p className="text-[var(--fg)] text-base sm:text-lg whitespace-pre-wrap leading-relaxed">
                  {result.content}
                </p>
              </div>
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
          <RelatedTools currentToolHref="/emotion-tutor" />
        </div>
        {/* Content Sections */}
        <div className="mt-12 space-y-8">
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Learn With an AI Tutor That Understands You
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Learning is not always about getting the right answer. Sometimes students feel confused, frustrated, nervous, or simply stuck. AI tutor technology can provide patient, supportive guidance that adapts explanations to the learner's needs and helps make difficult topics easier to understand.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Whether you need homework help, exam preparation, concept explanations, or step-by-step guidance, this friendly tutor creates a comfortable learning experience without making you feel rushed or judged.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              A Supportive AI Tutor for Better Learning
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              An AI tutor combines personalized learning support with a more understanding approach to education. Instead of simply giving answers, it can explain concepts in simpler language, break challenging problems into smaller steps, and encourage students to keep trying when a topic feels difficult.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Students can ask questions naturally and learn at their own pace. From mathematics and science to English, history, and general academic topics, the tutor provides explanations based on the question and the learner's level of understanding.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">
              Why Use an Emotion-Friendly AI Tutor?
            </h2>
            <div className="space-y-6">
              {[
                { title: 'Patient Explanations', desc: 'Get concepts explained step by step with a patient tutor that helps you work through difficult topics without unnecessary pressure.' },
                { title: 'Support When You Feel Stuck', desc: 'When a question seems confusing, the tutor can simplify the explanation and provide another way to approach the problem.' },
                { title: 'Personalized Learning Support', desc: 'Ask follow-up questions, request examples, or ask for a simpler explanation. This learning helper makes it easier to explore topics at your own pace.' },
                { title: 'Learn at Your Own Pace', desc: 'Review difficult concepts as many times as needed and move forward when you feel ready.' },
                { title: 'Encouraging Learning Experience', desc: 'Build confidence through helpful guidance, practice, explanations, and positive learning support.' }
              ].map((item) => (
                <div key={item.title}>
                  <h3 className="text-xl font-bold text-[var(--fg)] mb-2">{item.title}</h3>
                  <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              How Emotion-Friendly AI Tutoring Works
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Start by asking a question about the topic you are learning. The AI tutor analyzes your request and provides an explanation designed to make the concept easier to follow.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              If the first explanation does not make sense, you can ask for a simpler version, more examples, a step-by-step solution, or additional practice. This creates an interactive learning experience instead of a one-time answer.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Helpful for Students at Different Learning Levels
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              An AI tutor for students can support learners with different subjects, abilities, and learning preferences. Beginners can ask for basic explanations, while more advanced students can explore detailed concepts and practice challenging questions.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg font-semibold mb-2">It can be useful for:</p>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              <li>Homework help</li>
              <li>Exam preparation</li>
              <li>Concept explanations</li>
              <li>Practice questions</li>
              <li>Step-by-step problem solving</li>
              <li>Subject revision</li>
              <li>Study support</li>
              <li>Learning difficult topics</li>
              <li>Quick academic questions</li>
            </ul>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Your AI Learning Coach
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              An AI learning coach can provide additional support whenever you need help understanding a difficult lesson. It can break complex topics into manageable steps, suggest ways to practice, and help you stay engaged with your learning goals.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Learn Without Fear of Getting Something Wrong
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Making mistakes is part of learning. An emotion-friendly approach helps students ask questions freely, including questions they may hesitate to ask in a classroom.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              You can ask the same question again, request a different explanation, or explore the topic from another angle. The goal is to make learning more approachable while helping you develop a stronger understanding of the subject.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Your Personal AI Learning Companion
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Use Emotion-Friendly AI Tutor whenever you need additional learning support. Whether you need an AI tutor, a friendly tutor, a patient tutor, or an everyday learning helper, the tool can help turn confusing topics into manageable lessons.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Instead of simply searching for an answer, use an AI learning coach that helps you understand why the answer works and supports you throughout your learning journey.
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

export default EmotionTutor;

