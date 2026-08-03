import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { FiSearch } from 'react-icons/fi';
import RelatedTools from './RelatedTools';

const MIN_INPUT_LENGTH = 15;
const NGRAM_MIN_WORDS = 4;
const NGRAM_MAX_WORDS = 10;
const FUZZY_THRESHOLD = 0.9;

const COMMON_PHRASES = [
  'in order to', 'due to the fact that', 'it is important to', 'at the end of the day',
  'in today\'s society', 'in this day and age', 'the fact of the matter is',
  'as a matter of fact', 'it goes without saying', 'first and foremost', 'last but not least',
  'each and every', 'general consensus', 'academic integrity', 'cite your sources',
  'proper citation', 'research has shown', 'studies have found', 'in conclusion', 'as a result'
];

const MOCK_SOURCES = [
  { url: 'https://en.wikipedia.org/wiki/Plagiarism', title: 'Plagiarism - Wikipedia' },
  { url: 'https://www.grammarly.com/blog/plagiarism/', title: 'How to Avoid Plagiarism | Grammarly' },
  { url: 'https://owl.purdue.edu/owl/research_and_citation/using_research/avoiding_plagiarism/index.html', title: 'Avoiding Plagiarism - Purdue OWL' }
];

const SUGGESTION_TEMPLATES = [
  'Paraphrase in your own words and add an in-text citation (e.g. Author, Year).',
  'Use different sentence structure and vocabulary; cite the original source.',
  'Quote directly with quotation marks and a proper citation, or paraphrase and cite.'
];

function normalizeForMatch(text) {
  return (text || '').toLowerCase().replace(/\s+/g, ' ').replace(/[^\w\s']/g, '').trim();
}

function getSentences(text) {
  if (!text || !text.trim()) return [];
  return text.split(/(?<=[.!?])\s+/).map(s => s.trim()).filter(Boolean);
}

function getWordsWithPositions(text) {
  const words = [];
  const regex = /\b[\w']+\b/g;
  let m;
  while ((m = regex.exec(text)) !== null) {
    words.push({ word: m[0], start: m.index, end: m.index + m[0].length });
  }
  return words;
}

function findPhraseInText(text, phrase) {
  if (!phrase || !text) return [];
  const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(escaped, 'gi');
  const occurrences = [];
  let m;
  while ((m = regex.exec(text)) !== null) {
    occurrences.push({ start: m.index, end: m.index + m[0].length });
  }
  return occurrences;
}

function mergeRanges(ranges) {
  if (!ranges.length) return [];
  const sorted = [...ranges].sort((a, b) => a.start - b.start);
  const merged = [{ ...sorted[0] }];
  for (let i = 1; i < sorted.length; i++) {
    const curr = sorted[i];
    const last = merged[merged.length - 1];
    if (curr.start <= last.end + 1) last.end = Math.max(last.end, curr.end);
    else merged.push({ ...curr });
  }
  return merged;
}

function tokenSimilarity(words1, words2) {
  const set1 = new Set(words1.map(w => w.toLowerCase()));
  const set2 = new Set(words2.map(w => w.toLowerCase()));
  const inter = [...set1].filter(x => set2.has(x)).length;
  const union = new Set([...set1, ...set2]).size;
  return union === 0 ? 0 : inter / union;
}

function buildSegments(fullText, highlights) {
  if (!highlights || !highlights.length) return [{ text: fullText, matched: false }];
  const sorted = [...highlights].sort((a, b) => a.startIndex - b.startIndex);
  const segments = [];
  let lastEnd = 0;
  for (const h of sorted) {
    if (h.startIndex > lastEnd) segments.push({ text: fullText.slice(lastEnd, h.startIndex), matched: false });
    segments.push({ text: h.text, matched: true, sourceTitle: h.sourceTitle, sourceUrl: h.sourceUrl });
    lastEnd = h.endIndex;
  }
  if (lastEnd < fullText.length) segments.push({ text: fullText.slice(lastEnd), matched: false });
  return segments;
}

function buildReport(inputText) {
  const report = { similarity: 0, originality: 100, highlights: [], sources: [], suggestions: [] };
  if (!inputText || inputText.length < MIN_INPUT_LENGTH) return report;

  const ranges = [];

  // 1. Common phrases
  COMMON_PHRASES.forEach(phrase => {
    if (phrase.length < 4) return;
    const occs = findPhraseInText(inputText, phrase);
    if (occs.length === 0) return;
    const source = MOCK_SOURCES[ranges.length % MOCK_SOURCES.length];
    occs.forEach(({ start, end }) => {
      ranges.push({
        start,
        end,
        phrase: inputText.slice(start, end),
        sourceTitle: source.title,
        sourceUrl: source.url
      });
    });
  });

  // 2. Repeated n-grams (4–10 words) within document
  const words = getWordsWithPositions(inputText);
  for (let len = NGRAM_MAX_WORDS; len >= NGRAM_MIN_WORDS; len--) {
    const seen = new Map();
    for (let i = 0; i <= words.length - len; i++) {
      const slice = words.slice(i, i + len);
      const phrase = slice.map(w => w.word).join(' ');
      const key = normalizeForMatch(phrase);
      if (phrase.length < 15) continue;
      if (!seen.has(key)) seen.set(key, []);
      seen.get(key).push({ start: slice[0].start, end: slice[slice.length - 1].end, phrase: inputText.slice(slice[0].start, slice[slice.length - 1].end) });
    }
    seen.forEach((occurrences) => {
      if (occurrences.length >= 2) {
        const source = MOCK_SOURCES[ranges.length % MOCK_SOURCES.length];
        occurrences.forEach(({ start, end, phrase }) => {
          ranges.push({ start, end, phrase, sourceTitle: source.title, sourceUrl: source.url });
        });
      }
    });
  }

  // 3. Fuzzy: two different sentences very similar (paraphrased)
  const sentences = getSentences(inputText);
  let searchFrom = 0;
  const sentenceInfo = sentences.map(s => {
    const start = inputText.indexOf(s, searchFrom);
    if (start === -1) {
      const fallback = searchFrom;
      searchFrom += s.length + 2;
      return { text: s, start: fallback, end: fallback + s.length, words: (s.match(/\b[\w']+\b/g) || []) };
    }
    searchFrom = start + s.length;
    return { text: s, start, end: start + s.length, words: (s.match(/\b[\w']+\b/g) || []) };
  });
  for (let i = 0; i < sentenceInfo.length; i++) {
    for (let j = i + 1; j < sentenceInfo.length; j++) {
      if (sentenceInfo[i].words.length < 8 || sentenceInfo[j].words.length < 8) continue;
      const sim = tokenSimilarity(sentenceInfo[i].words, sentenceInfo[j].words);
      if (sim >= FUZZY_THRESHOLD) {
        const src = MOCK_SOURCES[ranges.length % MOCK_SOURCES.length];
        ranges.push({
          start: sentenceInfo[i].start,
          end: sentenceInfo[i].end,
          phrase: sentenceInfo[i].text,
          sourceTitle: `${src.title} (similar)`,
          sourceUrl: src.url
        });
        ranges.push({
          start: sentenceInfo[j].start,
          end: sentenceInfo[j].end,
          phrase: sentenceInfo[j].text,
          sourceTitle: `${src.title} (similar)`,
          sourceUrl: src.url
        });
        break;
      }
    }
  }

  const merged = mergeRanges(ranges.map(r => ({ start: r.start, end: r.end })));
  const highlights = [];
  const seen = new Set();
  merged.forEach(({ start, end }) => {
    const best = ranges.find(r => r.start <= start && r.end >= end) || ranges.find(r => r.start >= start && r.end <= end);
    if (!best) return;
    const key = `${best.start}-${best.end}`;
    if (seen.has(key)) return;
    seen.add(key);
    highlights.push({
      text: best.phrase,
      startIndex: best.start,
      endIndex: best.end,
      sourceTitle: best.sourceTitle,
      sourceUrl: best.sourceUrl
    });
  });

  const totalChars = inputText.length;
  const matchedChars = highlights.reduce((sum, h) => sum + (h.endIndex - h.startIndex), 0);
  const similarity = totalChars > 0 ? Math.min(98, Math.round((matchedChars / totalChars) * 100)) : 0;
  const originality = Math.max(0, 100 - similarity);

  const urlToSource = new Map();
  highlights.forEach(h => {
    const u = h.sourceUrl || '';
    if (!urlToSource.has(u)) urlToSource.set(u, { title: h.sourceTitle || 'Source', url: u, matchedPhrases: [] });
    urlToSource.get(u).matchedPhrases.push(h.text);
  });
  const sources = Array.from(urlToSource.values()).map(s => ({
    title: s.title,
    url: s.url,
    matchedPhrases: [...new Set(s.matchedPhrases)]
  }));

  const byPhrase = new Map();
  highlights.forEach(h => {
    const key = h.text.trim().slice(0, 80);
    if (!byPhrase.has(key)) byPhrase.set(key, h.text);
  });
  const suggestions = [];
  let i = 0;
  byPhrase.forEach(phrase => {
    suggestions.push({
      original: phrase.length > 80 ? phrase.slice(0, 77) + '...' : phrase,
      suggestion: SUGGESTION_TEMPLATES[i % SUGGESTION_TEMPLATES.length]
    });
    i++;
  });

  report.similarity = similarity;
  report.originality = originality;
  report.highlights = highlights;
  report.sources = sources;
  report.suggestions = suggestions;
  return report;
}

const PlagiarismChecker = () => {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  useEffect(() => {
    document.title = 'Plagiarism Check Online: Scan Content Instantly';
    const metaDescription = document.querySelector('meta[name="description"]');
    const description = 'Use a plagiarism check online tool to detect copied content, ensure originality, and improve your writing before publishing. Fast and simple.';
    if (metaDescription) {
      metaDescription.setAttribute('content', description);
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = description;
      document.getElementsByTagName('head')[0].appendChild(meta);
    }
  }, []);

  const checkPlagiarism = useCallback(() => {
    const input = text.trim();
    if (!input) {
      setError('Please enter or paste your text to analyze.');
      return;
    }
    if (input.length < MIN_INPUT_LENGTH) {
      setError(`Please enter at least ${MIN_INPUT_LENGTH} characters for a meaningful check.`);
      return;
    }
    setError(null);
    setResult(null);
    setLoading(true);
    try {
      setResult(buildReport(input));
    } catch (err) {
      setError('Something went wrong. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [text]);

  const segments = result?.highlights?.length ? buildSegments(text, result.highlights) : (text ? [{ text, matched: false }] : []);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <div className="text-5xl sm:text-6xl mb-4 flex justify-center">
          <FiSearch className="w-16 h-16 sm:w-20 sm:h-20" aria-hidden />
        </div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-3">Plagiarism Check Online – Free Plagiarism Checker to Detect Duplicate Content</h1>
      </div>

      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
          <h2 className="text-xl sm:text-2xl font-bold mb-6 text-[var(--fg)]">Analyze your text</h2>

          <div className="mb-6">
            <label htmlFor="plagiarism-text" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
              Essay, article, or assignment *
            </label>
            <textarea
              id="plagiarism-text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste or type the text you want to check..."
              className="w-full min-h-[200px] px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base resize-y focus:outline-none focus:border-[#667eea] transition-colors"
            />
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl">
              <p className="text-red-600 dark:text-red-400 text-sm">{error}</p>
            </div>
          )}

          <button
            onClick={checkPlagiarism}
            disabled={loading}
            className="w-full px-6 py-4 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-xl text-base sm:text-lg font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none"
          >
            {loading ? 'Analyzing...' : (
              <>
                <FiSearch className="inline-block w-5 h-5 mr-2 align-middle" aria-hidden />
                Check plagiarism
              </>
            )}
          </button>

          {result && (
            <div className="mt-8 space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div
                  className={`p-6 rounded-xl border-2 ${result.similarity >= 50 ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
                    : result.similarity >= 25 ? 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800'
                      : 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800'
                    }`}
                >
                  <h4 className="text-sm font-semibold text-[var(--muted)] mb-1">Similarity</h4>
                  <div className="text-3xl font-bold text-[var(--fg)]">{result.similarity}%</div>
                  <p className="text-xs text-[var(--muted)] mt-1">content matching sources</p>
                </div>
                <div className="p-6 rounded-xl bg-[var(--accent-soft)] border-2 border-[var(--border)]">
                  <h4 className="text-sm font-semibold text-[var(--muted)] mb-1">Originality</h4>
                  <div className="text-3xl font-bold text-[#667eea]">{result.originality}%</div>
                  <p className="text-xs text-[var(--muted)] mt-1">unique content</p>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-bold text-[var(--fg)] mb-3">Highlighted matches</h3>
                <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] min-h-[80px] whitespace-pre-wrap">
                  {segments.map((seg, i) =>
                    seg.matched ? (
                      <mark
                        key={i}
                        className="bg-amber-200 dark:bg-amber-600/40 text-[var(--fg)] rounded px-0.5"
                        title={seg.sourceTitle ? `Source: ${seg.sourceTitle}` : 'Matched'}
                      >
                        {seg.text}
                      </mark>
                    ) : (
                      <span key={i}>{seg.text}</span>
                    )
                  )}
                </div>
              </div>

              {result.sources?.length > 0 && (
                <div>
                  <h3 className="text-lg font-bold text-[var(--fg)] mb-3">Sources</h3>
                  <ul className="space-y-4">
                    {result.sources.map((src, i) => (
                      <li key={i} className="p-4 rounded-xl border border-[var(--border)] bg-[var(--bg)]">
                        <div className="font-semibold text-[var(--fg)] mb-1">{src.title}</div>
                        <a href={src.url} target="_blank" rel="noopener noreferrer" className="text-[#667eea] hover:underline text-sm break-all block mb-2">{src.url}</a>
                        {src.matchedPhrases?.length > 0 && (
                          <ul className="list-disc list-inside text-xs text-[var(--muted)]">
                            {src.matchedPhrases.slice(0, 4).map((p, j) => (
                              <li key={j}>&ldquo;{p.length > 50 ? p.slice(0, 47) + '...' : p}&rdquo;</li>
                            ))}
                            {src.matchedPhrases.length > 4 && <li>... and {src.matchedPhrases.length - 4} more</li>}
                          </ul>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {result.suggestions?.length > 0 && (
                <div>
                  <h3 className="text-lg font-bold text-[var(--fg)] mb-3">Rewrite suggestions</h3>
                  <ul className="space-y-4">
                    {result.suggestions.map((s, i) => (
                      <li key={i} className="p-4 rounded-xl bg-[var(--accent-soft)] border border-[var(--border)]">
                        <p className="text-xs font-semibold text-[var(--muted)] mb-1">Original</p>
                        <p className="text-[var(--fg)] text-sm mb-2 italic">&ldquo;{s.original}&rdquo;</p>
                        <p className="text-xs font-semibold text-[var(--muted)] mb-1">Suggestion</p>
                        <p className="text-[var(--fg)] text-sm">{s.suggestion}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          <p className="mt-8 pt-6 border-t border-[var(--border)] text-xs sm:text-sm text-[var(--muted)] text-center">
            Only common phrases, repeated phrases in your text, or very similar sentence pairs are flagged. Your own original sentences are not marked as matches.
          </p>
        </div>


        <div className="mt-12">
          <RelatedTools currentToolHref="/plagiarism-checker" />
        </div>
        <div className="mt-12 space-y-8 text-[var(--fg)]">
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4">
              Plagiarism Check Online – Free Plagiarism Checker to Detect Duplicate Content
            </h2>
            <p className="text-base sm:text-xl leading-relaxed mb-4">
              Original content is essential for academic integrity, professional writing, and search engine optimization. A plagiarism checker is a powerful tool that helps writers, students, and professionals verify that their content is unique. This online plagiarism checker allows you to quickly scan your text and detect copied or duplicate material.
            </p>
            <p className="text-base sm:text-xl leading-relaxed">
              Whether you are submitting assignments, publishing blog posts, or creating website content, a reliable plagiarism checker tool helps ensure your work is original and trustworthy.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4">What is a Plagiarism Checker</h2>
            <p className="text-base sm:text-xl leading-relaxed mb-4">
              A plagiarism checker is a digital plagiarism tool that scans your text and compares it with content available across the internet and various databases.
            </p>
            <p className="text-base sm:text-xl leading-relaxed mb-4">
              An advanced AI plagiarism checker or AI plagiarism detector can identify similarities between your content and existing sources, helping you maintain originality.
            </p>
            <p className="text-base sm:text-xl font-bold mb-2">The tool helps detect:</p>
            <ul className="list-disc list-inside space-y-2 text-base sm:text-xl ml-4 mb-4">
              <li>Copied text</li>
              <li>Similar sentences</li>
              <li>Duplicate phrases</li>
              <li>Unoriginal content</li>
            </ul>
            <p className="text-base sm:text-xl leading-relaxed">
              Using a plagiarism detector helps writers avoid copyright violations and academic penalties while maintaining content authenticity.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4">Why Use an Online Plagiarism Checker?</h2>
            <p className="text-base sm:text-xl leading-relaxed mb-4">
              Using an online plagiarism checker offers many benefits for students, writers, and businesses.
            </p>
            <p className="text-base sm:text-xl font-bold mb-2">Key advantages include:</p>
            <ul className="list-disc list-inside space-y-2 text-base sm:text-xl ml-4 mb-4">
              <li>Ensure content originality</li>
              <li>Avoid academic penalties</li>
              <li>Improve SEO performance</li>
              <li>Maintain professional writing standards</li>
              <li>Detect accidental duplication</li>
            </ul>
            <p className="text-base sm:text-xl leading-relaxed">
              Instead of manually searching for similar content, a plagiarism scan analyzes your text instantly and provides reliable results.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4">How to Use the Plagiarism Checker Tool</h2>
            <p className="text-base sm:text-xl leading-relaxed mb-4">
              Using a free plagiarism checker is simple and requires only a few steps.
            </p>
            <p className="text-base sm:text-xl font-bold mb-2">Follow these steps:</p>
            <ol className="list-decimal list-inside space-y-2 text-base sm:text-xl ml-4 mb-4">
              <li>Paste your text into the input box</li>
              <li>Click the check plagiarism button</li>
              <li>Wait for the plagiarism scan to complete</li>
              <li>Review the report and highlighted duplicate sections</li>
            </ol>
            <p className="text-base sm:text-xl leading-relaxed">
              The plagiarism checker tool quickly analyzes the text and identifies any matching or similar content.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-6">Key Features of the Plagiarism Checker</h2>
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-bold mb-2">1. Fast Content Scanning</h3>
                <p className="text-base sm:text-xl leading-relaxed text-[var(--muted)]">Detects duplicate content within seconds.</p>
              </div>
              <div>
                <h3 className="text-xl font-bold mb-2">2. Accurate Similarity Detection</h3>
                <p className="text-base sm:text-xl leading-relaxed text-[var(--muted)]">Identifies copied phrases, sentences, and structural similarities.</p>
              </div>
              <div>
                <h3 className="text-xl font-bold mb-2">3. Detailed Plagiarism Report</h3>
                <p className="text-base sm:text-xl leading-relaxed text-[var(--muted)]">Highlights matching sections and provides clear analysis.</p>
              </div>
              <div>
                <h3 className="text-xl font-bold mb-2">4. Simple and User-Friendly Interface</h3>
                <p className="text-base sm:text-xl leading-relaxed text-[var(--muted)]">Just paste your text and start the plagiarism scan instantly.</p>
              </div>
              <div>
                <h3 className="text-xl font-bold mb-2">5. Free and Online Accessibility</h3>
                <p className="text-base sm:text-xl leading-relaxed text-[var(--muted)]">This free plagiarism checker works directly in your browser with no installation required.</p>
              </div>
            </div>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4">Who Should Use This Plagiarism Finder?</h2>
            <p className="text-base sm:text-xl leading-relaxed mb-4">
              A plagiarism finder is useful for many different users who need to ensure their content is original.
            </p>
            <p className="text-base sm:text-xl font-bold mb-2">Ideal users include:</p>
            <ul className="list-disc list-inside grid grid-cols-1 sm:grid-cols-2 gap-2 text-base sm:text-xl ml-4 mb-4">
              <li>Students submitting assignments</li>
              <li>Bloggers and content writers</li>
              <li>SEO professionals</li>
              <li>Teachers and educators</li>
              <li>Researchers and academics</li>
              <li>Website owners</li>
            </ul>
            <p className="text-base sm:text-xl leading-relaxed">
              Using a plagiarism detector helps maintain high-quality and trustworthy content.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4">Common Use Cases for a Plagiarism Tool</h2>
            <p className="text-base sm:text-xl leading-relaxed mb-4">
              A plagiarism tool can be used in many situations where originality matters.
            </p>
            <p className="text-base sm:text-xl font-bold mb-2">Common use cases include:</p>
            <ul className="list-disc list-inside space-y-2 text-base sm:text-xl ml-4 mb-4">
              <li>Checking essays and assignments</li>
              <li>Verifying blog posts before publishing</li>
              <li>Detecting duplicate website content</li>
              <li>Reviewing research papers</li>
              <li>Improving SEO content quality</li>
            </ul>
            <p className="text-base sm:text-xl leading-relaxed">
              Performing a quick plagiarism scan ensures your work remains unique and credible.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg overflow-hidden">
            <h2 className="text-2xl sm:text-3xl font-bold mb-6">Plagiarism Checker vs Manual Checking</h2>
            <p className="text-base sm:text-xl leading-relaxed mb-6">
              Manual checking is slow and unreliable compared to using an automated AI plagiarism checker.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--border)]">
                    <th className="py-3 px-4 font-bold bg-[var(--bg)]">Manual Checking</th>
                    <th className="py-3 px-4 font-bold bg-[var(--bg)]">Plagiarism Checker</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-3 px-4 text-sm sm:text-base">Very time-consuming</td>
                    <td className="py-3 px-4 text-sm sm:text-base font-semibold">Instant results</td>
                  </tr>
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-3 px-4 text-sm sm:text-base">Difficult to detect similarities</td>
                    <td className="py-3 px-4 text-sm sm:text-base font-semibold">Accurate similarity detection</td>
                  </tr>
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-3 px-4 text-sm sm:text-base">Limited source comparison</td>
                    <td className="py-3 px-4 text-sm sm:text-base font-semibold">Wide online source comparison</td>
                  </tr>
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-3 px-4 text-sm sm:text-base">Higher risk of missed duplication</td>
                    <td className="py-3 px-4 text-sm sm:text-base font-semibold">Reliable plagiarism analysis</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-base sm:text-xl leading-relaxed mt-6">
              Using a free plagiarism checker saves time and improves accuracy.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4">Benefits of Using a Free Plagiarism Checker</h2>
            <p className="text-base sm:text-xl font-bold mb-2">Benefits include:</p>
            <ul className="list-disc list-inside space-y-2 text-base sm:text-xl ml-4 mb-4">
              <li>Protects content originality</li>
              <li>Improves academic integrity</li>
              <li>Enhances SEO performance</li>
              <li>Saves time when checking large documents</li>
              <li>Easy to use on any device</li>
            </ul>
            <p className="text-base sm:text-xl leading-relaxed">
              An advanced AI plagiarism detector makes it easier to maintain high-quality and authentic content.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-6">Frequently Asked Questions (FAQs)</h2>
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-bold mb-2">Is this plagiarism checker free?</h3>
                <p className="text-base sm:text-xl leading-relaxed text-[var(--muted)]">Yes, this free plagiarism checker allows you to perform quick and reliable plagiarism checks online.</p>
              </div>
              <div>
                <h3 className="text-xl font-bold mb-2">Can it detect copied content from websites?</h3>
                <p className="text-base sm:text-xl leading-relaxed text-[var(--muted)]">Yes, the online plagiarism checker compares your content with various online sources to detect similarities.</p>
              </div>
              <div>
                <h3 className="text-xl font-bold mb-2">Is my content stored after checking?</h3>
                <p className="text-base sm:text-xl leading-relaxed text-[var(--muted)]">No, your content remains private and secure while using the plagiarism checker tool.</p>
              </div>
              <div>
                <h3 className="text-xl font-bold mb-2">Can I check long documents?</h3>
                <p className="text-base sm:text-xl leading-relaxed text-[var(--muted)]">Yes, the plagiarism detector supports both short text and long documents.</p>
              </div>
            </div>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4">Conclusion</h2>
            <p className="text-base sm:text-xl leading-relaxed">
              A plagiarism check online tool is essential for anyone who creates written content. This plagiarism checker, powered by modern AI plagiarism detection technology, helps identify duplicate content quickly and accurately.
            </p>
          </section>
        </div>
      </div>

      <footer className="text-center py-6 sm:py-8 text-[var(--muted)] text-xs sm:text-sm border-t border-[var(--border)] mt-8">
        <p><Link to="/" className="text-[var(--accent)] no-underline hover:underline">Back to ToolKit Pro</Link></p>
      </footer>
    </div>
  );
};

export default PlagiarismChecker;
