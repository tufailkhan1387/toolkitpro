import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RelatedTools from './RelatedTools';

const TextToBinary = () => {
    const [text, setText] = useState('');
    const [binary, setBinary] = useState('');
    const [mode, setMode] = useState('textToBinary'); // 'textToBinary' or 'binaryToText'
    const [encoding, setEncoding] = useState('ASCII'); // 'ASCII', 'Unicode', 'UTF16'
    const [delimiter, setDelimiter] = useState(' '); // ' ', ',', '\t', '', 'custom'
    const [customDelimiter, setCustomDelimiter] = useState('-');
    const [copied, setCopied] = useState(false);
    const [showOutput, setShowOutput] = useState(false);

    useEffect(() => {
        // Set meta tags
        document.title = 'Text to Binary Converter – Professional Binary Conversion Tool Online';
        const metaDescription = document.querySelector('meta[name="description"]');
        const description = 'Convert text to binary and binary to text instantly. Free online binary translator with ASCII, Unicode (UTF-8), and UTF-16 support. Fast, accurate, and easy-to-use.';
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

    const getDelimiter = () => {
        if (delimiter === 'custom') return customDelimiter;
        if (delimiter === 'None') return '';
        if (delimiter === 'Tab') return '\t';
        return delimiter;
    };

    const convertToBinary = (str) => {
        const d = getDelimiter();
        if (encoding === 'Unicode') { // UTF-8
            const encoder = new TextEncoder();
            const bytes = encoder.encode(str);
            return Array.from(bytes).map(byte => byte.toString(2).padStart(8, '0')).join(d);
        } else if (encoding === 'UTF16') {
            return str.split('').map(char => {
                return char.charCodeAt(0).toString(2).padStart(16, '0');
            }).join(d);
        } else {
            // Default ASCII / 8-bit
            return str.split('').map(char => {
                const code = char.charCodeAt(0);
                return (code & 0xFF).toString(2).padStart(8, '0');
            }).join(d);
        }
    };

    const convertToText = (bin) => {
        try {
            const d = getDelimiter();
            let binaryArray;

            if (d === '') {
                // If no delimiter, split based on encoding bit size
                const size = encoding === 'UTF16' ? 16 : 8;
                binaryArray = bin.match(new RegExp(`.{1,${size}}`, 'g')) || [];
            } else {
                // Escape special regex chars if any in delimiter
                const escapedDelimiter = d.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                binaryArray = bin.trim().split(new RegExp(escapedDelimiter + '|\\s+')).filter(b => b);
            }

            if (encoding === 'Unicode') { // UTF-8
                const bytes = new Uint8Array(binaryArray.map(b => parseInt(b, 2)));
                const decoder = new TextDecoder();
                return decoder.decode(bytes);
            } else if (encoding === 'UTF16') {
                return binaryArray.map(b => String.fromCharCode(parseInt(b, 2))).join('');
            } else {
                // ASCII
                return binaryArray.map(b => String.fromCharCode(parseInt(b, 2) & 0xFF)).join('');
            }
        } catch (e) {
            return 'Invalid binary format. Please check your input and settings.';
        }
    };

    const handleAction = () => {
        if (!text.trim()) return;
        const result = mode === 'textToBinary' ? convertToBinary(text) : convertToText(text);
        setBinary(result);
        setShowOutput(true);
        setCopied(false);
    };

    const handleClear = () => {
        setText('');
        setBinary('');
        setShowOutput(false);
        setCopied(false);
    };

    const handleCopy = () => {
        if (!binary) return;
        navigator.clipboard.writeText(binary).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        });
    };

    return (
        <div className="min-h-screen flex flex-col bg-[var(--bg)]">
            {/* Header */}
            <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
                <div className="text-5xl sm:text-6xl mb-4">💻</div>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-3">
                    Text to Binary Converter
                </h1>
            </div>

            {/* Main Content */}
            <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
                <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
                    <h2 className="text-xl sm:text-2xl font-bold mb-6 text-[var(--fg)]">Convert Text ↔ Binary</h2>

                    {/* Mode Switcher */}
                    <div className="flex gap-3 mb-8">
                        <button
                            className={`flex-1 py-3 px-4 rounded-xl font-semibold transition-all ${mode === 'textToBinary'
                                ? 'bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white shadow-lg'
                                : 'bg-[var(--bg)] text-[var(--fg)] border-2 border-[var(--border)] hover:bg-[var(--border)]'
                                }`}
                            onClick={() => {
                                setMode('textToBinary');
                                setBinary('');
                                setShowOutput(false);
                            }}
                        >
                            Text to Binary
                        </button>
                        <button
                            className={`flex-1 py-3 px-4 rounded-xl font-semibold transition-all ${mode === 'binaryToText'
                                ? 'bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white shadow-lg'
                                : 'bg-[var(--bg)] text-[var(--fg)] border-2 border-[var(--border)] hover:bg-[var(--border)]'
                                }`}
                            onClick={() => {
                                setMode('binaryToText');
                                setBinary('');
                                setShowOutput(false);
                            }}
                        >
                            Binary to Text
                        </button>
                    </div>

                    {/* Settings Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
                        <div>
                            <label className="block font-semibold mb-2 text-sm text-[var(--fg)]">Character Encoding:</label>
                            <select
                                value={encoding}
                                onChange={(e) => setEncoding(e.target.value)}
                                className="w-full px-4 py-2.5 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] focus:outline-none focus:border-[#667eea] transition-all cursor-pointer font-medium"
                            >
                                <option value="ASCII">ASCII</option>
                                <option value="Unicode">Unicode (UTF-8)</option>
                                <option value="UTF16">UTF-16</option>
                            </select>
                        </div>

                        <div>
                            <label className="block font-semibold mb-2 text-sm text-[var(--fg)]">Output Delimiter:</label>
                            <div className="flex gap-2">
                                <select
                                    value={delimiter}
                                    onChange={(e) => setDelimiter(e.target.value)}
                                    className="flex-1 px-4 py-2.5 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] focus:outline-none focus:border-[#667eea] transition-all cursor-pointer font-medium"
                                >
                                    <option value=" ">Space</option>
                                    <option value=",">Comma</option>
                                    <option value="Tab">Tab</option>
                                    <option value="None">None</option>
                                    <option value="custom">Custom</option>
                                </select>
                                {delimiter === 'custom' && (
                                    <input
                                        type="text"
                                        value={customDelimiter}
                                        onChange={(e) => setCustomDelimiter(e.target.value)}
                                        maxLength={3}
                                        className="w-16 px-2 py-2.5 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-center focus:outline-none focus:border-[#667eea]"
                                        placeholder="Delim"
                                    />
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Input */}
                    <div className="mb-6">
                        <label className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                            {mode === 'textToBinary' ? 'Enter Text:' : 'Enter Binary Code:'}
                        </label>
                        <textarea
                            value={text}
                            onChange={(e) => {
                                setText(e.target.value);
                                setCopied(false);
                            }}
                            placeholder={mode === 'textToBinary' ? 'e.g. Hello World' : 'e.g. 01001000 01100101 01101100 01101100 01101111'}
                            className="w-full min-h-[150px] px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base resize-y focus:outline-none focus:border-[#667eea] transition-all font-mono shadow-sm"
                        />
                    </div>

                    {/* Actions */}
                    <div className="flex flex-wrap gap-3 mb-6">
                        <button
                            onClick={handleAction}
                            disabled={!text.trim()}
                            className="flex-1 px-6 py-3 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-xl font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg disabled:opacity-50"
                        >
                            {mode === 'textToBinary' ? '💻 Convert to Binary' : '📄 Convert to Text'}
                        </button>
                        {showOutput && (
                            <button
                                onClick={handleCopy}
                                className={`px-6 py-3 rounded-xl font-semibold cursor-pointer transition-all border ${copied
                                    ? 'bg-green-500 border-green-500 text-white'
                                    : 'bg-[var(--accent-soft)] text-[var(--accent)] border-[var(--accent)] hover:bg-[var(--accent)] hover:text-white'}`}
                            >
                                {copied ? ' Copied!' : ' Copy Result'}
                            </button>
                        )}
                        <button
                            onClick={handleClear}
                            className="px-6 py-3 bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)] rounded-xl font-semibold cursor-pointer transition-all hover:bg-[var(--accent)] hover:text-white"
                        >
                            Clear
                        </button>
                    </div>

                    {/* Result */}
                    {showOutput && (
                        <div className="mt-6 pt-6 border-t border-[var(--border)] animate-fade-in">
                            <label className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">Generated Result:</label>
                            <textarea
                                value={binary}
                                readOnly
                                className="w-full min-h-[150px] px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base resize-y font-mono shadow-inner focus:outline-none"
                            />
                        </div>
                    )}
                </div>

                {/* Related Tools */}
                <div className="mt-12">
                    <RelatedTools currentToolHref="/text-to-binary" />
                </div>

                {/* Information Sections */}
                <div className="mt-16 space-y-12">
                    <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
                        <h2 className="text-2xl sm:text-3xl font-bold mb-4 text-[var(--fg)]">How Text to Binary Works</h2>
                        <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed mb-4">
                            Binary code uses two symbols, 0 and 1, to represent data. In computing, every character we type is assigned a numerical value according to an encoding standard like ASCII or Unicode, which is then translated into its 8-bit or 16-bit binary equivalent.
                        </p>
                        <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
                            For example, the letter 'A' is represented as <code className="bg-[var(--bg)] px-2 py-1 rounded">01000001</code> in the 8-bit ASCII standard.
                        </p>
                    </div>

                    <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
                        <h2 className="text-2xl sm:text-3xl font-bold mb-6 text-[var(--fg)]">Common Binary Examples</h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {[
                                { char: 'A', binary: '01000001', name: 'Uppercase A' },
                                { char: 'a', binary: '01100001', name: 'Lowercase a' },
                                { char: '!', binary: '00100001', name: 'Exclamation Mark' },
                                { char: '1', binary: '00110001', name: 'Number 1' },
                                { char: ' ', binary: '00100000', name: 'Space Character' },
                                { char: '?', binary: '00111111', name: 'Question Mark' }
                            ].map((item, i) => (
                                <div key={i} className="p-4 bg-[var(--bg)] border border-[var(--border)] rounded-xl flex flex-col justify-center items-center hover:border-[var(--accent)] transition-colors text-center">
                                    <span className="text-xs text-[var(--muted)] font-bold uppercase tracking-wider mb-1">{item.name}</span>
                                    <span className="text-2xl font-bold text-[var(--fg)] mb-2">"{item.char}"</span>
                                    <code className="text-[#667eea] font-bold text-sm bg-[var(--accent-soft)] px-2 py-1 rounded-lg italic font-mono">{item.binary}</code>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
                        <h2 className="text-2xl sm:text-3xl font-bold mb-6 text-[var(--fg)]">Features of This Binary Translator</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {[
                                { title: 'Multi-Encoding Support', desc: 'Switch between ASCII, UTF-8 (Unicode), and UTF-16 for specific needs.' },
                                { title: 'Custom Delimiters', desc: 'Format your binary output with spaces, commas, or even custom strings.' },
                                { title: 'Bidirectional Conversion', desc: 'Easily translate from text to binary and from binary back to human-readable text.' },
                                { title: 'Fast & Instant', desc: 'All processing is done locally in your browser for maximum speed and privacy.' }
                            ].map((feature, i) => (
                                <div key={i} className="flex gap-4 p-5 bg-[var(--bg)] border border-[var(--border)] rounded-xl hover:border-[var(--accent)] transition-colors">
                                    <div className="flex-shrink-0 w-10 h-10 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center font-bold">
                                        ✓
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-[var(--fg)] mb-1">{feature.title}</h4>                                        <p className="text-sm text-[var(--muted)] leading-relaxed">{feature.desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Footer */}
            <footer className="text-center py-6 sm:py-8 text-[var(--muted)] text-xs sm:text-sm border-t border-[var(--border)] mt-auto">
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

export default TextToBinary;
