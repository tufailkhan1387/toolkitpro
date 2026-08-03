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
    document.title = 'Emotion-Friendly AI Tutor | Friendly & Patient Learning Helper';
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 'Discover an AI tutor that\'s also a friendly tutor and patient learning helper. Boost your learning with an AI learning coach that adapts to your pace, provides support, and keeps you motivated every step of the way.');
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = 'Discover an AI tutor that\'s also a friendly tutor and patient learning helper. Boost your learning with an AI learning coach that adapts to your pace, provides support, and keeps you motivated every step of the way.';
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
              Emotion-Friendly AI Tutor: Your Patient Learning Helper
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              In today's digital learning world, students need more than answers—they need understanding. An AI tutor that's also a friendly tutor and learning helper can adapt lessons not only to a student's knowledge but also to their emotions. This makes learning easier, enjoyable, and stress-free.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              How a Patient Tutor Makes Learning Better
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Traditional AI tools focus on right answers, but a patient tutor understands how learners feel. An AI learning coach can sense frustration, boredom, or excitement and provide guidance, encouragement, or hints accordingly. This emotional support keeps learners motivated and confident, turning challenges into growth opportunities.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Key Features of an Emotion-Friendly AI Tutor
            </h2>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              <li><strong>Adaptive Learning:</strong> Adjusts lessons based on performance and emotional cues.</li>
              <li><strong>Friendly Guidance:</strong> Offers feedback that feels supportive and encouraging.</li>
              <li><strong>Interactive Assistance:</strong> Engages learners naturally through conversation and tips.</li>
              <li><strong>Progress Tracking:</strong> Monitors both learning outcomes and emotional engagement.</li>
              <li><strong>Motivational Support:</strong> Helps reduce frustration and keeps students moving forward.</li>
            </ul>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Why Choose an AI Learning Coach?
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Learning is most effective when students feel supported. A friendly AI tutor acts as a patient tutor, building confidence and retention while making study sessions enjoyable. It's the perfect companion for learners of all ages who want guidance, motivation, and a learning helper they can rely on.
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

