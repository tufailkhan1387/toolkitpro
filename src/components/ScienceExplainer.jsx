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
    document.title = 'AI Science Explainer - Ask Science Questions & Learn';
    const metaDescription = document.querySelector('meta[name="description"]');
    const description = 'Use our AI Science Explainer to answer science questions, explore interactive science topics, discover fun science facts, and learn with an easy science helper.';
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
              Understand Complex Science Topics With Simple, Clear Explanations
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Understand complex science topics with simple, clear, and easy-to-follow explanations. AI Science Explainer works as a helpful science explainer for students, teachers, and curious learners who want to explore scientific concepts, theories, formulas, and questions in an accessible way.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Whether you are studying biology, chemistry, physics, earth science, or general science, enter your question and get an explanation designed to make difficult topics easier to understand.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              What Is an AI Science Explainer?
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              An AI Science Explainer is an AI-powered science helper that helps explain scientific topics using natural language. Instead of searching through multiple resources, you can enter a science question and receive a structured explanation that focuses on understanding the concept.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              The tool can be useful for explaining science concepts, scientific terms, theories, processes, equations, and educational questions across different areas of science.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              It is designed to support learning rather than simply provide an answer. By explaining why something happens and how different parts connect, an AI science tutor can make difficult subjects easier to study.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Interactive Science Learning
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Learning becomes more engaging when you can ask questions and explore answers instead of simply reading information. Our tool provides an interactive science experience where you can enter a question, review the explanation, and continue asking follow-up questions.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              You can explore everything from basic scientific principles to interesting fun science facts about the human body, animals, space, Earth, chemistry, physics, and everyday phenomena.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">
              Explore Different Areas of Science
            </h2>
            <div className="space-y-6">
              {[
                { title: 'Biology', desc: 'Learn about cells, genetics, ecosystems, human biology, evolution, microorganisms, and other biological concepts with straightforward explanations.' },
                { title: 'Chemistry', desc: 'Understand chemical reactions, elements, compounds, atoms, molecules, bonding, equations, and other chemistry topics in a simpler format.' },
                { title: 'Physics', desc: 'Explore motion, force, energy, electricity, waves, gravity, thermodynamics, and other physics concepts with step-by-step explanations.' },
                { title: 'Earth & Space Science', desc: 'Learn about the atmosphere, climate, geology, planets, stars, the solar system, and other topics related to Earth and space.' },
                { title: 'Environmental Science', desc: 'Understand ecosystems, pollution, climate processes, natural resources, biodiversity, and environmental concepts.' },
                { title: 'General Science', desc: 'Ask questions about scientific principles and everyday phenomena when you want a clear explanation without unnecessary complexity.' }
              ].map((area) => (
                <div key={area.title}>
                  <h3 className="text-xl font-bold text-[var(--fg)] mb-2">{area.title}</h3>
                  <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">{area.desc}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              AI Science Tutor for Students
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Students can use the AI Science Explainer to review lessons, understand unfamiliar concepts, prepare for exams, and clarify science questions that arise while studying.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg font-semibold mb-2">For example, you could ask:</p>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              <li>What is photosynthesis?</li>
              <li>How does gravity work?</li>
              <li>Why do chemical reactions occur?</li>
              <li>What is DNA replication?</li>
              <li>How does electricity flow?</li>
              <li>What causes earthquakes?</li>
              <li>How does the water cycle work?</li>
              <li>What is the difference between mass and weight?</li>
            </ul>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              The tool can provide a starting point for understanding these topics and act as a convenient science helper when you need additional clarification.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Learn Through Interactive Science
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              One of the easiest ways to learn science is to ask questions. When you encounter something you do not understand, you can use the AI Science Explainer to explore it immediately.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Ask about a term, process, formula, theory, observation, or scientific phenomenon. Then continue asking questions to build a stronger understanding of the subject.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              This interactive science approach lets you learn through conversation while discovering useful explanations and interesting fun science facts along the way.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Science Homework Support
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              When working on science homework, understanding the underlying concept is often more important than simply finding an answer.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Use the AI science helper to clarify confusing terminology, understand scientific processes, review formulas, or break down a difficult question into smaller parts.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              For academic work, always compare AI-generated explanations with your textbook, class notes, or trusted educational sources, especially when accuracy and citations are important.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Ask Better Science Questions
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              The quality and specificity of your question can affect the usefulness of an AI explanation.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-2">Instead of asking:</p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4 italic opacity-80">"Explain biology."</p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-2">Try:</p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4 font-medium">"Explain how mitochondria produce energy in a beginner-friendly way."</p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-2">Instead of:</p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4 italic opacity-80">"Tell me about gravity."</p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-2">Try:</p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4 font-medium">"Explain how gravity affects objects falling toward Earth."</p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Specific science questions give the AI more context and make it easier to provide a focused explanation.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Who Can Use AI Science Explainer?
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              The tool can be useful for anyone who wants to understand science more easily.
            </p>
            <ul className="list-disc list-inside space-y-3 text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              <li><strong>Students:</strong> Review lessons and clarify difficult concepts.</li>
              <li><strong>Teachers:</strong> Generate simple explanations that can support classroom discussions and learning activities.</li>
              <li><strong>Parents:</strong> Help children explore science questions and discover interesting fun science facts.</li>
              <li><strong>Curious learners:</strong> Use the tool as an accessible science helper for exploring questions about nature, technology, space, and the world around you.</li>
            </ul>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Examples of Questions You Can Ask
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Try the AI Science Explainer with questions such as:
            </p>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              <li>What is the difference between DNA and RNA?</li>
              <li>How does the human respiratory system work?</li>
              <li>Why does ice float on water?</li>
              <li>What happens during a chemical reaction?</li>
              <li>How does Newton's first law work?</li>
              <li>Why do we have different seasons?</li>
              <li>How do ecosystems maintain balance?</li>
              <li>What causes lightning?</li>
              <li>How does the human heart pump blood?</li>
              <li>What is the greenhouse effect?</li>
              <li>Why does the Moon appear to change shape?</li>
              <li>What is the difference between an element and a compound?</li>
              <li>How does photosynthesis convert light energy?</li>
              <li>Explain kinetic and potential energy with examples.</li>
              <li>Tell me some fun science facts about space.</li>
            </ul>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Start Exploring Science With AI
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              Science becomes easier to explore when you can ask questions whenever something is unclear. Use AI Science Explainer as your everyday science helper to simplify difficult concepts, explore interactive science topics, answer science questions, and discover interesting fun science facts.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Ask your science question and start learning.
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

