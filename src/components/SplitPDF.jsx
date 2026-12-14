import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PDFDocument } from 'pdf-lib';
import RelatedTools from './RelatedTools';
import { useToolFaqs } from '../hooks/useToolFaqs';

// Shown unless the FAQs are edited in the admin panel (Admin → FAQs).
const DEFAULT_FAQS = [
  { q: 'Can I split PDF into multiple separate files?', a: 'Yes, our PDF split tool allows you to divide one large PDF into multiple smaller documents effortlessly.' },
  { q: 'Can I split PDF into individual pages?', a: 'Yes, you can choose to split PDF into pages so that every single page becomes its own standalone PDF file.' },
  { q: 'Does splitting affect document quality?', a: 'No, our engine ensures that original text, formatting, and high-resolution images remain unchanged.' },
  { q: 'Is it free to use for large documents?', a: 'Yes, this split PDF free tool is completely accessible without hidden costs, software installs, or registration.' },
  { q: 'How secure is the split PDF process?', a: 'We prioritize your privacy. All processing is encrypted and files are automatically purged from our servers.' }
];

const SplitPDF = () => {
  const faqs = useToolFaqs('/split-pdf', DEFAULT_FAQS);
  const [pdfFile, setPdfFile] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [splitMode, setSplitMode] = useState('range'); // 'range', 'extract', 'size'
  const [ranges, setRanges] = useState([{ id: 1, from: 1, to: 1 }]);
  const [extractPages, setExtractPages] = useState('');
  const [extractAll, setExtractAll] = useState(false);
  const [mergeRanges, setMergeRanges] = useState(false);
  const [maxSize, setMaxSize] = useState(1024); // KB
  const [sizeUnit, setSizeUnit] = useState('KB');
  const [totalPages, setTotalPages] = useState(0);
  const [splitResults, setSplitResults] = useState([]);
  const fileInputRef = useRef(null);
  const dropZoneRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    // Set meta tags
    document.title = 'Split PDF Online – Free PDF Splitter Tool to Extract Pages Instantly';
    const metaDescription = document.querySelector('meta[name="description"]');
    const description = 'Split PDF online free. Professional PDF splitter to extract specific pages, split by range, or separate every page instantly without losing quality. Fast, secure, and easy.';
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

  const handleFileSelect = async (e) => {
    const file = e.target.files[0];
    if (file && file.type === 'application/pdf') {
      setPdfFile({
        file,
        name: file.name,
        size: file.size
      });

      // Load PDF to get page count
      try {
        const arrayBuffer = await file.arrayBuffer();
        const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
        const pages = pdfDoc.getPageCount();
        setTotalPages(pages);
        setRanges([{ id: 1, from: 1, to: pages }]);
      } catch (error) {
        console.error('Error loading PDF:', error);
      }

      setSplitResults([]);
    }
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    if (file && file.type === 'application/pdf') {
      setPdfFile({
        file,
        name: file.name,
        size: file.size
      });

      // Load PDF to get page count
      try {
        const arrayBuffer = await file.arrayBuffer();
        const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
        const pages = pdfDoc.getPageCount();
        setTotalPages(pages);
        setRanges([{ id: 1, from: 1, to: pages }]);
      } catch (error) {
        console.error('Error loading PDF:', error);
      }

      setSplitResults([]);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  const addRange = () => {
    const newId = Math.max(...ranges.map(r => r.id), 0) + 1;
    setRanges([...ranges, { id: newId, from: 1, to: totalPages || 1 }]);
  };

  const removeRange = (id) => {
    setRanges(ranges.filter(r => r.id !== id));
  };

  const updateRange = (id, field, value) => {
    setRanges(ranges.map(r =>
      r.id === id ? { ...r, [field]: Math.max(1, Math.min(totalPages || 1, parseInt(value) || 1)) } : r
    ));
  };

  const parsePageNumbers = (str) => {
    const pages = new Set();
    const parts = str.split(',');

    parts.forEach(part => {
      part = part.trim();
      if (part.includes('-')) {
        const [start, end] = part.split('-').map(n => parseInt(n.trim()));
        if (!isNaN(start) && !isNaN(end)) {
          for (let i = Math.min(start, end); i <= Math.max(start, end); i++) {
            if (i >= 1 && i <= totalPages) {
              pages.add(i);
            }
          }
        }
      } else {
        const num = parseInt(part);
        if (!isNaN(num) && num >= 1 && num <= totalPages) {
          pages.add(num);
        }
      }
    });

    return Array.from(pages).sort((a, b) => a - b);
  };

  const calculateSplitCount = () => {
    if (splitMode === 'range') {
      return mergeRanges ? 1 : ranges.length;
    } else if (splitMode === 'extract') {
      if (extractAll) {
        return totalPages;
      }
      const pages = parsePageNumbers(extractPages);
      return mergeRanges ? 1 : pages.length;
    } else if (splitMode === 'size') {
      // Estimate based on file size
      const maxBytes = maxSize * (sizeUnit === 'MB' ? 1024 : 1) * 1024;
      return Math.ceil(pdfFile.size / maxBytes);
    }
    return 0;
  };

  const splitPDF = async () => {
    if (!pdfFile || totalPages === 0) return;

    setIsProcessing(true);
    setSplitResults([]);

    try {
      const arrayBuffer = await pdfFile.file.arrayBuffer();
      const sourcePdf = await PDFDocument.load(arrayBuffer, { 
        ignoreEncryption: true,
        throwOnInvalidBytes: false,
        capNumbers: true
      });
      const results = [];

      if (splitMode === 'range') {
        if (mergeRanges) {
          // Merge all ranges into one PDF
          const newPdf = await PDFDocument.create();
          for (const range of ranges) {
            const from = Math.max(1, Math.min(range.from, totalPages));
            const to = Math.max(from, Math.min(range.to, totalPages));
            const pageIndices = Array.from({ length: to - from + 1 }, (_, i) => from - 1 + i);
            try {
              const copiedPages = await newPdf.copyPages(sourcePdf, pageIndices);
              copiedPages.forEach(page => newPdf.addPage(page));
            } catch (rangeError) {
              console.warn('Range copy failed, trying individually:', rangeError);
              for (const idx of pageIndices) {
                try {
                  const [p] = await newPdf.copyPages(sourcePdf, [idx]);
                  newPdf.addPage(p);
                } catch (pError) {
                  console.error(`Skipping page ${idx} due to error:`, pError);
                }
              }
            }
          }
          const pdfBytes = await newPdf.save();
          const blob = new Blob([pdfBytes], { type: 'application/pdf' });
          const url = URL.createObjectURL(blob);
          results.push({
            name: `split_${ranges.map(r => `${r.from}-${r.to}`).join('_')}.pdf`,
            url,
            blob,
            size: blob.size
          });
        } else {
          // Split into separate PDFs
          for (const range of ranges) {
            const from = Math.max(1, Math.min(range.from, totalPages));
            const to = Math.max(from, Math.min(range.to, totalPages));
            const pageIndices = Array.from({ length: to - from + 1 }, (_, i) => from - 1 + i);

            const newPdf = await PDFDocument.create();
            const copiedPages = await newPdf.copyPages(sourcePdf, pageIndices);
            copiedPages.forEach(page => newPdf.addPage(page));

            const pdfBytes = await newPdf.save();
            const blob = new Blob([pdfBytes], { type: 'application/pdf' });
            const url = URL.createObjectURL(blob);
            results.push({
              name: `pages_${from}-${to}.pdf`,
              url,
              blob,
              size: blob.size
            });
          }
        }
      } else if (splitMode === 'extract') {
        let pagesToExtract = [];

        if (extractAll) {
          pagesToExtract = Array.from({ length: totalPages }, (_, i) => i);
        } else {
          pagesToExtract = parsePageNumbers(extractPages).map(p => p - 1);
        }

        if (mergeRanges) {
          // Merge all extracted pages into one PDF
          const newPdf = await PDFDocument.create();
          const copiedPages = await newPdf.copyPages(sourcePdf, pagesToExtract);
          copiedPages.forEach(page => newPdf.addPage(page));

          const pdfBytes = await newPdf.save();
          const blob = new Blob([pdfBytes], { type: 'application/pdf' });
          const url = URL.createObjectURL(blob);
          results.push({
            name: 'extracted_pages.pdf',
            url,
            blob,
            size: blob.size
          });
        } else {
          // Split into separate PDFs (one per page)
          for (const pageIndex of pagesToExtract) {
            const newPdf = await PDFDocument.create();
            const [copiedPage] = await newPdf.copyPages(sourcePdf, [pageIndex]);
            newPdf.addPage(copiedPage);

            const pdfBytes = await newPdf.save();
            const blob = new Blob([pdfBytes], { type: 'application/pdf' });
            const url = URL.createObjectURL(blob);
            results.push({
              name: `page_${pageIndex + 1}.pdf`,
              url,
              blob,
              size: blob.size
            });
          }
        }
      } else if (splitMode === 'size') {
        // Split by size (simplified - split by page count estimate)
        const maxBytes = maxSize * (sizeUnit === 'MB' ? 1024 : 1) * 1024;
        const pagesPerFile = Math.max(1, Math.floor((maxBytes / pdfFile.size) * totalPages));

        for (let i = 0; i < totalPages; i += pagesPerFile) {
          const endPage = Math.min(i + pagesPerFile, totalPages);
          const pageIndices = Array.from({ length: endPage - i }, (_, idx) => i + idx);

          const newPdf = await PDFDocument.create();
          const copiedPages = await newPdf.copyPages(sourcePdf, pageIndices);
          copiedPages.forEach(page => newPdf.addPage(page));

          const pdfBytes = await newPdf.save();
          const blob = new Blob([pdfBytes], { type: 'application/pdf' });
          const url = URL.createObjectURL(blob);
          results.push({
            name: `split_${i + 1}-${endPage}.pdf`,
            url,
            blob,
            size: blob.size
          });
        }
      }

      setSplitResults(results);
    } catch (error) {
      console.error('Error splitting PDF:', error);
      alert('Error splitting PDF. Please make sure the file is a valid PDF document.');
    } finally {
      setIsProcessing(false);
    }
  };

  const downloadPDF = (result) => {
    const a = document.createElement('a');
    a.href = result.url;
    a.download = result.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const downloadAll = () => {
    splitResults.forEach((result, index) => {
      setTimeout(() => {
        downloadPDF(result);
      }, index * 200);
    });
  };

  const resetFile = () => {
    setPdfFile(null);
    setTotalPages(0);
    setRanges([{ id: 1, from: 1, to: 1 }]);
    setExtractPages('');
    setExtractAll(false);
    setSplitResults([]);
    splitResults.forEach(result => {
      if (result.url) URL.revokeObjectURL(result.url);
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-6 text-white leading-tight">
          Split PDF Online – Free PDF Splitter Tool to Extract Pages Instantly
        </h1>

      </div>

      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Main Content */}
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
          {/* Upload Area */}
          {!pdfFile ? (
            <div
              ref={dropZoneRef}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              className={`border-2 border-dashed rounded-xl p-8 sm:p-12 text-center transition-all ${isDragging
                ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                : 'border-[var(--border)] bg-[var(--bg)]'
                }`}
            >
              <div className="mb-4">
                <svg
                  className="w-16 h-16 sm:w-20 sm:h-20 mx-auto text-[var(--muted)]"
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
              <h3 className="text-lg sm:text-xl font-semibold mb-2 text-[var(--fg)]">
                Select PDF file
              </h3>
              <p className="text-sm sm:text-base text-[var(--muted)] mb-4">
                Upload from computer
              </p>
              <p className="text-xs sm:text-sm text-[var(--muted)] mb-6">
                or drop PDF here
              </p>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-6 py-3 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-xl font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#667eea]/40"
              >
                Select PDF file
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf"
                onChange={handleFileSelect}
                className="hidden"
              />
            </div>
          ) : (
            <div className="space-y-6">
              {/* File Info */}
              <div className="p-4 bg-[var(--bg)] border border-[var(--border)] rounded-xl">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-[var(--fg)] mb-1">
                      {pdfFile.name}
                    </p>
                    <div className="flex gap-4 text-xs text-[var(--muted)]">
                      <span>Original file size: {formatFileSize(pdfFile.size)}</span>
                      <span>Total pages: {totalPages}</span>
                    </div>
                  </div>
                  <button
                    onClick={resetFile}
                    className="p-2 text-[var(--error)] hover:bg-[var(--error)]/10 rounded-lg transition-colors"
                    title="Remove file"
                  >
                    ✕
                  </button>
                </div>
              </div>

              {/* Split Mode Selection */}
              <div>
                <h3 className="text-lg font-semibold mb-4 text-[var(--fg)]">Split</h3>
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={() => setSplitMode('range')}
                    className={`px-4 py-2 rounded-xl font-medium transition-all ${splitMode === 'range'
                      ? 'bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white'
                      : 'bg-[var(--bg)] border border-[var(--border)] text-[var(--fg)] hover:bg-[var(--accent-soft)]'
                      }`}
                  >
                    Range
                  </button>
                  <button
                    onClick={() => setSplitMode('extract')}
                    className={`px-4 py-2 rounded-xl font-medium transition-all ${splitMode === 'extract'
                      ? 'bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white'
                      : 'bg-[var(--bg)] border border-[var(--border)] text-[var(--fg)] hover:bg-[var(--accent-soft)]'
                      }`}
                  >
                    Pages
                  </button>
                  <button
                    onClick={() => setSplitMode('size')}
                    className={`px-4 py-2 rounded-xl font-medium transition-all ${splitMode === 'size'
                      ? 'bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white'
                      : 'bg-[var(--bg)] border border-[var(--border)] text-[var(--fg)] hover:bg-[var(--accent-soft)]'
                      }`}
                  >
                    Size
                  </button>
                </div>
              </div>

              {/* Range Mode */}
              {splitMode === 'range' && (
                <div className="space-y-4">
                  <div className="flex items-center gap-2 mb-4">
                    <input
                      type="checkbox"
                      id="mergeRanges"
                      checked={mergeRanges}
                      onChange={(e) => setMergeRanges(e.target.checked)}
                      className="w-4 h-4"
                    />
                    <label htmlFor="mergeRanges" className="text-sm text-[var(--fg)] cursor-pointer">
                      Merge all ranges in one PDF file.
                    </label>
                  </div>

                  {ranges.map((range) => (
                    <div key={range.id} className="p-4 bg-[var(--bg)] border border-[var(--border)] rounded-xl">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-sm font-medium text-[var(--fg)]">Range {range.id}</span>
                        {ranges.length > 1 && (
                          <button
                            onClick={() => removeRange(range.id)}
                            className="text-[var(--error)] hover:bg-[var(--error)]/10 px-2 py-1 rounded text-sm"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex-1">
                          <label className="text-xs text-[var(--muted)] mb-1 block">from page</label>
                          <input
                            type="number"
                            min="1"
                            max={totalPages}
                            value={range.from}
                            onChange={(e) => updateRange(range.id, 'from', e.target.value)}
                            className="w-full px-3 py-2 border border-[var(--border)] rounded-lg bg-[var(--card-bg)] text-[var(--fg)]"
                          />
                        </div>
                        <div className="flex-1">
                          <label className="text-xs text-[var(--muted)] mb-1 block">to</label>
                          <input
                            type="number"
                            min="1"
                            max={totalPages}
                            value={range.to}
                            onChange={(e) => updateRange(range.id, 'to', e.target.value)}
                            className="w-full px-3 py-2 border border-[var(--border)] rounded-lg bg-[var(--card-bg)] text-[var(--fg)]"
                          />
                        </div>
                      </div>
                    </div>
                  ))}

                  <button
                    onClick={addRange}
                    className="w-full px-4 py-2 border border-[var(--border)] rounded-xl text-[var(--fg)] hover:bg-[var(--accent-soft)] transition-colors"
                  >
                    Add Range
                  </button>

                  {!mergeRanges && (
                    <p className="text-sm text-[var(--muted)] text-center">
                      This PDF will be split into <strong>{ranges.length} PDFs</strong>.
                    </p>
                  )}
                </div>
              )}

              {/* Extract Mode */}
              {splitMode === 'extract' && (
                <div className="space-y-4">
                  <div className="flex items-center gap-2 mb-4">
                    <input
                      type="checkbox"
                      id="extractAll"
                      checked={extractAll}
                      onChange={(e) => setExtractAll(e.target.checked)}
                      className="w-4 h-4"
                    />
                    <label htmlFor="extractAll" className="text-sm text-[var(--fg)] cursor-pointer">
                      Extract all pages
                    </label>
                  </div>

                  {!extractAll && (
                    <div>
                      <label className="text-sm font-medium text-[var(--fg)] mb-2 block">
                        Pages to extract:
                      </label>
                      <input
                        type="text"
                        value={extractPages}
                        onChange={(e) => setExtractPages(e.target.value)}
                        placeholder="e.g., 1,3,5-10,15"
                        className="w-full px-4 py-2 border border-[var(--border)] rounded-xl bg-[var(--card-bg)] text-[var(--fg)]"
                      />
                      <p className="text-xs text-[var(--muted)] mt-2">
                        Enter page numbers separated by commas, or use ranges (e.g., 1-5, 10, 15-20)
                      </p>
                    </div>
                  )}

                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="mergeExtracted"
                      checked={mergeRanges}
                      onChange={(e) => setMergeRanges(e.target.checked)}
                      className="w-4 h-4"
                    />
                    <label htmlFor="mergeExtracted" className="text-sm text-[var(--fg)] cursor-pointer">
                      Merge extracted pages into one PDF file.
                    </label>
                  </div>

                  {!mergeRanges && (
                    <p className="text-sm text-[var(--muted)] text-center">
                      {extractAll
                        ? `Selected pages will be converted into separate PDF files. ${totalPages} PDFs will be created.`
                        : `Selected pages will be converted into separate PDF files. ${parsePageNumbers(extractPages).length || 0} PDFs will be created.`
                      }
                    </p>
                  )}
                </div>
              )}

              {/* Size Mode */}
              {splitMode === 'size' && (
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-[var(--fg)] mb-2 block">
                      Maximum size per file:
                    </label>
                    <div className="flex items-center gap-3">
                      <input
                        type="number"
                        min="1"
                        value={maxSize}
                        onChange={(e) => setMaxSize(parseInt(e.target.value) || 1)}
                        className="flex-1 px-4 py-2 border border-[var(--border)] rounded-xl bg-[var(--card-bg)] text-[var(--fg)]"
                      />
                      <select
                        value={sizeUnit}
                        onChange={(e) => setSizeUnit(e.target.value)}
                        className="px-4 py-2 border border-[var(--border)] rounded-xl bg-[var(--card-bg)] text-[var(--fg)]"
                      >
                        <option value="KB">KB</option>
                        <option value="MB">MB</option>
                      </select>
                    </div>
                  </div>

                  <div className="p-4 bg-[var(--accent-soft)] border border-[var(--accent)]/20 rounded-xl">
                    <p className="text-sm text-[var(--fg)] text-center font-medium">
                      This PDF will be split based on an estimate to keep files near <strong>{maxSize} {sizeUnit}</strong> each.
                    </p>
                  </div>
                </div>
              )}

              {/* Split Button */}
              <div className="flex justify-center flex-col items-center gap-4 pt-10">
                <button
                  onClick={splitPDF}
                  disabled={isProcessing}
                  className="px-12 py-5 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-2xl font-extrabold text-xl cursor-pointer transition-all hover:-translate-y-1 hover:shadow-2xl hover:shadow-[#667eea]/40 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
                >
                  {isProcessing ? 'SPLITTING PDF...' : 'SPLIT PDF NOW'}
                </button>
                <div className="flex items-center gap-2 text-xs text-[var(--muted)] font-black tracking-widest uppercase">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></span>
                  Professional Grade PDF Processing
                </div>
              </div>

              {/* Results */}
              {splitResults.length > 0 && (
                <div className="p-6 bg-[var(--success)]/10 border border-[var(--success)] rounded-xl">
                  <div className="text-center mb-4">
                    <h3 className="text-lg font-semibold text-[var(--fg)] mb-2">
                      PDF Split Successfully!
                    </h3>
                    <p className="text-sm text-[var(--muted)] mb-4">
                      {splitResults.length} PDF file(s) created
                    </p>
                  </div>

                  <div className="space-y-2 mb-4 max-h-60 overflow-y-auto">
                    {splitResults.map((result, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-3 bg-[var(--bg)] border border-[var(--border)] rounded-lg"
                      >
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-[var(--fg)] truncate">
                            {result.name}
                          </p>
                          <p className="text-xs text-[var(--muted)]">
                            {formatFileSize(result.size)}
                          </p>
                        </div>
                        <button
                          onClick={() => downloadPDF(result)}
                          className="ml-3 px-4 py-2 bg-[var(--success)] text-white rounded-lg text-sm font-medium hover:opacity-90 transition-opacity"
                        >
                          Download
                        </button>
                      </div>
                    ))}
                  </div>

                  {splitResults.length > 1 && (
                    <div className="flex justify-center">
                      <button
                        onClick={downloadAll}
                        className="px-6 py-3 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-xl font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg"
                      >
                        Download All ({splitResults.length} files)
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
        <div className='mt-12'>
          {/* Related Tools */}
          <RelatedTools currentToolHref="/split-pdf" />
        </div>
        {/* Content Sections */}
        <div className="mt-16 space-y-20">
          {/* Final Call to Action */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-3xl p-10 sm:p-16 shadow-2xl text-center relative overflow-hidden bg-gradient-to-r from-[var(--card-bg)] to-[var(--accent-soft)]">
            <div className="absolute top-0 left-0 w-2 h-full bg-gradient-to-b from-[#667eea] to-[#764ba2]"></div>
            <h2 className="text-3xl font-black text-[var(--fg)] mb-6 uppercase tracking-tight">Ready to Split Your PDF?</h2>
            <p className="text-[var(--fg)] text-lg opacity-85 leading-relaxed max-w-[900px] mx-auto font-bold mb-10">
              Stop struggling with oversized documents. Use our premium split PDF online free tool to extract or separate pages instantly—fast, secure, and professional.
            </p>
            <button
              onClick={() => {
                window.scrollTo({ top: 0, behavior: 'smooth' });
                fileInputRef.current?.click();
              }}
              className="px-10 py-5 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-2xl font-black text-xl hover:-translate-y-1 hover:shadow-2xl transition-all uppercase tracking-widest"
            >
              Start Splitting Now
            </button>
          </section>

          {/* FAQs Section */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-12 shadow-lg px-4 sm:px-16 bg-gradient-to-br from-[var(--card-bg)] to-[var(--bg)]">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[var(--fg)] mb-12 text-center text-[#667eea]">Frequently Asked Questions</h2>
            <div className="max-w-[900px] mx-auto space-y-8">
              {faqs.map((faq, i) => (
                <div key={i} className="p-8 bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl hover:border-[#667eea] transition-all hover:shadow-xl group">
                  <h3 className="text-xl font-black text-[var(--fg)] mb-4 flex gap-4 group-hover:text-[#667eea] transition-colors leading-tight">
                    <span className="text-[#667eea] opacity-50">Q:</span> {faq.q}
                  </h3>
                  <div className="text-[var(--fg)] text-base opacity-80 border-l-4 border-[#667eea]/20 pl-8 leading-relaxed font-medium">
                    <span className="font-black text-[#764ba2] mr-3 uppercase text-sm">A:</span>{faq.a}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Who Can Benefit + Table */}
          <div className="space-y-12">
            <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-10 shadow-lg">
              <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-8 text-center uppercase tracking-tight">Split PDF Tool vs Manual Extraction</h2>
              <div className="overflow-x-auto rounded-2xl border border-[var(--border)] shadow-xl mt-4">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[var(--bg)]">
                      <th className="py-6 px-8 font-black text-[var(--fg)] border-b border-[var(--border)] uppercase tracking-widest text-xs opacity-50">Manual Extraction</th>
                      <th className="py-6 px-8 font-black text-[#667eea] border-b border-[var(--border)] uppercase tracking-widest text-xs">Split PDF Online (Pro)</th>
                    </tr>
                  </thead>
                  <tbody className="text-[var(--fg)]">
                    {[
                      ['Requires dedicated expensive software', 'Works directly in any web browser'],
                      ['Tedious and time-consuming process', 'Provides instant, automated results'],
                      ['Risk of losing formatting/quality', 'Preserves the original layout perfectly'],
                      ['Complex installation and setup', '100% Free, no registration required']
                    ].map((row, i) => (
                      <tr key={i} className="border-b border-[var(--border)] hover:bg-[var(--accent-soft)] transition-all group">
                        <td className="py-5 px-8 opacity-60 text-sm italic font-medium group-hover:opacity-100 transition-opacity">{row[0]}</td>
                        <td className="py-5 px-8 font-black text-sm text-[#667eea]">{row[1]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-10 shadow-lg">
              <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-10">Who Can Benefit from Split PDF Online?</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
                {[
                  { label: 'Students', sub: 'Submitting Assignments' },
                  { label: 'Professionals', sub: 'Sharing Reports' },
                  { label: 'Businesses', sub: 'Organizing Contracts' },
                  { label: 'Teachers', sub: 'Course Materials' },
                  { label: 'Lawyers', sub: 'Case Documentation' }
                ].map((item, i) => (
                  <div key={i} className="p-6 bg-[var(--bg)] border border-[var(--border)] rounded-3xl text-center hover:bg-[var(--accent-soft)] transition-all group border-b-4 border-transparent hover:border-b-[#667eea]">
                    <div className="font-black text-[var(--fg)] mb-2 group-hover:text-[#667eea] text-lg transition-colors leading-tight">{item.label}</div>
                    <div className="text-xs text-[var(--muted)] font-bold uppercase tracking-widest">{item.sub}</div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Key Features Grid */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-10 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-10">Key Features of Our PDF Split Tool</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 text-[var(--fg)]">
              {[
                { title: 'Extract Specific Pages', desc: 'Select individual pages and download them as separate files using our smart PDF splitter.' },
                { title: 'Split PDF by Range', desc: 'Divide large documents into targeted sections based on custom page numbers with ease.' },
                { title: 'Individual Page Split', desc: 'Automatically convert every single page of your PDF into its own separate document.' },
                { title: 'Original Resolution', desc: 'Text clarity, image resolution, and formatting are preserved perfectly during extraction.' },
                { title: 'Secure Processing', desc: 'Advanced encryption ensures your files are private and automatically cleared from our systems.' },
                { title: 'Cross-Device Access', desc: 'Split PDF on mobile, tablet, or desktop via any browser without hardware limitations.' }
              ].map((f, i) => (
                <div key={i} className="p-8 bg-[var(--bg)] border border-[var(--border)] rounded-2xl hover:border-[#667eea] transition-all group relative overflow-hidden border-b-4 hover:border-b-[#667eea]">
                  <div className="text-6xl font-black text-[#667eea] opacity-5 absolute -top-2 -right-2 group-hover:opacity-10 transition-opacity">0{i + 1}</div>
                  <h3 className="font-bold mb-4 text-xl group-hover:text-[#667eea] transition-colors tracking-tight">{f.title}</h3>
                  <p className="text-sm opacity-80 leading-relaxed font-medium">{f.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* How to Use Section */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-3xl p-8 sm:p-12 shadow-xl px-4 sm:px-16 overflow-hidden relative">
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#667eea] opacity-5 rounded-bl-full"></div>
            <h2 className="text-3xl sm:text-4xl font-black text-[var(--fg)] mb-12 text-center uppercase tracking-tighter">How to Split PDF Online?</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-10">
              {[
                { step: '1', title: 'Upload', desc: 'Securely upload your PDF file' },
                { step: '2', title: 'Select', desc: 'Enter page ranges or numbers' },
                { step: '3', title: 'Configure', desc: 'Choose your splitting mode' },
                { step: '4', title: 'Process', desc: 'Click split to start processing' },
                { step: '5', title: 'Get Files', desc: 'Download your split PDFs' }
              ].map((s, i) => (
                <div key={i} className="relative group text-center">
                  <div className="w-16 h-16 bg-gradient-to-br from-[#667eea] to-[#764ba2] text-white rounded-2xl flex items-center justify-center text-3xl font-black mx-auto mb-6 transform transition-transform group-hover:scale-110 group-hover:rotate-6 shadow-2xl relative z-10">
                    {s.step}
                  </div>
                  <h3 className="font-extrabold text-[var(--fg)] mb-3 text-xl tracking-tight leading-none">{s.title}</h3>
                  <p className="text-[var(--fg)] text-sm opacity-70 leading-relaxed font-medium">{s.desc}</p>
                </div>
              ))}
            </div>
            <p className="text-center mt-12 text-[var(--muted)] text-xs font-black uppercase tracking-[0.3em] opacity-50">
              FAST • SECURE • PRECISE • PROFESSIONAL
            </p>
          </section>

          {/* What Is + Benefits */}
          <div className=" gap-12">
            <section className="bg-[var(--card-bg)] mt-16 border border-[var(--border)] rounded-2xl p-6 sm:p-10 shadow-lg">
              <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6 text-[#764ba2]">Why Use a PDF Splitter?</h2>
              <p className="text-[var(--fg)] text-base opacity-80 leading-relaxed mb-6">
                Large PDF files often create problems such as sharing limitations and poor document organization. Using a professional PDF splitter helps you overcome these challenges.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  'Reduce overall file size',
                  'Share only required pages',
                  'Organize docs efficiently',
                  'Improve productivity',
                  'Faster upload speeds',
                  'Optimized for mobile viewing'
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3 text-[var(--fg)] p-4 bg-[var(--bg)] border border-[var(--border)] rounded-xl border-l-4 border-l-[#764ba2] hover:bg-[var(--accent-soft)] transition-colors">
                    <span className="text-green-500 font-black">✓</span>
                    <span className="text-xs font-bold uppercase tracking-tight opacity-90">{item}</span>
                  </div>
                ))}
              </div>
              <p className="mt-8 text-[var(--muted)] text-sm italic font-bold">
                A dedicated split PDF tool saves time and simplifies your document management workflow.
              </p>
            </section>

            <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-10 shadow-lg">
              <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">What is an Online PDF Splitter?</h2>
              <p className="text-[var(--fg)] text-base opacity-80 leading-relaxed mb-6">
                Split PDF is a professional online utility designed to transform large, unmanageable documents into smaller, focused files. This PDF splitter tool enables you to extract specific pages or divide documents with surgical precision.
              </p>
              <h4 className="font-bold text-[var(--fg)] mb-4 uppercase tracking-wider text-sm">With this split PDF tool, you can:</h4>
              <ul className="space-y-4">
                {[
                  'Extract specific pages from a PDF document',
                  'Split PDF into pages individually automatically',
                  'Split PDF by page range for custom sections',
                  'Separate large documents into manageable parts',
                  'Download only the critical pages you need'
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-4 text-[var(--fg)]">
                    <span className="flex items-center justify-center w-6 h-6 rounded-full bg-[#667eea] text-white text-[12px] shrink-0 mt-0.5 shadow-md">✓</span>
                    <span className="text-sm sm:text-base opacity-90 font-medium">{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <p className="text-[var(--fg)] text-lg sm:text-xl leading-relaxed mb-6">
              Managing large PDF documents can be difficult when you only need specific pages. Split PDF Online is a free and reliable PDF splitter that allows you to extract, separate, and split PDF files into smaller documents quickly and securely.
            </p>
            <p className="text-[var(--fg)] text-lg sm:text-xl leading-relaxed mb-6">
              Whether you need to separate chapters, remove unnecessary pages, or send only selected pages, this PDF split tool makes the process simple and fast.
            </p>
            <p className="text-[var(--fg)] text-lg sm:text-xl leading-relaxed">
              If you are searching for a split PDF free solution, this tool provides an easy and efficient way to split PDF into pages without installing any software.
            </p>
          </section>
        </div>

        {/* Footer */}
        <footer className="text-center py-6 sm:py-8 text-[var(--muted)] text-xs sm:text-sm border-t border-[var(--border)] mt-8">
          <p>
            <Link to="/" className="text-[var(--accent)] no-underline hover:underline">
              Back to ToolKit Pro
            </Link>
          </p>
        </footer>
      </div>
    </div>
  );
};

export default SplitPDF;
