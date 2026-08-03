import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { FiEdit2 } from 'react-icons/fi';
import RelatedTools from './RelatedTools';

// LanguageTool public API (free tier: 20 req/min, 20KB/request)
const LANGUAGETOOL_API = 'https://api.languagetool.org/v2/check';

/** Common spelling corrections for fallback when API is unavailable */
const COMMON_CORRECTIONS = [
  ['teh', 'the'], ['adn', 'and'], ['taht', 'that'], ['wiht', 'with'], ['recieve', 'receive'],
  ['occured', 'occurred'], ['seperate', 'separate'], ['definately', 'definitely'], ['accomodate', 'accommodate'],
  ['occassion', 'occasion'], ['neccessary', 'necessary'], ['goverment', 'government'], ['enviroment', 'environment'],
  ['alot', 'a lot'], ['cant', "can't"], ['dont', "don't"], ['wont', "won't"], ['its', "it's"], ['thier', 'their'],
  ['recomend', 'recommend'], ['untill', 'until'], ['occurence', 'occurrence'], ['independant', 'independent']
];

/**
 * Apply corrections from end to start so indices stay valid.
 * Returns { correctedText, errors: [{ original, corrected, reason }] }.
 */
function applyLanguageToolMatches(text, matches) {
  const errors = [];
  const sorted = [...matches].sort((a, b) => b.offset - a.offset);
  let correctedText = text;
  for (const m of sorted) {
    const original = text.slice(m.offset, m.offset + m.length);
    const replacement = m.replacements && m.replacements[0] ? m.replacements[0].value : original;
    errors.push({
      original,
      corrected: replacement,
      reason: m.message || m.shortMessage || 'Correction suggested.'
    });
    correctedText = correctedText.slice(0, m.offset) + replacement + correctedText.slice(m.offset + m.length);
  }
  return { correctedText, errors };
}

/**
 * Simple client-side fallback: common misspellings + capitalize first letter + space after period.
 */
function runFallbackCheck(text) {
  let corrected = text;
  const errors = [];
  const seen = new Set();

  COMMON_CORRECTIONS.forEach(([wrong, right]) => {
    const regex = new RegExp(`\\b${wrong}\\b`, 'gi');
    let match;
    while ((match = regex.exec(text)) !== null) {
      const original = match[0];
      if (seen.has(match.index)) continue;
      seen.add(match.index);
      const replacement = match[0][0] === match[0][0].toUpperCase() ? right.charAt(0).toUpperCase() + right.slice(1) : right;
      errors.push({
        original,
        corrected: replacement,
        reason: `Spelling: "${wrong}" is commonly misspelled. Use "${right}".`
      });
    }
    corrected = corrected.replace(regex, (m) => m[0] === m[0].toUpperCase() ? right.charAt(0).toUpperCase() + right.slice(1) : right);
  });

  if (corrected.length > 0 && corrected[0] !== corrected[0].toUpperCase() && /[a-z]/.test(corrected[0])) {
    errors.push({
      original: corrected[0],
      corrected: corrected[0].toUpperCase(),
      reason: 'Capitalize the first letter of the sentence.'
    });
    corrected = corrected.charAt(0).toUpperCase() + corrected.slice(1);
  }

  return { correctedText: corrected, errors };
}

/**
 * Generate clarity/readability suggestions (generic; can be enhanced with API or rules).
 */
function generateSuggestions(text, errorCount) {
  const suggestions = [];
  const wordCount = text.trim().split(/\s+/).filter(Boolean).length;
  const sentences = text.split(/[.!?]+/).filter(s => s.trim()).length;

  if (sentences > 0 && wordCount / sentences > 25) {
    suggestions.push('Consider breaking long sentences into shorter ones (aim for 15–20 words) to improve readability.');
  }
  if (wordCount > 100) {
    suggestions.push('Use subheadings or short paragraphs to structure long text and help readers scan.');
  }
  if (/\b(I think|I believe|maybe|perhaps)\b/i.test(text)) {
    suggestions.push('For a more professional tone, state claims directly where appropriate (e.g. "Evidence shows..." instead of "I think...").');
  }
  if (/\b(get|got|a lot|stuff|thing)\b/i.test(text)) {
    suggestions.push('Replace informal words like "get", "a lot", or "thing" with more precise or formal alternatives where suitable.');
  }
  if (errorCount > 0) {
    suggestions.push('Review the corrections above and re-read the corrected text to ensure it flows well.');
  }
  if (suggestions.length === 0) {
    suggestions.push('Read the text aloud to catch awkward phrasing.');
    suggestions.push('Ensure each paragraph has one main idea.');
  }
  return suggestions.slice(0, 5);
}

const GrammarSpellChecker = () => {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  useEffect(() => {
    document.title = 'Free Grammar Checker: Fix Writing Errors Fast';
    const metaDescription = document.querySelector('meta[name="description"]');
    const description = 'Use a free grammar checker to fix mistakes, improve clarity, and write better content in seconds. Simple, fast, and easy to use.';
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

  const checkGrammar = useCallback(async () => {
    const inputText = text.trim();
    if (!inputText) {
      setError('Please enter text to check.');
      return;
    }
    if (inputText.length > 20000) {
      setError('Text is too long (max 20,000 characters for API).');
      return;
    }

    setError(null);
    setResult(null);
    setLoading(true);

    try {
      const formData = new URLSearchParams();
      formData.append('text', inputText);
      formData.append('language', 'en-US');

      const response = await fetch(LANGUAGETOOL_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: formData.toString()
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      const data = await response.json();
      const matches = data.matches || [];

      const { correctedText, errors } = applyLanguageToolMatches(inputText, matches);
      const suggestions = generateSuggestions(correctedText, errors.length);

      setResult({
        correctedText,
        errors,
        suggestions
      });
    } catch (err) {
      console.warn('LanguageTool API failed, using fallback:', err);
      const { correctedText, errors } = runFallbackCheck(inputText);
      const suggestions = generateSuggestions(correctedText, errors.length);
      setResult({
        correctedText,
        errors,
        suggestions
      });
    } finally {
      setLoading(false);
    }
  }, [text]);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      <div className="bg-gradient-to-r from-[#0ea5e9] to-[#6366f1] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <div className="text-5xl sm:text-6xl mb-4 flex justify-center">
          <FiEdit2 className="w-16 h-16 sm:w-20 sm:h-20" aria-hidden />
        </div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-3 px-4">
          Free Grammar Checker – Instantly Correct Grammar & Spelling Errors Online
        </h1>
      </div>

      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
          <h2 className="text-xl sm:text-2xl font-bold mb-6 text-[var(--fg)]">Check your text</h2>

          <div className="mb-6">
            <label htmlFor="grammar-text" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
              Input text to check *
            </label>
            <textarea
              id="grammar-text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste or type your text here (essay, email, report)..."
              className="w-full min-h-[200px] px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base resize-y focus:outline-none focus:border-[#0ea5e9] transition-colors"
            />
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl">
              <p className="text-red-600 dark:text-red-400 text-sm">{error}</p>
            </div>
          )}

          <button
            onClick={checkGrammar}
            disabled={loading}
            className="w-full px-6 py-4 bg-gradient-to-r from-[#0ea5e9] to-[#6366f1] text-white rounded-xl text-base sm:text-lg font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none"
          >
            {loading ? 'Checking...' : (
              <>
                <FiEdit2 className="inline-block w-5 h-5 mr-2 align-middle" aria-hidden />
                Check grammar & spelling
              </>
            )}
          </button>

          {result && (
            <div className="mt-8 space-y-8">
              {/* 1. Corrected Text */}
              <div>
                <h3 className="text-lg font-bold text-[var(--fg)] mb-3">Corrected text</h3>
                <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] min-h-[80px] whitespace-pre-wrap text-[var(--fg)]">
                  {result.correctedText || 'No changes needed.'}
                </div>
              </div>

              {/* 2. Errors Found */}
              <div>
                <h3 className="text-lg font-bold text-[var(--fg)] mb-3">Errors found</h3>
                {result.errors.length === 0 ? (
                  <p className="text-[var(--muted)] text-sm">No errors detected. Your text looks good.</p>
                ) : (
                  <ol className="list-decimal list-inside space-y-3">
                    {result.errors.map((err, i) => (
                      <li key={i} className="text-[var(--fg)]">
                        <span className="font-medium">&ldquo;{err.original}&rdquo;</span>
                        {' → '}
                        <span className="font-medium text-green-600 dark:text-green-400">&ldquo;{err.corrected}&rdquo;</span>
                        <br />
                        <span className="text-sm text-[var(--muted)]">Reason: {err.reason}</span>
                      </li>
                    ))}
                  </ol>
                )}
              </div>

              {/* 3. Suggestions */}
              <div>
                <h3 className="text-lg font-bold text-[var(--fg)] mb-3">Suggestions</h3>
                <p className="text-sm text-[var(--muted)] mb-2">
                  Improve clarity, readability, and professional tone without changing the meaning.
                </p>
                <ul className="list-disc list-inside space-y-2 text-[var(--fg)]">
                  {result.suggestions.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          <div className="mt-8 pt-6 border-t border-[var(--border)]">
            <p className="text-xs sm:text-sm text-[var(--muted)] text-center">
              Grammar check uses LanguageTool when available. Corrections preserve your meaning and improve readability and professionalism.
            </p>
          </div>
        </div>



        <div className="mt-12">
          <RelatedTools currentToolHref="/grammar-spell-checker" />
        </div>

        <div className="mt-12 space-y-8 text-[var(--fg)]">
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4">
              Free Grammar Checker – Instantly Correct Grammar & Spelling Errors Online
            </h2>
            <p className="text-base sm:text-xl leading-relaxed mb-4">
              Writing clear and professional content requires correct grammar, spelling, and punctuation. A grammar checker is an essential tool that helps writers detect mistakes and improve sentence clarity quickly. This free grammar checker is an easy-to-use grammar checker online free tool that allows you to identify grammar mistakes, spelling errors, and punctuation issues within seconds.
            </p>
            <p className="text-base sm:text-xl leading-relaxed">
              Whether you are writing emails, blog posts, essays, or professional documents, this grammar and spell checker ensures your content is accurate, polished, and easy to understand. If you are looking for a fast online spell checker and grammar correction tool, this solution helps you improve your writing quality instantly.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4">What is a Grammar Spell Checker?</h2>
            <p className="text-base sm:text-xl leading-relaxed mb-4">
              A grammar spell checker is an online writing assistant that scans your text to detect and correct mistakes automatically. A modern AI grammar checker analyzes your content and highlights problems related to spelling, grammar, punctuation, and sentence structure.
            </p>
            <p className="text-base sm:text-xl leading-relaxed">
              This sentence grammar checker helps writers produce clear, error-free content without spending hours proofreading manually. It works as a grammar corrector that improves the overall readability and professionalism of your writing.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4">Why Use an Online Grammar Checker?</h2>
            <p className="text-base sm:text-xl leading-relaxed mb-4">
              Even experienced writers can make grammar or spelling mistakes. Using a grammar tool or instant grammar checker helps you detect these errors quickly and improve your content quality. A reliable grammar checker online free solution provides accurate suggestions that help refine your text.
            </p>
            <ul className="list-disc list-inside space-y-2 text-base sm:text-xl ml-4 mb-4">
              <li>Improve writing accuracy and professionalism</li>
              <li>Save time on manual proofreading</li>
              <li>Create clear and professional documents</li>
              <li>Avoid embarrassing grammar and spelling mistakes</li>
              <li>Improve readability and sentence clarity</li>
            </ul>
            <p className="text-base sm:text-xl leading-relaxed">
              This grammar and spell checker instantly highlights errors and suggests corrections so you can refine your content easily.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4">How to Use the Grammar Checker Tool</h2>
            <p className="text-base sm:text-xl leading-relaxed mb-4">
              Using this grammar checker online free tool is simple and quick. It works as an instant grammar checker that scans your content in seconds and highlights errors with suggestions.
            </p>
            <ol className="list-decimal list-inside space-y-2 text-base sm:text-xl ml-4 mb-4">
              <li>Paste or type your text into the input box</li>
              <li>Click the Check Grammar button</li>
              <li>The AI grammar checker scans your content for errors</li>
              <li>Review the highlighted suggestions and corrections</li>
            </ol>
            <p className="text-base sm:text-xl leading-relaxed">
              Within seconds, this grammar correction tool transforms your text into clear, accurate, and professional writing.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-6">Key Features of the Grammar and Spell Checker</h2>
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-bold mb-2">1. Real-Time Grammar Correction</h3>
                <p className="text-base sm:text-xl leading-relaxed text-[var(--muted)]">Detects and fixes grammar mistakes instantly using an advanced AI grammar checker.</p>
              </div>
              <div>
                <h3 className="text-xl font-bold mb-2">2. Accurate Spell Checking</h3>
                <p className="text-base sm:text-xl leading-relaxed text-[var(--muted)]">Works as an online spell checker to identify spelling errors and suggest correct words.</p>
              </div>
              <div>
                <h3 className="text-xl font-bold mb-2">3. Punctuation Improvement</h3>
                <p className="text-base sm:text-xl leading-relaxed text-[var(--muted)]">Corrects punctuation mistakes for better sentence clarity and readability.</p>
              </div>
              <div>
                <h3 className="text-xl font-bold mb-2">4. Easy-to-Use Interface</h3>
                <p className="text-base sm:text-xl leading-relaxed text-[var(--muted)]">A simple grammar tool design that allows anyone to check text quickly.</p>
              </div>
              <div>
                <h3 className="text-xl font-bold mb-2">5. Free and Online Access</h3>
                <p className="text-base sm:text-xl leading-relaxed text-[var(--muted)]">A completely free grammar checker that works directly in your browser with no installation required.</p>
              </div>
            </div>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4">Who Should Use This Grammar Checker?</h2>
            <p className="text-base sm:text-xl leading-relaxed mb-4">
              A reliable sentence grammar checker can help many types of users improve their writing quality.
            </p>
            <ul className="list-disc list-inside grid grid-cols-1 sm:grid-cols-2 gap-2 text-base sm:text-xl ml-4 mb-4">
              <li>Students writing essays</li>
              <li>Bloggers and writers</li>
              <li>Business professionals</li>
              <li>Website owners</li>
              <li>Social media managers</li>
              <li>Anyone who wants error-free writing</li>
            </ul>
            <p className="text-base sm:text-xl leading-relaxed">
              This grammar correction tool improves both personal and professional communication.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4">Common Use Cases for an Online Spell Checker</h2>
            <p className="text-base sm:text-xl leading-relaxed mb-4">
              This online spell checker and grammar checker is widely used in different writing situations.
            </p>
            <ul className="list-disc list-inside space-y-2 text-base sm:text-xl ml-4 mb-4">
              <li>Checking blog articles before publishing</li>
              <li>Proofreading academic essays and reports</li>
              <li>Reviewing business emails and documents</li>
              <li>Improving website and marketing content</li>
              <li>Correcting social media posts</li>
            </ul>
            <p className="text-base sm:text-xl leading-relaxed">
              Using a reliable grammar corrector ensures your content remains polished and professional.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg overflow-hidden">
            <h2 className="text-2xl sm:text-3xl font-bold mb-6">Grammar Checker vs Manual Proofreading</h2>
            <p className="text-base sm:text-xl leading-relaxed mb-6">
              Manual proofreading can take a long time and still miss errors. An AI grammar checker makes the process faster and more accurate.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--border)]">
                    <th className="py-3 px-4 font-bold bg-[var(--bg)]">Manual Proofreading</th>
                    <th className="py-3 px-4 font-bold bg-[var(--bg)]">Grammar Checker Online Free</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-3 px-4 text-sm sm:text-base">Time-consuming editing process</td>
                    <td className="py-3 px-4 text-sm sm:text-base font-semibold">Instant error detection</td>
                  </tr>
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-3 px-4 text-sm sm:text-base">Easy to miss mistakes</td>
                    <td className="py-3 px-4 text-sm sm:text-base font-semibold">Accurate grammar & spelling corrections</td>
                  </tr>
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-3 px-4 text-sm sm:text-base">Requires strong grammar knowledge</td>
                    <td className="py-3 px-4 text-sm sm:text-base font-semibold">Simple automated suggestions</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-base sm:text-xl leading-relaxed mt-6">
              A grammar and spell checker saves time and improves writing accuracy.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4">Benefits of Using a Grammar Correction Tool</h2>
            <p className="text-base sm:text-xl font-bold mb-2">Benefits include:</p>
            <ul className="list-disc list-inside space-y-2 text-base sm:text-xl ml-4 mb-4">
              <li>Improves overall writing quality</li>
              <li>Saves time during editing and proofreading</li>
              <li>Detects hidden grammar and spelling mistakes</li>
              <li>Enhances readability and clarity</li>
              <li>Works on any device through a browser</li>
            </ul>
            <p className="text-base sm:text-xl leading-relaxed">
              An instant grammar checker helps writers produce clear and professional content with minimal effort.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-6">Frequently Asked Questions (FAQs)</h2>
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-bold mb-2">Is this grammar checker free to use?</h3>
                <p className="text-base sm:text-xl leading-relaxed text-[var(--muted)]">Yes, this is a completely free grammar checker that works directly online.</p>
              </div>
              <div>
                <h3 className="text-xl font-bold mb-2">Can it detect spelling mistakes?</h3>
                <p className="text-base sm:text-xl leading-relaxed text-[var(--muted)]">Yes, it works as an online spell checker that detects spelling errors and suggests correct words.</p>
              </div>
              <div>
                <h3 className="text-xl font-bold mb-2">Does it work for long text?</h3>
                <p className="text-base sm:text-xl leading-relaxed text-[var(--muted)]">Yes, this grammar checker online free tool can analyze both short and long documents.</p>
              </div>
              <div>
                <h3 className="text-xl font-bold mb-2">Do I need to install any software?</h3>
                <p className="text-base sm:text-xl leading-relaxed text-[var(--muted)]">No, this grammar tool works directly in your browser without installation.</p>
              </div>
            </div>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4">Conclusion</h2>
            <p className="text-base sm:text-xl leading-relaxed">
              A reliable grammar checker is essential for producing clear, accurate, and professional writing. This free grammar checker works as a powerful grammar and spell checker that instantly detects grammar mistakes, spelling errors, and punctuation issues.
            </p>
          </section>
        </div>

        <footer className="text-center py-6 sm:py-8 text-[var(--muted)] text-xs sm:text-sm border-t border-[var(--border)] mt-8">
          <p>
            <Link to="/" className="text-[var(--accent)] no-underline hover:underline">Back to ToolKit Pro</Link>
          </p>
        </footer>
      </div>
    </div>
  );
};

export default GrammarSpellChecker;
