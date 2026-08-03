import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const RandomNumberGenerator = () => {
  const [min, setMin] = useState(1);
  const [max, setMax] = useState(100);
  const [result, setResult] = useState(null);

  useEffect(() => {
    // Set meta tags
    document.title = 'Random Number Generator – Generate Numbers Instantly Online';
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 'Use our online random number generator to generate numbers quickly and fairly. Perfect for contests, games, or coding. Try our RNG generator now.');
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = 'Use our online random number generator to generate numbers quickly and fairly. Perfect for contests, games, or coding. Try our RNG generator now.';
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

  const generate = () => {
    const a = parseFloat(min);
    const b = parseFloat(max);

    if (isNaN(a) || isNaN(b) || a > b) {
      alert('Check your min/max values.');
      return;
    }

    const n = Math.floor(Math.random() * (b - a + 1)) + a;
    setResult(n);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <div className="text-5xl sm:text-6xl mb-4">🎲</div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-3">
          Random Number Generator
        </h1>
        <p className="text-base sm:text-lg lg:text-xl opacity-90 max-w-2xl mx-auto">
          Generate random numbers for giveaways, tests, and simulations. Use them as seeds for AI experiments or simple decision-making.
        </p>
      </div>

      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
          <h2 className="text-xl sm:text-2xl font-bold mb-6 text-[var(--fg)]">Generate Random Number</h2>

          <div className="space-y-6 mb-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="min" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                  Min:
                </label>
                <input
                  type="number"
                  id="min"
                  value={min}
                  onChange={(e) => setMin(parseFloat(e.target.value) || 0)}
                  className="w-full px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#667eea] transition-colors"
                />
              </div>

              <div>
                <label htmlFor="max" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                  Max:
                </label>
                <input
                  type="number"
                  id="max"
                  value={max}
                  onChange={(e) => setMax(parseFloat(e.target.value) || 100)}
                  className="w-full px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#667eea] transition-colors"
                />
              </div>
            </div>
          </div>

          <button
            onClick={generate}
            className="w-full px-6 py-4 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-xl text-base sm:text-lg font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg mb-6"
          >
            🎲 Generate Random Number
          </button>

          {result !== null && (
            <div className="text-center">
              <div className="p-8 bg-[var(--accent-soft)] border-2 border-[var(--accent)] rounded-xl">
                <div className="text-sm text-[var(--muted)] mb-2">Random Number</div>
                <div className="text-5xl font-bold text-[var(--accent)]">{result}</div>
                <div className="text-xs text-[var(--muted)] mt-2">Between {min} and {max}</div>
              </div>
              <button
                onClick={() => navigator.clipboard.writeText(result.toString())}
                className="mt-4 px-6 py-3 bg-[var(--accent)] text-white rounded-xl font-semibold cursor-pointer transition-all hover:opacity-90"
              >
                📋 Copy
              </button>
            </div>
          )}
        </div>

        {/* Content Sections */}
        <div className="mt-12 space-y-8">
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Random Number Generator – Generate Numbers Instantly Online
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Looking for a fast and reliable random number generator? Our online random number tool makes it easy to generate random numbers for any purpose—lotteries, contests, gaming, or decision-making. With just a few clicks, you can get a truly randomized number without any hassle.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Features of Our RNG Generator
            </h2>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              <li><strong>Generate Random Number:</strong> Quickly create numbers within a specified range.</li>
              <li><strong>Random Picker:</strong> Pick random digits for games, raffles, or draws.</li>
              <li><strong>Online Randomizer:</strong> Access our tool anytime from your device, no installation needed.</li>
              <li><strong>Random Digit Generator:</strong> Generate single or multiple random digits for data or coding tasks.</li>
            </ul>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              How to Use the Random Number Tool
            </h2>
            <ol className="list-decimal list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              <li>Set the range or number of digits you need.</li>
              <li>Click on the "Generate" button.</li>
              <li>Instantly get your random number</li>
              <li>Copy or use the generated number wherever you need it.</li>
            </ol>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Benefits of Using an Online RNG Generator
            </h2>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              <li>Saves time compared to manual randomization.</li>
              <li>Ensures fairness and true randomness.</li>
              <li>Easy and user-friendly interface.</li>
              <li>Ideal for games, contests, coding, or decision-making.</li>
            </ul>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Experience the simplicity of our online random number generator today and get your numbers instantly.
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

export default RandomNumberGenerator;

