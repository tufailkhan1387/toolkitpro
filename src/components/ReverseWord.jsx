import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RelatedTools from './RelatedTools';

const ReverseWord = () => {
  const [text, setText] = useState('');
  const [result, setResult] = useState('');

  useEffect(() => {
    // Set meta tags
    document.title = 'Reverse Words Online – Free Word Reverser & Backward Text Generator';
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 'Quickly reverse words, sentences, or paragraphs with our free word reverser and backward text generator. Flip words online instantly!');
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = 'Quickly reverse words, sentences, or paragraphs with our free word reverser and backward text generator. Flip words online instantly!';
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

  const handleReverse = () => {
    const reversed = text.split(' ').reverse().join(' ');
    setResult(reversed);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(result);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <div className="text-5xl sm:text-6xl mb-4">🔃</div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-3">
          Reverse Word
        </h1>
        <p className="text-base sm:text-lg lg:text-xl opacity-90 max-w-2xl mx-auto">
          Reverse the order of words in your text.
        </p>
      </div>

      <div className="flex-1 w-full max-w-[900px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 min-w-0">
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
          <h2 className="text-xl sm:text-2xl font-bold mb-6 text-[var(--fg)]">Reverse Word Order</h2>

          <div className="mb-6">
            <label htmlFor="text" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
              Text:
            </label>
            <textarea
              id="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Type or paste your text here..."
              className="w-full min-h-[200px] px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base resize-y focus:outline-none focus:border-[#667eea] transition-colors"
            />
          </div>

          <button
            onClick={handleReverse}
            className="w-full px-6 py-4 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-xl text-base sm:text-lg font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg mb-6"
          >
            🔃 Reverse Words
          </button>

          {result && (
            <div>
              <label className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                Result:
              </label>
              <textarea
                value={result}
                readOnly
                className="w-full min-h-[200px] px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base resize-y"
              />
              <button
                onClick={handleCopy}
                className="mt-3 px-4 py-2 bg-[var(--accent)] text-white rounded-lg font-semibold cursor-pointer transition-all hover:opacity-90"
              >
                📋 Copy to Clipboard
              </button>
            </div>
          )}
        </div>
<div className='mt-12'>
   {/* Related Tools */}
   <RelatedTools currentToolHref="/reverse-word" />
</div>
        {/* Content Sections */}
        <div className="mt-12 space-y-8">
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Reverse Words: Online Tool to Reverse Text Instantly
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Looking for a simple way to reverse words or flip your text backward? Our online word reverser tool lets you quickly generate reversed text, whether it's a single word, sentence, or paragraph. Perfect for social media fun, coding exercises, or creative writing, this backward text generator is free and easy to use.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              What is a Reverse Words Tool?
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              A reverse words tool takes your input text and flips it from end to start. You can use it to:
            </p>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              <li>Reverse a single word or phrase</li>
              <li>Flip entire sentences with our reverse sentence generator</li>
              <li>Create mirrored or backward text for creative purposes</li>
            </ul>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              How to Use a Word Reverser
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Using a word reverser is simple:
            </p>
            <ol className="list-decimal list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              <li>Enter your text in the input box</li>
              <li>Click the "Reverse" button</li>
              <li>Copy or share your flipped words instantly</li>
            </ol>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Benefits of Using a Backward Text Generator
            </h2>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              <li><strong>Quick and easy:</strong> Reverse words in seconds</li>
              <li><strong>Creative writing:</strong> Add a fun twist to your content</li>
              <li><strong>Social media ready:</strong> Make your posts unique with flipped text</li>
            </ul>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Flip Words for Fun or Function
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Whether you need a flip words tool for personal projects, coding exercises, or just for fun, this reverse words generator makes it simple. Generate backward text and impress your friends, or use it for secret messages and puzzles.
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

export default ReverseWord;

