import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RelatedTools from './RelatedTools';
import { useToolFaqs } from '../hooks/useToolFaqs';

// Shown unless the FAQs are edited in the admin panel (Admin → FAQs).
const DEFAULT_FAQS = [
  { q: 'How many case patterns does it detect?', a: 'The tool detects camelCase, PascalCase, snake_case, SCREAMING_SNAKE_CASE, kebab-case, COBOL-CASE, dot.case, Title Case, Sentence case, UPPERCASE, lowercase, and mixed patterns.' },
  { q: 'Can I inspect multiple lines at once?', a: 'Yes, you can paste multiple lines and the tool will analyze each one separately, providing both line-level and token-level results.' },
  { q: 'Is this useful for code reviews?', a: 'Absolutely. It helps quickly identify naming convention violations across variable names, function names, class names, and more.' },
  { q: 'Is the tool free?', a: 'Yes, the Text Case Inspector is completely free with no usage limits or sign-up required.' }
];

const TextCaseInspector = () => {
    const faqs = useToolFaqs('/text-case-inspector', DEFAULT_FAQS);
    const [text, setText] = useState('');
    const [results, setResults] = useState([]);
    const [summary, setSummary] = useState(null);

    useEffect(() => {
        document.title = 'Text Case Inspector – Free Online Tool to Detect Text Case Patterns';
        const metaDescription = document.querySelector('meta[name="description"]');
        const description = 'Detect text case patterns instantly. Free online Text Case Inspector identifies camelCase, PascalCase, snake_case, kebab-case, UPPERCASE, lowercase, Title Case, and more.';
        if (metaDescription) {
            metaDescription.setAttribute('content', description);
        } else {
            const meta = document.createElement('meta');
            meta.name = 'description';
            meta.content = description;
            document.getElementsByTagName('head')[0].appendChild(meta);
        }

        let metaRobots = document.querySelector('meta[name="robots"]');
        if (metaRobots) {
            metaRobots.setAttribute('content', 'index, follow');
        } else {
            metaRobots = document.createElement('meta');
            metaRobots.name = 'robots';
            metaRobots.content = 'index, follow';
            document.getElementsByTagName('head')[0].appendChild(metaRobots);
        }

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

    const findSpecialChars = (str) => {
        const specials = str.match(/[^a-zA-Z0-9\s]/g);
        if (!specials || specials.length === 0) return [];
        // Count occurrences of each special char
        const charMap = {};
        specials.forEach(ch => { charMap[ch] = (charMap[ch] || 0) + 1; });
        return Object.entries(charMap).map(([char, count]) => ({ char, count }));
    };

    const detectCase = (str) => {
        const trimmed = str.trim();
        if (!trimmed) return null;

        const patterns = [];
        const specialChars = findSpecialChars(trimmed);

        // Check for multi-word patterns first (phrases/sentences)
        const hasSpaces = /\s/.test(trimmed);

        if (hasSpaces) {
            // Multi-word text
            if (/^[A-Z][a-z]+(?: [A-Z][a-z]+)+$/.test(trimmed)) {
                patterns.push({ case: 'Title Case', color: '#8b5cf6', icon: 'Tt' });
            }
            if (/^[A-Z\s]+$/.test(trimmed) && /[A-Z]/.test(trimmed)) {
                patterns.push({ case: 'UPPER CASE', color: '#ef4444', icon: 'AA' });
            }
            if (/^[a-z\s]+$/.test(trimmed)) {
                patterns.push({ case: 'lower case', color: '#3b82f6', icon: 'aa' });
            }
            if (/^[A-Z][a-z]+(?:\s[a-z]+)*[.!?]?$/.test(trimmed)) {
                patterns.push({ case: 'Sentence case', color: '#10b981', icon: 'Aa' });
            }
            if (patterns.length === 0) {
                patterns.push({ case: 'Mixed Case', color: '#f59e0b', icon: 'Mx' });
            }
        } else {
            // Single word / identifier
            if (/^[a-z]+$/.test(trimmed)) {
                patterns.push({ case: 'lowercase', color: '#3b82f6', icon: 'aa' });
            }
            if (/^[A-Z]+$/.test(trimmed)) {
                patterns.push({ case: 'UPPERCASE', color: '#ef4444', icon: 'AA' });
            }
            if (/^[a-z]+(?:[A-Z][a-z]*)+$/.test(trimmed)) {
                patterns.push({ case: 'camelCase', color: '#ec4899', icon: 'cC' });
            }
            if (/^[A-Z][a-z]+(?:[A-Z][a-z]*)+$/.test(trimmed)) {
                patterns.push({ case: 'PascalCase', color: '#8b5cf6', icon: 'Pc' });
            }
            if (/^[a-z]+(?:_[a-z]+)+$/.test(trimmed)) {
                patterns.push({ case: 'snake_case', color: '#10b981', icon: 's_' });
            }
            if (/^[A-Z]+(?:_[A-Z]+)+$/.test(trimmed)) {
                patterns.push({ case: 'SCREAMING_SNAKE', color: '#f97316', icon: 'S_' });
            }
            if (/^[a-z]+(?:-[a-z]+)+$/.test(trimmed)) {
                patterns.push({ case: 'kebab-case', color: '#06b6d4', icon: 'k-' });
            }
            if (/^[A-Z]+(?:-[A-Z]+)+$/.test(trimmed)) {
                patterns.push({ case: 'COBOL-CASE', color: '#a855f7', icon: 'K-' });
            }
            if (/^[a-z]+(?:\.[a-z]+)+$/.test(trimmed)) {
                patterns.push({ case: 'dot.case', color: '#14b8a6', icon: 'd.' });
            }
            if (/^[A-Z][a-z]+$/.test(trimmed)) {
                patterns.push({ case: 'Capitalized', color: '#6366f1', icon: 'Cc' });
            }
            if (/^[a-z]+(?:_[A-Z][a-z]*)+$/.test(trimmed) || /^[a-z]+(?:_[a-z]+)*(?:_[A-Z][a-z]*)+$/.test(trimmed)) {
                // Check if it could also be a variation
            }
            if (patterns.length === 0 && /[a-zA-Z]/.test(trimmed)) {
                patterns.push({ case: 'Mixed', color: '#f59e0b', icon: 'Mx' });
            }
            if (patterns.length === 0 && /^[0-9]+$/.test(trimmed)) {
                patterns.push({ case: 'Numeric', color: '#64748b', icon: '##' });
            }
            if (patterns.length === 0) {
                patterns.push({ case: 'Other', color: '#94a3b8', icon: '??' });
            }
        }

        // Add special character flag
        if (specialChars.length > 0) {
            patterns.push({ case: 'Has Special Chars', color: '#dc2626', icon: '@!' });
        }

        return { patterns, specialChars };
    };

    const handleInspect = () => {
        if (!text.trim()) return;

        const lines = text.split('\n').filter(l => l.trim());
        const lineResults = lines.map((line, index) => {
            const trimmedLine = line.trim();

            // Try to detect the line as a whole first
            const lineResult = detectCase(trimmedLine);

            // Also break into individual tokens (split by spaces)
            const tokens = trimmedLine.split(/\s+/).filter(t => t);
            const tokenResults = tokens.map(token => {
                const result = detectCase(token);
                return {
                    token,
                    patterns: result ? result.patterns : [],
                    specialChars: result ? result.specialChars : []
                };
            });

            return {
                line: trimmedLine,
                lineNumber: index + 1,
                linePatterns: lineResult ? lineResult.patterns : [],
                lineSpecialChars: lineResult ? lineResult.specialChars : [],
                tokens: tokenResults
            };
        });

        setResults(lineResults);

        // Build summary
        const caseCounts = {};
        const allSpecialChars = {};
        let linesWithSpecialChars = 0;

        lineResults.forEach(lr => {
            lr.tokens.forEach(tr => {
                if (tr.patterns) {
                    tr.patterns.forEach(p => {
                        if (p.case !== 'Has Special Chars') {
                            caseCounts[p.case] = (caseCounts[p.case] || 0) + 1;
                        }
                    });
                }
            });
            // Collect special chars from line-level
            if (lr.lineSpecialChars && lr.lineSpecialChars.length > 0) {
                linesWithSpecialChars++;
                lr.lineSpecialChars.forEach(sc => {
                    allSpecialChars[sc.char] = (allSpecialChars[sc.char] || 0) + sc.count;
                });
            }
        });

        const sortedCases = Object.entries(caseCounts)
            .sort((a, b) => b[1] - a[1])
            .map(([name, count]) => ({ name, count }));

        const sortedSpecialChars = Object.entries(allSpecialChars)
            .sort((a, b) => b[1] - a[1])
            .map(([char, count]) => ({ char, count }));

        const totalTokens = lineResults.reduce((sum, lr) => sum + lr.tokens.length, 0);

        setSummary({
            totalLines: lineResults.length,
            totalTokens,
            caseDistribution: sortedCases,
            dominantCase: sortedCases.length > 0 ? sortedCases[0].name : 'N/A',
            specialChars: sortedSpecialChars,
            totalSpecialChars: sortedSpecialChars.reduce((sum, sc) => sum + sc.count, 0),
            linesWithSpecialChars
        });
    };

    const handleClear = () => {
        setText('');
        setResults([]);
        setSummary(null);
    };

    const getCaseColor = (caseName) => {
        const colors = {
            'camelCase': '#ec4899',
            'PascalCase': '#8b5cf6',
            'snake_case': '#10b981',
            'SCREAMING_SNAKE': '#f97316',
            'kebab-case': '#06b6d4',
            'COBOL-CASE': '#a855f7',
            'dot.case': '#14b8a6',
            'lowercase': '#3b82f6',
            'UPPERCASE': '#ef4444',
            'UPPER CASE': '#ef4444',
            'lower case': '#3b82f6',
            'Title Case': '#8b5cf6',
            'Sentence case': '#10b981',
            'Capitalized': '#6366f1',
            'Mixed Case': '#f59e0b',
            'Mixed': '#f59e0b',
            'Numeric': '#64748b',
            'Has Special Chars': '#dc2626',
            'Other': '#94a3b8'
        };
        return colors[caseName] || '#667eea';
    };

    return (
        <div className="min-h-screen flex flex-col bg-[var(--bg)]">
            {/* Hero Section */}
            <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-6 text-white leading-tight">
                    Text Case Inspector – Detect Text Case Patterns Instantly
                </h1>
            </div>

            <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
                <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
                    <h2 className="text-xl sm:text-2xl font-bold mb-6 text-[var(--fg)]">Inspect Text Case</h2>

                    {/* Text Input */}
                    <div className="mb-6">
                        <label htmlFor="text" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                            Enter text to inspect:
                        </label>
                        <textarea
                            id="text"
                            value={text}
                            onChange={(e) => setText(e.target.value)}
                            placeholder={"myVariableName\nUserProfile\nget_user_data\nAPI_BASE_URL\nbackground-color\nHello World\nTHIS IS UPPERCASE"}
                            className="w-full min-h-[200px] px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base resize-y focus:outline-none focus:border-[#667eea] transition-colors font-mono"
                            spellCheck={false}
                        />
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-3 mb-6">
                        <button
                            onClick={handleInspect}
                            disabled={!text.trim()}
                            className="flex-1 px-6 py-4 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-xl text-base sm:text-lg font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
                        >
                            🔍 Inspect Case
                        </button>
                        <button
                            onClick={handleClear}
                            className="px-6 py-4 border-2 border-[var(--border)] rounded-xl text-[var(--fg)] font-semibold hover:bg-[var(--accent-soft)] transition-colors"
                        >
                            Clear
                        </button>
                    </div>

                    {/* Summary */}
                    {summary && (
                        <div className="mb-6 space-y-4">
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                <div className="p-4 bg-[var(--bg)] border border-[var(--border)] rounded-xl text-center">
                                    <p className="text-2xl font-extrabold text-[#667eea]">{summary.totalLines}</p>
                                    <p className="text-xs text-[var(--muted)] font-medium mt-1">Lines Analyzed</p>
                                </div>
                                <div className="p-4 bg-[var(--bg)] border border-[var(--border)] rounded-xl text-center">
                                    <p className="text-2xl font-extrabold text-[#764ba2]">{summary.totalTokens}</p>
                                    <p className="text-xs text-[var(--muted)] font-medium mt-1">Tokens Found</p>
                                </div>
                                <div className="p-4 bg-[var(--bg)] border border-[var(--border)] rounded-xl text-center">
                                    <p className="text-lg font-extrabold" style={{ color: getCaseColor(summary.dominantCase) }}>{summary.dominantCase}</p>
                                    <p className="text-xs text-[var(--muted)] font-medium mt-1">Dominant Case</p>
                                </div>
                                <div className="p-4 bg-[var(--bg)] border border-[var(--border)] rounded-xl text-center">
                                    <p className="text-2xl font-extrabold text-[#dc2626]">{summary.totalSpecialChars}</p>
                                    <p className="text-xs text-[var(--muted)] font-medium mt-1">Special Chars</p>
                                </div>
                            </div>

                            {/* Case Distribution */}
                            {summary.caseDistribution.length > 0 && (
                                <div className="p-4 bg-[var(--bg)] border border-[var(--border)] rounded-xl">
                                    <h3 className="text-sm font-bold text-[var(--fg)] mb-3 flex items-center gap-2">
                                        <span className="w-1 h-5 bg-[#667eea] rounded-full"></span>
                                        Case Distribution
                                    </h3>
                                    <div className="flex flex-wrap gap-2">
                                        {summary.caseDistribution.map((item, i) => (
                                            <span
                                                key={i}
                                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold text-white"
                                                style={{ backgroundColor: getCaseColor(item.name) }}
                                            >
                                                {item.name}
                                                <span className="bg-white/20 rounded-full px-1.5 py-0.5 text-[10px]">{item.count}</span>
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Special Characters Found */}
                            {summary.specialChars && summary.specialChars.length > 0 && (
                                <div className="p-4 bg-[var(--bg)] border border-red-500/30 rounded-xl">
                                    <h3 className="text-sm font-bold text-[var(--fg)] mb-3 flex items-center gap-2">
                                        <span className="w-1 h-5 bg-[#dc2626] rounded-full"></span>
                                        Special Characters Found
                                        <span className="text-xs text-[var(--muted)] font-normal">({summary.linesWithSpecialChars} line{summary.linesWithSpecialChars !== 1 ? 's' : ''} affected)</span>
                                    </h3>
                                    <div className="flex flex-wrap gap-2">
                                        {summary.specialChars.map((sc, i) => (
                                            <div
                                                key={i}
                                                className="inline-flex items-center gap-2 px-3 py-2 bg-[var(--card-bg)] border border-[var(--border)] rounded-lg hover:border-red-400 transition-colors"
                                            >
                                                <code className="text-lg font-mono font-bold text-[#dc2626]">{sc.char}</code>
                                                <span className="text-xs text-[var(--muted)] font-medium">×{sc.count}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Results */}
                    {results.length > 0 && (
                        <div className="space-y-3">
                            <h3 className="text-lg font-bold text-[var(--fg)] flex items-center gap-2">
                                <span className="w-1 h-6 bg-[#764ba2] rounded-full"></span>
                                Detailed Results
                            </h3>
                            <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
                                {results.map((item, i) => (
                                    <div key={i} className="p-4 bg-[var(--bg)] border border-[var(--border)] rounded-xl hover:border-[#667eea]/50 transition-colors">
                                        <div className="flex items-start justify-between gap-4 mb-2">
                                            <div className="flex items-center gap-2 min-w-0">
                                                <span className="text-xs text-[var(--muted)] font-mono shrink-0">L{item.lineNumber}</span>
                                                <code className="text-sm font-mono text-[var(--fg)] truncate block">{item.line}</code>
                                            </div>
                                            <div className="flex flex-wrap gap-1 shrink-0">
                                                {item.linePatterns && item.linePatterns.map((p, j) => (
                                                    <span
                                                        key={j}
                                                        className="px-2 py-0.5 rounded text-[10px] font-bold text-white whitespace-nowrap"
                                                        style={{ backgroundColor: getCaseColor(p.case) }}
                                                    >
                                                        {p.case}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Special chars on this line */}
                                        {item.lineSpecialChars && item.lineSpecialChars.length > 0 && (
                                            <div className="mt-2 pt-2 border-t border-red-500/20 flex items-center gap-2 flex-wrap">
                                                <span className="text-[10px] text-[#dc2626] font-bold uppercase tracking-wider">Special:</span>
                                                {item.lineSpecialChars.map((sc, j) => (
                                                    <code key={j} className="px-1.5 py-0.5 bg-red-500/10 text-[#dc2626] rounded text-xs font-mono font-bold">
                                                        {sc.char} ×{sc.count}
                                                    </code>
                                                ))}
                                            </div>
                                        )}

                                        {/* Token-level breakdown (if multi-word) */}
                                        {item.tokens.length > 1 && (
                                            <div className="mt-2 pt-2 border-t border-[var(--border)] flex flex-wrap gap-2">
                                                {item.tokens.map((tr, k) => (
                                                    <div key={k} className="flex items-center gap-1">
                                                        <code className="text-xs font-mono text-[var(--muted)]">{tr.token}</code>
                                                        {tr.patterns && tr.patterns.map((p, m) => (
                                                            <span
                                                                key={m}
                                                                className="px-1.5 py-0.5 rounded text-[9px] font-bold text-white"
                                                                style={{ backgroundColor: getCaseColor(p.case), opacity: 0.8 }}
                                                            >
                                                                {p.case}
                                                            </span>
                                                        ))}
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                <div className='mt-12'>
                    <RelatedTools currentToolHref="/text-case-inspector" />
                </div>

                {/* Content Sections */}
                <div className="mt-12 space-y-8">
                    <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
                        <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
                            Text Case Inspector – Free Online Tool to Detect Text Case Patterns
                        </h2>
                        <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
                            Identifying the case pattern of text is important for developers, writers, and content editors. The Text Case Inspector analyzes your text and instantly tells you whether it follows camelCase, PascalCase, snake_case, kebab-case, UPPERCASE, lowercase, Title Case, or other naming conventions.
                        </p>
                        <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
                            Whether you are reviewing code variable names, checking content formatting, or ensuring consistent naming conventions across a project, this tool provides instant, accurate case pattern detection.
                        </p>
                    </section>

                    <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
                        <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
                            Why Use a Text Case Inspector?
                        </h2>
                        <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
                            Consistent text casing is critical in many fields:
                        </p>
                        <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
                            <li><strong>Software Development</strong> – Ensure variable and function names follow project conventions.</li>
                            <li><strong>API Design</strong> – Verify field names use consistent casing (camelCase vs snake_case).</li>
                            <li><strong>Content Writing</strong> – Check headlines for proper Title Case formatting.</li>
                            <li><strong>CSS/HTML</strong> – Validate class names follow kebab-case or other standards.</li>
                            <li><strong>Code Reviews</strong> – Quickly identify naming convention violations.</li>
                        </ul>
                    </section>

                    <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
                        <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">
                            Supported Case Patterns
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {[
                                { title: 'camelCase', example: 'myVariableName', desc: 'Starts lowercase, each new word capitalized. Common in JavaScript and Java.' },
                                { title: 'PascalCase', example: 'MyClassName', desc: 'Every word starts with uppercase. Used for class names and components.' },
                                { title: 'snake_case', example: 'user_first_name', desc: 'Words separated by underscores, all lowercase. Popular in Python and Ruby.' },
                                { title: 'SCREAMING_SNAKE', example: 'MAX_RETRY_COUNT', desc: 'All uppercase with underscores. Used for constants and environment variables.' },
                                { title: 'kebab-case', example: 'background-color', desc: 'Words separated by hyphens, all lowercase. Standard in CSS and URLs.' },
                                { title: 'Title Case', example: 'Hello World Today', desc: 'Each word starts with uppercase. Used in headlines and titles.' },
                                { title: 'Sentence case', example: 'Hello world today', desc: 'Only the first word capitalized. Standard for body text.' },
                                { title: 'dot.case', example: 'com.example.app', desc: 'Words separated by dots. Used in package names and configurations.' },
                                { title: 'COBOL-CASE', example: 'MAX-RETRY-COUNT', desc: 'All uppercase with hyphens. Used in COBOL and some config formats.' }
                            ].map((feature, i) => (
                                <div key={i} className="p-5 bg-[var(--bg)] border border-[var(--border)] rounded-xl hover:border-[#667eea] transition-colors">
                                    <h3 className="font-bold text-[var(--fg)] mb-1 flex items-center gap-2">
                                        <span className="flex items-center justify-center w-6 h-6 rounded-full text-white text-xs shrink-0" style={{ backgroundColor: getCaseColor(feature.title) }}>{i + 1}</span>
                                        {feature.title}
                                    </h3>
                                    <code className="text-xs text-[#667eea] block mb-2 font-mono">{feature.example}</code>
                                    <p className="text-[var(--fg)] text-sm leading-relaxed opacity-80">{feature.desc}</p>
                                </div>
                            ))}
                        </div>
                    </section>

                    <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
                        <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
                            How to Use the Text Case Inspector
                        </h2>
                        <ol className="list-decimal list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
                            <li>Enter or paste your text — one item per line works best.</li>
                            <li>Click "Inspect Case" to analyze all lines.</li>
                            <li>View the detected case pattern for each line and token.</li>
                            <li>Check the summary for case distribution and dominant pattern.</li>
                        </ol>
                        <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
                            The tool processes everything locally in your browser. Your text is never sent to any server.
                        </p>
                    </section>

                    <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
                        <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">
                            Who Should Use the Text Case Inspector?
                        </h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                            {[
                                'Frontend and backend developers',
                                'API designers and architects',
                                'Technical writers and editors',
                                'Content managers and SEO specialists',
                                'QA engineers reviewing code',
                                'Students learning coding conventions'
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
                            Text Case Inspector vs. Manual Checking
                        </h2>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-[var(--bg)]">
                                        <th className="py-4 px-6 text-[var(--fg)] font-bold border-b border-[var(--border)]">Manual Checking</th>
                                        <th className="py-4 px-6 text-[var(--fg)] font-bold border-b border-[var(--border)]">Text Case Inspector</th>
                                    </tr>
                                </thead>
                                <tbody className="text-[var(--fg)]">
                                    <tr className="border-b border-[var(--border)]">
                                        <td className="py-4 px-6">Time-consuming for large lists</td>
                                        <td className="py-4 px-6 font-medium">Instant analysis of all lines</td>
                                    </tr>
                                    <tr className="border-b border-[var(--border)]">
                                        <td className="py-4 px-6">Easy to miss inconsistencies</td>
                                        <td className="py-4 px-6 font-medium">Detects every pattern accurately</td>
                                    </tr>
                                    <tr className="border-b border-[var(--border)]">
                                        <td className="py-4 px-6">No summary or statistics</td>
                                        <td className="py-4 px-6 font-medium font-bold text-green-500">Full distribution and dominant case report</td>
                                    </tr>
                                    <tr>
                                        <td className="py-4 px-6">Subjective interpretation</td>
                                        <td className="py-4 px-6 font-medium">Standardized pattern matching</td>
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

export default TextCaseInspector;
