import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RelatedTools from './RelatedTools';
import { useToolFaqs } from '../hooks/useToolFaqs';

// Shown unless the FAQs are edited in the admin panel (Admin → FAQs).
const DEFAULT_FAQS = [
  { q: 'Does the tool count characters with spaces?', a: 'Yes, this character counter tool provides counts both with and without spaces.' },
  { q: 'Can I use it for long documents?', a: 'Yes, this online word counter supports both short and long text.' },
  { q: 'Does it save my content?', a: 'No, your text remains private and is not stored.' },
  { q: 'Is this tool free?', a: 'Yes, it is a completely free word count tool available online.' }
];

const WordCounter = () => {
  const faqs = useToolFaqs('/word-counter', DEFAULT_FAQS);
  const [text, setText] = useState('');
  const [stats, setStats] = useState({
    words: 0,
    characters: 0,
    sentences: 0,
    paragraphs: 0,
    charNoSpaces: 0,
    avgWordLen: 0,
    readTime: 0,
    speakTime: 0
  });

  useEffect(() => {
    // Set meta tags
    document.title = 'Word Counter – Free Word Count Tool Online to Count Words and Characters Instantly';
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 'Count words, characters, sentences, and paragraphs instantly. Accurate free word count tool online for bloggers, students, and SEO experts.');
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = 'Count words, characters, sentences, and paragraphs instantly. Accurate free word count tool online for bloggers, students, and SEO experts.';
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

  useEffect(() => {
    const words = text.trim() ? text.trim().split(/\s+/) : [];
    const wordCount = words.length;
    const charCount = text.length;
    const charNoSpaces = text.replace(/\s/g, '').length;
    const sentences = text.split(/[.!?]+/).filter(s => s.trim()).length;
    const paragraphs = text.split(/\n\n+/).filter(p => p.trim()).length;

    const avgWordLen = wordCount > 0 ? parseFloat((charNoSpaces / wordCount).toFixed(1)) : 0;
    const readTime = Math.ceil(wordCount / 200);
    const speakTime = Math.ceil(wordCount / 150);

    setStats({
      words: wordCount,
      characters: charCount,
      sentences: sentences || (text.trim() ? 1 : 0),
      paragraphs: paragraphs || (text.trim() ? 1 : 0),
      charNoSpaces,
      avgWordLen,
      readTime,
      speakTime
    });
  }, [text]);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <div className="text-5xl sm:text-6xl mb-4 text-white drop-shadow-lg">✍️</div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-3 text-white leading-tight">
          Online Word Counter Tool
        </h1>
      </div>

      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg space-y-8">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-[var(--accent-soft)] border border-[var(--border)] rounded-xl p-4 text-center transform transition-all hover:scale-[1.02]">
              <div className="text-2xl sm:text-3xl font-bold text-[var(--accent)] mb-1">{stats.words}</div>
              <div className="text-xs text-[var(--muted)] uppercase tracking-wider font-semibold">Words</div>
            </div>
            <div className="bg-[var(--accent-soft)] border border-[var(--border)] rounded-xl p-4 text-center transform transition-all hover:scale-[1.02]">
              <div className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-1">{stats.characters}</div>
              <div className="text-xs text-[var(--muted)] uppercase tracking-wider font-semibold">Characters</div>
            </div>
            <div className="bg-[var(--accent-soft)] border border-[var(--border)] rounded-xl p-4 text-center transform transition-all hover:scale-[1.02]">
              <div className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-1">{stats.sentences}</div>
              <div className="text-xs text-[var(--muted)] uppercase tracking-wider font-semibold">Sentences</div>
            </div>
            <div className="bg-[var(--accent-soft)] border border-[var(--border)] rounded-xl p-4 text-center transform transition-all hover:scale-[1.02]">
              <div className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-1">{stats.paragraphs}</div>
              <div className="text-xs text-[var(--muted)] uppercase tracking-wider font-semibold">Paragraphs</div>
            </div>
          </div>

          <div>
            <textarea
              id="textInput"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Start typing or paste your text here for instant analysis..."
              className="w-full min-h-[350px] px-4 py-4 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base resize-y focus:outline-none focus:border-[#667eea] transition-all shadow-inner leading-relaxed"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="flex flex-col gap-1 p-3 bg-[var(--bg)] border border-[var(--border)] rounded-xl shadow-sm">
              <span className="text-[10px] font-bold uppercase text-[var(--muted)] tracking-wider">Chars (No Spaces)</span>
              <span className="font-bold text-[var(--fg)]">{stats.charNoSpaces}</span>
            </div>
            <div className="flex flex-col gap-1 p-3 bg-[var(--bg)] border border-[var(--border)] rounded-xl shadow-sm">
              <span className="text-[10px] font-bold uppercase text-[var(--muted)] tracking-wider">Avg Word Length</span>
              <span className="font-bold text-[var(--fg)]">{stats.avgWordLen}</span>
            </div>
            <div className="flex flex-col gap-1 p-3 bg-[var(--bg)] border border-[var(--border)] rounded-xl shadow-sm">
              <span className="text-[10px] font-bold uppercase text-[var(--muted)] tracking-wider">Reading Time</span>
              <span className="font-bold text-[var(--fg)]">{stats.readTime} min</span>
            </div>
            <div className="flex flex-col gap-1 p-3 bg-[var(--bg)] border border-[var(--border)] rounded-xl shadow-sm">
              <span className="text-[10px] font-bold uppercase text-[var(--muted)] tracking-wider">Speaking Time</span>
              <span className="font-bold text-[var(--fg)]">{stats.speakTime} min</span>
            </div>
          </div>
        </div>

        <div className='mt-12'>
          {/* Related Tools */}
          <RelatedTools currentToolHref="/word-counter" />
        </div>

        {/* Content Sections */}
        <div className="mt-16 space-y-12">
          {/* H1 Intro Section */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-10 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">
              Word Counter – Free Word Count Tool Online
            </h2>
            <div className="space-y-4">
              <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                Writing content requires precision, especially when there are strict word limits, character restrictions, or SEO guidelines to follow. This word count tool online is a powerful and easy-to-use online writing tool that helps you instantly calculate word count, character count, sentences, and paragraphs in your text.
              </p>
              <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                Whether you are writing an academic essay, SEO blog post, product description, social media caption, or professional document, this word counter tool ensures your content meets the required length and structure. If you are looking for a fast and accurate online word counter, this free word count tool provides a simple and reliable solution.
              </p>
            </div>
          </section>

          {/* What is a Word Counter? */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-10 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">What is a Word Counter?</h2>
            <p className="text-[var(--muted)] text-base leading-relaxed mb-6">
              A word counter is an online utility that analyzes your text and provides detailed statistics in real time. This word and character counter helps writers maintain clarity, structure, and compliance with content guidelines.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                'Total word count',
                'Character count with spaces',
                'Character count without spaces',
                'Sentence count',
                'Paragraph count',
                'Estimated reading time'
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 p-3 bg-[var(--bg)] border border-[var(--border)] rounded-xl transition-colors hover:border-[var(--accent)]">
                  <span className="w-2 h-2 rounded-full bg-[var(--accent)]"></span>
                  <span className="text-sm font-semibold opacity-80">{item}</span>
                </div>
              ))}
            </div>
            <p className="mt-6 text-[var(--muted)] font-medium">
              It works as a complete word and character count tool and text length checker for all types of writing tasks.
            </p>
          </section>

          {/* Why Use a Word Counter Tool? */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-10 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">Why Use a Word Counter Tool?</h2>
            <p className="text-[var(--muted)] text-base leading-relaxed mb-6">Word and character limits are common in academic, professional, and digital content. Using a character counter tool or free word count tool ensures your content stays optimized and within required limits.</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h4 className="font-bold text-[var(--fg)] mb-4">Common in:</h4>
                <ul className="space-y-2">
                  {['Academic assignments', 'Blog posts', 'SEO content', 'Social media platforms', 'Job applications'].map((limit, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm text-[var(--muted)]">
                      <span className="text-blue-500">✓</span> {limit}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="font-bold text-[var(--fg)] mb-4">Helps you:</h4>
                <ul className="space-y-2">
                  {['Stay within word limits', 'Optimize content for SEO', 'Improve readability', 'Track writing progress', 'Avoid unnecessary length'].map((help, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm text-[var(--muted)]">
                      <span className="text-green-500">✓</span> {help}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* How to Use */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-10 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-10 text-center">How to Use the Word Count Tool Online</h2>
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
              {[
                { s: '1. Paste Text', d: 'Enter your content into the box.' },
                { s: '2. Auto-Count', d: 'Results update instantly.' },
                { s: '3. View Stats', d: 'Check words and chars.' },
                { s: '4. Edit Live', d: 'Watch changes in real time.' },
                { s: '5. Ready!', d: 'Copy your finalized text.' }
              ].map((step, i) => (
                <div key={i} className="text-center p-4 bg-[var(--bg)] border border-[var(--border)] rounded-xl">
                  <h4 className="font-bold text-sm mb-2 text-[var(--accent)]">{step.s}</h4>
                  <p className="text-xs opacity-60 leading-tight">{step.d}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Key Features */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-10 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-8">Key Features of Word Counter</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { t: 'Real-Time Updates', d: 'Instantly updates as you type or edit your content.' },
                { t: 'Character Accuracy', d: 'Displays count with and without spaces.' },
                { t: 'Detailed Analysis', d: 'Sentence and paragraph analysis to improve structure.' },
                { t: 'Time Estimation', d: 'Reading and speaking time estimation for engagement.' },
                { t: 'User-Friendly', d: 'Designed for students, writers, and SEO specialists.' },
                { t: 'Privacy Focused', d: 'Your text is never stored on our servers.' }
              ].map((feature, i) => (
                <div key={i} className="p-5 bg-[var(--bg)] border border-[var(--border)] rounded-xl shadow-sm border-l-4 border-l-[var(--accent)]">
                  <h3 className="font-bold text-[var(--fg)] mb-2 text-sm">{feature.t}</h3>
                  <p className="text-xs opacity-60 leading-relaxed font-medium">{feature.d}</p>
                </div>
              ))}
            </div>
          </section>

          {/* FAQ */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-10 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-10 text-center">Frequently Asked Questions (FAQs)</h2>
            <div className="space-y-4">
              {faqs.map((faq, i) => (
                <div key={i} className="p-6 bg-[var(--bg)] border border-[var(--border)] rounded-xl">
                  <h3 className="font-bold text-base mb-3 text-[var(--fg)]">
                    Q: {faq.q}
                  </h3>
                  <p className="text-[var(--muted)] leading-relaxed font-medium text-sm border-l-2 border-[var(--accent)] pl-4">
                    {faq.a}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Conclusion */}
          <section className="bg-gradient-to-r from-[#667eea] to-[#764ba2] rounded-2xl p-8 sm:p-12 shadow-xl text-center text-white">
            <h2 className="text-2xl sm:text-4xl font-bold mb-6">Conclusion</h2>
            <p className="text-base sm:text-lg opacity-90 leading-relaxed max-w-[800px] mx-auto mb-6">
              Word Counter is a fast, accurate, and easy-to-use word count tool online designed for writers, students, marketers, and SEO professionals.
            </p>
            <p className="text-sm sm:text-base opacity-80 max-w-[700px] mx-auto leading-relaxed">
              As a complete word and character counter and reliable text length checker, it helps you manage content length, improve structure, and meet required guidelines efficiently. Whether you need a quick online word counter or a professional online writing tool, this solution ensures your writing stays precise, optimized, and effective.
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

export default WordCounter;
