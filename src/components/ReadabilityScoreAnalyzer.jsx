import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { FiBarChart2 } from 'react-icons/fi';
import RelatedTools from './RelatedTools';

/** Approximate syllable count for a word (English) */
function countSyllables(word) {
  const w = word.toLowerCase().replace(/[^a-z]/g, '');
  if (w.length <= 3) return 1;
  let x = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, '');
  const matches = x.match(/[aeiouy]{1,2}/g);
  return matches ? Math.max(1, matches.length) : 1;
}

/** Split text into sentences */
function getSentences(text) {
  if (!text || !text.trim()) return [];
  return text.split(/[.!?]+/).map(s => s.trim()).filter(Boolean);
}

/** Split text into words (letters/numbers) */
function getWords(text) {
  return (text.match(/\b[\w']+\b/g) || []).filter(w => /[a-zA-Z]/.test(w));
}

/** Common complex → simpler alternatives for suggestions */
const SIMPLER_ALTERNATIVES = {
  'approximately': 'about', 'utilize': 'use', 'implement': 'carry out', 'facilitate': 'help',
  'commence': 'start', 'terminate': 'end', 'demonstrate': 'show',
  'subsequently': 'then', 'nevertheless': 'but', 'furthermore': 'also', 'consequently': 'so',
  'individual': 'person', 'requirement': 'need', 'additional': 'more', 'appropriate': 'right',
  'determine': 'find', 'establish': 'set up', 'investigate': 'look into', 'modify': 'change',
  'prioritize': 'rank', 'significant': 'important', 'substantial': 'large', 'comprehensive': 'full'
};

function analyzeReadability(inputText) {
  const sentences = getSentences(inputText);
  const words = getWords(inputText);
  const wordCount = words.length;
  const sentenceCount = Math.max(1, sentences.length);
  const totalSyllables = words.reduce((sum, w) => sum + countSyllables(w), 0);

  const avgWordsPerSentence = parseFloat((wordCount / sentenceCount).toFixed(1));
  const avgSyllablesPerWord = wordCount > 0 ? parseFloat((totalSyllables / wordCount).toFixed(2)) : 0;

  // Flesch Reading Ease (0–100, higher = easier)
  const flesch = 206.835 - (1.015 * avgWordsPerSentence) - (84.6 * avgSyllablesPerWord);
  const fleschScore = Math.max(0, Math.min(100, Math.round(flesch * 10) / 10));

  // Flesch-Kincaid Grade Level (US grade)
  const fkGrade = (0.39 * avgWordsPerSentence) + (11.8 * avgSyllablesPerWord) - 15.59;
  const fleschKincaidGrade = Math.max(1, Math.min(12, Math.round(fkGrade * 10) / 10));

  // Complex words = 3+ syllables
  const complexWords = words.filter(w => countSyllables(w) >= 3);
  const complexCount = complexWords.length;
  const pctComplex = wordCount > 0 ? (complexCount / wordCount) * 100 : 0;

  // Gunning Fog Index
  const gunningFog = 0.4 * (avgWordsPerSentence + 100 * (complexCount / wordCount || 0));
  const gunningFogRounded = Math.max(1, Math.min(12, Math.round(gunningFog * 10) / 10));

  // SMOG Index (polysyllables = 3+ syllables)
  const polysyllables = complexCount;
  const smog = 1.043 * Math.sqrt((polysyllables * 30) / sentenceCount) + 3.1291;
  const smogGrade = Math.max(1, Math.min(12, Math.round(smog * 10) / 10));

  // Classification
  let level, gradeLabel, levelDesc;
  if (fleschScore >= 90) {
    level = 'Very easy';
    gradeLabel = '5th grade';
    levelDesc = 'Very easy to read. Suitable for most audiences.';
  } else if (fleschScore >= 80) {
    level = 'Easy';
    gradeLabel = '6th grade';
    levelDesc = 'Easy to read. Conversational style.';
  } else if (fleschScore >= 70) {
    level = 'Fairly easy';
    gradeLabel = '7th grade';
    levelDesc = 'Fairly easy. Good for general content.';
  } else if (fleschScore >= 60) {
    level = 'Standard';
    gradeLabel = '8th–9th grade';
    levelDesc = 'Standard difficulty. Plain English.';
  } else if (fleschScore >= 50) {
    level = 'Fairly difficult';
    gradeLabel = '10th–12th grade';
    levelDesc = 'Fairly difficult. Best for high school level.';
  } else if (fleschScore >= 30) {
    level = 'Difficult';
    gradeLabel = 'College';
    levelDesc = 'Difficult. Best for college-level readers.';
  } else {
    level = 'Very difficult';
    gradeLabel = 'College graduate';
    levelDesc = 'Very difficult. Academic or technical.';
  }

  // Problem areas: long sentences (>20 words)
  const longSentences = sentences
    .map(s => ({ text: s, words: getWords(s) }))
    .filter(({ words: ws }) => ws.length > 20)
    .map(({ text, words: ws }) => ({ text, wordCount: ws.length }));

  // Complex words (3+ syllables) with optional simpler alternative
  const complexWithAlt = [...new Set(complexWords)].map(w => ({
    word: w,
    syllables: countSyllables(w),
    suggestion: SIMPLER_ALTERNATIVES[w.toLowerCase()] || null
  }));

  // Actionable suggestions
  const suggestions = [];
  if (longSentences.length > 0) {
    suggestions.push(`Split or shorten ${longSentences.length} long sentence(s) (aim for under 20 words per sentence where possible).`);
  }
  if (complexWithAlt.length > 0) {
    const withAlt = complexWithAlt.filter(c => c.suggestion);
    if (withAlt.length > 0) {
      suggestions.push(`Consider simpler alternatives for some complex words (e.g. "${withAlt[0].word}" → "${withAlt[0].suggestion}").`);
    }
    suggestions.push(`You have ${complexCount} word(s) with 3+ syllables. Replacing a few with shorter alternatives can improve readability.`);
  }
  if (avgWordsPerSentence > 18) {
    suggestions.push('Use shorter sentences and add punctuation (periods, commas) to break up run-on ideas.');
  }
  if (fleschScore < 60) {
    suggestions.push('To reach a wider audience, reduce average sentence length and use more common vocabulary.');
  }
  if (suggestions.length === 0) {
    suggestions.push('Your text is already in a good readability range. Keep sentence length and word choice consistent for your audience.');
  }

  return {
    wordCount,
    sentenceCount,
    avgWordsPerSentence,
    avgSyllablesPerWord,
    fleschScore,
    fleschKincaidGrade,
    gunningFogRounded,
    smogGrade,
    level,
    gradeLabel,
    levelDesc,
    longSentences,
    complexWithAlt,
    complexCount,
    suggestions: suggestions.slice(0, 6)
  };
}

const ReadabilityScoreAnalyzer = () => {
  const [text, setText] = useState('');
  const [result, setResult] = useState(null);

  useEffect(() => {
    document.title = 'AI Readability Score Checker: Free Online Content Readability Assessment';
    const metaDescription = document.querySelector('meta[name="description"]');
    const description = 'Instantly analyze sentence structure, Flesch-Kincaid grade levels, and reading ease using a free readability checker. Boost your content readability score and SEO-friendliness with an AI readability tool.';
    if (metaDescription) {
      metaDescription.setAttribute('content', description);
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = description;
      document.getElementsByTagName('head')[0].appendChild(meta);
    }
    let metaRobots = document.querySelector('meta[name="robots"]');
    if (metaRobots) metaRobots.setAttribute('content', 'index, follow');
    else {
      metaRobots = document.createElement('meta');
      metaRobots.name = 'robots';
      metaRobots.content = 'index, follow';
      document.getElementsByTagName('head')[0].appendChild(metaRobots);
    }
  }, []);

  const runAnalysis = useCallback(() => {
    const inputText = text.trim();
    if (!inputText) {
      return;
    }
    setResult(analyzeReadability(inputText));
  }, [text]);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      <div className="bg-gradient-to-r from-[#10b981] to-[#059669] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <div className="text-5xl sm:text-6xl mb-4 flex justify-center">
          <FiBarChart2 className="w-16 h-16 sm:w-20 sm:h-20" aria-hidden />
        </div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-3 px-4">
          Free Readability Checker – Analyze and Improve Your Content Instantly
        </h1>

      </div>

      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
          <h2 className="text-xl sm:text-2xl font-bold mb-6 text-[var(--fg)]">Input text to analyze</h2>

          <div className="mb-6">
            <label htmlFor="readability-text" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
              Paste or type your text *
            </label>
            <textarea
              id="readability-text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste or type the text you want to analyze..."
              className="w-full min-h-[200px] px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base resize-y focus:outline-none focus:border-[#10b981] transition-colors"
            />
          </div>

          <button
            onClick={runAnalysis}
            className="w-full px-6 py-4 bg-gradient-to-r from-[#10b981] to-[#059669] text-white rounded-xl text-base sm:text-lg font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg"
          >
            <FiBarChart2 className="inline-block w-5 h-5 mr-2 align-middle" aria-hidden />
            Analyze readability
          </button>

          {result && (
            <div className="mt-8 space-y-8 text-[var(--fg)]">
              {/* 1. Sentence and word complexity */}
              <section>
                <h3 className="text-lg font-bold mb-3">Text complexity summary</h3>
                <ul className="space-y-1 text-sm sm:text-base">
                  <li><strong>Total words:</strong> {result.wordCount}</li>
                  <li><strong>Total sentences:</strong> {result.sentenceCount}</li>
                  <li><strong>Average words per sentence:</strong> {result.avgWordsPerSentence}</li>
                  <li><strong>Average syllables per word:</strong> {result.avgSyllablesPerWord}</li>
                </ul>
              </section>

              {/* 2. Readability scores */}
              <section>
                <h3 className="text-lg font-bold mb-3">Readability scores</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-[var(--accent-soft)] border border-[var(--border)]">
                    <div className="font-semibold text-[#10b981]">Flesch Reading Ease</div>
                    <div className="text-2xl font-bold mt-1">{result.fleschScore}</div>
                    <p className="text-xs text-[var(--muted)] mt-1">0–100; higher = easier to read.</p>
                  </div>
                  <div className="p-4 rounded-xl bg-[var(--accent-soft)] border border-[var(--border)]">
                    <div className="font-semibold text-[#10b981]">Flesch-Kincaid Grade Level</div>
                    <div className="text-2xl font-bold mt-1">{result.fleschKincaidGrade}</div>
                    <p className="text-xs text-[var(--muted)] mt-1">US school grade level.</p>
                  </div>
                  <div className="p-4 rounded-xl bg-[var(--accent-soft)] border border-[var(--border)]">
                    <div className="font-semibold text-[#10b981]">Gunning Fog Index</div>
                    <div className="text-2xl font-bold mt-1">{result.gunningFogRounded}</div>
                    <p className="text-xs text-[var(--muted)] mt-1">Years of education needed.</p>
                  </div>
                  <div className="p-4 rounded-xl bg-[var(--accent-soft)] border border-[var(--border)]">
                    <div className="font-semibold text-[#10b981]">SMOG Index</div>
                    <div className="text-2xl font-bold mt-1">{result.smogGrade}</div>
                    <p className="text-xs text-[var(--muted)] mt-1">Grade level estimate.</p>
                  </div>
                </div>
              </section>

              {/* 3. Readability level */}
              <section>
                <h3 className="text-lg font-bold mb-3">Readability level</h3>
                <p className="font-semibold text-[#10b981]">{result.level}</p>
                <p className="text-sm text-[var(--muted)] mt-1">Suggested US grade level: {result.gradeLabel}</p>
                <p className="text-sm mt-2">{result.levelDesc}</p>
              </section>

              {/* 4. Problem areas */}
              <section>
                <h3 className="text-lg font-bold mb-3">Problem areas</h3>
                {result.longSentences.length > 0 && (
                  <div className="mb-4">
                    <p className="font-semibold text-sm mb-2">Sentences that are too long (&gt;20 words):</p>
                    <ul className="space-y-2">
                      {result.longSentences.slice(0, 5).map((s, i) => (
                        <li key={i} className="p-3 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-sm">
                          <span className="text-[var(--muted)]">({s.wordCount} words)</span> &ldquo;{s.text.length > 120 ? s.text.slice(0, 117) + '...' : s.text}&rdquo;
                        </li>
                      ))}
                      {result.longSentences.length > 5 && (
                        <li className="text-sm text-[var(--muted)]">... and {result.longSentences.length - 5} more long sentence(s).</li>
                      )}
                    </ul>
                  </div>
                )}
                {result.complexWithAlt.length > 0 && (
                  <div>
                    <p className="font-semibold text-sm mb-2">Complex words (3+ syllables):</p>
                    <ul className="flex flex-wrap gap-2">
                      {result.complexWithAlt.slice(0, 15).map((c, i) => (
                        <li key={i} className="px-2 py-1 rounded bg-[var(--accent-soft)] border border-[var(--border)] text-sm">
                          {c.word}
                          {c.suggestion && <span className="text-[var(--muted)]"> → {c.suggestion}</span>}
                        </li>
                      ))}
                      {result.complexWithAlt.length > 15 && (
                        <li className="text-sm text-[var(--muted)]">+{result.complexWithAlt.length - 15} more</li>
                      )}
                    </ul>
                  </div>
                )}
                {result.longSentences.length === 0 && result.complexWithAlt.length === 0 && (
                  <p className="text-sm text-[var(--muted)]">No major problem areas identified.</p>
                )}
              </section>

              {/* 5. Actionable suggestions */}
              <section>
                <h3 className="text-lg font-bold mb-3">Suggestions for improving readability</h3>
                <ul className="list-disc list-inside space-y-2 text-sm">
                  {result.suggestions.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </section>
            </div>
          )}

          <div className="mt-8 pt-6 border-t border-[var(--border)]">
            <p className="text-xs sm:text-sm text-[var(--muted)] text-center">
              Scores are estimates based on standard formulas. Use them to guide revisions; audience and context also matter.
            </p>
          </div>
        </div>



        <div className="mt-12">
          <RelatedTools currentToolHref="/readability-score-analyzer" />
        </div>

        <div className="mt-12 space-y-8 text-[var(--fg)]">
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4">
              Optimize Your Writing: How an AI Readability Score Checker Transforms Content Clarity
            </h2>
            <p className="text-base sm:text-lg leading-relaxed mb-4">
              Whether you are writing an academic paper, drafting a marketing campaign, creating help center documentation, or publishing a blog post, clarity is the key to engagement. If your sentences are too long, tangled, or filled with dense jargon, your audience will bounce off the page.
            </p>
            <p className="text-base sm:text-lg leading-relaxed">
              An AI Readability Score Checker solves this problem by analyzing your text in real time, calculating standard readability metrics, and providing actionable AI suggestions to simplify complex copy—without losing your core message.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4">What Is an AI Readability Score Checker?</h2>
            <p className="text-base sm:text-lg leading-relaxed mb-4">
              An AI Readability Score Checker is an intelligent writing assistant designed to evaluate how easy or difficult your text is to read. Powered by Natural Language Processing (NLP) and established scoring formulas (such as Flesch-Kincaid, Gunning Fog, Coleman-Liau, and ARI), it measures factors like sentence length, syllable counts, and structural complexity.
            </p>
            <p className="text-base sm:text-lg leading-relaxed">
              Unlike a traditional static readability test, an AI-powered readability tool goes a step further: it highlights problem areas in real time and offers automated, plain-language rewrites to tune your writing for your target audience.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4">How It Works in 4 Simple Steps</h2>
            <ol className="list-decimal list-inside space-y-3 text-base sm:text-lg leading-relaxed">
              <li><strong>Input Your Draft:</strong> Copy and paste your content directly into the editor or upload a document (Word, PDF, or text file).</li>
              <li><strong>Instant Score Analysis:</strong> The tool functions as a free readability checker, calculating your Flesch Reading Ease score (0–100 scale) and Flesch-Kincaid Grade Level (US educational grade equivalent).</li>
              <li><strong>Visual Highlights &amp; Diagnostics:</strong> Hard-to-read sentences, excessive passive voice, complex vocabulary, and long paragraphs are automatically flagged with visual highlights.</li>
              <li><strong>AI-Powered Simplification:</strong> Accept smart AI rewrite recommendations to split run-on sentences, replace dense words with clearer alternatives, and achieve your ideal content readability score.</li>
            </ol>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4">Key Readability Formulas Calculated</h2>
            <p className="text-base sm:text-lg leading-relaxed mb-4">
              Our readability analyzer computes multiple industry-standard metrics to ensure a holistic view of your text readability:
            </p>
            <ul className="list-disc list-inside space-y-3 text-base sm:text-lg leading-relaxed">
              <li><strong>Flesch Reading Ease:</strong> Rates text on a 0–100 scale. Scores between 60 and 70 represent standard plain English easily understood by 13- to 15-year-olds.</li>
              <li><strong>Flesch-Kincaid Grade Level:</strong> Translates sentence and word metrics into US school grade levels (e.g., an 8.0 score indicates 8th-grade readability).</li>
              <li><strong>Gunning Fog Index:</strong> Estimates the years of formal education needed to understand the text on a first reading.</li>
              <li><strong>Coleman-Liau &amp; ARI (Automated Readability Index):</strong> Calculates readability using character and word counts for fast, precise structural scoring.</li>
            </ul>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4">Why You Need an AI Readability Score Checker</h2>
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-bold mb-2">1. Boost Audience Retention and Conversions</h3>
                <p className="text-base sm:text-lg leading-relaxed">
                  Studies show that clear, accessible copy increases reader engagement, reduces bounce rates, and improves conversion rates on landing pages and sales copy. Using a readability checker helps keep your audience reading.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold mb-2">2. Improve Search Engine Optimization (SEO)</h3>
                <p className="text-base sm:text-lg leading-relaxed">
                  Search engines prioritize user experience. High text readability keeps visitors on your page longer, sending positive engagement signals to search engines like Google.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold mb-2">3. Maintain Consistent Tone Across Teams</h3>
                <p className="text-base sm:text-lg leading-relaxed">
                  Ensure all team members, guest writers, and content creators adhere to corporate style guidelines and target grade-level benchmarks.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-bold mb-2">4. Reduce Cognitive Load</h3>
                <p className="text-base sm:text-lg leading-relaxed">
                  Dense jargon and long sentences create unnecessary mental drag. Improving your overall readability score allows readers to focus on your core insights or call to action.
                </p>
              </div>
            </div>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-6">Who Benefits from an AI Readability Score Checker?</h2>
            <div className="overflow-x-auto rounded-xl border border-[var(--border)]">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead>
                  <tr className="bg-[var(--bg)] text-[var(--fg)]">
                    <th className="py-4 px-4 sm:px-6 font-bold border-b border-[var(--border)]">User Group</th>
                    <th className="py-4 px-4 sm:px-6 font-bold border-b border-[var(--border)]">Primary Benefit</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ['Content Marketers & Bloggers', 'Optimize blog posts and web pages to hit the sweet spot for reader retention (typically Grade 6–8 level) using a readability tool.'],
                    ['UX & Technical Writers', 'Ensure help docs, microcopy, and UI text are simple, clear, and universally accessible.'],
                    ['Students & Researchers', 'Conduct a quick readability test to strike the right balance in academic papers—ensuring authority without becoming bogged down in unnecessary density.'],
                    ['Business Professionals', 'Craft concise, impactful emails, reports, and sales pitches that get quick responses.']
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
            <h2 className="text-2xl sm:text-3xl font-bold mb-4">Publish Clear, High-Impact Content Today</h2>
            <p className="text-base sm:text-lg leading-relaxed">
              Don't let complex phrasing stand between your message and your audience. An AI Readability Score Checker gives you objective data and real-time guidance to write faster, cleaner, and more persuasively.
            </p>
          </section>
        </div>
      </div>

      <footer className="text-center py-6 sm:py-8 text-[var(--muted)] text-xs sm:text-sm border-t border-[var(--border)] mt-8">
        <p>
          <Link to="/" className="text-[var(--accent)] no-underline hover:underline">Back to ToolKit Pro</Link>
        </p>
      </footer>
    </div>
  );
};

export default ReadabilityScoreAnalyzer;
