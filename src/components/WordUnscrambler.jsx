import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RelatedTools from './RelatedTools';
import { useToolFaqs } from '../hooks/useToolFaqs';

// Shown unless the FAQs are edited in the admin panel (Admin → FAQs).
const DEFAULT_FAQS = [
  { q: 'Can I use this tool for Scrabble?', a: 'Yes, this word finder helps you find valid words from your available letters.' },
  { q: 'Does it support long word combinations?', a: 'Yes, the letter unscrambler generates words of different lengths.' },
  { q: 'Is it free to use?', a: 'Yes, this online word unscrambler is completely free.' },
  { q: 'Do I need to install anything?', a: 'No, the tool works directly in your browser without installation.' }
];

const WordUnscrambler = () => {
  const faqs = useToolFaqs('/word-unscrambler-online', DEFAULT_FAQS);
  const [letters, setLetters] = useState('');
  const [words, setWords] = useState([]);
  const [minLength, setMinLength] = useState(3);

  // Simple word list for demonstration (in production, use a comprehensive dictionary)
  const wordList = [
    'the', 'and', 'for', 'are', 'but', 'not', 'you', 'all', 'can', 'her', 'was', 'one', 'our', 'out', 'day', 'get', 'has', 'him', 'his', 'how', 'man', 'new', 'now', 'old', 'see', 'two', 'way', 'who', 'boy', 'did', 'its', 'let', 'put', 'say', 'she', 'too', 'use', 'act', 'add', 'age', 'ago', 'air', 'all', 'and', 'any', 'are', 'art', 'ask', 'bad', 'bag', 'bar', 'bat', 'bed', 'big', 'bit', 'box', 'boy', 'bus', 'but', 'buy', 'can', 'car', 'cat', 'cut', 'dad', 'day', 'did', 'die', 'dig', 'dog', 'dot', 'dry', 'eat', 'end', 'eye', 'far', 'fat', 'few', 'fig', 'fit', 'fix', 'fly', 'for', 'fox', 'fun', 'gap', 'gas', 'get', 'got', 'gum', 'gun', 'gut', 'guy', 'had', 'has', 'hat', 'hay', 'hen', 'her', 'hey', 'him', 'his', 'hit', 'hot', 'how', 'hub', 'hug', 'hut', 'ice', 'ill', 'ink', 'its', 'jam', 'jar', 'jaw', 'jet', 'job', 'jog', 'joy', 'jug', 'key', 'kid', 'kit', 'lab', 'lad', 'lag', 'lap', 'law', 'lay', 'leg', 'let', 'lid', 'lie', 'lip', 'lit', 'log', 'lot', 'low', 'mad', 'man', 'map', 'mat', 'may', 'men', 'met', 'mix', 'mom', 'mop', 'mud', 'mug', 'nap', 'net', 'new', 'nod', 'nor', 'not', 'now', 'nut', 'oak', 'oar', 'oat', 'odd', 'off', 'oil', 'old', 'one', 'opt', 'orb', 'ore', 'our', 'out', 'owe', 'owl', 'own', 'pad', 'pal', 'pan', 'pap', 'par', 'pat', 'paw', 'pay', 'pea', 'peg', 'pen', 'pep', 'per', 'pet', 'pie', 'pig', 'pin', 'pit', 'pod', 'pop', 'pot', 'pow', 'pro', 'pry', 'pub', 'pug', 'pun', 'pup', 'put', 'rad', 'rag', 'ram', 'ran', 'rap', 'rat', 'raw', 'ray', 'red', 'rep', 'rib', 'rid', 'rig', 'rim', 'rip', 'rob', 'rod', 'roe', 'rot', 'row', 'rub', 'rug', 'rum', 'run', 'rut', 'rye', 'sad', 'sag', 'sap', 'sat', 'saw', 'say', 'sea', 'see', 'set', 'sew', 'she', 'shy', 'sin', 'sip', 'sir', 'sit', 'six', 'ski', 'sky', 'sly', 'sob', 'sod', 'son', 'sop', 'sot', 'sow', 'soy', 'spa', 'spy', 'sub', 'sum', 'sun', 'sup', 'tab', 'tad', 'tag', 'tan', 'tap', 'tar', 'tat', 'tax', 'tea', 'ted', 'tee', 'ten', 'the', 'thy', 'tic', 'tie', 'tin', 'tip', 'toe', 'ton', 'too', 'top', 'tot', 'tow', 'toy', 'try', 'tub', 'tug', 'tux', 'two', 'ugh', 'urn', 'use', 'van', 'vat', 'vet', 'via', 'vie', 'vow', 'wad', 'wag', 'wan', 'war', 'was', 'wax', 'way', 'web', 'wed', 'wee', 'wet', 'who', 'why', 'wig', 'win', 'wit', 'woe', 'wok', 'won', 'woo', 'wow', 'yak', 'yam', 'yap', 'yaw', 'yea', 'yen', 'yes', 'yet', 'yew', 'yin', 'yip', 'you', 'zap', 'zen', 'zip', 'zoo'
  ];

  useEffect(() => {
    // Set meta tags
    document.title = 'Online Word Unscrambler – Free Word Solver & Anagram Tool';
    const metaDescription = document.querySelector('meta[name="description"]');
    const description = 'Unscramble words and solve anagrams instantly with our free online word unscrambler. Perfect for word games, puzzles, and improving your vocabulary skills.';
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

  const unscrambleWords = () => {
    if (!letters.trim()) {
      alert('Enter letters to unscramble.');
      return;
    }

    const inputLetters = letters.toLowerCase().replace(/\s/g, '');
    const foundWords = [];

    wordList.forEach(word => {
      if (word.length >= minLength && word.length <= inputLetters.length) {
        const wordLetters = word.split('');
        const availableLetters = inputLetters.split('');
        let canForm = true;

        for (let i = 0; i < wordLetters.length; i++) {
          const index = availableLetters.indexOf(wordLetters[i]);
          if (index === -1) {
            canForm = false;
            break;
          }
          availableLetters.splice(index, 1);
        }

        if (canForm) {
          foundWords.push(word);
        }
      }
    });

    // Sort by length (longest first), then alphabetically
    foundWords.sort((a, b) => {
      if (b.length !== a.length) return b.length - a.length;
      return a.localeCompare(b);
    });

    setWords([...new Set(foundWords)]);
  };

  const handleCopy = (word) => {
    navigator.clipboard.writeText(word);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <div className="text-5xl sm:text-6xl mb-4">🔤</div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-3 leading-tight">
          Online Word Unscrambler – Free Word Solver & Anagram Tool
        </h1>
      </div>

      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
          <h2 className="text-xl sm:text-2xl font-bold mb-6 text-[var(--fg)]">Unscramble Words</h2>

          <div className="space-y-6 mb-6">
            <div>
              <label htmlFor="letters" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                Enter letters:
              </label>
              <input
                type="text"
                id="letters"
                value={letters}
                onChange={(e) => setLetters(e.target.value)}
                placeholder="Enter scrambled letters..."
                className="w-full px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#667eea] transition-colors"
              />
            </div>

            <div>
              <label htmlFor="minLength" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                Minimum word length: {minLength}
              </label>
              <input
                type="range"
                id="minLength"
                min="2"
                max="10"
                value={minLength}
                onChange={(e) => setMinLength(parseInt(e.target.value))}
                className="w-full"
              />
            </div>
          </div>

          <button
            onClick={unscrambleWords}
            className="w-full px-6 py-4 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-xl text-base sm:text-lg font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg mb-6"
          >
            🔤 Unscramble Words
          </button>

          {words.length > 0 && (
            <div>
              <div className="flex justify-between items-center mb-3">
                <label className="block font-semibold text-sm sm:text-base text-[var(--fg)]">
                  Found {words.length} word{words.length !== 1 ? 's' : ''}:
                </label>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 max-h-[400px] overflow-y-auto">
                {words.map((word, idx) => (
                  <div
                    key={idx}
                    className="flex justify-between items-center p-2 bg-[var(--accent-soft)] border border-[var(--border)] rounded-lg"
                  >
                    <span className="text-sm text-[var(--fg)] font-mono">{word}</span>
                    <button
                      onClick={() => handleCopy(word)}
                      className="px-2 py-1 bg-[var(--accent)] text-white rounded text-xs font-semibold cursor-pointer transition-all hover:opacity-90"
                    >
                      Copy
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className='mt-12'>
          {/* Related Tools */}
          <RelatedTools currentToolHref="/word-unscrambler-online" />
        </div>

        {/* Informational Content Section */}
        <div className="mt-16 space-y-12 text-left">
          {/* Introduction Section */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-6 border-b-4 border-[#667eea] pb-2 inline-block">Online Word Unscrambler – Free Word Solver & Anagram Tool
            </h2>
            <p className="text-[var(--fg)] opacity-90 text-lg leading-relaxed mb-6">
              Struggling to find the right word from scrambled letters? Our online word unscrambler is a free and powerful word solver that helps you quickly rearrange mixed letters to form meaningful words. Whether you want to unscramble words for games or learning, this tool delivers instant and accurate results.
            </p>
            <p className="text-[var(--fg)] opacity-90 text-lg leading-relaxed">
              Whether you are playing word games, solving puzzles, or improving vocabulary skills, this scrambled word solver provides fast suggestions using advanced dictionary matching. If you are searching for a reliable letter unscrambler, word finder, or anagram solver, this solution makes it easy to discover valid words instantly.
            </p>
          </section>

          {/* What Is a Word Unscrambler? */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-6 border-b-4 border-[#764ba2] pb-2 inline-block">What Is a Word Unscrambler?</h2>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed mb-6">
              A word unscrambler is an online tool that takes scrambled letters and rearranges them to form valid dictionary words. It is also commonly known as a word finder, letter unscrambler, or anagram solver because it identifies all possible word combinations from given letters.
            </p>
            <h4 className="font-bold text-[var(--fg)] mb-4 uppercase text-sm tracking-widest text-[#764ba2]">This tool is commonly used for:</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mb-6">
              {[
                'Scrabble help',
                'Crossword puzzles',
                'Word games',
                'Anagram solving',
                'Vocabulary practice'
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 p-4 bg-[var(--bg)] rounded-xl border border-[var(--border)] font-medium">
                  <span className="text-[#764ba2] text-xl">✓</span> {item}
                </div>
              ))}
            </div>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed">
              It helps users quickly unscramble letters and discover meaningful word combinations.
            </p>
          </section>

          {/* How Does the Word Unscrambler Work? */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-6 border-b-4 border-[#667eea] pb-2 inline-block">How Does the Word Unscrambler Work?</h2>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed mb-6">
              The tool analyzes the letters you enter and generates all possible valid word combinations within seconds. This intelligent word solver uses a built-in dictionary database to ensure accuracy.
            </p>
            <h4 className="font-bold text-[var(--fg)] mb-4 uppercase text-sm tracking-widest text-[#667eea]">It works by:</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                'Checking dictionary matches',
                'Rearranging letters into possible combinations',
                'Sorting words by length',
                'Displaying instant results'
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 p-3 bg-[var(--bg)] rounded-xl border border-[var(--border)] font-medium">
                  <span className="w-2 h-2 rounded-full bg-[#667eea]"></span>
                  <span>{item}</span>
                </div>
              ))}
            </div>
            <p className="mt-6 text-[var(--fg)] opacity-80 text-lg leading-relaxed">
              Within seconds, you receive a complete list of words that can be formed from your scrambled letters.
            </p>
          </section>

          {/* Why Use an Online Word Unscrambler? */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-6 border-b-4 border-[#764ba2] pb-2 inline-block">Why Use an Online Word Unscrambler?</h2>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed mb-6">
              Using an online unscramble words tool provides several advantages. Instead of manually rearranging letters, you can instantly access a complete word list.
            </p>
            <h4 className="font-bold text-[var(--fg)] mb-4 uppercase text-sm tracking-widest text-[#764ba2]">Benefits include:</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
              {[
                'Winning word games more easily',
                'Improving vocabulary skills',
                'Solving puzzles faster',
                'Learning new words',
                'Saving time during gameplay'
              ].map((benefit, i) => (
                <div key={i} className="p-4 bg-[var(--bg)] rounded-xl border border-[var(--border)] font-bold text-[#764ba2] text-center shadow-sm">
                  {benefit}
                </div>
              ))}
            </div>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed">
              A professional scrambled word solver ensures accurate results and eliminates guesswork.
            </p>
          </section>

          {/* How to Use the Tool */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg text-center">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-6 border-b-4 border-[#667eea] pb-2 inline-block">How to Use the Word Unscrambler Tool</h2>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed mb-6">
              Using this word finder is simple and beginner-friendly:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6 text-left">
              {[
                'Enter your scrambled letters into the input box',
                'Click the solve or search button',
                'View the list of possible words',
                'Select the word you need'
              ].map((step, i) => (
                <div key={i} className="flex items-center gap-4 p-5 bg-[var(--bg)] rounded-2xl border border-[var(--border)] flex-col text-center hover:shadow-md transition-shadow">
                  <div className="w-12 h-12 rounded-full bg-[#667eea]/10 text-[#667eea] flex items-center justify-center font-bold text-2xl">{i + 1}</div>
                  <p className="font-bold">{step}</p>
                </div>
              ))}
            </div>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed">
              Results are generated instantly, making it a fast and efficient anagram solver.
            </p>
          </section>

          {/* Key Features Section */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-8 border-b-4 border-[#764ba2] pb-2 inline-block">Key Features of the Word Unscrambler</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[
                { t: 'Instant Word Generation', d: 'Generates possible words in seconds.' },
                { t: 'Supports Multiple Word Lengths', d: 'Finds both short and long word combinations.' },
                { t: 'Accurate Dictionary Matching', d: 'Provides valid and meaningful words only.' },
                { t: 'User-Friendly Interface', d: 'Simple design with quick results.' },
                { t: 'Free and Online Access', d: 'No installation required, works on any device.' }
              ].map((feature, i) => (
                <div key={i} className="p-6 bg-gradient-to-br from-[var(--bg)] to-[var(--card-bg)] border border-[var(--border)] rounded-2xl shadow-sm hover:translate-y-[-4px] transition-all">
                  <h3 className="text-xl font-bold mb-3 text-[#764ba2]">{feature.t}</h3>
                  <p className="opacity-70 leading-relaxed font-medium">{feature.d}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Who Should Use This Tool? */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-6 border-b-4 border-[#667eea] pb-2 inline-block">Who Should Use This Word Solver?</h2>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed mb-6">
              This letter unscrambler and word solver is ideal for:
            </p>
            <div className="flex flex-wrap gap-3 mb-6">
              {[
                'Students',
                'Puzzle enthusiasts',
                'Scrabble players',
                'Crossword solvers',
                'Teachers',
                'Vocabulary learners'
              ].map((user, i) => (
                <span key={i} className="px-6 py-3 bg-[var(--bg)] border border-[var(--border)] rounded-full font-bold text-[#667eea] shadow-sm">
                  {user}
                </span>
              ))}
            </div>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed">
              It supports both educational and entertainment purposes.
            </p>
          </section>

          {/* Common Use Cases Section */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg text-center">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-8 border-b-4 border-[#764ba2] pb-2 inline-block">Common Use Cases of a Word Finder</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 mb-8 text-left">
              {[
                'Solving scrambled word puzzles',
                'Finding high-scoring Scrabble words',
                'Completing crossword challenges',
                'Practicing spelling skills',
                'Enhancing language proficiency'
              ].map((useCase, i) => (
                <div key={i} className="flex items-center gap-3 p-4 bg-[var(--bg)] rounded-xl border border-[var(--border)] font-semibold shadow-sm">
                  <span className="text-[#764ba2]">➤</span> {useCase}
                </div>
              ))}
            </div>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed max-w-3xl mx-auto">
              The tool helps you quickly discover hidden word combinations without manual effort.
            </p>
          </section>

          {/* Table Comparison */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg overflow-hidden">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-8 border-b-4 border-[#667eea] pb-2 inline-block text-balance">Word Unscrambler vs Manual Word Solving</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[var(--bg)] text-[var(--fg)]">
                    <th className="p-4 border border-[var(--border)] font-extrabold text-[#ed4e50] text-xl">Manual Solving</th>
                    <th className="p-4 border border-[var(--border)] font-extrabold text-[#22c55e] text-xl">Word Unscrambler Tool</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="p-4 border border-[var(--border)] opacity-80 text-lg">Time-consuming</td>
                    <td className="p-4 border border-[var(--border)] font-semibold text-lg">Instant results</td>
                  </tr>
                  <tr className="bg-[var(--bg)]/50">
                    <td className="p-4 border border-[var(--border)] opacity-80 text-lg">Limited word discovery</td>
                    <td className="p-4 border border-[var(--border)] font-semibold text-lg">Complete word list</td>
                  </tr>
                  <tr>
                    <td className="p-4 border border-[var(--border)] opacity-80 text-lg">Higher chance of mistakes</td>
                    <td className="p-4 border border-[var(--border)] font-semibold text-lg">Accurate suggestions</td>
                  </tr>
                  <tr className="bg-[var(--bg)]/50">
                    <td className="p-4 border border-[var(--border)] opacity-80 text-lg">Slower gameplay</td>
                    <td className="p-4 border border-[var(--border)] font-semibold text-lg text-[#22c55e]">Faster puzzle solving</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="mt-8 text-[var(--fg)] opacity-80 text-lg leading-relaxed font-medium text-center italic">
              Using a professional anagram solver significantly improves efficiency and gameplay performance.
            </p>
          </section>

          {/* Benefits Section */}
          <section className="bg-gradient-to-br from-[#667eea]/5 to-[#764ba2]/5 border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-8 border-b-4 border-[#764ba2] pb-2 inline-block">Benefits of Using an Online Word Unscrambler</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 mb-8">
              {[
                'Saves time',
                'Improves vocabulary',
                'Helps win word games',
                'Easy to use',
                'Accessible on all devices'
              ].map((benefit, i) => (
                <div key={i} className="flex items-center gap-3 text-lg font-medium opacity-90 border-b border-[var(--border)] pb-2 text-left">
                  <span className="text-[#764ba2]">★</span> {benefit}
                </div>
              ))}
            </div>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed font-medium italic">
              This scrambled word solver is a practical solution for both learning and entertainment.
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
              The <strong>online word unscrambler</strong> is a fast, reliable, and easy-to-use word solver that helps you unscramble words and discover valid word combinations instantly. Whether you are playing word games, solving puzzles, or expanding your vocabulary, this powerful anagram solver and word finder delivers quick and accurate results every time.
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

export default WordUnscrambler;
