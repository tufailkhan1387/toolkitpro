import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RelatedTools from './RelatedTools';
import { apiUrl } from '../lib/api';


const ScienceExplainer = () => {
  const [question, setQuestion] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  // Set meta tags
  useEffect(() => {
    document.title = 'Science Explainer – AI Powered Tool to Simplify Complex Science Concepts';
    const metaDescription = document.querySelector('meta[name="description"]');
    const description = 'Understanding complex scientific topics can be challenging. Science Explainer is designed to break down difficult concepts into clear, structured, and easy-to-understand explanations.';
    if (metaDescription) {
      metaDescription.setAttribute('content', description);
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = description;
      document.getElementsByTagName('head')[0].appendChild(meta);
    }
  }, []);

  const handleExplain = async () => {
    if (!question.trim()) {
      setError('Please enter a question.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch(apiUrl('//ai/homework'), { // Mapping to high-quality homework solver endpoint for science
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ problem: question, subject: 'science' })
      });

      if (res.ok) {
        const data = await res.json();
        setResult(data);
      } else {
        const errorData = await res.json().catch(() => ({ error: 'Unknown error' }));
        setError(errorData.details || errorData.error || 'Failed to explain.');
      }
    } catch (e) {
      setError(`Connection Error: ${e.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      <div className="bg-gradient-to-r from-[#4facfe] to-[#00f2fe] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <div className="text-5xl sm:text-6xl mb-4">🔬</div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold">
          Science Explainer
        </h1>
      </div>

      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
          <h2 className="text-xl sm:text-2xl font-bold mb-6 text-[var(--fg)]">Enter a Science Topic or Question</h2>

          <div className="mb-6">
            <label htmlFor="question" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
              Ask about physics, chemistry, biology, or environmental science:
            </label>
            <textarea
              id="question"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="e.g., Explain Quantum Mechanics, Photosynthesis, or How does gravity work?"
              className="w-full min-h-[120px] px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base resize-y focus:outline-none focus:border-[#4facfe] transition-colors"
            />
          </div>

          <button
            onClick={handleExplain}
            disabled={isLoading}
            className="w-full px-6 py-4 bg-gradient-to-r from-[#4facfe] to-[#00f2fe] text-white rounded-xl text-base sm:text-lg font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#4facfe]/30 disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none"
          >
            {isLoading ? 'Processing...' : '🔬 Explain Now'}
          </button>

          {error && (
            <div className="mt-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl">
              <p className="text-red-600 dark:text-red-400 text-sm sm:text-base">{error}</p>
            </div>
          )}

          {result && (
            <div className="mt-8 space-y-6">
              {result.solution && (
                <div>
                  <h3 className="text-lg font-semibold mb-3 text-[#4facfe]">Detailed Explanation:</h3>
                  <div className="bg-gradient-to-r from-[#f0f9ff] to-[#e0f2fe] dark:from-[#0c4a6e]/20 dark:to-[#075985]/20 border border-[var(--border)] rounded-xl p-4 sm:p-6 leading-relaxed">
                    <p className="text-[var(--fg)] text-base sm:text-lg whitespace-pre-wrap">
                      {result.solution}
                    </p>
                  </div>
                </div>
              )}
              {result.explanation && (
                <div>
                  <h3 className="text-lg font-semibold mb-3 text-[#4facfe]">Additional Insights:</h3>
                  <div className="bg-gradient-to-r from-[#f0f9ff] to-[#e0f2fe] dark:from-[#0c4a6e]/20 dark:to-[#075985]/20 border border-[var(--border)] rounded-xl p-4 sm:p-6 leading-relaxed">
                    <p className="text-[var(--fg)] text-base sm:text-lg whitespace-pre-wrap">
                      {result.explanation}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="mt-8 pt-6 border-t border-[var(--border)]">
            <p className="text-xs sm:text-sm text-[var(--muted)] text-center">
              AI-generated responses are diagnostic and should be verified for academic accuracy.
            </p>
          </div>
        </div>

        <div className='mt-12'>
          <RelatedTools currentToolHref="/science-explainer" />
        </div>

        {/* Content Sections */}
        <div className="mt-12 space-y-8">
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Science Explainer – AI Powered Tool to Simplify Complex Science Concepts
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Understanding complex scientific topics can be challenging for students, teachers, and researchers. Science Explainer is designed to break down difficult concepts into clear, structured, and easy-to-understand explanations.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Whether you are studying physics, chemistry, biology, or environmental science, this intelligent science helper makes learning faster, clearer, and more effective. If you are looking for an accurate and reliable Science Explainer, this tool provides instant answers to your science questions in a simple format.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              What is a Science Explainer?
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Science Explainer is an advanced AI-powered tool that converts complex scientific terms, theories, formulas, and research topics into simplified explanations. It helps users understand difficult topics without struggling through technical language.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg font-semibold mb-2">It is ideal for:</p>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              <li>Students preparing for exams</li>
              <li>Teachers creating structured learning material</li>
              <li>Parents helping children with homework</li>
              <li>Learners searching for clear answers to science questions</li>
            </ul>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              The tool analyzes your input and delivers easy-to-understand explanations tailored to different learning levels through an interactive science approach.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">
              Key Features of Science Explainer
            </h2>

            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">1. Simplified Scientific Explanations</h3>
                <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
                  Enter any topic such as quantum mechanics, photosynthesis, gravity, or chemical reactions, and receive a clear explanation in seconds.
                </p>
              </div>

              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">2. Multiple Learning Levels</h3>
                <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-2">Choose explanations based on your understanding:</p>
                <ul className="list-disc list-inside space-y-1 text-[var(--fg)] text-base sm:text-lg leading-relaxed ml-4">
                  <li>Beginner level</li>
                  <li>Intermediate level</li>
                  <li>Advanced level</li>
                </ul>
                <p className="text-[var(--fg)] text-sm sm:text-base mt-2 opacity-80 italic">
                  This makes Science Explainer suitable for both school and university students.
                </p>
              </div>

              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">3. Instant Answers to science questions</h3>
                <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
                  Get quick, accurate explanations without spending hours researching multiple sources.
                </p>
              </div>

              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">4. Homework and Study Support</h3>
                <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
                  A Science Explainer works as a reliable science helper for assignments, revision, and exam preparation.
                </p>
              </div>

              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">5. Structured and Easy-to-Read Format</h3>
                <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
                  Explanations are presented with headings, bullet points, summaries, and sometimes engaging fun science facts to improve understanding and support interactive science learning.
                </p>
              </div>
            </div>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Why Use a Science Explainer?
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Science subjects often feel overwhelming due to complex terminology and detailed theories. A smart Science Explainer helps by:
            </p>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              <li>Breaking down technical jargon</li>
              <li>Improving conceptual clarity</li>
              <li>Saving study time</li>
              <li>Supporting independent learning</li>
              <li>Boosting exam preparation efficiency</li>
            </ul>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mt-4">
              Instead of struggling with complicated textbooks, you get simplified explanations instantly.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Who Can Benefit from Science Explainer?
            </h2>
            <ul className="list-disc list-inside grid grid-cols-1 sm:grid-cols-2 gap-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              <li>High school students</li>
              <li>College and university students</li>
              <li>Competitive exam aspirants</li>
              <li>Teachers and educators</li>
              <li>Online tutors</li>
              <li>Science content creators</li>
            </ul>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              It functions as an interactive science learning assistant and dependable science helper that helps users understand and retain information more effectively.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              How to Use Science Explainer
            </h2>
            <ol className="list-decimal list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              <li>Enter your topic or science questions.</li>
              <li>Select your preferred explanation level.</li>
              <li>Generate the explanation.</li>
              <li>Read and understand the simplified output instantly.</li>
            </ol>
            <p className="text-[var(--fg)] text-base sm:text-lg italic opacity-80">
              No technical knowledge is required.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg overflow-hidden">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">
              Science Explainer vs Traditional Learning
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--border)]">
                    <th className="py-3 px-4 text-[var(--fg)] font-bold bg-[var(--bg)]">Traditional Learning</th>
                    <th className="py-3 px-4 text-[var(--fg)] font-bold bg-[var(--bg)]">Science Explainer</th>
                  </tr>
                </thead>
                <tbody className="text-[var(--fg)]">
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-3 px-4">Time-consuming research</td>
                    <td className="py-3 px-4">Instant explanations</td>
                  </tr>
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-3 px-4">Complex textbook language</td>
                    <td className="py-3 px-4">Simple and clear format</td>
                  </tr>
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-3 px-4">Multiple resources required</td>
                    <td className="py-3 px-4">All-in-one solution</td>
                  </tr>
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-3 px-4">Difficult for beginners</td>
                    <td className="py-3 px-4">Beginner-friendly output</td>
                  </tr>
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-3 px-4">Limited engagement</td>
                    <td className="py-3 px-4">Interactive science support</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mt-6">
              Science Explainer transforms complex topics into clear knowledge, making science easier, faster, and more enjoyable to learn.
            </p>
          </section>
        </div>
      </div>

      {/* Footer */}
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

export default ScienceExplainer;

