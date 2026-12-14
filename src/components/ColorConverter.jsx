import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RelatedTools from './RelatedTools';
import { useToolFaqs } from '../hooks/useToolFaqs';

// Shown unless the FAQs are edited in the admin panel (Admin → FAQs).
const DEFAULT_FAQS = [
  { q: 'Is this color converter free to use?', a: 'Yes, our online color converter is 100% free with no limits on how many colors you can convert.' },
  { q: 'Which color formats are supported?', a: 'We currently support HEX, RGB, and HSL, which are the most common formats for web and digital design.' },
  { q: 'Can I copy the values easily?', a: 'Yes, just click the clipboard icon next to any value to copy it instantly to your device.' },
  { q: 'Is my data private?', a: 'Absolutely. All conversion logic runs locally in your browser. No color data is sent to our servers.' }
];

const ColorConverter = () => {
  const faqs = useToolFaqs('/color-converter', DEFAULT_FAQS);
  const [hex, setHex] = useState('');
  const [rgb, setRgb] = useState('');
  const [hsl, setHsl] = useState('');

  useEffect(() => {
    // Set meta tags
    document.title = 'Color Converter Online: Free HEX to RGB & RGB to HEX Tool';
    const metaDescription = document.querySelector('meta[name="description"]');
    const description = 'Use our Color Converter online to convert HEX to RGB, RGB to HEX, HSL, and more instantly. A free, simple tool for designers and developers to maintain color consistency.';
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

  const hexToRgb = (hex) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : null;
  };

  const rgbToHsl = (r, g, b) => {
    r /= 255;
    g /= 255;
    b /= 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h, s, l = (max + min) / 2;

    if (max === min) {
      h = s = 0;
    } else {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
        case g: h = ((b - r) / d + 2) / 6; break;
        case b: h = ((r - g) / d + 4) / 6; break;
        default: h = 0;
      }
    }
    return {
      h: Math.round(h * 360),
      s: Math.round(s * 100),
      l: Math.round(l * 100)
    };
  };

  const handleHexChange = (value) => {
    setHex(value);
    if (value.match(/^#?[0-9A-Fa-f]{6}$/)) {
      const rgbObj = hexToRgb(value);
      if (rgbObj) {
        setRgb(`rgb(${rgbObj.r}, ${rgbObj.g}, ${rgbObj.b})`);
        const hslObj = rgbToHsl(rgbObj.r, rgbObj.g, rgbObj.b);
        setHsl(`hsl(${hslObj.h}, ${hslObj.s}%, ${hslObj.l}%)`);
      }
    }
  };

  const handleRgbChange = (value) => {
    setRgb(value);
    const match = value.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
    if (match) {
      const r = parseInt(match[1]);
      const g = parseInt(match[2]);
      const b = parseInt(match[3]);
      const hexVal = '#' + [r, g, b].map(x => {
        const hex = x.toString(16);
        return hex.length === 1 ? '0' + hex : hex;
      }).join('');
      setHex(hexVal);
      const hslObj = rgbToHsl(r, g, b);
      setHsl(`hsl(${hslObj.h}, ${hslObj.s}%, ${hslObj.l}%)`);
    }
  };

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-6 text-white leading-tight">
          Color Converter Online: Convert HEX, RGB & HSL
        </h1>

      </div>

      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
          <h2 className="text-xl sm:text-2xl font-bold mb-6 text-[var(--fg)]">Convert Colors</h2>

          <div className="space-y-6">
            <div>
              <label htmlFor="hex" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                HEX:
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  id="hex"
                  value={hex}
                  onChange={(e) => handleHexChange(e.target.value)}
                  placeholder="#FF5733"
                  className="flex-1 px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#667eea] transition-colors"
                />
                {hex && hex.match(/^#?[0-9A-Fa-f]{6}$/) && (
                  <div
                    className="w-16 h-12 rounded-lg border-2 border-[var(--border)]"
                    style={{ backgroundColor: hex.startsWith('#') ? hex : `#${hex}` }}
                  />
                )}
                {hex && (
                  <button
                    onClick={() => handleCopy(hex.startsWith('#') ? hex : `#${hex}`)}
                    className="px-4 py-2 bg-[var(--accent)] text-white rounded-lg font-semibold cursor-pointer transition-all hover:opacity-90"
                  >
                    📋
                  </button>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="rgb" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                RGB:
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  id="rgb"
                  value={rgb}
                  onChange={(e) => handleRgbChange(e.target.value)}
                  placeholder="rgb(255, 87, 51)"
                  className="flex-1 px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#667eea] transition-colors"
                />
                {rgb && rgb.match(/^rgb\((\d+),\s*(\d+),\s*(\d+)\)$/) && (
                  <div
                    className="w-16 h-12 rounded-lg border-2 border-[var(--border)]"
                    style={{ backgroundColor: rgb }}
                  />
                )}
                {rgb && (
                  <button
                    onClick={() => handleCopy(rgb)}
                    className="px-4 py-2 bg-[var(--accent)] text-white rounded-lg font-semibold cursor-pointer transition-all hover:opacity-90"
                  >
                    📋
                  </button>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="hsl" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                HSL:
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  id="hsl"
                  value={hsl}
                  readOnly
                  placeholder="hsl(9, 100%, 60%)"
                  className="flex-1 px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base"
                />
                {hsl && (
                  <button
                    onClick={() => handleCopy(hsl)}
                    className="px-4 py-2 bg-[var(--accent)] text-white rounded-lg font-semibold cursor-pointer transition-all hover:opacity-90"
                  >
                    📋
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
        <div className='mt-12'>
          {/* Related Tools */}
          <RelatedTools currentToolHref="/color-converter" />
        </div>
        {/* Content Sections */}
        <div className="mt-12 space-y-8">
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Color Converter – Convert Colors Easily Online
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              A color converter is an essential tool for designers, developers, and anyone working with digital content. It allows you to transform color values from one format to another, ensuring consistency across websites, apps, and design projects. With a reliable color converter, you can quickly convert hex codes to RGB, RGB to hex, or even to HSL, saving time and avoiding errors in your work.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">
              Key Features of Color Converter
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { title: 'HEX to RGB Converter', desc: 'Convert six-digit hexadecimal codes into Red, Green, and Blue values for digital display use.' },
                { title: 'RGB to HEX Converter', desc: 'Transform standard RGB triplets into the compact HEX format preferred by web developers.' },
                { title: 'HSL Support', desc: 'Get Hue, Saturation, and Lightness values to help adjust color psychology and shades easily.' },
                { title: 'Live Color Preview', desc: 'Instantly view the actual color as you type or paste values to ensure it is the correct shade.' },
                { title: 'One-Click Copy', desc: 'Quickly copy any color value to your clipboard for use in your CSS, design tools, or code.' },
                { title: '100% Free Tool', desc: 'Enjoy unlimited conversions with no registration, tracking, or hidden fees for everyone.' }
              ].map((feature, i) => (
                <div key={i} className="p-5 bg-[var(--bg)] border border-[var(--border)] rounded-xl">
                  <h3 className="font-bold text-[var(--fg)] mb-2 flex items-center gap-2">
                    <span className="flex items-center justify-center w-6 h-6 rounded-full bg-[#667eea] text-white text-xs shrink-0">{i + 1}</span>
                    <span className="truncate">{feature.title}</span>
                  </h3>
                  <p className="text-[var(--fg)] text-sm leading-relaxed">{feature.desc}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">
              Who Can Benefit from This Converter?
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
              {[
                'Front-end Web Developers',
                'UI/UX Designers & Graphics experts',
                'Digital Marketers for brand colors',
                'App Developers matching theme styles',
                'Artists creating digital palettes',
                'Students learning web design basics'
              ].map(item => (
                <div key={item} className="flex items-center gap-3 p-3 bg-[var(--bg)] border border-[var(--border)] rounded-lg text-[var(--fg)]">
                  <span className="text-green-500 font-bold shrink-0">✓</span>
                  <span className="text-sm sm:text-base">{item}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg overflow-hidden">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">
              Manual Calculation vs. Color Converter Tool
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[var(--bg)]">
                    <th className="py-4 px-6 text-[var(--fg)] font-bold border-b border-[var(--border)]">Manual Math Attempt</th>
                    <th className="py-4 px-6 text-[var(--fg)] font-bold border-b border-[var(--border)]">Color Converter Online</th>
                  </tr>
                </thead>
                <tbody className="text-[var(--fg)]">
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-4 px-6">Slow & Error-Prone</td>
                    <td className="py-4 px-6 font-medium">Instant Precise Calculations</td>
                  </tr>
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-4 px-6">Requires hex-dec knowledge</td>
                    <td className="py-4 px-6 font-medium">Automated Logic Conversion</td>
                  </tr>
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-4 px-6">Hard to visualize result</td>
                    <td className="py-4 px-6 font-medium font-bold text-green-500">Includes Visual Color Preview</td>
                  </tr>
                  <tr>
                    <td className="py-4 px-6">Frustrating social workflow</td>
                    <td className="py-4 px-6 font-medium">Perfect for design systems</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-8">
              Frequently Asked Questions (FAQs)
            </h2>
            <div className="space-y-8">
              {faqs.map((faq, i) => (
                <div key={i}>
                  <h3 className="text-lg font-bold text-[var(--fg)] mb-2 flex gap-3">
                    <span className="text-[#667eea]">{i + 1}.</span> {faq.q}
                  </h3>
                  <p className="text-[var(--fg)] text-base leading-relaxed pl-7 border-l-2 border-[#667eea]/20 ml-2">
                    {faq.a}
                  </p>
                </div>
              ))}
            </div>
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

export default ColorConverter;

