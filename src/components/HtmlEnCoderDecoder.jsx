import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RelatedTools from './RelatedTools';

const HtmlEnCoderDecoder = () => {
    const [text, setText] = useState('');
    const [output, setOutput] = useState('');
    const [mode, setMode] = useState('encode'); // 'encode' or 'decode'
    const [copied, setCopied] = useState(false);
    const [showOutput, setShowOutput] = useState(false);

    useEffect(() => {
        // Set meta tags
        document.title = 'HTML Encoder / Decoder – Convert HTML Special Characters Instantly';
        const metaDescription = document.querySelector('meta[name="description"]');
        const description = 'Encode or decode HTML entities instantly. Free online HTML Encoder/Decoder tool for web developers. Convert special characters to HTML entities and back.';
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

    const encodeHtml = (str) => {
        return str.replace(/[&<>"'`]/g, (m) => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;',
            '`': '&#96;'
        }[m]));
    };

    const decodeHtml = (str) => {
        const entities = {
            '&amp;': '&',
            '&lt;': '<',
            '&gt;': '>',
            '&quot;': '"',
            '&#39;': "'",
            '&#039;': "'",
            '&#96;': '`',
            '&apos;': "'"
        };
        return str.replace(/&(amp|lt|gt|quot|#39|#039|#96|apos);/g, (m) => entities[m]);
    };

    const handleTransform = () => {
        if (!text.trim()) return;
        const result = mode === 'encode' ? encodeHtml(text) : decodeHtml(text);
        setOutput(result);
        setShowOutput(true);
        setCopied(false);
    };

    const handleClear = () => {
        setText('');
        setOutput('');
        setShowOutput(false);
        setCopied(false);
    };

    const handleCopy = () => {
        if (!output) return;
        navigator.clipboard.writeText(output).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        });
    };

    return (
        <div className="min-h-screen flex flex-col bg-[var(--bg)]">
            {/* Header */}
            <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
                <div className="text-5xl sm:text-6xl mb-4">📄</div>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-3">
                    HTML Encoder / Decoder
                </h1>
            </div>

            {/* Main Content */}
            <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
                <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
                    <h2 className="text-xl sm:text-2xl font-bold mb-6 text-[var(--fg)]">Encode/Decode HTML Entities</h2>

                    {/* Mode Selection */}
                    <div className="flex gap-3 mb-6">
                        <button
                            className={`flex-1 py-3 px-4 rounded-xl font-semibold transition-all ${mode === 'encode'
                                ? 'bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white shadow-lg'
                                : 'bg-[var(--bg)] text-[var(--fg)] border-2 border-[var(--border)] hover:bg-[var(--border)]'
                                }`}
                            onClick={() => {
                                setMode('encode');
                                setOutput('');
                                setShowOutput(false);
                            }}
                        >
                            Encode HTML
                        </button>
                        <button
                            className={`flex-1 py-3 px-4 rounded-xl font-semibold transition-all ${mode === 'decode'
                                ? 'bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white shadow-lg'
                                : 'bg-[var(--bg)] text-[var(--fg)] border-2 border-[var(--border)] hover:bg-[var(--border)]'
                                }`}
                            onClick={() => {
                                setMode('decode');
                                setOutput('');
                                setShowOutput(false);
                            }}
                        >
                            Decode HTML
                        </button>
                    </div>

                    {/* Input Section */}
                    <div className="mb-6">
                        <label className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                            {mode === 'encode' ? 'Enter plain text to encode:' : 'Enter HTML entities to decode:'}
                        </label>
                        <textarea
                            value={text}
                            onChange={(e) => {
                                setText(e.target.value);
                                setCopied(false);
                            }}
                            placeholder={mode === 'encode' ? 'e.g. <div>Hello & welcome</div>' : 'e.g. &lt;div&gt;Hello &amp; welcome&lt;/div&gt;'}
                            className="w-full min-h-[200px] px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base resize-y focus:outline-none focus:border-[#667eea] transition-colors font-mono"
                        />
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-wrap gap-3 mb-6">
                        <button
                            onClick={handleTransform}
                            disabled={!text.trim()}
                            className="flex-1 px-6 py-3 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-xl font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {mode === 'encode' ? '🔒 Encode HTML' : '🔓 Decode HTML'}
                        </button>
                        {showOutput && (
                            <>
                                <button
                                    onClick={handleCopy}
                                    className={`px-6 py-3 rounded-xl font-semibold cursor-pointer transition-all border ${copied
                                        ? 'bg-green-500 border-green-500 text-white'
                                        : 'bg-[var(--accent-soft)] text-[var(--accent)] border-[var(--accent)] hover:bg-[var(--accent)] hover:text-white'}`}
                                >
                                    {copied ? ' Copied!' : ' Copy Result'}
                                </button>
                                <button
                                    onClick={handleClear}
                                    className="px-6 py-3 bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)] rounded-xl font-semibold cursor-pointer transition-all hover:bg-[var(--accent)] hover:text-white"
                                >
                                    Clear
                                </button>
                            </>
                        )}
                        {!showOutput && text.trim() && (
                            <button
                                onClick={handleClear}
                                className="px-6 py-3 bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)] rounded-xl font-semibold cursor-pointer transition-all hover:bg-[var(--accent)] hover:text-white"
                            >
                                🗑️ Clear
                            </button>
                        )}
                    </div>

                    {/* Output Section */}
                    {showOutput && (
                        <div className="mt-6 pt-6 border-t border-[var(--border)] animate-fade-in">
                            <label className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">Result:</label>
                            <textarea
                                value={output}
                                readOnly
                                className="w-full min-h-[200px] px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base resize-y font-mono shadow-inner focus:outline-none"
                            />
                        </div>
                    )}
                </div>

                {/* Related Tools */}
                <div className="mt-12">
                    <RelatedTools currentToolHref="/html-encoder-decoder" />
                </div>

                {/* Information Sections */}
                <div className="mt-16 space-y-12">
                    <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
                        <h2 className="text-2xl sm:text-3xl font-bold mb-4 text-[var(--fg)]">What is HTML Encoding and Decoding?</h2>
                        <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed mb-4">
                            HTML encoding is the process of converting special characters in text into their corresponding HTML entities. This ensures that the web browser treats these characters as content rather than as HTML tags or structural elements.
                        </p>
                        <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                            For example, the character <code className="bg-[var(--bg)] px-2 py-1 rounded">&lt;</code> is encoded as <code className="bg-[var(--bg)] px-2 py-1 rounded">&amp;lt;</code>. HTML decoding reverses this process, converting entities back into their original characters.
                        </p>
                    </div>

                    <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
                        <h2 className="text-2xl sm:text-3xl font-bold mb-6 text-[var(--fg)]">Common HTML Entities</h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {[
                                { char: '<', entity: '&lt;', name: 'Less Than' },
                                { char: '>', entity: '&gt;', name: 'Greater Than' },
                                { char: '&', entity: '&amp;', name: 'Ampersand' },
                                { char: '"', entity: '&quot;', name: 'Double Quote' },
                                { char: "'", entity: '&#39;', name: 'Single Quote' },
                                { char: '`', entity: '&#96;', name: 'Backtick' }
                            ].map((item, i) => (
                                <div key={i} className="p-4 bg-[var(--bg)] border border-[var(--border)] rounded-xl flex justify-between items-center hover:border-[var(--accent)] transition-colors">
                                    <div className="flex flex-col">
                                        <span className="text-xs text-[var(--muted)] font-bold uppercase tracking-wider">{item.name}</span>
                                        <span className="text-xl font-mono text-[var(--fg)]">{item.char}</span>
                                    </div>
                                    <div className="text-right">
                                        <code className="text-[#667eea] font-bold">{item.entity}</code>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
                        <h2 className="text-2xl sm:text-3xl font-bold mb-6 text-[var(--fg)]">Benefits of HTML Encoding</h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {[
                                { title: 'Security', desc: 'Prevent Cross-Site Scripting (XSS) by encoding untrusted data.' },
                                { title: 'Correct Display', desc: 'Ensure code snippets appear correctly without rendering as tags.' },
                                { title: 'Efficiency', desc: 'Instantly convert large blocks of text without manual effort.' },
                                { title: 'Developer Friendly', desc: 'Works both ways—encode for security and decode for debugging.' }
                            ].map((item, i) => (
                                <div key={i} className="flex gap-4 p-5 bg-[var(--bg)] border border-[var(--border)] rounded-xl hover:border-[var(--accent)] transition-colors">
                                    <div className="flex-shrink-0 w-10 h-10 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center font-bold">
                                        ✓
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-[var(--fg)] mb-1">{item.title}</h4>
                                        <p className="text-sm text-[var(--muted)] leading-relaxed">{item.desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Footer */}
            <footer className="text-center py-6 sm:py-8 text-[var(--muted)] text-xs sm:text-sm border-t border-[var(--border)] mt-8">
                <p>
                    <Link to="/" className="text-[var(--accent)] no-underline hover:underline">
                        Back to ToolKit Pro
                    </Link>
                </p>
                <p>© {new Date().getFullYear()} ToolKit Pro - Your Professional Web Utilities Hub</p>
            </footer>
        </div>
    );
};

export default HtmlEnCoderDecoder;