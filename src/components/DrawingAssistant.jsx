import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RelatedTools from './RelatedTools';
import { apiUrl } from '../lib/api';


const DrawingAssistant = () => {
  const [description, setDescription] = useState('');
  const [style, setStyle] = useState('cartoon');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  // Set meta tags
  useEffect(() => {
    document.title = 'AI Drawing Assistant | Learn to Draw Step by Step';
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 'Learn to draw with an AI Drawing Assistant. Get step-by-step drawing guidance, creative ideas, sketching practice, and helpful AI art support for every skill level.');
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = 'Learn to draw with an AI Drawing Assistant. Get step-by-step drawing guidance, creative ideas, sketching practice, and helpful AI art support for every skill level.';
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

  const styles = [
    { value: 'cartoon', label: 'Cartoon' },
    { value: 'realistic', label: 'Realistic' },
    { value: 'simple', label: 'Simple' },
    { value: 'anime', label: 'Anime' }
  ];

  const handleCreate = async () => {
    if (!description.trim()) {
      setError('Please describe what you want to draw.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch(apiUrl('//ai/kids-drawing'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description, style })
      });

      if (res.ok) {
        const data = await res.json();
        setResult(data);
      } else {
        const errorData = await res.json().catch(() => ({ error: 'Unknown error' }));
        setError(errorData.details || errorData.error || 'Failed to create drawing guide.');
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
        <div className="text-5xl sm:text-6xl mb-4">🎨</div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-3">
          AI Drawing Assistant
        </h1>

      </div>

      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
          <h2 className="text-xl sm:text-2xl font-bold mb-6 text-[var(--fg)]">What to Draw?</h2>

          <div className="mb-6">
            <label htmlFor="description" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
              Describe what you want to draw:
            </label>
            <input
              type="text"
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g., A cute cat, A rainbow, A spaceship, A flower"
              className="w-full px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#f5576c] transition-colors"
            />
          </div>

          <div className="mb-6">
            <label htmlFor="style" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
              Drawing Style:
            </label>
            <select
              id="style"
              value={style}
              onChange={(e) => setStyle(e.target.value)}
              className="w-full px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#f5576c] transition-colors"
            >
              {styles.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={handleCreate}
            disabled={isLoading}
            className="w-full px-6 py-4 bg-gradient-to-r from-[#f093fb] to-[#f5576c] text-white rounded-xl text-base sm:text-lg font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#f5576c]/30 disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none"
          >
            {isLoading ? 'Creating...' : '🎨 Create Drawing Guide'}
          </button>

          {error && (
            <div className="mt-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl">
              <p className="text-red-600 dark:text-red-400 text-sm sm:text-base">{error}</p>
            </div>
          )}

          {result && (
            <div className="mt-8 space-y-6">
              {result.instructions && (
                <div>
                  <h3 className="text-lg font-semibold mb-3 text-[#f5576c]">Step-by-Step Instructions:</h3>
                  <div className="bg-gradient-to-r from-[#ffeaa7] to-[#fdcb6e] border border-[var(--border)] rounded-xl p-4 sm:p-6">
                    <p className="text-[var(--fg)] text-sm sm:text-base whitespace-pre-wrap leading-relaxed">
                      {result.instructions}
                    </p>
                  </div>
                </div>
              )}

              {result.tips && (
                <div>
                  <h3 className="text-lg font-semibold mb-3 text-[#f5576c]">💡 Tips:</h3>
                  <div className="bg-gradient-to-r from-[#ffeaa7] to-[#fdcb6e] border border-[var(--border)] rounded-xl p-4 sm:p-6">
                    <p className="text-[var(--fg)] text-sm sm:text-base whitespace-pre-wrap leading-relaxed">
                      {result.tips}
                    </p>
                  </div>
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
          <RelatedTools currentToolHref="/drawing-assistant" />
        </div>
        {/* Content Sections */}
        <div className="mt-12 space-y-8">
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Create, Explore, and Improve Your Ideas With an AI Drawing Assistant
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Create, explore, and improve your ideas with an AI Drawing Assistant that makes learning and practicing drawing easier. Whether you are a beginner, student, artist, or creative learner, this ai drawing tool can help you develop ideas, understand techniques, and follow a clear drawing guide without needing advanced skills.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Learn to Draw Step by Step
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Complex drawings can feel overwhelming when you do not know where to begin. With step-by-step drawing guidance, you can break an idea into simple stages, starting with basic shapes before adding proportions, details, shading, and finishing touches.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              This approach makes it easier to learn to draw while building confidence through regular practice.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Get Ideas for Drawing Practice
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Not sure what to sketch today? Use the AI to discover new ideas for drawing practice based on your interests and skill level. You can explore simple exercises, creative prompts, character ideas, nature subjects, objects, and imaginative scenes.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Regular practice can help you become more comfortable with shapes, proportions, composition, and visual details.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Use an AI Drawing Tool for Creative Ideas
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              An ai drawing tool can be useful when you experience creative blocks. Describe what you want to create and use AI to explore possible concepts, subjects, poses, scenes, and drawing exercises.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Instead of starting with a blank page, you can use these suggestions as a foundation for your next sketch.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Follow a Simple Drawing Guide
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              A good drawing guide should make difficult concepts easier to understand. AI can explain how to approach a drawing, identify the major shapes, organize the composition, and gradually add details.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              You can also ask for simpler explanations or additional steps when a technique feels difficult.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Your Personal Drawing Helper
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Think of an AI drawing helper as a creative companion that supports your learning process. It can help you brainstorm ideas, explain drawing techniques, suggest exercises, and provide direction when you are unsure what to do next.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Practice Characters and Figures
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Character drawing involves proportions, poses, expressions, clothing, and other details. AI can help you break these elements into manageable drawing exercises so you can practice each part individually.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Explore Sketching Ideas
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              A sketching tool can help you explore quick concepts before developing a finished drawing. Experiment with different subjects, compositions, poses, and creative ideas without worrying about making every sketch perfect.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Improve Your Creative Process
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Planning is an important part of creating artwork. Use AI to organize your ideas, develop concepts, and decide which elements to include before beginning your final piece.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              AI Art Assistant for Creative Exploration
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              An ai art assistant can support more than basic drawing practice. It can help you brainstorm artwork concepts, explore visual ideas, develop characters, and plan creative projects.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Whether you are working on an illustration, comic, school project, personal artwork, or simple sketch, AI can help you move from an initial idea toward something you can create.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">
              Drawing Support for Every Skill Level
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-6">
              You do not need to be an experienced artist to use an AI drawing assistant. Beginners can learn fundamental concepts, while experienced artists can use AI to explore new ideas and overcome creative blocks.
            </p>
            <div className="space-y-6">
              {[
                { title: 'For Beginners', desc: 'Start with basic shapes, simple objects, and easy exercises. Gradually increase the difficulty as your confidence grows.' },
                { title: 'For Students', desc: 'Use AI guidance to understand art concepts, practice drawing techniques, and explore ideas for creative assignments.' },
                { title: 'For Artists', desc: 'Use AI as a brainstorming partner for characters, scenes, compositions, and new creative directions.' },
                { title: 'For Creative Learners', desc: 'Explore different subjects and practice techniques that match your interests. You can request beginner-friendly explanations or more detailed guidance whenever needed.' }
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
              Turn Ideas Into Simple Drawing Steps
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Sometimes the hardest part is simply knowing where to start. Describe the subject you want to draw and ask for a practical sequence of steps.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              For example, you can request guidance for drawing a cartoon character, realistic eye, mountain landscape, cute animal, or everyday object. Breaking the subject into smaller parts makes the process easier to understand and practice.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Build Better Drawing Habits
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Drawing skills improve through regular practice. Instead of waiting for inspiration, use AI to create small exercises that encourage consistent learning.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg font-semibold mb-2">Try practicing:</p>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              <li>Basic shapes and forms</li>
              <li>Facial expressions</li>
              <li>Character poses</li>
              <li>Animals and nature</li>
              <li>Everyday objects</li>
              <li>Landscapes and scenery</li>
              <li>Light and shadow</li>
              <li>Cartoon characters</li>
              <li>Creative compositions</li>
              <li>Quick sketching exercises</li>
            </ul>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              The goal is to practice consistently, experiment with different subjects, and gradually improve your skills.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">
              Why Use an AI Drawing Assistant?
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-6">
              An AI drawing assistant combines creative brainstorming with practical learning support. It can help you find ideas, understand techniques, and approach difficult drawings with greater confidence.
            </p>
            <div className="space-y-6">
              {[
                { title: 'Get Creative Ideas Quickly', desc: 'When you need inspiration, AI can suggest subjects, prompts, and exercises based on what you want to practice.' },
                { title: 'Learn at Your Own Pace', desc: 'Ask questions whenever you need help and request simpler or more detailed explanations depending on your experience.' },
                { title: 'Practice With Clear Guidance', desc: 'Step-by-step drawing instructions can make complicated artwork easier to approach by dividing it into manageable stages.' },
                { title: 'Overcome Creative Blocks', desc: 'When you do not know what to draw, an AI drawing helper can provide fresh ideas and creative challenges to keep you moving.' }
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
              From Sketching to Finished Artwork
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Every artwork starts with an idea. The right guidance can make it easier to turn that idea into a practical sketch. An AI Drawing Assistant helps you explore concepts, understand drawing steps, and develop your creative skills through regular practice.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Whether you want to learn to draw, improve your drawing practice, explore new sketching ideas, or use an ai art assistant for creative brainstorming, AI can become a useful companion throughout your artistic journey.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Start with an idea, follow the steps, and keep practicing to bring your next drawing to life.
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

export default DrawingAssistant;

