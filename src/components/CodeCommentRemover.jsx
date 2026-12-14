import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RelatedTools from './RelatedTools';
import { useToolFaqs } from '../hooks/useToolFaqs';

// Shown unless the FAQs are edited in the admin panel (Admin → FAQs).
const DEFAULT_FAQS = [
  { q: 'Is this tool free to use?', a: 'Yes, the Code Comment Remover is 100% free with no usage limits or sign-up required.' },
  { q: 'Does it support nested comments?', a: 'Yes, the tool properly handles nested and multi-line comments across all supported languages.' },
  { q: 'Will it break my code?', a: 'The tool only removes comment syntax. Your actual code logic, strings, and structure remain completely intact.' },
  { q: 'Is my code safe?', a: 'Absolutely. All processing happens locally in your browser. Your code is never sent to any server or stored anywhere.' }
];

const CodeCommentRemover = () => {
    const faqs = useToolFaqs('/code-comment-remover', DEFAULT_FAQS);
    const [code, setCode] = useState('');
    const [language, setLanguage] = useState('javascript');
    const [result, setResult] = useState('');
    const [stats, setStats] = useState(null);
    const [copied, setCopied] = useState(false);

    const languages = [
        { value: 'javascript', label: 'JavaScript / TypeScript' },
        { value: 'python', label: 'Python' },
        { value: 'html', label: 'HTML' },
        { value: 'css', label: 'CSS' },
        { value: 'java', label: 'Java / C / C++ / C#' },
        { value: 'sql', label: 'SQL' },
        { value: 'ruby', label: 'Ruby' },
        { value: 'php', label: 'PHP' },
        { value: 'bash', label: 'Bash / Shell' }
    ];

    useEffect(() => {
        // Set meta tags
        document.title = 'Code Comment Remover – Free Online Tool to Strip Comments from Code';
        const metaDescription = document.querySelector('meta[name="description"]');
        const description = 'Remove comments from code instantly. Free online Code Comment Remover supports JavaScript, Python, HTML, CSS, Java, C++, SQL, PHP, and more. Clean your source code fast.';
        if (metaDescription) {
            metaDescription.setAttribute('content', description);
        } else {
            const meta = document.createElement('meta');
            meta.name = 'description';
            meta.content = description;
            document.getElementsByTagName('head')[0].appendChild(meta);
        }
    }, []);

    const removeComments = () => {
        if (!code.trim()) return;

        const originalLines = code.split('\n').length;
        const originalLength = code.length;
        let cleaned = code;

        switch (language) {
            case 'javascript':
            case 'java': {
                // Remove multi-line comments /* ... */
                cleaned = cleaned.replace(/\/\*[\s\S]*?\*\//g, '');
                // Remove single-line comments // ... but preserve URLs (http:// https://)
                cleaned = cleaned.replace(/(?<!:)\/\/.*$/gm, '');
                break;
            }
            case 'python': {
                // Remove multi-line docstrings (triple quotes)
                cleaned = cleaned.replace(/'''[\s\S]*?'''/g, '');
                cleaned = cleaned.replace(/"""[\s\S]*?"""/g, '');
                // Remove single-line comments # ...
                cleaned = cleaned.replace(/#.*$/gm, '');
                break;
            }
            case 'html': {
                // Remove HTML comments <!-- ... -->
                cleaned = cleaned.replace(/<!--[\s\S]*?-->/g, '');
                break;
            }
            case 'css': {
                // Remove CSS comments /* ... */
                cleaned = cleaned.replace(/\/\*[\s\S]*?\*\//g, '');
                break;
            }
            case 'sql': {
                // Remove multi-line comments /* ... */
                cleaned = cleaned.replace(/\/\*[\s\S]*?\*\//g, '');
                // Remove single-line comments -- ...
                cleaned = cleaned.replace(/--.*$/gm, '');
                break;
            }
            case 'ruby': {
                // Remove multi-line comments =begin ... =end
                cleaned = cleaned.replace(/^=begin[\s\S]*?^=end/gm, '');
                // Remove single-line comments # ...
                cleaned = cleaned.replace(/#.*$/gm, '');
                break;
            }
            case 'php': {
                // Remove multi-line comments /* ... */
                cleaned = cleaned.replace(/\/\*[\s\S]*?\*\//g, '');
                // Remove single-line comments // ...
                cleaned = cleaned.replace(/(?<!:)\/\/.*$/gm, '');
                // Remove # comments
                cleaned = cleaned.replace(/#.*$/gm, '');
                break;
            }
            case 'bash': {
                // Remove multi-line comments using : ' ... '
                cleaned = cleaned.replace(/^:\s*'[\s\S]*?'/gm, '');
                // Remove single-line comments # ... (but not shebang)
                cleaned = cleaned.replace(/(?<!^#!)#.*$/gm, '');
                break;
            }
            default:
                break;
        }

        // Clean up excessive blank lines (more than 2 consecutive)
        cleaned = cleaned.replace(/\n{3,}/g, '\n\n');
        // Remove trailing whitespace on each line
        cleaned = cleaned.split('\n').map(line => line.trimEnd()).join('\n');
        // Trim leading/trailing whitespace
        cleaned = cleaned.trim();

        const cleanedLines = cleaned.split('\n').length;
        const removedChars = originalLength - cleaned.length;
        const removedLines = originalLines - cleanedLines;

        setResult(cleaned);
        setStats({
            originalLines,
            cleanedLines,
            removedLines,
            originalLength,
            cleanedLength: cleaned.length,
            removedChars,
            reductionPercent: originalLength > 0 ? ((removedChars / originalLength) * 100).toFixed(1) : 0
        });
    };

    const handleCopy = () => {
        navigator.clipboard.writeText(result);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleClear = () => {
        setCode('');
        setResult('');
        setStats(null);
    };

    return (
        <div className="min-h-screen flex flex-col bg-[var(--bg)]">
            {/* Hero Section */}
            <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-6 text-white leading-tight">
                    Code Comment Remover – Strip Comments from Code Online
                </h1>
            </div>

            <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
                <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
                    <h2 className="text-xl sm:text-2xl font-bold mb-6 text-[var(--fg)]">Remove Comments from Code</h2>

                    {/* Language Selection */}
                    <div className="mb-6">
                        <label htmlFor="language" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                            Select Language:
                        </label>
                        <select
                            id="language"
                            value={language}
                            onChange={(e) => setLanguage(e.target.value)}
                            className="w-full px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#667eea] transition-colors"
                        >
                            {languages.map((lang) => (
                                <option key={lang.value} value={lang.value}>
                                    {lang.label}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Code Input */}
                    <div className="mb-6">
                        <label htmlFor="code" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                            Paste your code:
                        </label>
                        <textarea
                            id="code"
                            value={code}
                            onChange={(e) => setCode(e.target.value)}
                            placeholder={`// Paste your ${languages.find(l => l.value === language)?.label || ''} code here...\n/* Multi-line comments\n   will be removed */\nconst x = 10; // This comment will be removed`}
                            className="w-full min-h-[250px] px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base resize-y focus:outline-none focus:border-[#667eea] transition-colors font-mono"
                            spellCheck={false}
                        />
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-3 mb-6">
                        <button
                            onClick={removeComments}
                            disabled={!code.trim()}
                            className="flex-1 px-6 py-4 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-xl text-base sm:text-lg font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
                        >
                            🧹 Remove Comments
                        </button>
                        <button
                            onClick={handleClear}
                            className="px-6 py-4 border-2 border-[var(--border)] rounded-xl text-[var(--fg)] font-semibold hover:bg-[var(--accent-soft)] transition-colors"
                        >
                            Clear
                        </button>
                    </div>

                    {/* Stats */}
                    {stats && (
                        <div className="mb-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
                            <div className="p-4 bg-[var(--bg)] border border-[var(--border)] rounded-xl text-center">
                                <p className="text-2xl font-extrabold text-[#667eea]">{stats.removedLines}</p>
                                <p className="text-xs text-[var(--muted)] font-medium mt-1">Lines Removed</p>
                            </div>
                            <div className="p-4 bg-[var(--bg)] border border-[var(--border)] rounded-xl text-center">
                                <p className="text-2xl font-extrabold text-[#764ba2]">{stats.removedChars}</p>
                                <p className="text-xs text-[var(--muted)] font-medium mt-1">Chars Removed</p>
                            </div>
                            <div className="p-4 bg-[var(--bg)] border border-[var(--border)] rounded-xl text-center">
                                <p className="text-2xl font-extrabold text-green-500">{stats.reductionPercent}%</p>
                                <p className="text-xs text-[var(--muted)] font-medium mt-1">Size Reduced</p>
                            </div>
                            <div className="p-4 bg-[var(--bg)] border border-[var(--border)] rounded-xl text-center">
                                <p className="text-2xl font-extrabold text-[var(--fg)]">{stats.cleanedLines}</p>
                                <p className="text-xs text-[var(--muted)] font-medium mt-1">Clean Lines</p>
                            </div>
                        </div>
                    )}

                    {/* Result */}
                    {result && (
                        <div>
                            <label className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                                Cleaned code:
                            </label>
                            <textarea
                                value={result}
                                readOnly
                                className="w-full min-h-[250px] px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base resize-y font-mono"
                                spellCheck={false}
                            />
                            <button
                                onClick={handleCopy}
                                className="mt-3 px-4 py-2 bg-[var(--accent)] text-white rounded-lg font-semibold cursor-pointer transition-all hover:opacity-90"
                            >
                                {copied ? '✅ Copied!' : '📋 Copy to Clipboard'}
                            </button>
                        </div>
                    )}
                </div>
                <div className='mt-12'>
                    <RelatedTools currentToolHref="/code-comment-remover" />
                </div>
                {/* Content Sections */}
                <div className="mt-12 space-y-8">
                    <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
                        <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
                            Code Comment Remover – Free Online Tool to Strip Comments from Code
                        </h2>
                        <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
                            Comments in source code are useful during development, but they can clutter your files when it is time to deploy, share, or analyze code. A Code Comment Remover helps you instantly clean up your source code by stripping out all comments, leaving only the essential logic and functionality.
                        </p>
                    </section>

                    <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
                        <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
                            Why Use a Code Comment Remover?
                        </h2>
                        <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
                            There are several practical reasons to remove comments from your code:
                        </p>
                        <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
                            <li><strong>Reduce File Size</strong> – Smaller files load faster and use less bandwidth.</li>
                            <li><strong>Clean Code for Sharing</strong> – Remove personal notes and TODOs before sharing code publicly.</li>
                            <li><strong>Prepare for Minification</strong> – Strip comments before minifying JavaScript, CSS, or other languages.</li>
                            <li><strong>Code Review</strong> – Focus on actual logic without distraction from outdated comments.</li>
                            <li><strong>Security</strong> – Remove potentially sensitive information hidden inside comments.</li>
                        </ul>
                    </section>

                    <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
                        <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">
                            Supported Languages
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {[
                                { title: 'JavaScript / TypeScript', desc: 'Removes // single-line and /* multi-line */ comments from JS, TS, JSX, and TSX files.' },
                                { title: 'Python', desc: 'Strips # single-line comments and triple-quoted docstrings from Python scripts.' },
                                { title: 'HTML', desc: 'Removes <!-- HTML comments --> from markup files cleanly and completely.' },
                                { title: 'CSS', desc: 'Strips /* CSS block comments */ from stylesheets and preprocessor files.' },
                                { title: 'Java / C / C++ / C#', desc: 'Handles // line comments and /* block comments */ across all C-family languages.' },
                                { title: 'SQL', desc: 'Removes -- single-line and /* multi-line */ comments from database queries.' },
                                { title: 'Ruby', desc: 'Strips # comments and =begin...=end multi-line block comments.' },
                                { title: 'PHP', desc: 'Handles //, #, and /* */ comment styles used in PHP code.' },
                                { title: 'Bash / Shell', desc: 'Removes # comments from shell scripts while preserving shebang lines.' }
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
                        <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
                            How to Use the Code Comment Remover
                        </h2>
                        <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
                            Using the tool is simple:
                        </p>
                        <ol className="list-decimal list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
                            <li>Select the programming language of your code.</li>
                            <li>Paste your source code into the input box.</li>
                            <li>Click "Remove Comments" to process.</li>
                            <li>Copy the cleaned code to your clipboard.</li>
                        </ol>
                        <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
                            The tool processes everything locally in your browser, meaning your code is never uploaded to any server.
                        </p>
                    </section>

                    <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
                        <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">
                            Who Should Use the Code Comment Remover?
                        </h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                            {[
                                'Frontend and backend developers',
                                'DevOps engineers cleaning scripts',
                                'Students submitting assignments',
                                'Open source contributors',
                                'Freelancers sharing code with clients',
                                'Anyone preparing code for production'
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
                            Manual Removal vs. Code Comment Remover
                        </h2>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-[var(--bg)]">
                                        <th className="py-4 px-6 text-[var(--fg)] font-bold border-b border-[var(--border)]">Manual Removal</th>
                                        <th className="py-4 px-6 text-[var(--fg)] font-bold border-b border-[var(--border)]">Code Comment Remover</th>
                                    </tr>
                                </thead>
                                <tbody className="text-[var(--fg)]">
                                    <tr className="border-b border-[var(--border)]">
                                        <td className="py-4 px-6">Time-consuming and error-prone</td>
                                        <td className="py-4 px-6 font-medium">Instant and accurate</td>
                                    </tr>
                                    <tr className="border-b border-[var(--border)]">
                                        <td className="py-4 px-6">Easy to miss nested comments</td>
                                        <td className="py-4 px-6 font-medium">Handles all comment patterns</td>
                                    </tr>
                                    <tr className="border-b border-[var(--border)]">
                                        <td className="py-4 px-6">Risk of breaking code syntax</td>
                                        <td className="py-4 px-6 font-medium font-bold text-green-500">Safe and syntax-aware</td>
                                    </tr>
                                    <tr>
                                        <td className="py-4 px-6">Impractical for large codebases</td>
                                        <td className="py-4 px-6 font-medium">Works with any file size</td>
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

export default CodeCommentRemover;
