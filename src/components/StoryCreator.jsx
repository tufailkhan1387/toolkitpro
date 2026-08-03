import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RelatedTools from './RelatedTools';
import { apiUrl } from '../lib/api';


const StoryCreator = () => {
  const [character, setCharacter] = useState('');
  const [setting, setSetting] = useState('');
  const [problem, setProblem] = useState('');
  const [ending, setEnding] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Set meta tags
    document.title = 'AI Story Creator: Write Creative Stories Fast';
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 'An AI story creator helps you write engaging stories, build characters, and shape plots easily for fun or learning.');
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = 'An AI story creator helps you write engaging stories, build characters, and shape plots easily for fun or learning.';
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
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch(apiUrl('//ai/kids-story'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          character: character.trim() || 'A brave hero',
          setting: setting.trim() || 'A magical place',
          problem: problem.trim() || 'An exciting adventure',
          ending: ending.trim() || 'A happy ending'
        })
      });

      if (res.ok) {
        const data = await res.json();
        setResult(data);
      } else {
        const errorData = await res.json().catch(() => ({ error: 'Unknown error' }));
        setError(errorData.details || errorData.error || 'Failed to create story.');
      }
    } catch (e) {
      setError(`Connection Error: ${e.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReadAloud = () => {
    if (result?.story && 'speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(result.story);
      utterance.rate = 0.8;
      utterance.pitch = 1.2;
      speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-[#f093fb] to-[#f5576c] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <div className="text-5xl sm:text-6xl mb-4">✨</div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-3">
          AI Story Creator
        </h1>

      </div>

      {/* Main Container */}
      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
          <h2 className="text-xl sm:text-2xl font-bold mb-6 text-[var(--fg)]">
            Create Your Story
          </h2>

          {/* Character Input */}
          <div className="mb-6">
            <label htmlFor="character" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
              Character:
            </label>
            <input
              type="text"
              id="character"
              value={character}
              onChange={(e) => setCharacter(e.target.value)}
              placeholder="e.g., A brave knight, A curious cat, A friendly robot"
              className="w-full px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#f5576c] transition-colors"
            />
          </div>

          {/* Setting Input */}
          <div className="mb-6">
            <label htmlFor="setting" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
              Setting:
            </label>
            <input
              type="text"
              id="setting"
              value={setting}
              onChange={(e) => setSetting(e.target.value)}
              placeholder="e.g., A magical forest, A space station, An enchanted castle"
              className="w-full px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#f5576c] transition-colors"
            />
          </div>

          {/* Problem Input */}
          <div className="mb-6">
            <label htmlFor="problem" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
              Problem/Challenge:
            </label>
            <input
              type="text"
              id="problem"
              value={problem}
              onChange={(e) => setProblem(e.target.value)}
              placeholder="e.g., Finding a lost treasure, Saving a friend, Solving a mystery"
              className="w-full px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#f5576c] transition-colors"
            />
          </div>

          {/* Ending Input */}
          <div className="mb-6">
            <label htmlFor="ending" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
              Ending:
            </label>
            <input
              type="text"
              id="ending"
              value={ending}
              onChange={(e) => setEnding(e.target.value)}
              placeholder="e.g., A happy ending, A surprise twist, A lesson learned"
              className="w-full px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#f5576c] transition-colors"
            />
          </div>

          {/* Create Button */}
          <button
            onClick={handleCreate}
            disabled={isLoading}
            className="w-full px-6 py-4 bg-gradient-to-r from-[#f093fb] to-[#f5576c] text-white rounded-xl text-base sm:text-lg font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#f5576c]/30 disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none"
          >
            {isLoading ? '✨ Creating Story...' : '✨ Create My Story!'}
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
              {result.story && (
                <div>
                  <h3 className="text-lg font-semibold mb-3 text-[#f5576c]">Your Story:</h3>
                  <div className="bg-gradient-to-r from-[#ffeaa7] to-[#fdcb6e] border border-[var(--border)] rounded-xl p-4 sm:p-6">
                    <p className="text-[var(--fg)] text-base sm:text-lg whitespace-pre-wrap leading-relaxed">
                      {result.story}
                    </p>
                  </div>
                  <button
                    onClick={handleReadAloud}
                    className="mt-4 w-full px-6 py-3 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-xl text-base font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg"
                  >
                    🔊 Read Story Aloud
                  </button>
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
          <RelatedTools currentToolHref="/story-creator" />
        </div>
        {/* Content Sections */}
        <div className="mt-12 space-y-8">
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              AI Story Creator: A Fun Story Creator and AI Story Maker for Kids
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Creating stories should be fun and exciting for kids. An AI Story Creator is a smart and friendly story creator designed to help children turn their ideas into colorful stories. As an easy-to-use ai story maker, it allows kids to enjoy storytelling without feeling stuck or confused.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              This creative story generator helps young minds imagine adventures, characters, and magical worlds using a safe and simple ai storytelling tool.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              What Is an AI Story Creator for Kids?
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              An ai story creator is a playful story builder that helps kids create stories by typing a few words or choosing a topic. The tool understands simple ideas and turns them into complete stories that are easy to read and fun to enjoy.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              This story generator is perfect for:
            </p>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              <li>Kids who love stories and imagination</li>
              <li>Students practicing creative writing</li>
              <li>Parents encouraging reading habits</li>
              <li>Teachers supporting classroom storytelling</li>
            </ul>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              How the AI Story Maker Works for Children
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              The ai story maker is very simple and made for kids to use without help. Children can enter a story idea, character name, or theme, and the ai storytelling tool creates a full story in seconds.
            </p>
            <h3 className="text-xl sm:text-2xl font-bold text-[var(--fg)] mb-3 mt-4">
              Simple Story Creation Steps
            </h3>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              <li>Type a story idea or choose a topic</li>
              <li>The story creator understands the idea</li>
              <li>A fun story is created instantly</li>
            </ul>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              This friendly story builder makes storytelling easy and enjoyable.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Benefits of Using a Kids Story Generator
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Using an ai story creator helps children learn while having fun.
            </p>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              <li><strong>Encourages Creativity</strong> – The story generator helps kids imagine new adventures and exciting characters.</li>
              <li><strong>Improves Reading and Writing</strong> – A playful story builder supports vocabulary growth and sentence building.</li>
              <li><strong>Easy and Safe to Use</strong> – The ai story maker is simple enough for kids and does not require advanced skills.</li>
              <li><strong>Many Story Types</strong> – From fairy tales to animal adventures, the ai storytelling tool supports many child-friendly story styles.</li>
            </ul>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              AI Story Creator for Learning and Fun
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Kids can use an ai story creator for school projects, bedtime stories, or fun reading time. This story generator helps children understand how stories begin, grow, and end in a natural way.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Teachers and parents can also use the ai storytelling tool to encourage creativity and confidence in young learners.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Story Builder for Young Content Creators
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Young creators who enjoy writing can use a story builder to create stories they can share with friends or family. An ai story maker helps kids feel proud of their creativity and builds interest in storytelling.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Why Choose an AI Storytelling Tool for Kids?
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              An ai storytelling tool makes storytelling fun, simple, and stress-free for children. As a friendly story creator, it supports learning, imagination, and creativity in a safe way.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Start Creating Fun Stories With an AI Story Creator
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              If your child loves stories and imagination, an AI Story Creator is the perfect story generator to explore creativity. This easy ai story maker and story builder helps kids turn small ideas into fun stories every day.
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

export default StoryCreator;

