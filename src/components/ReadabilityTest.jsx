import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RelatedTools from './RelatedTools';

const ReadabilityTest = () => {
  const [text, setText] = useState('');
  const [results, setResults] = useState(null);

  useEffect(() => {
    // Set meta tags
    document.title = 'Readability Test Tool Check and Improve Text Readability';
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 'Analyze your content with our Readability Test Tool. Check reading level, clarity, and readability scores to make your writing easy to understand.');
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = 'Analyze your content with our Readability Test Tool. Check reading level, clarity, and readability scores to make your writing easy to understand.';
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

  const countSyllables = (word) => {
    word = word.toLowerCase().replace(/[^a-z]/g, '');
    if (word.length <= 3) return 1;
    word = word.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '');
    word = word.replace(/^y/, '');
    const matches = word.match(/[aeiouy]{1,2}/g);
    return matches ? matches.length : 1;
  };

  const analyzeReadability = () => {
    const textValue = text.trim();
    if (!textValue) {
      alert('Please enter some text to analyze.');
      return;
    }

    const sentences = textValue.split(/[.!?]+/).filter(s => s.trim());
    const words = textValue.split(/\s+/).filter(w => w.match(/[a-zA-Z]/));
    const totalSyllables = words.reduce((sum, word) => sum + countSyllables(word), 0);

    const wordCount = words.length;
    const sentenceCount = sentences.length || 1;
    const avgWordsPerSentence = parseFloat((wordCount / sentenceCount).toFixed(1));
    const avgSyllablesPerWord = parseFloat((totalSyllables / wordCount).toFixed(2));

    // Flesch Reading Ease
    const flesch = 206.835 - (1.015 * avgWordsPerSentence) - (84.6 * avgSyllablesPerWord);
    const fleschScore = Math.max(0, Math.min(100, Math.round(flesch)));

    // Flesch-Kincaid Grade Level
    const gradeLevel = (0.39 * avgWordsPerSentence) + (11.8 * avgSyllablesPerWord) - 15.59;
    const grade = Math.max(1, Math.round(gradeLevel));

    let readingEase, audienceTitle, audienceDesc;
    if (fleschScore >= 90) {
      readingEase = 'Very Easy';
      audienceTitle = '5th Grade';
      audienceDesc = 'Very easy to read. Easily understood by an average 11-year-old student.';
    } else if (fleschScore >= 80) {
      readingEase = 'Easy';
      audienceTitle = '6th Grade';
      audienceDesc = 'Easy to read. Conversational English for consumers.';
    } else if (fleschScore >= 70) {
      readingEase = 'Fairly Easy';
      audienceTitle = '7th Grade';
      audienceDesc = 'Fairly easy to read. Good for most content.';
    } else if (fleschScore >= 60) {
      readingEase = 'Standard';
      audienceTitle = '8th-9th Grade';
      audienceDesc = 'Plain English. Easily understood by 13-15 year old students.';
    } else if (fleschScore >= 50) {
      readingEase = 'Fairly Difficult';
      audienceTitle = '10th-12th Grade';
      audienceDesc = 'Fairly difficult to read. Best for high school level readers.';
    } else if (fleschScore >= 30) {
      readingEase = 'Difficult';
      audienceTitle = 'College';
      audienceDesc = 'Difficult to read. Best for college-level readers.';
    } else {
      readingEase = 'Very Difficult';
      audienceTitle = 'College Graduate';
      audienceDesc = 'Very difficult to read. Best for university graduates.';
    }

    setResults({
      fleschScore,
      grade,
      readingEase,
      avgWordsPerSentence,
      avgSyllablesPerWord,
      audienceTitle,
      audienceDesc
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      <div className="bg-gradient-to-r from-[#10b981] to-[#06b6d4] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <div className="text-5xl sm:text-6xl mb-4">📊</div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-3">
          Readability Test
        </h1>

      </div>

      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
          <h2 className="text-xl sm:text-2xl font-bold mb-6 text-[var(--fg)]">Analyze Readability</h2>

          <div className="mb-6">
            <label htmlFor="textInput" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
              Enter your text to analyze:
            </label>
            <textarea
              id="textInput"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste your content here to analyze its readability..."
              className="w-full min-h-[200px] px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base resize-y focus:outline-none focus:border-[#10b981] transition-colors"
            />
          </div>

          <button
            onClick={analyzeReadability}
            className="w-full px-6 py-4 bg-gradient-to-r from-[#10b981] to-[#06b6d4] text-white rounded-xl text-base sm:text-lg font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg mb-6"
          >
            📊 Analyze Readability
          </button>

          {results && (
            <div className="mt-8">
              <div className="grid grid-cols-1 sm:grid-cols-[200px_1fr] gap-8 mb-8">
                <div className="flex justify-center">
                  <div
                    className="w-[150px] h-[150px] rounded-full flex items-center justify-center"
                    style={{
                      background: `conic-gradient(#10b981 ${results.fleschScore}%, var(--border) 0)`
                    }}
                  >
                    <div className="w-[120px] h-[120px] rounded-full bg-[var(--card-bg)] flex flex-col items-center justify-center">
                      <div className="text-4xl font-bold text-[#10b981]">{results.fleschScore}</div>
                      <div className="text-xs text-[var(--muted)]">Flesch Score</div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-[var(--accent-soft)] rounded-xl">
                    <h4 className="text-xs text-[var(--muted)] mb-1">Grade Level</h4>
                    <div className="text-2xl font-semibold text-[#10b981]">Grade {results.grade}</div>
                    <div className="text-xs text-[var(--muted)] mt-1">US school grade</div>
                  </div>
                  <div className="p-4 bg-[var(--accent-soft)] rounded-xl">
                    <h4 className="text-xs text-[var(--muted)] mb-1">Reading Ease</h4>
                    <div className="text-2xl font-semibold text-[#10b981]">{results.readingEase}</div>
                    <div className="text-xs text-[var(--muted)] mt-1">Difficulty level</div>
                  </div>
                  <div className="p-4 bg-[var(--accent-soft)] rounded-xl">
                    <h4 className="text-xs text-[var(--muted)] mb-1">Avg. Sentence</h4>
                    <div className="text-2xl font-semibold text-[#10b981]">{results.avgWordsPerSentence}</div>
                    <div className="text-xs text-[var(--muted)] mt-1">Words per sentence</div>
                  </div>
                  <div className="p-4 bg-[var(--accent-soft)] rounded-xl">
                    <h4 className="text-xs text-[var(--muted)] mb-1">Avg. Word</h4>
                    <div className="text-2xl font-semibold text-[#10b981]">{results.avgSyllablesPerWord}</div>
                    <div className="text-xs text-[var(--muted)] mt-1">Syllables per word</div>
                  </div>
                </div>
              </div>

              <div className="p-6 bg-[var(--accent-soft)] rounded-xl">
                <h3 className="text-lg font-semibold mb-2 text-[var(--fg)]">{results.audienceTitle}</h3>
                <p className="text-sm text-[var(--muted)]">{results.audienceDesc}</p>
              </div>
            </div>
          )}
        </div>

        <div className='mt-12'>
          {/* Related Tools */}
          <RelatedTools currentToolHref="/readability-test" />
        </div>
        {/* Content Sections */}
        <div className="mt-12 space-y-8">
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Readability Test Tool – Check and Improve Your Content's Readability Easily
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Check how easy your content is to read and understand with our Readability Test Tool. Whether you're creating blog posts, articles, or web content, this tool helps you ensure your text connects with your audience.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Analyze Your Content Quickly
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Our online readability checker evaluates your text using popular readability formulas, giving you clear scores and insights. With a few clicks, you can see how your content ranks for ease of reading and identify areas to improve.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Key Features:
            </h2>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              <li><strong>Readability Analyzer:</strong> Get detailed readability results instantly.</li>
              <li><strong>Text Readability Analyzer:</strong> Measure the complexity of your writing.</li>
              <li><strong>Reading Level Checker:</strong> Determine the suitable audience level for your content.</li>
              <li><strong>Content Readability Tool:</strong> Improve clarity and engagement for better communication.</li>
              <li><strong>Readability Score Checker:</strong> Identify sections that need simplification.</li>
              <li><strong>Text Clarity Checker:</strong> Ensure your writing is clear and easy to follow.</li>
              <li><strong>User-Friendly Interface:</strong> No technical skills needed to analyze your text.</li>
            </ul>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Why Use a Readability Checker Tool?
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Good writing is clear writing. By using a readability analysis tool, you can make sure your message is easily understood, improve audience engagement, and make your content more effective. Perfect for writers, marketers, educators, and anyone who wants their text to be reader-friendly.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mt-4">
              Test your content today with our Readability Test Tool and make your writing easy to read for everyone.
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

export default ReadabilityTest;

