import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RelatedTools from './RelatedTools';
import { useToolFaqs } from '../hooks/useToolFaqs';

// Shown unless the FAQs are edited in the admin panel (Admin → FAQs).
const DEFAULT_FAQS = [
  { q: 'Does this markdown editor with preview support all Markdown syntax?', a: 'Yes, it supports standard Markdown formatting including headings, lists, links, images, and code blocks.' },
  { q: 'Can I use it for GitHub documentation?', a: 'Yes, this markdown text editor online is perfect for creating GitHub-compatible Markdown files.' },
  { q: 'Is this the best markdown editor online for beginners?', a: 'Yes, it is simple, user-friendly, and designed for both beginners and professionals.' },
  { q: 'Does it require installation?', a: 'No, this markdown editor online works directly in your browser.' }
];

const MarkdownEditor = () => {
  const faqs = useToolFaqs('/markdown-editor', DEFAULT_FAQS);
  const [markdown, setMarkdown] = useState('');
  const [viewMode, setViewMode] = useState('preview'); // 'preview' or 'html'

  useEffect(() => {
    // Set meta tags
    document.title = 'Markdown Editor Online – Real Time Markdown Editor with Live Preview';
    const metaDescription = document.querySelector('meta[name="description"]');
    const description = 'Create, edit, and preview Markdown in real time. Use the best online Markdown editor for blogs, notes, and HTML conversion effortlessly.';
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

  const parseMarkdown = (text) => {
    if (!text) return '';
    let html = text
      .replace(/^### (.*$)/gm, '<h3>$1</h3>')
      .replace(/^## (.*$)/gm, '<h2>$1</h2>')
      .replace(/^# (.*$)/gm, '<h1>$1</h1>')
      .replace(/\*\*\*(.*?)\*\*\*/g, '<strong><em>$1</em></strong>')
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/~~(.*?)~~/g, '<del>$1</del>')
      .replace(/^---$/gm, '<hr />')
      .replace(/^\> (.*$)/gm, '<blockquote class="border-l-4 border-gray-400 pl-4 py-2 italic my-4 bg-gray-100/10 rounded-r">$1</blockquote>')
      .replace(/^\- (.*$)/gm, '<li>$1</li>')
      .replace(/^\* (.*$)/gm, '<li>$1</li>')
      .replace(/^\d+\. (.*$)/gm, '<li>$1</li>')
      .replace(/```([\s\S]*?)```/g, '<pre class="bg-black/80 text-white p-4 rounded-lg my-4 overflow-x-auto font-mono text-sm"><code>$1</code></pre>')
      .replace(/`([^`]+)`/g, '<code class="bg-[var(--accent-soft)] px-1 rounded text-sm font-mono">$1</code>')
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" class="text-blue-500 hover:underline">$1</a>')
      .replace(/\n\n/g, '</p><p>')
      .replace(/\n/g, '<br>');

    html = '<p>' + html + '</p>';
    html = html.replace(/<p>(<h[1-3]>)/g, '$1').replace(/(<\/h[1-3]>)<\/p>/g, '$1');
    html = html.replace(/<p>(<pre)/g, '$1').replace(/(<\/pre>)<\/p>/g, '$1');
    html = html.replace(/<p>(<blockquote)/g, '$1').replace(/(<\/blockquote>)<\/p>/g, '$1');
    html = html.replace(/<p>(<li>)/g, '<ul>$1').replace(/(<\/li>)<\/p>/g, '$1</ul>');
    html = html.replace(/<p>(<hr \/>)/g, '$1').replace(/(<hr \/>)<\/p>/g, '$1');

    return html;
  };

  const insertText = (before, after) => {
    const textarea = document.getElementById('markdownInput');
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = markdown;
    const selected = text.substring(start, end);

    const newText = text.substring(0, start) + before + selected + after + text.substring(end);
    setMarkdown(newText);

    setTimeout(() => {
      textarea.focus();
      textarea.selectionStart = textarea.selectionEnd = start + before.length + selected.length + after.length;
    }, 0);
  };

  const handleCopy = (content) => {
    navigator.clipboard.writeText(content);
  };

  const handleClear = () => {
    setMarkdown('');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      <div className="bg-gradient-to-r from-[#3b82f6] to-[#8b5cf6] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <div className="text-5xl sm:text-6xl mb-4">✍️</div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-3 text-white leading-tight">
          Markdown Editor Online – Real Time Markdown Editor with Live Preview
        </h1>

      </div>

      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl shadow-lg overflow-hidden flex flex-col">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center gap-2 p-3 bg-[var(--card-bg)] border-b border-[var(--border)]">
            <button onClick={() => insertText('**', '**')} className="p-2 bg-[var(--bg)] border border-[var(--border)] rounded hover:bg-[var(--accent-soft)] transition-colors" title="Bold"><strong>B</strong></button>
            <button onClick={() => insertText('*', '*')} className="p-2 bg-[var(--bg)] border border-[var(--border)] rounded hover:bg-[var(--accent-soft)] transition-colors" title="Italic"><em>I</em></button>
            <button onClick={() => insertText('~~', '~~')} className="p-2 bg-[var(--bg)] border border-[var(--border)] rounded hover:bg-[var(--accent-soft)] transition-colors" title="Strikethrough text"><s>S</s></button>
            <div className="w-px h-6 bg-[var(--border)] mx-1"></div>
            <button onClick={() => insertText('# ', '')} className="p-2 bg-[var(--bg)] border border-[var(--border)] rounded hover:bg-[var(--accent-soft)] font-bold transition-colors">H1</button>
            <button onClick={() => insertText('## ', '')} className="p-2 bg-[var(--bg)] border border-[var(--border)] rounded hover:bg-[var(--accent-soft)] font-bold transition-colors">H2</button>
            <button onClick={() => insertText('### ', '')} className="p-2 bg-[var(--bg)] border border-[var(--border)] rounded hover:bg-[var(--accent-soft)] font-bold transition-colors">H3</button>
            <div className="w-px h-6 bg-[var(--border)] mx-1"></div>
            <button onClick={() => insertText('- ', '')} className="p-2 bg-[var(--bg)] border border-[var(--border)] rounded hover:bg-[var(--accent-soft)] transition-colors">• List</button>
            <button onClick={() => insertText('1. ', '')} className="p-2 bg-[var(--bg)] border border-[var(--border)] rounded hover:bg-[var(--accent-soft)] transition-colors">1. List</button>
            <button onClick={() => insertText('> ', '')} className="p-2 bg-[var(--bg)] border border-[var(--border)] rounded hover:bg-[var(--accent-soft)] transition-colors italic">" Quote</button>
            <div className="w-px h-6 bg-[var(--border)] mx-1"></div>
            <button onClick={() => insertText('[', '](url)')} className="p-2 bg-[var(--bg)] border border-[var(--border)] rounded hover:bg-[var(--accent-soft)] transition-colors">🔗 Link</button>
            <button onClick={() => insertText('`', '`')} className="p-2 bg-[var(--bg)] border border-[var(--border)] rounded hover:bg-[var(--accent-soft)] transition-colors font-mono">&lt;/&gt;</button>
            <button onClick={() => insertText('```\n', '\n```')} className="p-2 bg-[var(--bg)] border border-[var(--border)] rounded hover:bg-[var(--accent-soft)] transition-colors">{'[ ]'}</button>
            <button onClick={() => insertText('\n---\n', '')} className="p-2 bg-[var(--bg)] border border-[var(--border)] rounded hover:bg-[var(--accent-soft)] transition-colors">― Line</button>
            <div className="flex-1"></div>
            <button onClick={() => setViewMode('preview')} className={`px-4 py-2 rounded-l-lg font-bold text-sm ${viewMode === 'preview' ? 'bg-[#3b82f6] text-white' : 'bg-[var(--bg)] border border-[var(--border)] text-[var(--fg)]'}`}>Preview</button>
            <button onClick={() => setViewMode('html')} className={`px-4 py-2 rounded-r-lg font-bold text-sm ${viewMode === 'html' ? 'bg-[#3b82f6] text-white' : 'bg-[var(--bg)] border border-[var(--border)] text-[var(--fg)]'}`}>HTML</button>
            <button onClick={() => handleCopy(markdown)} className="ml-2 px-4 py-2 bg-[var(--accent-soft)] border border-[var(--border)] rounded-lg text-sm font-bold hover:bg-[var(--accent)] hover:text-white transition-all">Copy MD</button>
            <button onClick={handleClear} className="px-4 py-2 bg-red-500/10 border border-red-500/30 rounded-lg text-sm font-bold text-red-500 hover:bg-red-500 hover:text-white transition-all">Clear</button>
          </div>

          {/* Editor & Preview Area */}
          <div className="grid grid-cols-1 lg:grid-cols-2 min-h-[600px]">
            {/* Input Area */}
            <div className="flex flex-col border-r border-[var(--border)]">
              <div className="px-4 py-2 bg-[var(--bg)] border-b border-[var(--border)] text-xs font-bold uppercase tracking-widest opacity-60">Markdown Input</div>
              <textarea
                id="markdownInput"
                value={markdown}
                onChange={(e) => setMarkdown(e.target.value)}
                placeholder="Type your markdown here...
# This is a Heading
## This is a Subheading
**Bold text** and *italic text*
- List item 1
- List item 2
[Link](https://google.com)"
                className="flex-1 p-6 bg-transparent text-[var(--fg)] font-mono text-sm resize-none focus:outline-none leading-relaxed"
              />
            </div>

            {/* Preview Area */}
            <div className="flex flex-col bg-[var(--bg)]/30">
              <div className="px-4 py-2 bg-[var(--bg)] border-b border-[var(--border)] text-xs font-bold uppercase tracking-widest opacity-60">
                {viewMode === 'preview' ? 'Live Preview' : 'HTML Output'}
              </div>
              {viewMode === 'preview' ? (
                <div
                  className="flex-1 p-8 overflow-y-auto prose prose-indigo max-w-none text-[var(--fg)]"
                  dangerouslySetInnerHTML={{ __html: parseMarkdown(markdown) }}
                />
              ) : (
                <div className="flex-1 p-6 font-mono text-sm overflow-y-auto bg-black/5 dark:bg-white/5 text-[var(--fg)] select-all whitespace-pre-wrap">
                  {parseMarkdown(markdown)}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Information Content Section */}
        <div className="mt-16 space-y-12 text-left">
          {/* What Is Markdown? */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-6 border-b-4 border-[#3b82f6] pb-2 inline-block">What Is Markdown?</h2>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed mb-6">
              Markdown is a lightweight markup language used to format text using simple syntax. It is widely used for:
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              {[
                'GitHub README files',
                'Technical documentation',
                'Blog writing',
                'Notes and knowledge bases',
                'Static website content'
              ].map((item, i) => (
                <li key={i} className="flex items-center gap-3 p-3 bg-[var(--bg)] rounded-xl border border-[var(--border)] font-medium">
                  <span className="text-[#3b82f6] text-xl">✓</span> {item}
                </li>
              ))}
            </ul>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed">
              Markdown allows you to format headings, lists, links, images, and code blocks easily, making it a preferred choice for structured content creation.
            </p>
          </section>

          {/* What Is the Markdown Editor Tool? */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-6 border-b-4 border-[#8b5cf6] pb-2 inline-block">What Is the Markdown Editor Tool?</h2>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed mb-6">
              A <strong>Markdown Editor Online</strong> is a browser-based markdown text editor online that allows you to write, edit, and preview formatted content instantly. This markdown editor with preview functionality eliminates the need for extra software and provides a seamless writing experience.
            </p>
            <h4 className="font-bold text-[var(--fg)] mb-4 uppercase text-sm tracking-widest text-[#8b5cf6]">With a real time markdown editor, you can:</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              {[
                'Write Markdown syntax',
                'See live formatted output instantly',
                'Edit and structure content efficiently',
                'Copy formatted output',
                'Convert Markdown to HTML using a markdown to HTML editor',
                'Create clean, professional documents'
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 p-4 bg-[var(--bg)] rounded-xl border border-[var(--border)]">
                  <span className="w-2 h-2 rounded-full bg-[#8b5cf6]"></span>
                  <span className="font-medium">{item}</span>
                </div>
              ))}
            </div>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed">
              This online markdown editor is designed to simplify formatting while improving productivity.
            </p>
          </section>

          {/* Why Use an Online Markdown Editor? */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-6 border-b-4 border-[#3b82f6] pb-2 inline-block">Why Use an Online Markdown Editor?</h2>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed mb-6">
              Using the best markdown editor online helps you:
            </p>
            <div className="space-y-4 mb-6">
              {[
                { t: 'Save time with instant preview', d: 'See exactly how your document looks as you type.' },
                { t: 'Avoid formatting errors', d: 'Immediate feedback helps catch broken links or syntax mistakes.' },
                { t: 'Improve structured writing workflow', d: 'Organize your thoughts with H1, H2, and list elements effortlessly.' },
                { t: 'Convert Markdown easily', d: 'Fast conversion with a markdown preview editor built-in.' },
                { t: 'Access from any device', d: 'No installation required, work from anywhere in your browser.' }
              ].map((benefit, i) => (
                <div key={i} className="flex gap-4 p-4 bg-[var(--bg)] rounded-xl border border-[var(--border)]">
                  <span className="bg-[#3b82f6] text-white w-8 h-8 rounded-full flex items-center justify-center font-bold flex-shrink-0">{i + 1}</span>
                  <div>
                    <h5 className="font-bold mb-1">{benefit.t}</h5>
                    <p className="opacity-70 text-sm leading-relaxed">{benefit.d}</p>
                  </div>
                </div>
              ))}
            </div>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed">
              Instead of switching between multiple tools, a markdown editor online allows you to write and preview content in one place.
            </p>
          </section>

          {/* How to Use */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-6 border-b-4 border-[#8b5cf6] pb-2 inline-block">How to Use the Markdown Editor Online?</h2>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed mb-6">
              Using this markdown text editor online is simple:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                'Start typing your Markdown content',
                'Use standard Markdown syntax for formatting',
                'View live preview in real time',
                'Copy or download your formatted content'
              ].map((step, i) => (
                <div key={i} className="flex items-center gap-4 p-5 bg-[var(--bg)] rounded-2xl border border-[var(--border)]">
                  <div className="w-10 h-10 rounded-full bg-[#8b5cf6]/10 text-[#8b5cf6] flex items-center justify-center font-bold text-xl">{i + 1}</div>
                  <p className="font-medium">{step}</p>
                </div>
              ))}
            </div>
            <p className="mt-6 text-[var(--fg)] opacity-80 text-lg leading-relaxed">
              The real time markdown editor updates automatically as you type, ensuring accuracy and efficiency.
            </p>
          </section>

          {/* Key Features */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-8 border-b-4 border-[#3b82f6] pb-2 inline-block">Key Features of This Markdown Editor with Preview</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { t: '1. Live Preview', d: 'See formatted output instantly while typing. Real time markdown editor functionality.' },
                { t: '2. Syntax Highlighting', d: 'Clear visual formatting for headings, lists, and code blocks. Better readability and structure.' },
                { t: '3. Code Block Support', d: 'Supports inline code formatting and multi-line code blocks. Ideal for developers.' },
                { t: '4. Markdown to HTML Support', d: 'Convert Markdown into clean HTML output. Useful for website publishing and blogging.' },
                { t: '5. Fast and Browser-Based', d: 'No installation required. Accessible from any device. Works as a fully functional online markdown editor.' }
              ].map((feature, i) => (
                <div key={i} className="p-6 bg-gradient-to-br from-[var(--bg)] to-[var(--card-bg)] border border-[var(--border)] rounded-2xl shadow-sm hover:translate-y-[-4px] transition-all">
                  <h5 className="font-bold mb-3 text-[#3b82f6] text-lg">{feature.t}</h5>
                  <p className="text-sm opacity-70 leading-relaxed font-medium">{feature.d}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Who Should Use */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-6 border-b-4 border-[#8b5cf6] pb-2 inline-block">Who Should Use This Online Markdown Editor?</h2>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed mb-6">
              This markdown editor online is ideal for:
            </p>
            <div className="flex flex-wrap gap-4 mb-4">
              {['Developers', 'Technical writers', 'Bloggers', 'Students', 'Content creators', 'Open-source contributors'].map((user, i) => (
                <span key={i} className="px-6 py-3 bg-[var(--bg)] border border-[var(--border)] rounded-full font-bold text-[#8b5cf6] shadow-sm">
                  {user}
                </span>
              ))}
            </div>
            <p className="text-[var(--fg)] opacity-80 text-lg leading-relaxed">
              It simplifies documentation, improves workflow, and ensures consistent formatting.
            </p>
          </section>

          {/* Common Use Cases */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-6 border-b-4 border-[#3b82f6] pb-2 inline-block">Common Use Cases of a Markdown Preview Editor</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
              {[
                'Writing GitHub README files',
                'Creating technical documentation',
                'Formatting SEO blog posts',
                'Drafting project notes',
                'Preparing structured web content',
                'Converting Markdown using a markdown to HTML editor'
              ].map((useCase, i) => (
                <div key={i} className="flex items-center gap-3 text-lg font-medium opacity-90 border-b border-[var(--border)] pb-2">
                  <span className="text-[#3b82f6]">➤</span> {useCase}
                </div>
              ))}
            </div>
            <p className="mt-8 text-[var(--fg)] opacity-80 text-lg leading-relaxed">
              This markdown editor with preview ensures content remains clean, readable, and structured.
            </p>
          </section>

          {/* Comparison Table */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg overflow-hidden">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-8 border-b-4 border-[#8b5cf6] pb-2 inline-block">Markdown Editor vs Traditional Text Editors</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[var(--bg)]">
                    <th className="p-4 border border-[var(--border)] font-bold text-[#8b5cf6] text-xl">Traditional Editor</th>
                    <th className="p-4 border border-[var(--border)] font-bold text-[#3b82f6] text-xl">Markdown Editor Online</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="p-4 border border-[var(--border)] opacity-80 text-lg">No live preview</td>
                    <td className="p-4 border border-[var(--border)] font-semibold text-lg">Real-time preview</td>
                  </tr>
                  <tr className="bg-[var(--bg)]/50">
                    <td className="p-4 border border-[var(--border)] opacity-80 text-lg">Manual formatting</td>
                    <td className="p-4 border border-[var(--border)] font-semibold text-lg">Simple Markdown syntax</td>
                  </tr>
                  <tr>
                    <td className="p-4 border border-[var(--border)] opacity-80 text-lg">Higher risk of formatting errors</td>
                    <td className="p-4 border border-[var(--border)] font-semibold text-lg">Clean structured output</td>
                  </tr>
                  <tr className="bg-[var(--bg)]/50">
                    <td className="p-4 border border-[var(--border)] opacity-80 text-lg">Limited documentation support</td>
                    <td className="p-4 border border-[var(--border)] font-semibold text-lg">Optimized for documentation and publishing</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="mt-6 text-[var(--fg)] opacity-80 text-lg leading-relaxed font-medium text-center">
              Using the best markdown editor online improves productivity and reduces formatting mistakes.
            </p>
          </section>

          {/* Benefits */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-6 border-b-4 border-[#3b82f6] pb-2 inline-block">Benefits of Using the Best Markdown Editor Online</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                'Improves writing efficiency',
                'Ensures clean and structured formatting',
                'Reduces human errors',
                'Works across devices',
                'Free and easy to use',
                'Supports markdown preview editor functionality',
                'Built-in markdown to HTML editor capability'
              ].map((benefit, i) => (
                <div key={i} className="flex items-center gap-3 p-4 bg-[var(--bg)] rounded-xl border border-[var(--border)]">
                  <div className="w-8 h-8 rounded-full bg-[#3b82f6]/20 flex items-center justify-center text-[#3b82f6]">★</div>
                  <span className="font-semibold">{benefit}</span>
                </div>
              ))}
            </div>
            <p className="mt-8 text-[var(--fg)] opacity-80 text-lg leading-relaxed">
              It is a powerful solution for anyone working with structured text and web content.
            </p>
          </section>

          {/* FAQ */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-8 border-b-4 border-[#8b5cf6] pb-2 inline-block">Frequently Asked Questions (FAQs)</h2>
            <div className="space-y-6">
              {faqs.map((item, i) => (
                <div key={i} className="bg-[var(--bg)] rounded-2xl p-6 border border-[var(--border)] shadow-sm">
                  <h4 className="font-bold text-lg text-[#8b5cf6] mb-2">{item.q}</h4>
                  <p className="opacity-80 leading-relaxed text-lg">{item.a}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Conclusion */}
          <section className="bg-gradient-to-br from-[#3b82f6]/10 to-[#8b5cf6]/10 border border-[var(--border)] rounded-2xl p-8 sm:p-10 shadow-lg text-center">
            <h2 className="text-3xl font-bold text-[var(--fg)] mb-4">Conclusion</h2>
            <p className="text-[var(--fg)] opacity-90 text-xl leading-relaxed max-w-4xl mx-auto">
              <strong>Markdown Editor Online</strong> is a simple, fast, and efficient real time markdown editor designed for modern content creation. Whether you need a markdown preview editor for documentation or a markdown to HTML editor for publishing, this tool provides everything in one place. If you are looking for the best markdown editor online that is free, browser-based, and easy to use, this tool is the perfect solution for structured and professional writing.
            </p>
          </section>
        </div>

        <div className="mt-16">
          <RelatedTools currentToolHref="/markdown-editor" />
        </div>
      </div>

      <footer className="text-center py-12 text-[var(--muted)] text-sm border-t border-[var(--border)] mt-auto">
        <p className="mb-4">
          <Link to="/" className="text-[#3b82f6] font-bold hover:underline">
            ← Back to ToolKit Pro
          </Link>
        </p>
        <p>© {new Date().getFullYear()} ToolKit Pro - Your Professional Web Utilities Hub</p>
      </footer>
    </div>
  );
};

export default MarkdownEditor;
