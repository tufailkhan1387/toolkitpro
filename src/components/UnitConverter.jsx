import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RelatedTools from './RelatedTools';
import { useToolFaqs } from '../hooks/useToolFaqs';

// Shown unless the FAQs are edited in the admin panel (Admin → FAQs).
const DEFAULT_FAQS = [
  { q: 'Is the unit converter accurate?', a: 'Yes, this unit conversion tool uses standard and precise mathematical formulas to ensure accurate results.' },
  { q: 'Does it support temperature conversion?', a: 'Yes, the temperature converter supports Celsius, Fahrenheit, and Kelvin conversions.' },
  { q: 'Can I convert metric to imperial units?', a: 'Yes, this online unit converter allows fast and accurate metric conversion to imperial conversions.' },
  { q: 'Is it free to use?', a: 'Yes, the measurement converter is completely free.' },
  { q: 'Do I need to download anything?', a: 'No, the unit conversion tool works directly in your browser without installation.' }
];

const UnitConverter = () => {
  const faqs = useToolFaqs('/unit-converter', DEFAULT_FAQS);
  const [category, setCategory] = useState('length');
  const [fromUnit, setFromUnit] = useState('');
  const [toUnit, setToUnit] = useState('');
  const [value, setValue] = useState('');
  const [result, setResult] = useState(null);

  const units = {
    length: {
      m: { name: 'Meter (m)', factor: 1 },
      km: { name: 'Kilometer (km)', factor: 1000 },
      cm: { name: 'Centimeter (cm)', factor: 0.01 },
      mm: { name: 'Millimeter (mm)', factor: 0.001 },
      in: { name: 'Inch (in)', factor: 0.0254 },
      ft: { name: 'Foot (ft)', factor: 0.3048 },
      yd: { name: 'Yard (yd)', factor: 0.9144 },
      mi: { name: 'Mile (mi)', factor: 1609.34 }
    },
    weight: {
      kg: { name: 'Kilogram (kg)', factor: 1 },
      g: { name: 'Gram (g)', factor: 0.001 },
      mg: { name: 'Milligram (mg)', factor: 0.000001 },
      lb: { name: 'Pound (lb)', factor: 0.453592 },
      oz: { name: 'Ounce (oz)', factor: 0.0283495 },
      ton: { name: 'Metric Ton (ton)', factor: 1000 }
    },
    temperature: {
      c: { name: 'Celsius (°C)', factor: 1 },
      f: { name: 'Fahrenheit (°F)', factor: 1 },
      k: { name: 'Kelvin (K)', factor: 1 }
    },
    volume: {
      l: { name: 'Liter (L)', factor: 1 },
      ml: { name: 'Milliliter (mL)', factor: 0.001 },
      gal: { name: 'US Gallon (gal)', factor: 3.78541 },
      qt: { name: 'US Quart (qt)', factor: 0.946353 },
      pt: { name: 'US Pint (pt)', factor: 0.473176 },
      floz: { name: 'US Fluid Ounce (fl oz)', factor: 0.0295735 },
      cup: { name: 'US Cup (cup)', factor: 0.236588 }
    }
  };

  useEffect(() => {
    // Set meta tags
    document.title = 'Unit Conversion Tool – Free Online Unit Converter & Measurement Converter';
    const metaDescription = document.querySelector('meta[name="description"]');
    const description = 'Convert measurements instantly with our free online unit converter. Easily switch between metric and imperial units for length, weight, temperature, area, and speed.';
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
    const categoryUnits = Object.keys(units[category]);
    setFromUnit(categoryUnits[0]);
    setToUnit(categoryUnits[1] || categoryUnits[0]);
  }, [category]);

  const convert = () => {
    const val = parseFloat(value);
    if (isNaN(val)) {
      alert('Enter a valid number.');
      return;
    }

    if (category === 'temperature') {
      let result = 0;
      let explanation = '';

      // Convert to Celsius first
      let celsius = 0;
      if (fromUnit === 'c') celsius = val;
      else if (fromUnit === 'f') celsius = (val - 32) * 5 / 9;
      else if (fromUnit === 'k') celsius = val - 273.15;

      // Convert from Celsius to target
      if (toUnit === 'c') result = celsius;
      else if (toUnit === 'f') result = (celsius * 9 / 5) + 32;
      else if (toUnit === 'k') result = celsius + 273.15;

      if (fromUnit === 'c' && toUnit === 'f') {
        explanation = `${val}°C = (${val} × 9/5) + 32 = ${result.toFixed(2)}°F`;
      } else if (fromUnit === 'f' && toUnit === 'c') {
        explanation = `${val}°F = (${val} - 32) × 5/9 = ${result.toFixed(2)}°C`;
      } else if (fromUnit === 'c' && toUnit === 'k') {
        explanation = `${val}°C = ${val} + 273.15 = ${result.toFixed(2)}K`;
      } else if (fromUnit === 'k' && toUnit === 'c') {
        explanation = `${val}K = ${val} - 273.15 = ${result.toFixed(2)}°C`;
      } else if (fromUnit === 'f' && toUnit === 'k') {
        explanation = `${val}°F → ${celsius.toFixed(2)}°C → ${result.toFixed(2)}K`;
      } else if (fromUnit === 'k' && toUnit === 'f') {
        explanation = `${val}K → ${celsius.toFixed(2)}°C → ${result.toFixed(2)}°F`;
      } else {
        explanation = `${val}${fromUnit === 'c' ? '°C' : fromUnit === 'f' ? '°F' : 'K'} = ${result.toFixed(2)}${toUnit === 'c' ? '°C' : toUnit === 'f' ? '°F' : 'K'}`;
      }

      setResult({ value: result.toFixed(2), explanation });
    } else {
      const fromFactor = units[category][fromUnit].factor;
      const toFactor = units[category][toUnit].factor;
      const baseValue = val / fromFactor;
      const resultValue = baseValue * toFactor;
      const explanation = `${val} ${units[category][fromUnit].name} = ${val} / ${fromFactor} × ${toFactor} = ${resultValue.toFixed(6)} ${units[category][toUnit].name}`;

      setResult({ value: resultValue.toFixed(6), explanation });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <div className="text-5xl sm:text-6xl mb-4">🔄</div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-3 leading-tight">
          Unit Conversion Tool – Free Online Unit Converter & Measurement Converter
        </h1>
      </div>

      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
          <h2 className="text-xl sm:text-2xl font-bold mb-6 text-[var(--fg)]">Convert Units</h2>

          <div className="space-y-6 mb-6">
            <div>
              <label htmlFor="category" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                Category:
              </label>
              <select
                id="category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#667eea] transition-colors"
              >
                <option value="length">Length</option>
                <option value="weight">Weight</option>
                <option value="temperature">Temperature</option>
                <option value="volume">Volume</option>
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="fromUnit" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                  From:
                </label>
                <select
                  id="fromUnit"
                  value={fromUnit}
                  onChange={(e) => setFromUnit(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#667eea] transition-colors"
                >
                  {Object.keys(units[category]).map(key => (
                    <option key={key} value={key}>{units[category][key].name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="toUnit" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                  To:
                </label>
                <select
                  id="toUnit"
                  value={toUnit}
                  onChange={(e) => setToUnit(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#667eea] transition-colors"
                >
                  {Object.keys(units[category]).map(key => (
                    <option key={key} value={key}>{units[category][key].name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="value" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                Value:
              </label>
              <input
                type="number"
                id="value"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                step="any"
                placeholder="Enter value"
                className="w-full px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#667eea] transition-colors"
              />
            </div>
          </div>

          <button
            onClick={convert}
            className="w-full px-6 py-4 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-xl text-base sm:text-lg font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg mb-6"
          >
            🔄 Convert
          </button>

          {result && (
            <div>
              <div className="p-4 bg-[var(--accent-soft)] border border-[var(--border)] rounded-xl mb-4">
                <div className="text-lg font-semibold text-[var(--fg)] mb-1">Result:</div>
                <div className="text-2xl font-bold text-[var(--accent)]">
                  {result.value} {units[category][toUnit].name}
                </div>
              </div>
              <div>
                <label className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                  Calculation:
                </label>
                <textarea
                  value={result.explanation}
                  readOnly
                  className="w-full min-h-[80px] px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base resize-y whitespace-pre-wrap"
                />
              </div>
            </div>
          )}
        </div>
        <div className='mt-12'>
          {/* Related Tools */}
          <RelatedTools currentToolHref="/unit-converter" />
        </div>
        {/* Informational Content Section */}
        <div className="mt-16 space-y-12 text-left">
          {/* Introduction Section */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-6 border-b-4 border-[#667eea] pb-2 inline-block">Unit Conversion Tool</h2>
            <p className="text-[var(--fg)] opacity-90 text-lg leading-relaxed mb-6">
              Converting units manually can be confusing and time-consuming. Our unit conversion tool is a free online unit converter that allows you to quickly convert measurements between different units with highly accurate results.
            </p>
            <p className="text-[var(--fg)] opacity-90 text-lg leading-relaxed mb-6">
              Whether you need a length converter, weight converter, temperature converter, or a complete measurement converter, this online unit converter provides instant and reliable conversions for everyday and professional use.
            </p>
            <p className="text-[var(--fg)] opacity-90 text-lg leading-relaxed">
              If you are searching for a fast and accurate conversion calculator or a simple way to convert metric to imperial units, this tool offers an efficient and user-friendly solution.
            </p>
          </section>

          {/* What is a Unit Converter? */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-6 border-b-4 border-[#764ba2] pb-2 inline-block">What is a Unit Converter?</h2>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed mb-6">
              A unit converter is a digital measurement converter that helps you convert one unit of measurement into another automatically. Instead of remembering formulas and performing manual calculations, this conversion calculator instantly provides accurate results.
            </p>
            <h4 className="font-bold text-[var(--fg)] mb-4 uppercase text-sm tracking-widest text-[#764ba2]">It supports conversions such as:</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mb-6">
              {[
                { t: 'Length converter', d: 'meters, feet, inches, kilometers, miles' },
                { t: 'Weight converter', d: 'grams, kilograms, pounds, ounces' },
                { t: 'Temperature converter', d: 'Celsius, Fahrenheit, Kelvin' },
                { t: 'Area', d: 'square meters, acres, square feet' },
                { t: 'Volume', d: 'liters, milliliters, gallons' },
                { t: 'Speed', d: 'km/h, mph' }
              ].map((item, i) => (
                <div key={i} className="p-4 bg-[var(--bg)] rounded-xl border border-[var(--border)] shadow-sm">
                  <div className="font-bold text-[#764ba2] mb-1">{item.t}</div>
                  <div className="text-sm opacity-70 italic">{item.d}</div>
                </div>
              ))}
            </div>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed">
              This online unit converter eliminates the need for complex formulas and reduces the risk of calculation errors.
            </p>
          </section>

          {/* Why Use an Online Unit Converter? */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-6 border-b-4 border-[#667eea] pb-2 inline-block">Why Use an Online Unit Converter?</h2>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed mb-6">
              Using a professional unit conversion tool helps you:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6 text-center">
              {[
                'Save time',
                'Avoid manual mistakes',
                'Get precise results',
                'Convert metric to imperial',
                'Simplify tasks',
                'Improve productivity'
              ].map((benefit, i) => (
                <div key={i} className="p-4 bg-gradient-to-br from-[var(--bg)] to-[var(--card-bg)] rounded-xl border border-[var(--border)] font-bold text-[#667eea] shadow-sm">
                  {benefit}
                </div>
              ))}
            </div>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed">
              Instead of calculating conversions manually, this measurement converter gives you accurate outputs in seconds.
            </p>
          </section>

          {/* How to Use the Unit Conversion Tool */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg text-center">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-6 border-b-4 border-[#764ba2] pb-2 inline-block">How to Use the Unit Conversion Tool</h2>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed mb-6">
              Using this online unit converter is simple and straightforward:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6 text-left">
              {[
                'Select measurement category',
                'Enter value to convert',
                'Choose units (from/to)',
                'View result instantly'
              ].map((step, i) => (
                <div key={i} className="flex flex-col items-center gap-4 p-5 bg-[var(--bg)] rounded-2xl border border-[var(--border)] text-center hover:translate-y-[-4px] transition-transform">
                  <div className="w-12 h-12 rounded-full bg-[#764ba2]/10 text-[#764ba2] flex items-center justify-center font-extrabold text-2xl shadow-inner">{i + 1}</div>
                  <p className="font-bold leading-tight">{step}</p>
                </div>
              ))}
            </div>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed">
              The conversion calculator automatically applies the correct formula for accurate results.
            </p>
          </section>

          {/* Key Features Section */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-8 border-b-4 border-[#667eea] pb-2 inline-block">Key Features of the Unit Converter</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {[
                { t: '1. Multiple Measurement Categories', d: 'Supports length, weight, temperature, area, volume, speed, and more' },
                { t: '2. Instant Conversion', d: 'Provides real-time results with no delay' },
                { t: '3. Accurate Calculations', d: 'Uses precise mathematical formulas for reliable conversions' },
                { t: '4. Easy-to-Use Interface', d: 'Simple and clean design for fast navigation' },
                { t: '5. Free and Online', d: 'No installation required. Accessible on desktop, tablet, and mobile devices' }
              ].map((feature, i) => (
                <div key={i} className="p-6 bg-[var(--bg)] border border-[var(--border)] rounded-2xl shadow-sm hover:shadow-md transition-shadow">
                  <h3 className="text-xl font-bold mb-3 text-[#667eea]">{feature.t}</h3>
                  <p className="opacity-70 leading-relaxed font-medium italic">{feature.d}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Who Should Use This Tool? */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-6 border-b-4 border-[#764ba2] pb-2 inline-block">Who Should Use This Measurement Converter?</h2>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed mb-6">
              This unit conversion tool is ideal for:
            </p>
            <div className="flex flex-wrap gap-3 mb-6">
              {[
                'Students',
                'Engineers',
                'Scientists',
                'Travelers',
                'Business professionals',
                'Everyday users'
              ].map((user, i) => (
                <span key={i} className="px-6 py-3 bg-[var(--bg)] border border-[var(--border)] rounded-full font-bold text-[#764ba2] shadow-sm hover:bg-[#764ba2] hover:text-white transition-colors cursor-default">
                  {user}
                </span>
              ))}
            </div>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed">
              Whether you need a quick length converter for homework or a weight converter for professional work, this online unit converter simplifies all types of measurement conversions.
            </p>
          </section>

          {/* Common Use Cases Section */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg text-center">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-8 border-b-4 border-[#667eea] pb-2 inline-block text-balance">Common Use Cases of the Conversion Calculator</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 mb-8 text-left">
              {[
                'Converting kilometers to miles',
                'Celsius to Fahrenheit conversion',
                'Kilograms to pounds with weight converter',
                'Calculating liters to gallons',
                'Converting square meters to square feet',
                'Metric to imperial measurements switch'
              ].map((useCase, i) => (
                <div key={i} className="flex items-center gap-3 p-4 bg-[var(--bg)] rounded-xl border border-[var(--border)] font-semibold shadow-sm hover:bg-[#667eea]/5 transition-colors">
                  <span className="text-[#667eea]">➤</span> {useCase}
                </div>
              ))}
            </div>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed max-w-3xl mx-auto">
              This measurement converter supports a wide range of real-life and professional scenarios.
            </p>
          </section>

          {/* Unit Converter vs Manual Conversion */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg overflow-hidden">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-8 border-b-4 border-[#764ba2] pb-2 inline-block">Unit Converter vs Manual Conversion</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[var(--bg)] text-[var(--fg)]">
                    <th className="p-4 border border-[var(--border)] font-bold text-xl">Feature</th>
                    <th className="p-4 border border-[var(--border)] font-extrabold text-[#ed4e50] text-xl">Manual</th>
                    <th className="p-4 border border-[var(--border)] font-extrabold text-[#22c55e] text-xl">Online Tool</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { f: 'Formula Usage', m: 'Must remember and apply', t: 'Automatic formula application' },
                    { f: 'Time Taken', m: 'Minutes / Slow', t: 'Seconds / Instant' },
                    { f: 'Accuracy', m: 'Higher risk of mistakes', t: 'Highly precise mathematical results' },
                    { f: 'Ease of Use', m: 'Complex for many', t: 'Simple and professional' }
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
              Using a dedicated unit conversion tool improves efficiency and reliability.
            </p>
          </section>

          {/* Benefits Section */}
          <section className="bg-gradient-to-br from-[#667eea]/5 to-[#764ba2]/5 border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-8 border-b-4 border-[#667eea] pb-2 inline-block">Benefits of Using an Online Unit Converter</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 mb-8 text-left font-medium opacity-90">
              {[
                'Saves valuable time',
                'Reduces calculation errors',
                'Beginner-friendly interface',
                'Works on any device',
                'Completely free to use',
                'Accurate metric to imperial conversions'
              ].map((benefit, i) => (
                <div key={i} className="flex items-center gap-3 text-lg border-b border-[var(--border)] pb-2">
                  <span className="text-[#667eea]">★</span> {benefit}
                </div>
              ))}
            </div>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed font-medium italic">
              This conversion calculator offers a practical and dependable solution for quick measurement conversions.
            </p>
          </section>

          {/* FAQ Section */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-8 border-b-4 border-[#764ba2] pb-2 inline-block font-bold">Frequently Asked Questions (FAQs)</h2>
            <div className="space-y-6">
              {faqs.map((item, i) => (
                <div key={i} className="bg-[var(--bg)] rounded-2xl p-6 border border-[var(--border)] shadow-sm hover:shadow-md transition-shadow">
                  <h4 className="font-extrabold text-lg text-[#764ba2] mb-2">{item.q}</h4>
                  <p className="opacity-80 leading-relaxed text-lg">{item.a}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Conclusion Section */}
          <section className="bg-gradient-to-br from-[#667eea]/10 to-[#764ba2]/10 border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg text-center">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-4">Conclusion</h2>
            <p className="text-[var(--fg)] opacity-90 text-xl leading-relaxed max-w-4xl mx-auto">
              The <strong>Unit Conversion Tool</strong> is a fast, reliable, and easy-to-use online unit converter that helps you convert measurements instantly. Whether you need a length converter, weight converter, temperature converter, or a complete measurement converter, this powerful conversion calculator ensures accurate and quick results for academic, professional, and everyday use.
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

export default UnitConverter;

