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
    document.title = 'AI Story Creator: Free Story Generator & AI Story Maker';
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 'Transform simple prompts into captivating short stories, novel outlines, and rich character arcs with an AI Story Creator and story builder tool. Eliminate writer\'s block instantly.');
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = 'Transform simple prompts into captivating short stories, novel outlines, and rich character arcs with an AI Story Creator and story builder tool. Eliminate writer\'s block instantly.';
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
              Bring Your Ideas to Life: How an AI Story Creator Transforms Creative Writing
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Every great book, film, or narrative started with a single spark of an idea. However, turning a raw concept into a fully fleshed-out story with compelling characters, believable dialogue, and engaging plot lines is often where writers hit a wall. Writer’s block, pacing issues, and plot holes can slow your creative process to a crawl.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              An AI story creator eliminates these roadblocks. By combining natural language processing (NLP), deep learning models, and narrative structure algorithms, an AI story maker serves as your 24/7 creative partner—helping you draft immersive short stories, build complex fictional worlds, and script captivating narratives in seconds.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              What Is an AI Story Creator?
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              An ai story creator is an intelligent narrative generation tool designed to transform prompts, character outlines, and themes into fully structured stories. Functioning as a versatile story generator and story builder, it is trained on vast libraries of literature and storytelling frameworks. It understands key elements of narrative craft—such as character arcs, atmospheric world-building, dialogue balance, suspenseful pacing, and emotional payoff.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Whether you need a quick bedtime story for kids, a sci-fi world outline, or a complete chapter for your upcoming novel, this ai storytelling tool turns simple text prompts into polished prose tailored to your chosen genre and tone.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              How It Works in 4 Simple Steps
            </h2>
            <ol className="list-decimal list-inside space-y-3 text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              <li><strong>Enter Your Concept or Prompt:</strong> Input a basic plot idea, character description, or theme into the story creator.</li>
              <li><strong>Customize Story Settings:</strong> Select your target genre (Sci-Fi, Fantasy, Thriller, Romance, Children’s), narrative perspective (First Person, Third Person Omniscient), target audience, and desired tone.</li>
              <li><strong>Generate &amp; Develop:</strong> Click generate to let the ai story maker draft your narrative, outline chapters, create dialogue, or introduce unexpected plot twists.</li>
              <li><strong>Refine &amp; Polish:</strong> Expand scenes, rewrite paragraphs, adjust dialogue balance, or export your draft directly into your creative workspace.</li>
            </ol>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Core Features of an AI Story Creator
            </h2>
            <ul className="list-disc list-inside space-y-3 text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              <li><strong>Multi-Genre Flexibility:</strong> Seamlessly adapts to any genre—from dark mystery and historical fiction to lighthearted fairy tales and epic fantasy.</li>
              <li><strong>Deep Character &amp; World Building:</strong> Acts as a powerful story builder to generate detailed character backstories, motivations, personality flaws, and rich atmospheric settings.</li>
              <li><strong>Plot Twist &amp; Outline Generators:</strong> Helps you structure three-act story arcs, resolve plot holes, and brainstorm surprising twists using an intuitive story generator.</li>
              <li><strong>Custom Pacing &amp; Tone Control:</strong> Adjust the ratio of descriptive narration to active dialogue, ensuring your story hits the exact mood you desire.</li>
              <li><strong>Dynamic Continuation:</strong> Stuck mid-sentence? This ai storytelling tool can analyze your existing draft and seamlessly continue writing in your unique voice.</li>
            </ul>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">
              Who Benefits from an AI Story Creator?
            </h2>
            <div className="overflow-x-auto rounded-xl border border-[var(--border)]">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead>
                  <tr className="bg-[var(--bg)] text-[var(--fg)]">
                    <th className="py-4 px-4 sm:px-6 font-bold border-b border-[var(--border)]">User Group</th>
                    <th className="py-4 px-4 sm:px-6 font-bold border-b border-[var(--border)]">Primary Benefit</th>
                  </tr>
                </thead>
                <tbody className="text-[var(--fg)]">
                  {[
                    ['Authors & Novelists', 'Overcome writer’s block, draft entire chapters faster, and explore alternate plot branches using an ai story creator.'],
                    ['Screenwriters & Playwrights', 'Generate dialogue ideas, build scene treatments, and test character dynamics with a smart story builder before scripting full scenes.'],
                    ['Educators & Parents', 'Use an ai story maker to instantly create customized, educational children’s stories or fun creative writing prompts for students.'],
                    ['Content Marketers & Brands', 'Craft relatable brand narratives, origin stories, and engaging fiction-style marketing campaigns using an ai storytelling tool.'],
                    ['Hobbyists & Game Designers', 'Leverage a versatile story generator to design lore, quest dialogues, non-player character (NPC) backstories, and interactive choose-your-own-adventure narratives.']
                  ].map((row, i) => (
                    <tr key={i} className="border-b border-[var(--border)] hover:bg-[var(--accent-soft)] transition-colors">
                      <td className="py-3 px-4 sm:px-6 font-semibold text-sm sm:text-base whitespace-nowrap">{row[0]}</td>
                      <td className="py-3 px-4 sm:px-6 opacity-80 text-sm sm:text-base">{row[1]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Unleash Your Imagination Today
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Writing doesn't have to be an isolating or frustrating process. With an ai story creator, you have an endless source of inspiration right at your fingertips. Take your raw ideas, build captivating worlds with an advanced story creator, and publish or share stories that move your audience—effortlessly.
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

