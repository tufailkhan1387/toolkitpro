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
    document.title = 'AI Drawing Assistant | Learn to Draw with Step-by-Step Guidance';
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 'Discover the ultimate AI drawing tool to learn to draw, improve your drawing practice, and create stunning artwork. Use this smart drawing assistant and AI art assistant for step-by-step drawing, sketching, and creative inspiration.');
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = 'Discover the ultimate AI drawing tool to learn to draw, improve your drawing practice, and create stunning artwork. Use this smart drawing assistant and AI art assistant for step-by-step drawing, sketching, and creative inspiration.';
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
              AI Drawing Assistant: Transform Your Creative Vision
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Unlock your artistic potential with an AI drawing assistant, a smart drawing helper that guides artists, designers, and hobbyists to bring their ideas to life effortlessly. Whether you want to learn to draw, practice your skills, or experiment with digital art, this AI art assistant provides real-time suggestions and endless creative possibilities.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Enhance Your Creativity Instantly
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              With this AI drawing tool, you don't need to struggle with blank canvases or complex techniques. It serves as a drawing guide, helping you refine your sketches, suggest color palettes, and even generate complete artwork based on your ideas. Perfect for beginners and professionals alike, it makes drawing practice smoother and more enjoyable.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Features That Make Art Easy
            </h2>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              <li><strong>Step-by-Step Drawing:</strong> Follow clear instructions to create impressive sketches, even if you're just starting to learn to draw.</li>
              <li><strong>Smart Sketching Tool:</strong> The sketching tool provides real-time corrections and suggestions while you draw.</li>
              <li><strong>Style and Color Assistance:</strong> AI recommends harmonious color schemes and artistic styles for your creations.</li>
              <li><strong>Creative Inspiration:</strong> When facing a block, the drawing assistant offers fresh ideas to keep your creativity flowing.</li>
              <li><strong>Time-Saving Tools:</strong> Automate repetitive tasks, allowing you to focus on your artistic expression.</li>
            </ul>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              By integrating advanced AI, this drawing helper bridges the gap between imagination and execution, making digital art accessible to everyone. Whether you're using it as a drawing guide, step-by-step drawing tool, or full AI art assistant, your creative journey becomes easier, faster, and more fun.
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

