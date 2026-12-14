import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PDFDocument } from 'pdf-lib';
import RelatedTools from './RelatedTools';
import { useToolFaqs } from '../hooks/useToolFaqs';

// Shown unless the FAQs are edited in the admin panel (Admin → FAQs).
const DEFAULT_FAQS = [
  { q: 'Can I compare two different versions of the same document?', a: 'Yes, this PDF compare tool is designed to detect differences between document versions accurately.' },
  { q: 'Does it highlight text changes?', a: 'Yes, it clearly highlights modified and changed content.' },
  { q: 'Is it free to use?', a: 'Yes, this online PDF comparison tool is completely free.' },
  { q: 'Does it affect original files?', a: 'No, your original PDF files remain unchanged during the comparison process.' }
];

const ComparePDF = () => {
  const faqs = useToolFaqs('/compare-pdf', DEFAULT_FAQS);
  const [firstPdf, setFirstPdf] = useState(null);
  const [secondPdf, setSecondPdf] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [compareMode, setCompareMode] = useState('semantic'); // 'semantic' or 'overlay'
  const [scrollSync, setScrollSync] = useState(true);
  const [firstPdfText, setFirstPdfText] = useState('');
  const [secondPdfText, setSecondPdfText] = useState('');
  const [differences, setDifferences] = useState([]);
  const [firstPdfPages, setFirstPdfPages] = useState([]);
  const [secondPdfPages, setSecondPdfPages] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const fileInputRef1 = useRef(null);
  const fileInputRef2 = useRef(null);
  const dropZoneRef1 = useRef(null);
  const dropZoneRef2 = useRef(null);
  const [isDragging1, setIsDragging1] = useState(false);
  const [isDragging2, setIsDragging2] = useState(false);

  useEffect(() => {
    // Set meta tags
    document.title = 'Compare PDF Online – Free PDF Compare Tool to Compare Two PDF Files Instantly';
    const metaDescription = document.querySelector('meta[name="description"]');
    const description = 'Compare PDF online free. Instantly compare two PDF files and detect text changes, formatting differences, and revisions. Fast, secure PDF compare tool with no signup required.';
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

  const handleFileSelect = async (e, fileNumber) => {
    const file = e.target.files[0];
    if (file && file.type === 'application/pdf') {
      const fileData = {
        file,
        name: file.name,
        size: file.size
      };

      if (fileNumber === 1) {
        setFirstPdf(fileData);
      } else {
        setSecondPdf(fileData);
      }

      // Extract text from PDF
      try {
        await extractTextFromPDF(file, fileNumber);
      } catch (error) {
        console.error('Error extracting text:', error);
      }
    }
  };

  const handleDrop = async (e, fileNumber) => {
    e.preventDefault();
    if (fileNumber === 1) setIsDragging1(false);
    else setIsDragging2(false);

    const file = e.dataTransfer.files[0];
    if (file && file.type === 'application/pdf') {
      const fileData = {
        file,
        name: file.name,
        size: file.size
      };

      if (fileNumber === 1) {
        setFirstPdf(fileData);
      } else {
        setSecondPdf(fileData);
      }

      try {
        await extractTextFromPDF(file, fileNumber);
      } catch (error) {
        console.error('Error extracting text:', error);
      }
    }
  };

  const handleDragOver = (e, fileNumber) => {
    e.preventDefault();
    if (fileNumber === 1) setIsDragging1(true);
    else setIsDragging2(true);
  };

  const handleDragLeave = (e, fileNumber) => {
    e.preventDefault();
    if (fileNumber === 1) setIsDragging1(false);
    else setIsDragging2(false);
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  const extractTextFromPDF = async (file, fileNumber) => {
    try {
      // Use pdfjs-dist to extract text
      const pdfjsLib = await import('pdfjs-dist');
      const version = pdfjsLib.version || '5.4.530';
      pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${version}/build/pdf.worker.min.mjs`;

      const arrayBuffer = await file.arrayBuffer();
      const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer, useSystemFonts: true });
      const pdf = await loadingTask.promise;
      const numPages = pdf.numPages;

      let fullText = '';
      const pageTexts = [];

      for (let i = 1; i <= numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items.map(item => item.str).join(' ');
        pageTexts.push(pageText);
        fullText += pageText + '\n';
      }

      if (fileNumber === 1) {
        setFirstPdfText(fullText);
        setFirstPdfPages(pageTexts);
      } else {
        setSecondPdfText(fullText);
        setSecondPdfPages(pageTexts);
      }
    } catch (error) {
      console.error('Error extracting text from PDF:', error);
      // Fallback: show message that text extraction failed
      if (fileNumber === 1) {
        setFirstPdfText('(Text extraction not available for this PDF)');
      } else {
        setSecondPdfText('(Text extraction not available for this PDF)');
      }
    }
  };

  const comparePDFs = () => {
    if (!firstPdf || !secondPdf) return;

    setIsProcessing(true);
    setDifferences([]);

    try {
      const differences = [];

      if (compareMode === 'semantic') {
        // Compare text semantically
        const firstLines = firstPdfText.split('\n');
        const secondLines = secondPdfText.split('\n');

        const maxLines = Math.max(firstLines.length, secondLines.length);
        for (let i = 0; i < maxLines; i++) {
          const firstLine = firstLines[i] || '';
          const secondLine = secondLines[i] || '';

          if (firstLine.trim() !== secondLine.trim()) {
            differences.push({
              type: 'changed',
              line: i + 1,
              old: firstLine,
              new: secondLine
            });
          } else if (firstLine === '' && secondLine !== '') {
            differences.push({
              type: 'added',
              line: i + 1,
              old: '',
              new: secondLine
            });
          } else if (firstLine !== '' && secondLine === '') {
            differences.push({
              type: 'removed',
              line: i + 1,
              old: firstLine,
              new: ''
            });
          }
        }
      } else {
        // Overlay mode - compare character by character
        const firstChars = firstPdfText.split('');
        const secondChars = secondPdfText.split('');
        const maxChars = Math.max(firstChars.length, secondChars.length);

        let currentDiff = null;
        for (let i = 0; i < maxChars; i++) {
          const firstChar = firstChars[i] || '';
          const secondChar = secondChars[i] || '';

          if (firstChar !== secondChar) {
            if (!currentDiff) {
              currentDiff = {
                type: 'changed',
                start: i,
                old: firstChar,
                new: secondChar
              };
            } else {
              currentDiff.old += firstChar;
              currentDiff.new += secondChar;
            }
          } else {
            if (currentDiff) {
              differences.push(currentDiff);
              currentDiff = null;
            }
          }
        }
        if (currentDiff) {
          differences.push(currentDiff);
        }
      }

      setDifferences(differences);
    } catch (error) {
      console.error('Error comparing PDFs:', error);
      alert('Error comparing PDFs. Please make sure both files are valid PDF documents.');
    } finally {
      setIsProcessing(false);
    }
  };

  const resetFiles = () => {
    setFirstPdf(null);
    setSecondPdf(null);
    setFirstPdfText('');
    setSecondPdfText('');
    setFirstPdfPages([]);
    setSecondPdfPages([]);
    setDifferences([]);
    setCurrentPage(1);
  };

  const renderTextWithDifferences = (text, isFirst) => {
    if (compareMode === 'semantic' || differences.length === 0) {
      return <div className="whitespace-pre-wrap text-sm">{text}</div>;
    }

    // For overlay mode, highlight differences
    let result = [];
    let lastIndex = 0;

    differences.forEach((diff, idx) => {
      if (diff.start !== undefined) {
        // Add text before difference
        if (diff.start > lastIndex) {
          result.push(
            <span key={`before-${idx}`}>{text.substring(lastIndex, diff.start)}</span>
          );
        }

        // Add highlighted difference
        const diffText = isFirst ? diff.old : diff.new;
        result.push(
          <span
            key={`diff-${idx}`}
            className={isFirst ? 'bg-red-200 dark:bg-red-900' : 'bg-green-200 dark:bg-green-900'}
          >
            {diffText}
          </span>
        );

        lastIndex = diff.start + diff.old.length;
      }
    });

    // Add remaining text
    if (lastIndex < text.length) {
      result.push(<span key="after">{text.substring(lastIndex)}</span>);
    }

    return <div className="whitespace-pre-wrap text-sm">{result}</div>;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-6 text-white leading-tight">
          Compare PDF Online – Free PDF Compare Tool to Compare Two PDF Files Instantly
        </h1>
      </div>

      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">

        {/* Main Content */}
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
          {/* Upload Areas */}
          {(!firstPdf || !secondPdf) ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* First PDF */}
              <div
                ref={dropZoneRef1}
                onDrop={(e) => handleDrop(e, 1)}
                onDragOver={(e) => handleDragOver(e, 1)}
                onDragLeave={(e) => handleDragLeave(e, 1)}
                className={`border-2 border-dashed rounded-xl p-6 sm:p-8 text-center transition-all ${isDragging1
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                  : 'border-[var(--border)] bg-[var(--bg)]'
                  }`}
              >
                <div className="mb-4">
                  <svg
                    className="w-12 h-12 sm:w-16 sm:h-16 mx-auto text-[var(--muted)]"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                    />
                  </svg>
                </div>
                <h3 className="text-base sm:text-lg font-semibold mb-2 text-[var(--fg)]">
                  First document
                </h3>
                {firstPdf ? (
                  <div className="mt-4">
                    <p className="text-sm text-[var(--fg)] mb-2">{firstPdf.name}</p>
                    <button
                      onClick={() => setFirstPdf(null)}
                      className="text-xs text-[var(--error)] hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <>
                    <p className="text-xs sm:text-sm text-[var(--muted)] mb-4">
                      No file selected.
                    </p>
                    <button
                      onClick={() => fileInputRef1.current?.click()}
                      className="px-4 py-2 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-xl text-sm font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg"
                    >
                      Select PDF file
                    </button>
                    <input
                      ref={fileInputRef1}
                      type="file"
                      accept=".pdf"
                      onChange={(e) => handleFileSelect(e, 1)}
                      className="hidden"
                    />
                  </>
                )}
              </div>

              {/* Second PDF */}
              <div
                ref={dropZoneRef2}
                onDrop={(e) => handleDrop(e, 2)}
                onDragOver={(e) => handleDragOver(e, 2)}
                onDragLeave={(e) => handleDragLeave(e, 2)}
                className={`border-2 border-dashed rounded-xl p-6 sm:p-8 text-center transition-all ${isDragging2
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                  : 'border-[var(--border)] bg-[var(--bg)]'
                  }`}
              >
                <div className="mb-4">
                  <svg
                    className="w-12 h-12 sm:w-16 sm:h-16 mx-auto text-[var(--muted)]"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                    />
                  </svg>
                </div>
                <h3 className="text-base sm:text-lg font-semibold mb-2 text-[var(--fg)]">
                  Second document
                </h3>
                {secondPdf ? (
                  <div className="mt-4">
                    <p className="text-sm text-[var(--fg)] mb-2">{secondPdf.name}</p>
                    <button
                      onClick={() => setSecondPdf(null)}
                      className="text-xs text-[var(--error)] hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <>
                    <p className="text-xs sm:text-sm text-[var(--muted)] mb-4">
                      No file selected.
                    </p>
                    <button
                      onClick={() => fileInputRef2.current?.click()}
                      className="px-4 py-2 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-xl text-sm font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg"
                    >
                      Select PDF file
                    </button>
                    <input
                      ref={fileInputRef2}
                      type="file"
                      accept=".pdf"
                      onChange={(e) => handleFileSelect(e, 2)}
                      className="hidden"
                    />
                  </>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* File Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-[var(--bg)] border border-[var(--border)] rounded-xl flex items-center gap-3">
                  <div className="p-2 bg-blue-500/10 text-blue-500 rounded-lg">
                    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zm-1 1.5L18.5 9H13V3.5zM6 20V4h5v7h7v9H6z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-xs text-[var(--muted)] font-medium">Original Document</p>
                    <p className="text-sm font-bold text-[var(--fg)]">{firstPdf.name}</p>
                    <p className="text-xs text-[var(--muted)]">{formatFileSize(firstPdf.size)}</p>
                  </div>
                </div>
                <div className="p-4 bg-[var(--bg)] border border-[var(--border)] rounded-xl flex items-center gap-3">
                  <div className="p-2 bg-purple-500/10 text-purple-500 rounded-lg">
                    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zm-1 1.5L18.5 9H13V3.5zM6 20V4h5v7h7v9H6z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-xs text-[var(--muted)] font-medium">Revised Document</p>
                    <p className="text-sm font-bold text-[var(--fg)]">{secondPdf.name}</p>
                    <p className="text-xs text-[var(--muted)]">{formatFileSize(secondPdf.size)}</p>
                  </div>
                </div>
              </div>

              {/* Compare Options */}
              <div className="p-6 bg-[var(--bg)] border border-[var(--border)] rounded-2xl shadow-inner space-y-6">
                <h3 className="text-lg font-bold text-[var(--fg)] flex items-center gap-2">
                  <span className="w-1 h-6 bg-[#667eea] rounded-full"></span>
                  Compare Options
                </h3>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setScrollSync(!scrollSync)}
                    className={`w-10 h-6 rounded-full transition-colors relative ${scrollSync ? 'bg-[#667eea]' : 'bg-[var(--border)]'
                      }`}
                  >
                    <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${scrollSync ? 'translate-x-4' : 'translate-x-0.5'
                      }`} />
                  </button>
                  <span className="text-sm font-medium text-[var(--fg)]">Scroll Sync</span>
                </div>

                <div className="space-y-3">
                  <h4 className="text-sm font-bold text-[var(--fg)] uppercase tracking-wider opacity-60">Mode</h4>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => setCompareMode('semantic')}
                      className={`p-4 rounded-xl border text-left transition-all ${compareMode === 'semantic'
                        ? 'bg-[#667eea] border-[#667eea] text-white shadow-lg shadow-[#667eea]/40'
                        : 'bg-[var(--card-bg)] border-[var(--border)] text-[var(--fg)] hover:border-[#667eea]'
                        }`}
                    >
                      <div className="font-bold text-sm">Semantic Text</div>
                      <div className={`text-xs mt-1 ${compareMode === 'semantic' ? 'text-white/80' : 'text-[var(--muted)]'}`}>Compare text changes between two PDFs.</div>
                    </button>
                    <button
                      onClick={() => setCompareMode('overlay')}
                      className={`p-4 rounded-xl border text-left transition-all ${compareMode === 'overlay'
                        ? 'bg-[#764ba2] border-[#764ba2] text-white shadow-lg shadow-[#764ba2]/40'
                        : 'bg-[var(--card-bg)] border-[var(--border)] text-[var(--fg)] hover:border-[#764ba2]'
                        }`}
                    >
                      <div className="font-bold text-sm">Content Overlay</div>
                      <div className={`text-xs mt-1 ${compareMode === 'overlay' ? 'text-white/80' : 'text-[var(--muted)]'}`}>Overlay content and display changes in color.</div>
                    </button>
                  </div>
                </div>
              </div>

              {/* Compare Button */}
              <div className="flex justify-center pt-4">
                <button
                  onClick={comparePDFs}
                  disabled={isProcessing || !firstPdf || !secondPdf}
                  className="px-12 py-5 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-2xl font-extrabold text-lg cursor-pointer transition-all hover:-translate-y-1 hover:shadow-2xl hover:shadow-[#667eea]/40 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
                >
                  {isProcessing ? 'COMPARING...' : 'COMPARE PDF'}
                </button>
              </div>

              {/* Comparison Results */}
              {differences.length > 0 && (
                <div className="space-y-4">
                  <div className="p-4 bg-[var(--bg)] border border-[var(--border)] rounded-xl">
                    <h3 className="text-lg font-semibold text-[var(--fg)] mb-2">
                      Change report ({differences.length})
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* First Document */}
                    <div className="border border-[var(--border)] rounded-xl p-4 bg-[var(--bg)]">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-semibold text-[var(--fg)]">Old</h4>
                        <span className="text-xs text-[var(--muted)]">Page {currentPage}</span>
                      </div>
                      <div className="max-h-96 overflow-y-auto p-3 bg-[var(--card-bg)] rounded-lg">
                        {renderTextWithDifferences(
                          firstPdfPages[currentPage - 1] || firstPdfText,
                          true
                        )}
                      </div>
                    </div>

                    {/* Second Document */}
                    <div className="border border-[var(--border)] rounded-xl p-4 bg-[var(--bg)]">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-semibold text-[var(--fg)]">New</h4>
                        <span className="text-xs text-[var(--muted)]">Page {currentPage}</span>
                      </div>
                      <div className="max-h-96 overflow-y-auto p-3 bg-[var(--card-bg)] rounded-lg">
                        {renderTextWithDifferences(
                          secondPdfPages[currentPage - 1] || secondPdfText,
                          false
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Page Navigation */}
                  {firstPdfPages.length > 1 && (
                    <div className="flex items-center justify-center gap-4">
                      <button
                        onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                        disabled={currentPage === 1}
                        className="px-4 py-2 border border-[var(--border)] rounded-xl text-[var(--fg)] hover:bg-[var(--accent-soft)] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                      >
                        ← Previous
                      </button>
                      <span className="text-sm text-[var(--fg)]">
                        Page {currentPage} of {Math.max(firstPdfPages.length, secondPdfPages.length)}
                      </span>
                      <button
                        onClick={() => setCurrentPage(Math.min(Math.max(firstPdfPages.length, secondPdfPages.length), currentPage + 1))}
                        disabled={currentPage >= Math.max(firstPdfPages.length, secondPdfPages.length)}
                        className="px-4 py-2 border border-[var(--border)] rounded-xl text-[var(--fg)] hover:bg-[var(--accent-soft)] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                      >
                        Next →
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Reset Button */}
              <div className="flex justify-center">
                <button
                  onClick={resetFiles}
                  className="px-6 py-3 bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)] rounded-xl font-semibold cursor-pointer transition-all hover:bg-[var(--accent)] hover:text-white"
                >
                  Reset
                </button>
              </div>
            </div>
          )}
        </div>
        <div className="mt-12">
          <RelatedTools currentToolHref="/compare-pdf" />
        </div>

        {/* SEO Content Sections */}
        <div className="mt-16 space-y-12">
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <p className="text-[var(--fg)] text-lg sm:text-xl leading-relaxed mb-6">
              When working with updated documents, contracts, or reports, it can be difficult to manually check changes between two files. Compare PDF online is a free and powerful PDF compare tool that helps you quickly identify differences between two PDF documents with accuracy and ease.
            </p>
            <p className="text-[var(--fg)] text-lg sm:text-xl leading-relaxed mb-6">
              Whether you are reviewing revisions, checking edited contracts, or verifying updated reports, this online PDF comparison tool makes PDF comparison fast, accurate, and simple.
            </p>
            <p className="text-[var(--fg)] text-lg sm:text-xl leading-relaxed">
              If you are searching for a reliable way to compare two PDF files, this smart PDF diff tool provides an efficient and time-saving solution.
            </p>
          </section>
          {/* What is + Why Compare */}
          <div className="space-y-8">
            <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
              <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">What is a Compare PDF?</h2>
              <p className="text-[var(--fg)] text-base leading-relaxed mb-4 opacity-80">
                Compare PDF is an advanced PDF comparison utility that analyzes two PDF files and highlights differences between them in seconds.
              </p>
              <p className="text-[var(--fg)] text-base leading-relaxed mb-4 opacity-80">
                With this PDF compare tool, you can:
              </p>
              <ul className="space-y-3">
                {[
                  'Compare two PDF documents side by side',
                  'Detect text changes instantly',
                  'Identify formatting differences',
                  'Review document revisions clearly',
                  'Save time on manual checking'
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-[var(--fg)]">
                    <span className="flex items-center justify-center w-5 h-5 rounded-full bg-[#667eea] text-white text-[10px] shrink-0 mt-1">✓</span>
                    <span className="text-sm sm:text-base opacity-90">{item}</span>
                  </li>
                ))}
              </ul>
              <p className="text-[var(--fg)] text-sm mt-4 opacity-70 italic">
                It helps ensure accuracy when working with multiple versions of the same document.
              </p>
            </section>

            <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
              <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">Why Compare PDF Files?</h2>
              <p className="text-[var(--fg)] text-base leading-relaxed mb-4 opacity-80">
                Manually reviewing two PDF files often leads to:
              </p>
              <ul className="space-y-3 mb-6">
                {[
                  'Missed changes',
                  'Time-consuming comparisons',
                  'Errors in important documents',
                  'Confusion between different versions'
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-[var(--fg)]">
                    <span className="flex items-center justify-center w-5 h-5 rounded-full bg-[#764ba2] text-white text-[10px] shrink-0 mt-1">✓</span>
                    <span className="text-sm sm:text-base opacity-90">{item}</span>
                  </li>
                ))}
              </ul>
              <p className="text-[var(--fg)] text-base leading-relaxed mb-4 opacity-80">
                Using an online PDF comparison tool helps you:
              </p>
              <ul className="space-y-3">
                {[
                  'Quickly detect modifications',
                  'Improve document accuracy',
                  'Verify edits before approval',
                  'Maintain proper version controls'
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-[var(--fg)]">
                    <span className="flex items-center justify-center w-5 h-5 rounded-full bg-[#667eea] text-white text-[10px] shrink-0 mt-1">✓</span>
                    <span className="text-sm sm:text-base opacity-90">{item}</span>
                  </li>
                ))}
              </ul>
              <p className="text-[var(--fg)] text-sm mt-4 opacity-70 italic">
                This is especially important for legal, academic, and business documents where precision matters.
              </p>
            </section>
          </div>

          {/* How to Use */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-8 text-center">How to Use the Compare PDF Tool</h2>
            <p className="text-center text-[var(--fg)] opacity-80 mb-8">Using this PDF compare tool is simple:</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { step: '1', title: 'Upload Original', desc: 'Upload the original PDF file.' },
                { step: '2', title: 'Upload Revised', desc: 'Upload the revised or second PDF file.' },
                { step: '3', title: 'Compare', desc: 'Click the compare button.' },
                { step: '4', title: 'View Results', desc: 'View highlighted differences instantly.' }
              ].map((s, i) => (
                <div key={i} className="relative group">
                  <div className="w-14 h-14 bg-gradient-to-br from-[#667eea] to-[#764ba2] text-white rounded-2xl flex items-center justify-center text-2xl font-bold mx-auto mb-4 transform transition-transform group-hover:scale-110 group-hover:rotate-3 shadow-lg">
                    {s.step}
                  </div>
                  <h3 className="font-bold text-[var(--fg)] mb-2 text-center text-lg">{s.title}</h3>
                  <p className="text-[var(--fg)] text-sm opacity-70 text-center leading-relaxed">{s.desc}</p>
                  {i < 3 && <div className="hidden lg:block absolute top-7 -right-3 w-6 h-[2px] bg-gradient-to-r from-[#667eea] to-[#764ba2] opacity-30"></div>}
                </div>
              ))}
            </div>
            <p className="text-center mt-8 text-[var(--muted)] text-sm sm:text-base">
              The system processes both documents and displays clear visual differences, making it easy to review every change.
            </p>
          </section>

          {/* Key Features */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-8">Key Features of the PDF Compare Tool</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { title: 'Accurate Difference Detection', desc: 'Highlights changes in text and formatting. Works as a reliable PDF diff tool.' },
                { title: 'Fast PDF Comparison', desc: 'Get results within seconds. Instant comparison without delays.' },
                { title: 'Easy-to-Read Results', desc: 'Clear visual representation of differences. Organized layout for better readability.' },
                { title: 'User-Friendly Interface', desc: 'Simple upload and compare process. No technical skills required.' },
                { title: 'Secure Processing', desc: 'Ensures document privacy. Files remain safe during comparison.' }
              ].map((f, i) => (
                <div key={i} className="p-6 bg-[var(--bg)] border border-[var(--border)] rounded-2xl hover:border-[#667eea] transition-all group shadow-sm">
                  <div className="w-10 h-10 rounded-full bg-[#667eea]/10 flex items-center justify-center text-[#667eea] font-bold mb-4 group-hover:bg-[#667eea] group-hover:text-white transition-colors">
                    {i + 1}
                  </div>
                  <h3 className="font-bold text-[var(--fg)] mb-2 text-lg">{f.title}</h3>
                  <p className="text-[var(--fg)] text-sm opacity-75 leading-relaxed">{f.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Who Can Benefit */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-8">Who Can Benefit from Compare PDF Online?</h2>
            <p className="text-[var(--fg)] text-base leading-relaxed mb-6 opacity-80">
              This online PDF comparison tool is ideal for:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                'Lawyers reviewing contract versions',
                'Businesses checking document revisions',
                'Students comparing assignment drafts',
                'Editors reviewing updated manuscripts',
                'HR teams verifying document updates'
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 p-4 bg-[var(--bg)] border border-[var(--border)] rounded-xl text-[var(--fg)] hover:bg-[var(--accent-soft)] transition-colors">
                  <span className="text-[#667eea] font-bold">✓</span>
                  <span className="text-sm font-medium">{item}</span>
                </div>
              ))}
            </div>
            <p className="mt-6 text-[var(--muted)] text-sm text-center">
              It improves efficiency and reduces the risk of mistakes when comparing two PDF files.
            </p>
          </section>

          {/* Compare PDF vs Manual Review */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">Compare PDF vs Manual Review</h2>
            <div className="overflow-x-auto rounded-xl border border-[var(--border)]">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[var(--bg)] text-[var(--fg)]">
                    <th className="py-5 px-6 font-bold border-b border-[var(--border)]">Manual Review</th>
                    <th className="py-5 px-6 font-bold border-b border-[var(--border)]">PDF Compare Tool</th>
                  </tr>
                </thead>
                <tbody className="text-[var(--fg)]">
                  {[
                    ['Time-consuming', 'Instant comparison'],
                    ['Easy to miss changes', 'Accurate detection'],
                    ['Requires side-by-side checking', 'Automated process'],
                    ['High risk of errors', 'Reliable results']
                  ].map((row, i) => (
                    <tr key={i} className="border-b border-[var(--border)] hover:bg-[var(--accent-soft)] transition-colors">
                      <td className="py-4 px-6 opacity-70 italic text-sm">{row[0]}</td>
                      <td className="py-4 px-6 font-bold text-[#667eea] text-sm">{row[1]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-[var(--muted)] text-sm mt-4">
              Using a professional PDF comparison tool saves time and ensures precision.
            </p>
          </section>

          {/* Common Use Cases + Benefits */}
          <div className="space-y-8">
            <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
              <h2 className="text-2xl font-bold text-[var(--fg)] mb-6">Common Use Cases for PDF Comparison</h2>
              <ul className="space-y-4">
                {[
                  'Comparing contract versions',
                  'Reviewing updated reports',
                  'Checking edited academic papers',
                  'Verifying invoice revisions',
                  'Tracking document modifications'
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-3 p-3 bg-[var(--bg)] border border-[var(--border)] rounded-lg text-[var(--fg)] hover:translate-x-1 transition-transform">
                    <span className="w-2 h-2 rounded-full bg-[#667eea]"></span>
                    <span className="text-sm sm:text-base opacity-90">{item}</span>
                  </li>
                ))}
              </ul>
              <p className="text-[var(--muted)] text-sm mt-4">
                This PDF diff tool ensures you never miss important changes between two PDF files.
              </p>
            </section>

            <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
              <h2 className="text-2xl font-bold text-[var(--fg)] mb-6">Benefits of Using an Online PDF Comparison Tool</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  'Saves valuable time',
                  'Improves document accuracy',
                  'Reduces human error',
                  'No software installation required',
                  'Works on all devices'
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-2 p-3 bg-[var(--bg)] border border-[var(--border)] rounded-lg text-[var(--fg)]">
                    <span className="text-green-500 font-bold shrink-0">✓</span>
                    <span className="text-sm font-medium">{item}</span>
                  </div>
                ))}
              </div>
              <p className="mt-6 text-sm text-[var(--muted)] leading-relaxed">
                You can compare PDF online anytime, anywhere without downloading additional software.
              </p>
            </section>
          </div>

          {/* FAQs */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-8 text-center">Frequently Asked Questions (FAQs)</h2>
            <div className="max-w-[900px] mx-auto space-y-6">
              {faqs.map((faq, i) => (
                <div key={i} className="p-6 bg-[var(--bg)] border border-[var(--border)] rounded-xl hover:border-[#667eea] transition-colors group">
                  <h3 className="text-lg font-bold text-[var(--fg)] mb-3 flex gap-3 group-hover:text-[#667eea] transition-colors">
                    <span className="text-[#667eea]">Q:</span> {faq.q}
                  </h3>
                  <p className="text-[var(--fg)] text-base leading-relaxed pl-7 opacity-80 border-l-2 border-[#667eea]/20">
                    <span className="font-bold text-[#667eea] mr-2">A:</span>{faq.a}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Conclusion */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4 text-center">Conclusion</h2>
            <p className="text-[var(--fg)] text-base leading-relaxed opacity-80 text-center max-w-3xl mx-auto">
              Compare PDF online is a fast, reliable, and easy-to-use PDF compare tool that helps you compare two PDF files instantly. Whether you are reviewing contracts, reports, or academic documents, this powerful PDF diff tool ensures accuracy, saves time, and simplifies document management.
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

export default ComparePDF;
