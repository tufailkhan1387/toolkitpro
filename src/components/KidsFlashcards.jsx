import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RelatedTools from './RelatedTools';
import { apiUrl } from '../lib/api';


const KidsFlashcards = () => {
  const [topic, setTopic] = useState('animals');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  // Set meta tags
  useEffect(() => {
    document.title = 'AI Flashcards – Create Smart Visual Flashcards for Faster Learning';
    const metaDescription = document.querySelector('meta[name="description"]');
    const description = 'Create smart visual flashcards with pictures using our AI flashcard generator. Perfect for students, teachers, and parents wanting faster learning and better memory retention.';
    if (metaDescription) {
      metaDescription.setAttribute('content', description);
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = description;
      document.getElementsByTagName('head')[0].appendChild(meta);
    }
  }, []);

  const topics = [
    { value: 'animals', label: '🐶 Animals' },
    { value: 'colors', label: '🌈 Colors' },
    { value: 'numbers', label: '🔢 Numbers' },
    { value: 'shapes', label: '🔷 Shapes' },
    { value: 'food', label: '🍎 Food' },
    { value: 'body', label: '👤 Body Parts' },
    { value: 'family', label: '👨‍👩‍👧 Family' },
    { value: 'nature', label: '🌳 Nature' }
  ];

  const handleGenerate = async () => {
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch(apiUrl('//ai/kids-flashcards'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic })
      });

      if (res.ok) {
        const data = await res.json();
        setResult(data);
      } else {
        const errorData = await res.json().catch(() => ({ error: 'Unknown error' }));
        setError(errorData.details || errorData.error || 'Failed to generate flashcards.');
      }
    } catch (e) {
      setError(`Connection Error: ${e.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      <div className="bg-gradient-to-r from-[#f093fb] to-[#f5576c] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <div className="text-5xl sm:text-6xl mb-4">🃏</div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-3 text-white">
          AI Flashcards with Pictures
        </h1>

      </div>

      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
          <h2 className="text-xl sm:text-2xl font-bold mb-6 text-[var(--fg)]">Choose a Topic to Generate Flashcards</h2>

          <div className="mb-6">
            <label htmlFor="topic" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
              Select a learning subject:
            </label>
            <select
              id="topic"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#f5576c] transition-colors"
            >
              {topics.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={handleGenerate}
            disabled={isLoading}
            className="w-full px-6 py-4 bg-gradient-to-r from-[#f093fb] to-[#f5576c] text-white rounded-xl text-base sm:text-lg font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#f5576c]/30 disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none"
          >
            {isLoading ? 'Generating...' : '🃏 Generate Flashcards'}
          </button>

          {error && (
            <div className="mt-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl">
              <p className="text-red-600 dark:text-red-400 text-sm sm:text-base">{error}</p>
            </div>
          )}

          {result && result.flashcards && (
            <div className="mt-8">
              <h3 className="text-lg font-semibold mb-4 text-[#f5576c]">Interactive Visual Flashcards:</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {result.flashcards.map((card, idx) => (
                  <div key={idx} className="bg-gradient-to-r from-[#ffeaa7] to-[#fdcb6e] border-2 border-[var(--border)] rounded-xl p-6 text-center shadow-sm">
                    <div className="text-4xl mb-3">{card.emoji || card.front?.match(/[\u{1F300}-\u{1F9FF}]/u)?.[0] || '📝'}</div>
                    <div className="text-2xl font-bold mb-2 text-gray-800">{card.word || card.front}</div>
                    {card.pronunciation && (
                      <div className="text-sm text-gray-600 mb-2">{card.pronunciation}</div>
                    )}
                    <div className="text-base text-gray-800">{card.meaning || card.back}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mt-8 pt-6 border-t border-[var(--border)]">
            <p className="text-xs sm:text-sm text-[var(--muted)] text-center">
              AI-generated flashcards should be used for learning support. Always verify core facts.
            </p>
          </div>
        </div>

        <div className='mt-12'>
          <RelatedTools currentToolHref="/flashcards" />
        </div>

        {/* Informational Content Sections */}
        <div className="mt-12 space-y-10">
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h1 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              AI Flashcards – Create Smart Visual Flashcards for Faster Learning
            </h1>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Memorizing information becomes easier when learning is visual, interactive, and structured. AI Flashcards with Pictures is an advanced AI flashcard generator that automatically creates smart visual flashcards online with relevant images to improve understanding and retention.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Whether you are studying science, history, vocabulary, math formulas, or general knowledge, this powerful AI study tool generates engaging picture flashcards in seconds. If you are searching for an efficient way to create flashcards automatically, this smart study flashcards tool helps you learn faster and remember longer.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              What Are AI Flashcards with Pictures?
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              AI Flashcards with Pictures is an intelligent system designed to simplify flashcard learning by combining text with visuals. It automatically generates structured word flashcards, vocabulary flashcards, and subject-based cards with supporting images.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg font-semibold mb-2">This tool:</p>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              <li>Creates flashcards instantly</li>
              <li>Adds relevant pictures for better visual learning</li>
              <li>Simplifies complex topics</li>
              <li>Helps students revise quickly</li>
              <li>Makes learning more engaging with fun flashcards</li>
            </ul>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Instead of manually designing cards, students can instantly generate visual flashcards for any topic and begin learning right away.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              How Do AI Flashcards Work?
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Using the AI Flashcards tool is simple:
            </p>
            <ol className="list-decimal list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              <li>Enter your topic, subject, or keywords.</li>
              <li>Click generate.</li>
              <li>Receive ready-made flashcards with images and clear explanations.</li>
            </ol>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              The system analyzes your topic and automatically creates well-structured picture flashcards that support both text-based and visual memory. This method enhances comprehension and makes revision more effective.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">
              Key Features of AI Flashcards with Pictures
            </h2>

            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">1. Automatic Flashcard Generation</h3>
                <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
                  Enter any subject or chapter and create flashcards automatically within seconds using the smart AI flashcard generator.
                </p>
              </div>

              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">2. Visual Learning with Images</h3>
                <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
                  Each flashcard includes relevant visuals, transforming standard cards into effective visual flashcards that improve memory recall.
                </p>
              </div>

              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">3. Supports Multiple Subjects</h3>
                <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-2">You can generate:</p>
                <ul className="list-disc list-inside space-y-1 text-[var(--fg)] text-base sm:text-lg leading-relaxed ml-4">
                  <li>Science concept flashcards</li>
                  <li>Vocabulary flashcards and word flashcards</li>
                  <li>History dates and events</li>
                  <li>Geography topics</li>
                  <li>Math formulas</li>
                  <li>General knowledge</li>
                  <li>Kids flashcards for early learning</li>
                </ul>
              </div>

              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">4. Simple and Clear Explanations</h3>
                <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
                  All flashcards are written in easy language, making them ideal for school students, college learners, and even younger students using kids flashcards.
                </p>
              </div>

              <div>
                <h3 className="text-xl font-bold text-[var(--fg)] mb-2">5. Time-Saving Study Tool</h3>
                <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
                  No need to design cards manually. This efficient AI study tool saves hours of preparation time while delivering structured and engaging content.
                </p>
              </div>
            </div>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Why Use AI Flashcards for Learning?
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Research shows that combining text with images significantly improves memory retention. Visual flashcards help learners:
            </p>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              <li>Understand topics faster</li>
              <li>Retain information longer</li>
              <li>Improve exam performance</li>
              <li>Reduce revision time</li>
              <li>Enjoy more interactive flashcard learning</li>
            </ul>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed italic">
              By using AI-powered fun flashcards, studying becomes less stressful and more productive.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">
              Benefits of Using Visual Flashcards
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div>
                <h3 className="text-lg font-bold text-[var(--fg)] mb-3 pb-2 px-4 py-2 bg-[var(--bg)] border-b border-[var(--border)] rounded-t-lg">For Students</h3>
                <ul className="space-y-2 text-[var(--fg)] text-base sm:text-sm lg:text-base leading-relaxed px-4">
                  <li>• Better memory recall</li>
                  <li>• Faster exam revision</li>
                  <li>• More engaging study sessions</li>
                  <li>• Improved understanding of complex topics</li>
                  <li>• Interactive picture flashcards for deeper learning</li>
                </ul>
              </div>
              <div>
                <h3 className="text-lg font-bold text-[var(--fg)] mb-3 pb-2 px-4 py-2 bg-[var(--bg)] border-b border-[var(--border)] rounded-t-lg">For Teachers</h3>
                <ul className="space-y-2 text-[var(--fg)] text-base sm:text-sm lg:text-base leading-relaxed px-4">
                  <li>• Ready-to-use classroom material</li>
                  <li>• Quick concept summaries</li>
                  <li>• Interactive support for lessons</li>
                  <li>• Easy creation of vocabulary flashcards and subject-based cards</li>
                </ul>
              </div>
              <div>
                <h3 className="text-lg font-bold text-[var(--fg)] mb-3 pb-2 px-4 py-2 bg-[var(--bg)] border-b border-[var(--border)] rounded-t-lg">For Parents</h3>
                <ul className="space-y-2 text-[var(--fg)] text-base sm:text-sm lg:text-base leading-relaxed px-4">
                  <li>• Helpful tool for children’s independent study</li>
                  <li>• Engaging kids flashcards for early learners</li>
                  <li>• Makes education more enjoyable with fun flashcards</li>
                </ul>
              </div>
            </div>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg overflow-hidden">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">
              AI Flashcards vs Traditional Flashcards
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--border)]">
                    <th className="py-3 px-4 text-[var(--fg)] font-bold bg-[var(--bg)]">Traditional Flashcards</th>
                    <th className="py-3 px-4 text-[var(--fg)] font-bold bg-[var(--bg)]">AI Flashcards with Pictures</th>
                  </tr>
                </thead>
                <tbody className="text-[var(--fg)]">
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-3 px-4">Manually created</td>
                    <td className="py-3 px-4">Automatically generated</td>
                  </tr>
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-3 px-4">Text only</td>
                    <td className="py-3 px-4">Text plus images</td>
                  </tr>
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-3 px-4">Time-consuming</td>
                    <td className="py-3 px-4">Instant creation</td>
                  </tr>
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-3 px-4">Limited creativity</td>
                    <td className="py-3 px-4">Smart AI-powered design & Engaging visual flashcards online</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mt-6 italic">
              This makes AI Flashcards with Pictures a smarter and more efficient solution compared to traditional methods.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Who Can Use AI Flashcards?
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              This tool is ideal for:
            </p>
            <ul className="list-disc list-inside grid grid-cols-1 sm:grid-cols-2 gap-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              <li>School students</li>
              <li>College students</li>
              <li>Competitive exam aspirants</li>
              <li>Teachers and tutors</li>
              <li>Parents supporting home study</li>
              <li>Anyone interested in effective flashcard learning</li>
            </ul>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              If you want structured word flashcards, engaging picture flashcards, or interactive vocabulary flashcards, this tool is designed for you.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-8">
              Frequently Asked Questions (FAQs)
            </h2>
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-bold text-[var(--fg)] mb-2">Are AI flashcards effective for exam preparation?</h3>
                <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">Yes, visual flashcards improve memory recall and make quick revision easier.</p>
              </div>
              <div>
                <h3 className="text-lg font-bold text-[var(--fg)] mb-2">Can I create flashcards for any subject?</h3>
                <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">Yes, you can create flashcards automatically for multiple subjects and topics.</p>
              </div>
              <div>
                <h3 className="text-lg font-bold text-[var(--fg)] mb-2">Do the flashcards include images automatically?</h3>
                <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">Yes, the system generates flashcards with images to enhance visual learning.</p>
              </div>
              <div>
                <h3 className="text-lg font-bold text-[var(--fg)] mb-2">Is it suitable for kids?</h3>
                <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">Yes, the tool supports kids flashcards and works well for different age groups.</p>
              </div>
            </div>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed text-center font-medium">
              AI Flashcards with Pictures transforms traditional studying into a smart and interactive learning experience. By combining AI-powered generation with relevant visuals, it creates highly effective visual flashcards that improve understanding, retention, and exam performance.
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

export default KidsFlashcards;
