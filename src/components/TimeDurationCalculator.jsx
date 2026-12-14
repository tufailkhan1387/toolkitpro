import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RelatedTools from './RelatedTools';
import { useToolFaqs } from '../hooks/useToolFaqs';

// Shown unless the FAQs are edited in the admin panel (Admin → FAQs).
const DEFAULT_FAQS = [
  { q: 'Can I calculate durations across months or years?', a: 'Yes, the time duration calculator calculates durations across any time period accurately.' },
  { q: 'Is this tool free?', a: 'Yes, it is completely free to use.' },
  { q: 'Does it require installation?', a: 'No, it works directly in your browser.' },
  { q: 'Can I view results in different units?', a: 'Yes, the duration is displayed in days, hours, minutes, and seconds.' }
];

const TimeDurationCalculator = () => {
  const faqs = useToolFaqs('/time-duration-calculator', DEFAULT_FAQS);
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [result, setResult] = useState(null);

  useEffect(() => {
    // Set meta tags
    document.title = 'Time Duration Calculator – Instantly Calculate Time Differences Accurately';
    const metaDescription = document.querySelector('meta[name="description"]');
    const description = 'Calculate the difference between two dates and times accurately with our free online Time Duration Calculator. Get results in days, hours, minutes, and seconds.';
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
    if (!start || !end) {
      alert('Select both start and end times.');
      return;
    }

    const s = new Date(start);
    const e = new Date(end);

    if (e <= s) {
      alert('End time must be after start time.');
      return;
    }

    const diff = e - s;
    const ms = diff;
    const sec = Math.floor(ms / 1000);
    const min = Math.floor(sec / 60);
    const hr = Math.floor(min / 60);
    const day = Math.floor(hr / 24);
    const weeks = Math.floor(day / 7);
    const months = Math.floor(day / 30.44);
    const years = Math.floor(day / 365.25);

    let formatted = '';
    if (years > 0) formatted += `${years} year(s), `;
    if (months > 0) formatted += `${Math.floor(months % 12)} month(s), `;
    if (weeks > 0) formatted += `${weeks} week(s), `;
    formatted += `${day % 7} day(s), ${hr % 24} hour(s), ${min % 60} minute(s), ${sec % 60} second(s)`;

    const formattedAlt = `${day} days, ${hr % 24} hours, ${min % 60} minutes`;

    setResult({
      ms,
      sec,
      min,
      hr,
      day,
      weeks: weeks > 0 ? weeks : null,
      months: months > 0 ? months.toFixed(1) : null,
      years: years > 0 ? years.toFixed(2) : null,
      formatted,
      formattedAlt
    });
  };

  // Set default values to current date/time
  const getCurrentDateTime = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <div className="text-5xl sm:text-6xl mb-4">⏱️</div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-3 leading-tight">
          Time Duration Calculator – Instantly Calculate Time Differences Accurately
        </h1>
      </div>

      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
          <h2 className="text-xl sm:text-2xl font-bold mb-6 text-[var(--fg)]">Calculate Duration</h2>

          <div className="space-y-6 mb-6">
            <div>
              <label htmlFor="start" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                Start date/time:
              </label>
              <input
                type="datetime-local"
                id="start"
                value={start}
                onChange={(e) => setStart(e.target.value)}
                className="w-full px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#667eea] transition-colors"
              />
            </div>

            <div>
              <label htmlFor="end" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                End date/time:
              </label>
              <input
                type="datetime-local"
                id="end"
                value={end}
                onChange={(e) => setEnd(e.target.value)}
                className="w-full px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#667eea] transition-colors"
              />
            </div>
          </div>

          <button
            onClick={calculate}
            className="w-full px-6 py-4 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-xl text-base sm:text-lg font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg mb-6"
          >
            ⏱️ Calculate Duration
          </button>

          {result && (
            <div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-6">
                <div className="p-4 bg-[var(--accent-soft)] border border-[var(--border)] rounded-xl">
                  <div className="text-xs text-[var(--muted)] mb-1">Milliseconds</div>
                  <div className="text-lg font-bold text-[var(--accent)]">{result.ms.toLocaleString()}</div>
                </div>
                <div className="p-4 bg-[var(--accent-soft)] border border-[var(--border)] rounded-xl">
                  <div className="text-xs text-[var(--muted)] mb-1">Seconds</div>
                  <div className="text-lg font-bold text-[var(--accent)]">{result.sec.toLocaleString()}</div>
                </div>
                <div className="p-4 bg-[var(--accent-soft)] border border-[var(--border)] rounded-xl">
                  <div className="text-xs text-[var(--muted)] mb-1">Minutes</div>
                  <div className="text-lg font-bold text-[var(--accent)]">{result.min.toLocaleString()}</div>
                </div>
                <div className="p-4 bg-[var(--accent-soft)] border border-[var(--border)] rounded-xl">
                  <div className="text-xs text-[var(--muted)] mb-1">Hours</div>
                  <div className="text-lg font-bold text-[var(--accent)]">{result.hr.toLocaleString()}</div>
                </div>
                <div className="p-4 bg-[var(--accent-soft)] border border-[var(--border)] rounded-xl">
                  <div className="text-xs text-[var(--muted)] mb-1">Days</div>
                  <div className="text-lg font-bold text-[var(--accent)]">{result.day.toLocaleString()}</div>
                </div>
                {result.weeks && (
                  <div className="p-4 bg-[var(--accent-soft)] border border-[var(--border)] rounded-xl">
                    <div className="text-xs text-[var(--muted)] mb-1">Weeks</div>
                    <div className="text-lg font-bold text-[var(--accent)]">{result.weeks}</div>
                  </div>
                )}
                {result.months && (
                  <div className="p-4 bg-[var(--accent-soft)] border border-[var(--border)] rounded-xl">
                    <div className="text-xs text-[var(--muted)] mb-1">Months (approx)</div>
                    <div className="text-lg font-bold text-[var(--accent)]">{result.months}</div>
                  </div>
                )}
                {result.years && (
                  <div className="p-4 bg-[var(--accent-soft)] border border-[var(--border)] rounded-xl">
                    <div className="text-xs text-[var(--muted)] mb-1">Years (approx)</div>
                    <div className="text-lg font-bold text-[var(--accent)]">{result.years}</div>
                  </div>
                )}
              </div>

              <div>
                <label className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                  Formatted duration:
                </label>
                <textarea
                  value={`${result.formatted}\n\nOr: ${result.formattedAlt}`}
                  readOnly
                  className="w-full min-h-[100px] px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base resize-y whitespace-pre-wrap"
                />
              </div>
            </div>
          )}
        </div>

        {/* Related Tools */}
        <div className="mt-12">
          <RelatedTools currentToolHref="/time-duration-calculator" />
        </div>

        {/* Informational Content Section */}
        <div className="mt-16 space-y-12 text-left">
          {/* Introduction Section */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-6 border-b-4 border-[#667eea] pb-2 inline-block">Time Duration Calculator  – Instantly Calculate Time Differences Accurately
</h2>
            <p className="text-[var(--fg)] opacity-90 text-lg leading-relaxed mb-6">
              Calculating time durations manually can be tedious and prone to errors. Time Duration Calculator is a free online tool that allows you to quickly calculate the difference between two dates and times with precise results. Whether you need to measure project timelines, event durations, or personal schedules, this time difference calculator provides instant and accurate calculations.
            </p>
            <p className="text-[var(--fg)] opacity-90 text-lg leading-relaxed">
              If you are searching for a reliable time calculator online, this tool offers an efficient and easy-to-use solution.
            </p>
          </section>

          {/* What is a Time Duration Calculator? */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-6 border-b-4 border-[#764ba2] pb-2 inline-block">What is a Time Duration Calculator?</h2>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed mb-6">
              A time duration calculator is a tool that computes the difference between two points in time. It can calculate durations in:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                'Hours, Minutes, Seconds',
                'Days, weeks, months, and years'
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 p-4 bg-[var(--bg)] rounded-xl border border-[var(--border)] font-bold text-[#764ba2]">
                  <span className="text-2xl">🕒</span> {item}
                </div>
              ))}
            </div>
            <p className="mt-6 text-[var(--fg)] opacity-80 text-lg leading-relaxed">
              It eliminates the need for manual calculations and ensures accuracy.
            </p>
          </section>

          {/* Why Use an Online Time Duration Calculator? */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-6 border-b-4 border-[#667eea] pb-2 inline-block">Why Use an Online Time Duration Calculator?</h2>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed mb-6 font-medium">
              Using a time span calculator helps you:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
              {[
                'Save time on calculations',
                'Avoid errors in differences',
                'Plan projects efficiently',
                'Track elapsed time',
                'Simplify management'
              ].map((benefit, i) => (
                <div key={i} className="p-4 bg-[var(--bg)] rounded-xl border border-[var(--border)] font-bold text-[#667eea] text-center shadow-sm">
                  {benefit}
                </div>
              ))}
            </div>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed">
              Instead of calculating durations manually, this hours minutes calculator provides instant results.
            </p>
          </section>

          {/* How to Use Output Section */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg text-center">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-6 border-b-4 border-[#764ba2] pb-2 inline-block">How to Use the Time Duration Calculator</h2>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed mb-8">
              Using the tool is simple and powerful:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-left">
              {[
                { s: 'Enter start date', d: 'Pick the beginning point' },
                { s: 'Enter end date', d: 'Pick the ending point' },
                { s: 'Click calculate', d: 'Get results instantly' },
                { s: 'View duration', d: 'Precise time split' }
              ].map((step, i) => (
                <div key={i} className="flex flex-col items-center gap-4 p-5 bg-[var(--bg)] rounded-2xl border border-[var(--border)] text-center hover:scale-105 transition-transform">
                  <div className="w-12 h-12 rounded-full bg-[#764ba2]/10 text-[#764ba2] flex items-center justify-center font-extrabold text-2xl shadow-inner">{i + 1}</div>
                  <div>
                    <p className="font-bold text-lg mb-1">{step.s}</p>
                    <p className="text-sm opacity-70">{step.d}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Key Features Section */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-8 border-b-4 border-[#667eea] pb-2 inline-block">Key Features of Time Duration Calculator</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                { t: 'Multiple Time Units', d: 'Displays duration in days, hours, minutes, and seconds' },
                { t: 'Accurate Results', d: 'Calculates precise time differences automatically' },
                { t: 'Easy-to-Use Interface', d: 'Simple input fields for quick calculations' },
                { t: 'Quick and Efficient', d: 'Generates results instantly' },
                { t: 'Free and Online', d: 'Accessible from any device without installation' }
              ].map((feature, i) => (
                <div key={i} className="p-6 bg-[var(--bg)] border border-[var(--border)] rounded-2xl shadow-sm flex gap-4 items-start">
                  <span className="text-2xl mt-1">✨</span>
                  <div>
                    <h3 className="text-xl font-bold text-[#667eea] mb-2">{feature.t}</h3>
                    <p className="opacity-80 font-medium">{feature.d}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Who Should Use This Tool? */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-6 border-b-4 border-[#764ba2] pb-2 inline-block">Who Should Use This Tool?</h2>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed mb-6">
              This work hours calculator is ideal for:
            </p>
            <div className="flex flex-wrap gap-3 mb-6">
              {[
                'Students and teachers',
                'Project managers',
                'Event planners',
                'Employees tracking work hours',
                'Freelancers managing deadlines',
                'Anyone needing time interval calculator'
              ].map((user, i) => (
                <span key={i} className="px-6 py-3 bg-[var(--bg)] border border-[var(--border)] rounded-full font-bold text-[#764ba2] shadow-sm hover:bg-[#764ba2] hover:text-white transition-colors cursor-default">
                  {user}
                </span>
              ))}
            </div>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed">
              It helps save time and improves productivity.
            </p>
          </section>

          {/* Common Use Cases */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-8 border-b-4 border-[#667eea] pb-2 inline-block">Common Use Cases</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {[
                'Calculating project durations',
                'Measuring event lengths',
                'Tracking work hours',
                'Scheduling meetings',
                'Personal time management'
              ].map((useCase, i) => (
                <div key={i} className="flex items-center gap-3 p-4 bg-[var(--bg)] rounded-xl border border-[var(--border)] font-semibold shadow-sm hover:translate-x-1 transition-transform">
                  <span className="text-[#667eea]">⏱️</span> {useCase}
                </div>
              ))}
            </div>
          </section>

          {/* Table Comparison */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg overflow-hidden">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-8 border-b-4 border-[#764ba2] pb-2 inline-block">Time Duration Calculator vs Manual Calculation</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[var(--bg)] text-[var(--fg)]">
                    <th className="p-4 border border-[var(--border)] font-bold text-xl">Efficiency Factor</th>
                    <th className="p-4 border border-[var(--border)] font-extrabold text-[#ed4e50] text-xl">Manual</th>
                    <th className="p-4 border border-[var(--border)] font-extrabold text-[#22c55e] text-xl">Calculator</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { f: 'Speed', m: 'Time-consuming', t: 'Instant' },
                    { f: 'Accuracy', m: 'Prone to errors', t: 'High precision' },
                    { f: 'Length Handling', m: 'Complex for long periods', t: 'Handles years easily' },
                    { f: 'Planning', m: 'Slower progress', t: 'Fast and efficient' }
                  ].map((row, i) => (
                    <tr key={i} className={i % 2 === 0 ? '' : 'bg-[var(--bg)]/30'}>
                      <td className="p-4 border border-[var(--border)] font-bold">{row.f}</td>
                      <td className="p-4 border border-[var(--border)] opacity-80">{row.m}</td>
                      <td className="p-4 border border-[var(--border)] font-semibold text-[#22c55e]">{row.t}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-8 text-[var(--fg)] opacity-80 text-lg leading-relaxed font-medium text-center italic">
              Using an online time difference calculator improves efficiency and accuracy.
            </p>
          </section>

          {/* Benefits Section */}
          <section className="bg-gradient-to-br from-[#667eea]/5 to-[#764ba2]/5 border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-8 border-b-4 border-[#667eea] pb-2 inline-block">Benefits of Using an Online Time Duration Calculator</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 mb-8 text-left font-medium opacity-90">
              {[
                'Saves time',
                'Provides accurate results',
                'Easy and convenient',
                'Works on any device',
                'Completely free'
              ].map((benefit, i) => (
                <div key={i} className="flex items-center gap-3 text-lg border-b border-[var(--border)] pb-2">
                  <span className="text-[#667eea]">✔</span> {benefit}
                </div>
              ))}
            </div>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed font-medium italic">
              It is a practical solution for both personal and professional time calculator online use.
            </p>
          </section>

          {/* FAQ Section */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-8 border-b-4 border-[#764ba2] pb-2 inline-block font-bold">Frequently Asked Questions (FAQs)</h2>
            <div className="space-y-6 text-left">
              {faqs.map((item, i) => (
                <div key={i} className="bg-[var(--bg)] rounded-2xl p-6 border border-[var(--border)] shadow-sm hover:shadow-md transition-shadow">
                  <h4 className="font-extrabold text-lg text-[#764ba2] mb-2 text-left">{item.q}</h4>
                  <p className="opacity-80 leading-relaxed text-lg text-left">{item.a}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Conclusion Section */}
          <section className="bg-gradient-to-br from-[#667eea]/10 to-[#764ba2]/10 border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg text-center">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-4">Conclusion</h2>
            <p className="text-[var(--fg)] opacity-90 text-xl leading-relaxed max-w-4xl mx-auto">
              Time Duration Calculator is a fast, reliable, and easy-to-use online tool that helps you calculate time differences instantly. Whether for work, school, events, or personal use, this time calculator online provides accurate and convenient results.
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

export default TimeDurationCalculator;

