import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RelatedTools from './RelatedTools';

const ReverseLines = () => {
  const [text, setText] = useState('');
  const [result, setResult] = useState('');

  useEffect(() => {
    // Set meta tags
    document.title = 'Reverse Text Lines Tool for Reverse List Order and Line Sequence';
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 'Quickly reverse text lines and flip the order of your content with our tool. Ideal for creating reverse list order, adjusting line sequence, and fast text manipulation online.');
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = 'Quickly reverse text lines and flip the order of your content with our tool. Ideal for creating reverse list order, adjusting line sequence, and fast text manipulation online.';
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
    const reversed = text.split('\n').reverse().join('\n');
    setResult(reversed);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(result);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <div className="text-5xl sm:text-6xl mb-4">↕️</div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-3">
          Reverse Lines
        </h1>
        <p className="text-base sm:text-lg lg:text-xl opacity-90 max-w-2xl mx-auto">
          Reverse the order of lines in your text.
        </p>
      </div>

      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
          <h2 className="text-xl sm:text-2xl font-bold mb-6 text-[var(--fg)]">Reverse Line Order</h2>

          <div className="mb-6">
            <label htmlFor="text" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
              Text (one item per line):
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
            ↕️ Reverse Lines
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
   <RelatedTools currentToolHref="/reverse-lines" />
</div>
        {/* Content Sections */}
        <div className="mt-12 space-y-8">
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Reverse Text Lines Tool
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Looking for an easy way to reverse text lines or flip the order of your content? Our Reverse Text Lines Tool makes it simple. Whether you're working on a reverse list order, text documents, or creative writing, you can instantly rearrange the line sequence without any hassle. Just paste your content, click a button, and get the reversed version in seconds.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              How It Works
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Using our Reverse Text Lines Tool is straightforward. Simply paste your text into the tool, and it automatically rearranges the line sequence from last to first. This is perfect for developers, writers, or anyone who needs to manipulate text quickly and efficiently.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Benefits of Reversing Text Lines
            </h2>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              <li><strong>Save Time:</strong> Instantly reverse long lists or paragraphs.</li>
              <li><strong>Enhance Creativity:</strong> Experiment with text structures for creative writing or brainstorming.</li>
              <li><strong>Simplify Tasks:</strong> Useful for reverse list order, coding, data processing, and text analysis.</li>
            </ul>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              With this tool, reversing text lines has never been easier. It's online, fast, and completely free—no installation required.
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

export default ReverseLines;

