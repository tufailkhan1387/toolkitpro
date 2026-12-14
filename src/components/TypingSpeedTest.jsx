import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import RelatedTools from './RelatedTools';
import { useToolFaqs } from '../hooks/useToolFaqs';

// Shown unless the FAQs are edited in the admin panel (Admin → FAQs).
const DEFAULT_FAQS = [
  { q: 'What is a good typing speed?', a: 'An average typing speed is around 40 words per minute. Professionals often achieve 60+ words per minute in a WPM test.' },
  { q: 'How can I improve my typing speed?', a: 'Practice regularly with a typing practice routine, focus on accuracy first, and maintain proper finger placement while taking a speed typing test.' },
  { q: 'Is this typing speed test free?', a: 'Yes, this online typing test is completely free to use.' },
  { q: 'Does the typing checker track progress?', a: 'It provides instant performance results after each WPM test to help you monitor improvement.' }
];

const TypingSpeedTest = () => {
  const faqs = useToolFaqs('/typing-speed-test', DEFAULT_FAQS);
  const [text, setText] = useState('');
  const [userInput, setUserInput] = useState('');
  const [startTime, setStartTime] = useState(null);
  const [wpm, setWpm] = useState(0);
  const [accuracy, setAccuracy] = useState(100);
  const [isComplete, setIsComplete] = useState(false);
  const inputRef = useRef(null);

  const sampleTexts = [
    'The quick brown fox jumps over the lazy dog. This is a typing speed test to measure your words per minute.',
    'Programming is the art of telling another human being what one wants the computer to do. Practice makes perfect.',
    'React is a JavaScript library for building user interfaces. It lets you compose complex UIs from small pieces.',
    'The best way to learn is by doing. Typing speed improves with consistent practice and proper technique.',
  ];

  const loadRandomText = () => {
    const random = Math.floor(Math.random() * sampleTexts.length);
    setText(sampleTexts[random]);
    setUserInput('');
    setStartTime(null);
    setWpm(0);
    setAccuracy(100);
    setIsComplete(false);
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  useEffect(() => {
    loadRandomText();
  }, []);

  useEffect(() => {
    // Set meta tags
    document.title = 'Online Typing Test – Free Typing Speed Test, WPM & Accuracy Checker';
    const metaDescription = document.querySelector('meta[name="description"]');
    const description = 'Check your typing speed (WPM) and accuracy with our free online typing test. Practice typing, improve your keyboard speed, and track progress in real time.';
    if (metaDescription) {
      metaDescription.setAttribute('content', description);
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = description;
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
    if (userInput.length === 1 && !startTime) {
      setStartTime(Date.now());
    }

    if (userInput.length > 0 && startTime) {
      const elapsed = (Date.now() - startTime) / 1000 / 60; // minutes
      const words = userInput.trim().split(/\s+/).length;
      const currentWpm = Math.round(words / elapsed);
      setWpm(currentWpm);

      // Calculate accuracy
      let correct = 0;
      const minLength = Math.min(userInput.length, text.length);
      for (let i = 0; i < minLength; i++) {
        if (userInput[i] === text[i]) correct++;
      }
      const acc = Math.round((correct / userInput.length) * 100);
      setAccuracy(acc);
    }

    if (userInput === text) {
      setIsComplete(true);
    }
  }, [userInput, startTime, text]);

  const handleInputChange = (e) => {
    if (!isComplete) {
      setUserInput(e.target.value);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <div className="text-5xl sm:text-6xl mb-4">⌨️</div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-3 leading-tight">
          Online Typing Test – Free Typing Speed Test, WPM & Accuracy Checker
        </h1>

      </div>

      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="p-4 bg-[var(--accent-soft)] border border-[var(--border)] rounded-xl text-center">
              <div className="text-2xl font-bold text-[var(--accent)]">{wpm}</div>
              <div className="text-sm text-[var(--muted)]">Words/Min</div>
            </div>
            <div className="p-4 bg-[var(--accent-soft)] border border-[var(--border)] rounded-xl text-center">
              <div className="text-2xl font-bold text-[var(--accent)]">{accuracy}%</div>
              <div className="text-sm text-[var(--muted)]">Accuracy</div>
            </div>
          </div>

          <div className="mb-6">
            <label className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
              Type this text:
            </label>
            <div className="p-4 bg-[var(--bg)] border-2 border-[var(--border)] rounded-xl min-h-[100px] text-sm sm:text-base leading-relaxed">
              {text.split('').map((char, idx) => {
                const userChar = userInput[idx];
                let className = 'text-[var(--muted)]';
                if (idx < userInput.length) {
                  className = userChar === char ? 'text-green-600' : 'text-red-600 bg-red-100 dark:bg-red-900/20';
                }
                return (
                  <span key={idx} className={className}>
                    {char}
                  </span>
                );
              })}
            </div>
          </div>

          <div className="mb-6">
            <label htmlFor="input" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
              Your input:
            </label>
            <textarea
              ref={inputRef}
              id="input"
              value={userInput}
              onChange={handleInputChange}
              placeholder="Start typing here..."
              className="w-full min-h-[150px] px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base resize-y focus:outline-none focus:border-[#667eea] transition-colors"
            />
          </div>

          {isComplete && (
            <div className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl">
              <p className="text-green-800 dark:text-green-400 font-semibold text-center">
                🎉 Congratulations! You completed the test with {wpm} WPM and {accuracy}% accuracy!
              </p>
            </div>
          )}

          <button
            onClick={loadRandomText}
            className="w-full px-6 py-4 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-xl text-base sm:text-lg font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg"
          >
            🔄 New Test
          </button>
        </div>
        <div className='mt-12'>
          {/* Related Tools */}
          <RelatedTools currentToolHref="/typing-speed-test" />
        </div>
        {/* Informational Content Section */}
        <div className="mt-16 space-y-12 text-left">
          {/* Introduction Section */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-6 border-b-4 border-[#667eea] pb-2 inline-block text-balance">Online Typing Test – Free Typing Speed Test, WPM & Accuracy Checker</h2>
            <p className="text-[var(--fg)] opacity-90 text-lg leading-relaxed mb-6">
              Improving typing skills is essential for students, professionals, and anyone who works on a computer daily. This online typing test is a free and powerful typing speed test tool that helps you measure your words per minute, typing accuracy, and overall keyboard performance in real time.
            </p>
            <p className="text-[var(--fg)] opacity-90 text-lg leading-relaxed">
              Whether you want to increase your words per minute, take a quick WPM test, or improve overall typing practice, this tool provides instant results and detailed performance insights. If you are searching for a fast and reliable speed typing test or keyboard speed test, this typing checker offers an easy and effective solution.
            </p>
          </section>

          {/* What is an Online Typing Test? */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-6 border-b-4 border-[#764ba2] pb-2 inline-block">What is an Online Typing Test?</h2>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed mb-6">
              An online typing test is a timed typing practice tool that measures how fast and accurately you can type within a specific period. A professional typing speed test typically calculates:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              {[
                'Words per minute (WPM)',
                'Typing accuracy percentage',
                'Total characters typed',
                'Number of errors made'
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 p-4 bg-[var(--bg)] rounded-xl border border-[var(--border)] font-medium">
                  <span className="text-[#764ba2] text-xl">✓</span> {item}
                </div>
              ))}
            </div>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed">
              This WPM test helps you evaluate your current skill level and identify areas for improvement.
            </p>
          </section>

          {/* Why is Typing Speed Important? */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-6 border-b-4 border-[#667eea] pb-2 inline-block">Why is Typing Speed Important?</h2>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed mb-6">
              Strong typing skills are important for productivity and efficiency. A regular typing practice routine combined with a speed typing test can help you:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
              {[
                'Increase productivity',
                'Save time on daily tasks',
                'Improve workplace efficiency',
                'Perform better in typing exams',
                'Enhance communication speed'
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 p-3 bg-[var(--bg)] rounded-xl border border-[var(--border)] font-medium">
                  <span className="w-2 h-2 rounded-full bg-[#667eea]"></span>
                  <span>{item}</span>
                </div>
              ))}
            </div>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed">
              Whether you are a student, data entry operator, developer, freelancer, or office professional, improving your keyboard speed test results can significantly boost overall performance.
            </p>
          </section>

          {/* What is the Typing Speed Test Tool? */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-6 border-b-4 border-[#764ba2] pb-2 inline-block">What is the Typing Speed Test Tool?</h2>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed mb-6">
              The Typing Speed Test Tool is an online typing checker that allows you to instantly test typing speed and monitor improvement. It functions as a complete typing practice and WPM test solution.
            </p>
            <h4 className="font-bold text-[var(--fg)] mb-4 uppercase text-sm tracking-widest text-[#764ba2]">With this tool, you can:</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                'Test typing speed in words per minute',
                'Measure typing accuracy',
                'Track and analyze errors',
                'Practice with timed sessions',
                'Improve overall keyboard skills'
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 p-3 bg-[var(--bg)] rounded-xl border border-[var(--border)] font-medium">
                  <span className="text-[#764ba2]">➤</span>
                  <span>{item}</span>
                </div>
              ))}
            </div>
            <p className="mt-6 text-[var(--fg)] opacity-80 text-lg leading-relaxed">
              This typing speed test provides real-time feedback, making it easier to track your growth.
            </p>
          </section>

          {/* How to Use the Typing Speed Test? */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-6 border-b-4 border-[#667eea] pb-2 inline-block">How to Use the Typing Speed Test?</h2>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed mb-6 text-center">
              Using this online typing test is simple and beginner friendly:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                'Click the start button to begin the typing test',
                'Type the displayed text carefully and accurately',
                'Complete the WPM test within the given time limit',
                'View your typing speed, typing accuracy, and error report instantly'
              ].map((step, i) => (
                <div key={i} className="flex items-center gap-4 p-5 bg-[var(--bg)] rounded-2xl border border-[var(--border)]">
                  <div className="w-10 h-10 rounded-full bg-[#667eea]/10 text-[#667eea] flex items-center justify-center font-bold text-xl">{i + 1}</div>
                  <p className="font-medium">{step}</p>
                </div>
              ))}
            </div>
            <p className="mt-6 text-[var(--fg)] opacity-80 text-lg leading-relaxed">
              The typing checker automatically calculates your words per minute and provides detailed results.
            </p>
          </section>

          {/* Key Features Section */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-8 border-b-4 border-[#764ba2] pb-2 inline-block text-balance">Key Features of the Typing Speed Test</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {[
                { t: 'Real-Time Speed Calculation', d: 'Instantly measures words per minute during the speed typing test.' },
                { t: 'Accuracy Tracking', d: 'Displays detailed typing accuracy results.' },
                { t: 'Error Detection', d: 'Highlights mistakes to help improve typing practice.' },
                { t: 'Timed Practice Mode', d: 'Offers multiple time durations for flexible WPM test sessions.' },
                { t: 'Free and Online Access', d: 'No installation required for this keyboard speed test tool.' }
              ].map((feature, i) => (
                <div key={i} className="p-6 bg-gradient-to-br from-[var(--bg)] to-[var(--card-bg)] border border-[var(--border)] rounded-2xl shadow-sm hover:translate-y-[-4px] transition-all">
                  <h3 className="text-xl font-bold mb-3 text-[#764ba2]">{feature.t}</h3>
                  <p className="opacity-70 leading-relaxed font-medium">{feature.d}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Who Should Use This Typing Checker? */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-6 border-b-4 border-[#667eea] pb-2 inline-block">Who Should Use This Typing Checker?</h2>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed mb-6">
              This typing speed test tool is ideal for:
            </p>
            <div className="flex flex-wrap gap-3 mb-6">
              {[
                'Students preparing for exams',
                'Job applicants',
                'Data entry operators',
                'Office professionals',
                'Freelancers',
                'Advanced Keyboard Users'
              ].map((user, i) => (
                <span key={i} className="px-6 py-3 bg-[var(--bg)] border border-[var(--border)] rounded-full font-bold text-[#667eea] shadow-sm">
                  {user}
                </span>
              ))}
            </div>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed">
              It supports both beginners and advanced users who want better words per minute performance.
            </p>
          </section>

          {/* Common Use Cases of an Online Typing Test */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-6 border-b-4 border-[#764ba2] pb-2 inline-block">Common Use Cases of an Online Typing Test</h2>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed mb-6">
              Many people use a typing speed test for:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
              {[
                'Preparing for typing exams',
                'Practicing for job screening tests',
                'Improving daily productivity',
                'Measuring typing improvement over time',
                'Training for data entry roles'
              ].map((useCase, i) => (
                <div key={i} className="flex items-center gap-3 text-lg font-medium opacity-90 border-b border-[var(--border)] pb-2">
                  <span className="text-[#764ba2]">➤</span> {useCase}
                </div>
              ))}
            </div>
            <p className="mt-6 text-[var(--fg)] opacity-80 text-lg leading-relaxed">
              Regular typing practice combined with a structured WPM test helps increase speed and reduce errors.
            </p>
          </section>

          {/* Table Comparison */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg overflow-hidden">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-8 border-b-4 border-[#667eea] pb-2 inline-block">Typing Speed Test vs Manual Typing Practice</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[var(--bg)] text-[var(--fg)]">
                    <th className="p-4 border border-[var(--border)] font-extrabold text-[#ed4e50] text-xl">Manual Practice</th>
                    <th className="p-4 border border-[var(--border)] font-extrabold text-[#22c55e] text-xl">Typing Speed Test Tool</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="p-4 border border-[var(--border)] opacity-80 text-lg">No performance tracking</td>
                    <td className="p-4 border border-[var(--border)] font-semibold text-lg">Instant WPM test results</td>
                  </tr>
                  <tr className="bg-[var(--bg)]/50">
                    <td className="p-4 border border-[var(--border)] opacity-80 text-lg">Difficult to measure WPM</td>
                    <td className="p-4 border border-[var(--border)] font-semibold text-lg">Detailed typing accuracy insights</td>
                  </tr>
                  <tr>
                    <td className="p-4 border border-[var(--border)] opacity-80 text-lg">No typing accuracy analysis</td>
                    <td className="p-4 border border-[var(--border)] font-semibold text-lg">Automatic error highlighting</td>
                  </tr>
                  <tr className="bg-[var(--bg)]/50">
                    <td className="p-4 border border-[var(--border)] opacity-80 text-lg">Unstructured learning</td>
                    <td className="p-4 border border-[var(--border)] font-semibold text-lg text-[#22c55e]">Structured and timed practice</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="mt-8 text-[var(--fg)] border-t border-[var(--border)] pt-6 opacity-80 text-lg leading-relaxed font-medium text-center italic">
              Using an online typing test makes improvement measurable, structured, and goal oriented.
            </p>
          </section>

          {/* Benefits Section */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg text-center">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-8 border-b-4 border-[#764ba2] pb-2 inline-block">Benefits of Using a Speed Typing Test</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8 text-left">
              {[
                'Improves typing speed',
                'Increases typing accuracy',
                'Boosts overall productivity',
                'Tracks progress consistently',
                'Works on all modern devices'
              ].map((benefit, i) => (
                <div key={i} className="flex items-center gap-3 p-4 bg-[var(--bg)] rounded-xl border border-[var(--border)]">
                  <div className="w-8 h-8 rounded-full bg-[#764ba2]/20 flex items-center justify-center text-[#764ba2]">★</div>
                  <span className="font-semibold">{benefit}</span>
                </div>
              ))}
            </div>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed max-w-3xl mx-auto italic">
              A keyboard speed test provides a convenient and effective way to enhance your typing skills.
            </p>
          </section>

          {/* FAQ Section */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-8 border-b-4 border-[#667eea] pb-2 inline-block">Frequently Asked Questions</h2>
            <div className="space-y-6">
              {faqs.map((item, i) => (
                <div key={i} className="bg-[var(--bg)] rounded-2xl p-6 border border-[var(--border)] shadow-sm">
                  <h4 className="font-bold text-lg text-[#667eea] mb-2">{item.q}</h4>
                  <p className="opacity-80 leading-relaxed text-lg">{item.a}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Conclusion Section */}
          <section className="bg-gradient-to-br from-[#667eea]/10 to-[#764ba2]/10 border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg text-center">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-4">Conclusion</h2>
            <p className="text-[var(--fg)] opacity-90 text-xl leading-relaxed max-w-4xl mx-auto">
              <strong>Typing Speed Test</strong> is a simple, fast, and effective online typing test tool designed to measure and improve your words per minute and typing accuracy. Whether you are preparing for exams, job applications, or daily computer work, this typing speed test and keyboard speed test solution helps you build speed, accuracy, and confidence efficiently.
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

export default TypingSpeedTest;

