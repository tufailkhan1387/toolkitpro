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
    document.title = 'Free Readability Checker: Improve Text Clarity Fast';
    const metaDescription = document.querySelector('meta[name="description"]');
    const description = 'Use a free readability checker to simplify your text, boost clarity, and make your content easier to understand for every reader.';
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
              Free Readability Checker – Analyze and Improve Your Content Instantly
            </h2>
            <p className="text-base sm:text-xl leading-relaxed mb-4">
              Creating content that is easy to read and understand is essential for effective communication. A readability score checker helps writers evaluate how clear and accessible their text is for readers. This free readability checker is an online readability tool designed to analyze text readability, measure your content readability score, and provide suggestions to improve clarity.
            </p>
            <p className="text-base sm:text-xl leading-relaxed mb-4">
              Whether you are writing blog posts, academic papers, website content, or business documents, a readability checker quickly performs a readability test and highlights areas that may need improvement. By using a reliable readability analyzer, you can ensure your content is engaging, clear, and easy for your audience to understand.
            </p>
            <p className="text-base sm:text-xl leading-relaxed ">
              If you are looking for a fast and reliable way to measure content readability, this readability score checker provides instant insights to improve your writing.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4">What is a Readability Score?</h2>
            <p className="text-base sm:text-xl leading-relaxed mb-4">
              A readability score measures how easy or difficult a piece of content is to read. A readability test evaluates several factors within your text to determine the overall text readability level.
            </p>
            <p className="text-base sm:text-xl font-bold mb-2">Key factors analyzed by a readability checker include:</p>
            <ul className="list-disc list-inside space-y-2 text-base sm:text-xl ml-4 mb-4">
              <li>Sentence length</li>
              <li>Word complexity</li>
              <li>Paragraph structure</li>
              <li>Vocabulary difficulty</li>
            </ul>
            <p className="text-base sm:text-xl leading-relaxed mt-4">
              The purpose of a content readability analyzer is to ensure that readers can easily understand the information without confusion.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4">Why Readability Matters</h2>
            <p className="text-base sm:text-xl leading-relaxed mb-4">
              Improving content readability is essential for keeping readers engaged and helping them understand your message clearly. When your readability score is high, readers are more likely to stay on your page and interact with your content.
            </p>
            <p className="text-base sm:text-xl font-bold mb-2">Benefits of improving text readability include:</p>
            <ul className="list-disc list-inside space-y-2 text-base sm:text-xl ml-4 mb-4">
              <li>Increase reader engagement</li>
              <li>Improve website SEO performance</li>
              <li>Communicate ideas clearly</li>
              <li>Reduce reader confusion</li>
              <li>Keep visitors on your page longer</li>
            </ul>
            <p className="text-base sm:text-xl leading-relaxed">
              Search engines also prefer content that has a strong content readability score, which can support better SEO rankings.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4">How to Use the Readability Score Checker</h2>
            <p className="text-base sm:text-xl leading-relaxed mb-4">
              Using this free readability checker is simple and requires only a few steps.
            </p>
            <ol className="list-decimal list-inside space-y-2 text-base sm:text-xl ml-4 mb-4">
              <li>Paste or type your text into the input box</li>
              <li>Click the Check Readability button</li>
              <li>The readability analyzer evaluates your content</li>
              <li>View your readability score and improvement suggestions</li>
            </ol>
            <p className="text-base sm:text-xl leading-relaxed">
              Within seconds, the readability tool performs a complete readability test and provides useful insights to improve your writing.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-6">Key Features of the Readability Score Checker</h2>
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-bold mb-2">1. Instant Readability Analysis</h3>
                <p className="text-base sm:text-xl leading-relaxed text-[var(--muted)]">Quickly calculates your content readability score using standard formulas.</p>
              </div>
              <div>
                <h3 className="text-xl font-bold mb-2">2. Writing Complexity Detection</h3>
                <p className="text-base sm:text-xl leading-relaxed text-[var(--muted)]">Identifies long sentences and difficult words that hinder understanding.</p>
              </div>
              <div>
                <h3 className="text-xl font-bold mb-2">3. Clear Writing Suggestions</h3>
                <p className="text-base sm:text-xl leading-relaxed text-[var(--muted)]">Helps improve clarity and flow by highlighting areas for simplification.</p>
              </div>
              <div>
                <h3 className="text-xl font-bold mb-2">4. User-Friendly Interface</h3>
                <p className="text-base sm:text-xl leading-relaxed text-[var(--muted)]">Simple design for quick analysis without complex technical jargon.</p>
              </div>
              <div>
                <h3 className="text-xl font-bold mb-2">5. Free Online Tool</h3>
                <p className="text-base sm:text-xl leading-relaxed text-[var(--muted)]">Accessible from any device without installation or subscription fees.</p>
              </div>
            </div>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4">Who Should Use This Readability Tool?</h2>
            <p className="text-base sm:text-xl leading-relaxed mb-4">
              A readability checker is useful for anyone who creates written content and wants to improve text readability.
            </p>
            <ul className="list-disc list-inside grid grid-cols-1 sm:grid-cols-2 gap-2 text-base sm:text-xl ml-4 mb-4">
              <li>Bloggers and creators</li>
              <li>SEO specialists</li>
              <li>Students and educators</li>
              <li>Copywriters and marketers</li>
              <li>Website owners</li>
              <li>Business professionals</li>
            </ul>
            <p className="text-base sm:text-xl leading-relaxed">
              Anyone producing written material can benefit from using a free readability checker to improve their readability score.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4">Common Use Cases for a Readability Checker</h2>
            <p className="text-base sm:text-xl leading-relaxed mb-4">
              A readability analyzer is commonly used to improve different types of content and ensure strong content readability.
            </p>
            <ul className="list-disc list-inside space-y-2 text-base sm:text-xl ml-4 mb-4">
              <li>Optimizing blog posts for SEO</li>
              <li>Improving website content clarity</li>
              <li>Editing academic essays</li>
              <li>Reviewing marketing copy</li>
              <li>Enhancing business documents</li>
            </ul>
            <p className="text-base sm:text-xl leading-relaxed">
              Running a readability test helps ensure your writing is accessible to a wider audience.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg overflow-hidden">
            <h2 className="text-2xl sm:text-3xl font-bold mb-6">Readability Checker vs Manual Editing</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--border)]">
                    <th className="py-3 px-4 font-bold bg-[var(--bg)]">Manual Editing</th>
                    <th className="py-3 px-4 font-bold bg-[var(--bg)]">Readability Checker</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-3 px-4 text-sm sm:text-base">Difficult to evaluate clarity</td>
                    <td className="py-3 px-4 text-sm sm:text-base font-semibold">Provides instant readability score</td>
                  </tr>
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-3 px-4 text-sm sm:text-base">Time-consuming process</td>
                    <td className="py-3 px-4 text-sm sm:text-base font-semibold">Generates quick results</td>
                  </tr>
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-3 px-4 text-sm sm:text-base">Hard to detect complex sentences</td>
                    <td className="py-3 px-4 text-sm sm:text-base font-semibold">Highlights issues automatically</td>
                  </tr>
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-3 px-4 text-sm sm:text-base">Requires writing expertise</td>
                    <td className="py-3 px-4 text-sm sm:text-base font-semibold">Simple and automated tool</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-base sm:text-xl leading-relaxed mt-6">
              Using a readability score checker simplifies editing and improves content readability efficiently.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4">Benefits of Using an Online Readability Checker</h2>
            <p className="text-base sm:text-xl font-bold mb-2">Benefits include:</p>
            <ul className="list-disc list-inside space-y-2 text-base sm:text-xl ml-4 mb-4">
              <li>Improves content readability and clarity</li>
              <li>Enhances overall reader experience</li>
              <li>Supports SEO optimization</li>
              <li>Saves editing time</li>
              <li>Helps reach a broader audience</li>
            </ul>
            <p className="text-base sm:text-xl leading-relaxed">
              A strong content readability score ensures your writing is clear, effective, and engaging.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-6">Frequently Asked Questions (FAQs)</h2>
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-bold mb-2">What is a good readability score?</h3>
                <p className="text-base sm:text-xl leading-relaxed text-[var(--muted)]">A good readability score usually means the content can be understood by a wide audience, often around a middle school reading level.</p>
              </div>
              <div>
                <h3 className="text-xl font-bold mb-2">Can this readability tool help improve SEO?</h3>
                <p className="text-base sm:text-xl leading-relaxed text-[var(--muted)]">Yes. Search engines prefer content with strong text readability, which can improve SEO performance.</p>
              </div>
              <div>
                <h3 className="text-xl font-bold mb-2">Is this readability checker free?</h3>
                <p className="text-base sm:text-xl leading-relaxed text-[var(--muted)]">Yes. This free readability checker is completely free to use online.</p>
              </div>
              <div>
                <h3 className="text-xl font-bold mb-2">Does the readability analyzer support long content?</h3>
                <p className="text-base sm:text-xl leading-relaxed text-[var(--muted)]">Yes, the readability analyzer can evaluate both short and long pieces of content.</p>
              </div>
            </div>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4">Conclusion</h2>
            <p className="text-base sm:text-xl leading-relaxed">
              The Readability Score Checker is a powerful and easy-to-use readability tool that helps writers analyze and improve content readability. By performing a quick readability test, this readability analyzer provides a clear content readability score and practical suggestions to enhance your writing.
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
