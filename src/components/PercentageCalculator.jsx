import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RelatedTools from './RelatedTools';
import { useToolFaqs } from '../hooks/useToolFaqs';

// Shown unless the FAQs are edited in the admin panel (Admin → FAQs).
const DEFAULT_FAQS = [
  { q: 'Can I calculate percent increase and percent decrease?', a: 'Yes, the tool works as both a percent increase calculator and percent decrease calculator.' },
  { q: 'Is the calculator accurate?', a: 'Yes, it uses standard percentage formula calculations to ensure precise results.' },
  { q: 'Is it free to use?', a: 'Yes, the percentage calculator is completely free.' },
  { q: 'Do I need to install any software?', a: 'No, the tool works directly in your browser without installation.' }
];

const PercentageCalculator = () => {
  const faqs = useToolFaqs('/percentage-calculator', DEFAULT_FAQS);
  const [type, setType] = useState('of');
  const [x, setX] = useState('');
  const [y, setY] = useState('');
  const [result, setResult] = useState(null);

  useEffect(() => {
    // Set meta tags
    document.title = 'Percentage Calculator – Free Online Percentage Calculation Tool';
    const metaDescription = document.querySelector('meta[name="description"]');
    const description = 'Calculate percentages, percent increase, percent decrease, and percentage difference instantly with our free online percentage calculation tool. Fast and accurate.';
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

  const calculate = () => {
    const X = parseFloat(x);
    const Y = parseFloat(y);

    if (isNaN(X) || isNaN(Y)) {
      alert('Enter valid numbers.');
      return;
    }

    let answer = 0;
    let explanation = '';

    if (type === 'of') {
      answer = (X / 100) * Y;
      explanation = `${X}% of ${Y} = (${X}/100) × ${Y} = ${answer}`;
    } else if (type === 'percent') {
      answer = (X / Y) * 100;
      explanation = `${X} is ${answer.toFixed(2)}% of ${Y}\nCalculation: (${X}/${Y}) × 100 = ${answer.toFixed(2)}%`;
    } else if (type === 'change') {
      answer = ((Y - X) / X) * 100;
      explanation = `Percentage change from ${X} to ${Y} = ${answer.toFixed(2)}%\nCalculation: ((${Y}-${X})/${X}) × 100 = ${answer.toFixed(2)}%`;
    } else if (type === 'increase') {
      answer = X * (1 + Y / 100);
      explanation = `${X} increased by ${Y}% = ${answer}\nCalculation: ${X} × (1 + ${Y}/100) = ${answer}`;
    } else if (type === 'decrease') {
      answer = X * (1 - Y / 100);
      explanation = `${X} decreased by ${Y}% = ${answer}\nCalculation: ${X} × (1 - ${Y}/100) = ${answer}`;
    }

    setResult({ answer, explanation });
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      calculate();
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <div className="text-5xl sm:text-6xl mb-4">%</div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-3 leading-tight">
          Percentage Calculator – Free Online Percentage Calculation Tool
        </h1>
      </div>

      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
          <h2 className="text-xl sm:text-2xl font-bold mb-6 text-[var(--fg)]">Calculate Percentage</h2>

          <div className="space-y-6 mb-6">
            <div>
              <label htmlFor="type" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                Calculation type:
              </label>
              <select
                id="type"
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#667eea] transition-colors"
              >
                <option value="of">What is X% of Y?</option>
                <option value="percent">X is what percent of Y?</option>
                <option value="change">What is the percentage change from X to Y?</option>
                <option value="increase">X increased by Y% = ?</option>
                <option value="decrease">X decreased by Y% = ?</option>
              </select>
            </div>

            <div>
              <label htmlFor="x" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                X:
              </label>
              <input
                type="number"
                id="x"
                value={x}
                onChange={(e) => setX(e.target.value)}
                onKeyPress={handleKeyPress}
                step="any"
                placeholder="Enter value"
                className="w-full px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#667eea] transition-colors"
              />
            </div>

            <div>
              <label htmlFor="y" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                Y:
              </label>
              <input
                type="number"
                id="y"
                value={y}
                onChange={(e) => setY(e.target.value)}
                onKeyPress={handleKeyPress}
                step="any"
                placeholder="Enter value"
                className="w-full px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#667eea] transition-colors"
              />
            </div>
          </div>

          <button
            onClick={calculate}
            className="w-full px-6 py-4 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-xl text-base sm:text-lg font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg mb-6"
          >
            Calculate Percentage
          </button>

          {result && (
            <div>
              <div className="p-4 bg-[var(--accent-soft)] border border-[var(--border)] rounded-xl mb-4">
                <div className="text-lg font-semibold text-[var(--fg)] mb-1">Answer:</div>
                <div className="text-2xl font-bold text-[var(--accent)]">
                  {typeof result.answer === 'number' ? result.answer.toFixed(2) : result.answer}
                </div>
              </div>
              <div>
                <label className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                  Step-by-step:
                </label>
                <textarea
                  value={result.explanation}
                  readOnly
                  className="w-full min-h-[100px] px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base resize-y whitespace-pre-wrap"
                />
              </div>
            </div>
          )}
        </div>
        <div className='mt-12'>
          {/* Related Tools */}
          <RelatedTools currentToolHref="/percentage-calculator" />
        </div>
        {/* Informational Content Section */}
        <div className="mt-16 space-y-12 text-left">
          {/* Introduction Section */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-6 border-b-4 border-[#667eea] pb-2 inline-block">Percentage Calculator – Free Online Percentage Calculation Tool
            </h2>
            <p className="text-[var(--fg)] opacity-90 text-lg leading-relaxed mb-6">
              Calculating percentages is a common task in school, business, shopping, and finance. Our percentage calculator is a free online percentage calculation tool that helps you quickly calculate percentage values, percent increase, percent decrease, and percentage difference within seconds.
            </p>
            <p className="text-[var(--fg)] opacity-90 text-lg leading-relaxed mb-6">
              Whether you need to calculate percentage for discounts, exam scores, profit margins, tax amounts, or financial growth, this tool delivers fast and accurate results.
            </p>
            <p className="text-[var(--fg)] opacity-90 text-lg leading-relaxed">
              If you are searching for a simple and reliable percent increase calculator, percent decrease calculator, or tool to find the percent of number, this online solution offers an easy and efficient experience.
            </p>
          </section>

          {/* What is a Percentage Calculator? */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-6 border-b-4 border-[#764ba2] pb-2 inline-block">What is a Percentage Calculator?</h2>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed mb-6">
              A percentage calculator is an online tool designed to solve percentage-based math problems instantly. Instead of manually applying the percentage formula, the calculator automatically computes results with accuracy.
            </p>
            <h4 className="font-bold text-[var(--fg)] mb-4 uppercase text-sm tracking-widest text-[#764ba2]">It can help you:</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {[
                'Calculate X% of Y',
                'Find percent of number',
                'Percent increase calculator',
                'Percent decrease calculator',
                'Calculate percentage difference',
                'Determine percentage change',
                'Apply percentage formula'
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 p-4 bg-[var(--bg)] rounded-xl border border-[var(--border)] font-medium">
                  <span className="text-[#764ba2] text-xl">✓</span> {item}
                </div>
              ))}
            </div>
            <p className="mt-6 text-[var(--fg)] opacity-80 text-lg leading-relaxed">
              This eliminates manual errors and saves valuable time.
            </p>
          </section>

          {/* Why Use an Online Percentage Calculator? */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-6 border-b-4 border-[#667eea] pb-2 inline-block">Why Use an Online Percentage Calculator?</h2>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed mb-6">
              Using an online percentage calculator offers several advantages:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
              {[
                'Saves time on calculations',
                'Reduces the risk of errors',
                'Instant accurate results',
                'Simplifies decisions',
                'Helps students academically'
              ].map((benefit, i) => (
                <div key={i} className="p-4 bg-[var(--bg)] rounded-xl border border-[var(--border)] font-bold text-[#667eea] text-center shadow-sm hover:shadow-md transition-shadow">
                  {benefit}
                </div>
              ))}
            </div>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed">
              Instead of remembering complex formulas, you can calculate percentage values instantly.
            </p>
          </section>

          {/* How to Calculate Percentage Using This Tool */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg text-center">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-6 border-b-4 border-[#764ba2] pb-2 inline-block">How to Calculate Percentage Using This Tool</h2>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed mb-6">
              Using the tool is simple and user-friendly:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6 text-left">
              {[
                'Enter the required numbers',
                'Select the calculation type',
                'Click calculate button',
                'View the result instantly'
              ].map((step, i) => (
                <div key={i} className="flex items-center gap-4 p-5 bg-[var(--bg)] rounded-2xl border border-[var(--border)] flex-col text-center hover:scale-[1.02] transition-transform">
                  <div className="w-12 h-12 rounded-full bg-[#764ba2]/10 text-[#764ba2] flex items-center justify-center font-extrabold text-2xl shadow-inner">{i + 1}</div>
                  <p className="font-bold">{step}</p>
                </div>
              ))}
            </div>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed">
              The system automatically applies the correct percentage formula based on your selection.
            </p>
          </section>

          {/* Key Features Section */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-8 border-b-4 border-[#667eea] pb-2 inline-block">Key Features of the Percentage Calculator</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="p-6 bg-[var(--bg)] border border-[var(--border)] rounded-2xl shadow-sm">
                <h3 className="text-xl font-bold mb-4 text-[#667eea]">Multiple Calculation Types</h3>
                <ul className="space-y-2 opacity-80 font-medium">
                  <li>• Calculate percent of number</li>
                  <li>• Calculate percentage change</li>
                  <li>• Find percentage difference</li>
                  <li>• Use percent increase calculator</li>
                  <li>• Use percent decrease calculator</li>
                </ul>
              </div>
              <div className="p-6 bg-[var(--bg)] border border-[var(--border)] rounded-2xl shadow-sm">
                <h3 className="text-xl font-bold mb-4 text-[#667eea]">Instant & Accurate</h3>
                <ul className="space-y-2 opacity-80 font-medium">
                  <li>• Get answers within seconds</li>
                  <li>• Precise output based on math</li>
                  <li>• Standard formula application</li>
                </ul>
              </div>
              <div className="p-6 bg-[var(--bg)] border border-[var(--border)] rounded-2xl shadow-sm">
                <h3 className="text-xl font-bold mb-4 text-[#667eea]">User Experience</h3>
                <ul className="space-y-2 opacity-80 font-medium">
                  <li>• Simple layout for quick input</li>
                  <li>• Smooth and optimized interface</li>
                  <li>• Responsive design</li>
                </ul>
              </div>
              <div className="p-6 bg-[var(--bg)] border border-[var(--border)] rounded-2xl shadow-sm">
                <h3 className="text-xl font-bold mb-4 text-[#667eea]">Free and Online</h3>
                <ul className="space-y-2 opacity-80 font-medium">
                  <li>• No installation required</li>
                  <li>• Works on desktop and mobile</li>
                  <li>• Completely free of cost</li>
                </ul>
              </div>
            </div>
          </section>

          {/* Common Percentage Formulas */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-6 border-b-4 border-[#764ba2] pb-2 inline-block">Common Percentage Formulas</h2>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed mb-6">
              Understanding the percentage formula can help in manual calculations. Here are the most common formulas:
            </p>
            <div className="space-y-4">
              {[
                { n: 'Percentage', f: '(Part ÷ Whole) × 100' },
                { n: 'Percentage Increase', f: '((New Value − Old Value) ÷ Old Value) × 100' },
                { n: 'Percentage Decrease', f: '((Old Value − New Value) ÷ Old Value) × 100' },
                { n: 'Percentage Change', f: '((New − Old) ÷ Old) × 100' },
                { n: 'Percentage Difference', f: '(Difference ÷ Average) × 100' }
              ].map((formula, i) => (
                <div key={i} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-[var(--bg)] rounded-xl border border-[var(--border)] shadow-sm">
                  <span className="font-bold text-[#764ba2]">{formula.n}:</span>
                  <code className="bg-[#764ba2]/10 px-3 py-1 rounded-md text-[#764ba2] font-mono mt-2 sm:mt-0">{formula.f}</code>
                </div>
              ))}
            </div>
            <p className="mt-6 text-[var(--fg)] opacity-80 text-lg leading-relaxed">
              The calculator automatically applies these formulas when you calculate percentage values.
            </p>
          </section>

          {/* Who Should Use This Tool? */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-6 border-b-4 border-[#667eea] pb-2 inline-block">Who Should Use This Tool?</h2>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed mb-6">
              This percentage calculator is ideal for:
            </p>
            <div className="flex flex-wrap gap-3">
              {[
                'Students',
                'Teachers',
                'Business professionals',
                'Shop owners',
                'Accountants',
                'Anyone dealing with numbers'
              ].map((user, i) => (
                <span key={i} className="px-6 py-3 bg-[var(--bg)] border border-[var(--border)] rounded-full font-bold text-[#667eea] shadow-sm hover:bg-[#667eea] hover:text-white transition-colors cursor-default">
                  {user}
                </span>
              ))}
            </div>
            <p className="mt-6 text-[var(--fg)] opacity-80 text-lg leading-relaxed">
              It makes percentage calculations simple and stress-free.
            </p>
          </section>

          {/* Common Use Cases Section */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg text-center">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-8 border-b-4 border-[#764ba2] pb-2 inline-block">Common Use Cases</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 mb-8 text-left">
              {[
                'Calculating shopping discounts',
                'Determining exam scores',
                'Measuring profit and loss',
                'Calculating tax amounts',
                'Analyzing financial growth',
                'Checking percentage change'
              ].map((useCase, i) => (
                <div key={i} className="flex items-center gap-3 p-4 bg-[var(--bg)] rounded-xl border border-[var(--border)] font-semibold shadow-sm hover:translate-x-1 transition-transform">
                  <span className="text-[#764ba2]">➤</span> {useCase}
                </div>
              ))}
            </div>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed max-w-3xl mx-auto">
              Whether you need a quick percent increase calculator for business growth or a percent decrease calculator for discount analysis, this tool handles it efficiently.
            </p>
          </section>

          {/* Table Comparison */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg overflow-hidden">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-8 border-b-4 border-[#667eea] pb-2 inline-block">Percentage Calculator vs Manual Calculation</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[var(--bg)] text-[var(--fg)]">
                    <th className="p-4 border border-[var(--border)] font-extrabold text-xl">Factor</th>
                    <th className="p-4 border border-[var(--border)] font-extrabold text-[#ed4e50] text-xl">Manual</th>
                    <th className="p-4 border border-[var(--border)] font-extrabold text-[#22c55e] text-xl">Tool</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { f: 'Time', m: 'Slow', t: 'Instant' },
                    { f: 'Accuracy', m: 'Risk of errors', t: 'High precision' },
                    { f: 'Effort', m: 'Manual formula usage', t: 'Automatic formula application' },
                    { f: 'Speed', m: 'Takes minutes', t: 'Takes seconds' }
                  ].map((row, i) => (
                    <tr key={i} className={i % 2 === 0 ? '' : 'bg-[var(--bg)]/50'}>
                      <td className="p-4 border border-[var(--border)] font-bold">{row.f}</td>
                      <td className="p-4 border border-[var(--border)] opacity-80">{row.m}</td>
                      <td className="p-4 border border-[var(--border)] font-semibold text-[#22c55e]">{row.t}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-8 text-[var(--fg)] opacity-80 text-lg leading-relaxed font-medium text-center italic">
              Using a digital tool significantly improves efficiency and reliability.
            </p>
          </section>

          {/* Benefits Section */}
          <section className="bg-gradient-to-br from-[#667eea]/5 to-[#764ba2]/5 border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-8 border-b-4 border-[#764ba2] pb-2 inline-block">Benefits of Using an Online Percentage Calculator</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 mb-8 text-left">
              {[
                'Saves time',
                'Reduces mistakes',
                'Easy to use',
                'Accessible on any device',
                'Completely free'
              ].map((benefit, i) => (
                <div key={i} className="flex items-center gap-3 text-lg font-medium opacity-90 border-b border-[var(--border)] pb-2">
                  <span className="text-[#764ba2]">★</span> {benefit}
                </div>
              ))}
            </div>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed font-medium italic">
              It provides a dependable solution for calculating percentage, percentage difference, and percentage change quickly.
            </p>
          </section>

          {/* FAQ Section */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-8 border-b-4 border-[#667eea] pb-2 inline-block">Frequently Asked Questions (FAQs)</h2>
            <div className="space-y-6">
              {faqs.map((item, i) => (
                <div key={i} className="bg-[var(--bg)] rounded-2xl p-6 border border-[var(--border)] shadow-sm hover:shadow-md transition-shadow">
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
              The <strong>percentage calculator</strong> is a fast, accurate, and user-friendly online tool to calculate percentage, percent of number, percentage difference, and percentage change. Whether you are calculating discounts, exam scores, profit margins, or financial growth, this free online percentage calculation tool delivers instant and reliable results every time.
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

export default PercentageCalculator;

