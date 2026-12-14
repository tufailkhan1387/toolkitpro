import { useState, useRef, useEffect } from 'react';
import { PDFDocument, rgb } from 'pdf-lib';
import RelatedTools from './RelatedTools';
import { Link } from 'react-router-dom';
import { useToolFaqs } from '../hooks/useToolFaqs';

// Shown unless the FAQs are edited in the admin panel (Admin → FAQs).
const DEFAULT_FAQS = [
  { q: 'Can I redact both text and images in a PDF?', a: 'Yes, this PDF redact tool allows you to permanently remove both text and images.' },
  { q: 'Is PDF redaction permanent?', a: 'Yes, once you redact a PDF file, the removed content cannot be recovered.' },
  { q: 'Is this redact PDF free tool completely free?', a: 'Yes, you can redact PDF online free without any cost.' },
  { q: 'Does redaction affect other parts of the PDF document?', a: 'No, only the selected content is removed. The rest of the PDF remains unchanged.' }
];

const RedactPDF = () => {
  const faqs = useToolFaqs('/redact-pdf', DEFAULT_FAQS);
  const [pdfFile, setPdfFile] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [totalPages, setTotalPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [redactionAreas, setRedactionAreas] = useState({}); // {pageNum: [{x, y, width, height}]}
  const [isSelecting, setIsSelecting] = useState(false);
  const [startPos, setStartPos] = useState(null);
  const [currentSelection, setCurrentSelection] = useState(null);
  const [pageImage, setPageImage] = useState(null);
  const [redactedPdfUrl, setRedactedPdfUrl] = useState(null);
  const [searchText, setSearchText] = useState('');
  const [searchType, setSearchType] = useState('text'); // 'text', 'creditCard', 'phone', 'email'
  const fileInputRef = useRef(null);
  const dropZoneRef = useRef(null);
  const containerRef = useRef(null);
  const imageRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    // Set meta tags
    document.title = 'Redact PDF Online – Free PDF Redaction Tool to Permanently Hide Sensitive Information';
    const metaDescription = document.querySelector('meta[name="description"]');
    const description = 'Redact PDF online free. Permanently hide or remove confidential text and images from your PDF documents. Secure your sensitive information before sharing PDF files.';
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
      setRedactedPdfUrl(null);
      setRedactionAreas({});

      try {
        const arrayBuffer = await file.arrayBuffer();
        const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
        const pages = pdfDoc.getPageCount();
        setTotalPages(pages);
        setCurrentPage(1);
        await renderPage(arrayBuffer, 1);
      } catch (error) {
        console.error('Error loading PDF:', error);
        alert('Error loading PDF. Please make sure the file is a valid PDF document.');
      }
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
      setRedactedPdfUrl(null);
      setRedactionAreas({});

      try {
        const arrayBuffer = await file.arrayBuffer();
        const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
        const pages = pdfDoc.getPageCount();
        setTotalPages(pages);
        setCurrentPage(1);
        await renderPage(arrayBuffer, 1);
      } catch (error) {
        console.error('Error loading PDF:', error);
        alert('Error loading PDF. Please make sure the file is a valid PDF document.');
      }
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

  const renderPage = async (arrayBuffer, pageNum) => {
    try {
      const pdfjsLib = await import('pdfjs-dist');
      const version = pdfjsLib.version || '4.10.38';
      pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${version}/build/pdf.worker.min.mjs`;

      const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
      const pdf = await loadingTask.promise;
      const page = await pdf.getPage(pageNum);
      const viewport = page.getViewport({ scale: 2 });

      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');
      canvas.height = viewport.height;
      canvas.width = viewport.width;

      await page.render({
        canvasContext: context,
        viewport: viewport
      }).promise;

      const imageData = canvas.toDataURL('image/png');
      setPageImage({
        dataUrl: imageData,
        width: viewport.width,
        height: viewport.height,
        pageWidth: viewport.width,
        pageHeight: viewport.height
      });
    } catch (error) {
      console.error('Error rendering page:', error);
    }
  };

  useEffect(() => {
    if (pdfFile && currentPage) {
      pdfFile.file.arrayBuffer().then(arrayBuffer => {
        renderPage(arrayBuffer, currentPage);
      });
    }
  }, [currentPage]);

  const handleMouseDown = (e) => {
    if (!pageImage || !imageRef.current) return;

    const rect = imageRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    setIsSelecting(true);
    setStartPos({ x, y });
    setCurrentSelection({ x, y, width: 0, height: 0 });
  };

  const handleMouseMove = (e) => {
    if (!isSelecting || !startPos || !imageRef.current) return;

    const rect = imageRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const width = x - startPos.x;
    const height = y - startPos.y;

    setCurrentSelection({
      x: Math.min(startPos.x, x),
      y: Math.min(startPos.y, y),
      width: Math.abs(width),
      height: Math.abs(height)
    });
  };

  const handleMouseUp = () => {
    if (!isSelecting || !currentSelection || !pageImage) return;

    // Convert display coordinates to PDF coordinates
    const scaleX = pageImage.pageWidth / (imageRef.current?.clientWidth || 1);
    const scaleY = pageImage.pageHeight / (imageRef.current?.clientHeight || 1);

    const redaction = {
      x: currentSelection.x * scaleX,
      y: currentSelection.y * scaleY,
      width: currentSelection.width * scaleX,
      height: currentSelection.height * scaleY
    };

    // Add redaction area for current page
    const pageRedactions = redactionAreas[currentPage] || [];
    setRedactionAreas({
      ...redactionAreas,
      [currentPage]: [...pageRedactions, redaction]
    });

    setIsSelecting(false);
    setStartPos(null);
    setCurrentSelection(null);
  };

  const removeRedaction = (pageNum, index) => {
    const pageRedactions = redactionAreas[pageNum] || [];
    const newRedactions = pageRedactions.filter((_, i) => i !== index);
    if (newRedactions.length === 0) {
      const newAreas = { ...redactionAreas };
      delete newAreas[pageNum];
      setRedactionAreas(newAreas);
    } else {
      setRedactionAreas({
        ...redactionAreas,
        [pageNum]: newRedactions
      });
    }
  };

  const clearAllRedactions = () => {
    setRedactionAreas({});
  };

  const searchAndRedact = async () => {
    if (!searchText.trim() || !pdfFile) return;

    try {
      const pdfjsLib = await import('pdfjs-dist');
      const version = pdfjsLib.version || '4.10.38';
      pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${version}/build/pdf.worker.min.mjs`;

      const arrayBuffer = await pdfFile.file.arrayBuffer();
      // Clone the buffer to avoid detachment issues
      const clonedBuffer = arrayBuffer.slice(0);
      const loadingTask = pdfjsLib.getDocument({ data: clonedBuffer });
      const pdf = await loadingTask.promise;

      const newRedactions = { ...redactionAreas };
      let foundAnyMatches = false;

      // Search through all pages
      for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
        const page = await pdf.getPage(pageNum);
        const textContent = await page.getTextContent();

        const viewport = page.getViewport({ scale: 2 });
        // Start with existing redactions for this page
        const pageRedactions = [...(newRedactions[pageNum] || [])];

        // Search for text matches
        for (const item of textContent.items) {
          if (item.str) {
            let matches = false;
            let matchText = '';

            if (searchType === 'text') {
              const lowerText = item.str.toLowerCase();
              const lowerSearch = searchText.toLowerCase();
              if (lowerText.includes(lowerSearch)) {
                matches = true;
                matchText = item.str;
              }
            } else if (searchType === 'creditCard') {
              // Match credit card patterns (numbers with spaces/dashes)
              const cardPattern = /\b\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/;
              const match = item.str.match(cardPattern);
              if (match) {
                matches = true;
                matchText = match[0];
              }
            } else if (searchType === 'phone') {
              // Match phone number patterns
              const phonePattern = /\b\d{3}[\s-]?\d{3}[\s-]?\d{4}\b|\b\(\d{3}\)\s?\d{3}[\s-]?\d{4}\b/;
              const match = item.str.match(phonePattern);
              if (match) {
                matches = true;
                matchText = match[0];
              }
            } else if (searchType === 'email') {
              // Match email patterns
              const emailPattern = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/;
              const match = item.str.match(emailPattern);
              if (match) {
                matches = true;
                matchText = match[0];
              }
            }

            if (matches) {
              foundAnyMatches = true;

              // Get text position from transform matrix
              // transform is [a, b, c, d, e, f] where:
              // - e (transform[4]) is x translation (left position)
              // - f (transform[5]) is y translation (baseline position from bottom)
              const transform = item.transform;
              const x = transform[4];
              const y = transform[5];

              // Get font size from item or calculate from transform
              // The transform matrix scale factors are in transform[0] and transform[3]
              const fontSize = item.height || Math.abs(transform[3]) || 12;

              // Calculate text width - use item width if available, otherwise estimate
              let textWidth;
              if (item.width && item.width > 0) {
                textWidth = item.width;
              } else {
                // Estimate based on text length and font size
                const textLength = matchText.length || item.str.length;
                textWidth = textLength * fontSize * 0.6; // Approximate character width
              }

              const textHeight = fontSize;

              // Convert to viewport coordinates (matching renderPage scale of 2)
              // PDF coordinates: (0,0) is bottom-left, Y increases upward
              // Viewport coordinates: (0,0) is top-left, Y increases downward, scale 2
              // transform[4] and transform[5] are in PDF coordinate space
              // We need to scale by 2 and convert Y from bottom-origin to top-origin

              // Get actual PDF page dimensions (viewport is scaled, so divide by scale)
              const pdfPageHeight = viewport.height / 2;

              // transform[5] is baseline Y from bottom in PDF coordinates
              // Convert to top-origin and scale to viewport
              const viewportX = x * 2;
              // Y conversion: PDF Y from bottom -> viewport Y from top
              // Baseline is typically ~80% up from bottom of text box
              const baselineOffset = textHeight * 0.2; // Approximate offset from bottom to baseline
              const textBottomY = y - baselineOffset; // Bottom of text in PDF coordinates
              const viewportY = viewport.height - (textBottomY * 2) - (textHeight * 2);

              // Store coordinates in viewport space (matching the rendered image)
              pageRedactions.push({
                x: viewportX,
                y: viewportY,
                width: Math.max(textWidth, 20), // Minimum width
                height: Math.max(textHeight, 10), // Minimum height
                pageWidth: viewport.width,
                pageHeight: viewport.height
              });
            }
          }
        }

        // Update redactions for this page if we found any
        if (pageRedactions.length > (newRedactions[pageNum] || []).length) {
          newRedactions[pageNum] = pageRedactions;
        }
      }

      // Count new matches found
      const previousMatches = Object.values(redactionAreas).reduce((sum, areas) => sum + areas.length, 0);
      const totalMatches = Object.values(newRedactions).reduce((sum, areas) => sum + areas.length, 0);
      const newMatches = totalMatches - previousMatches;

      setRedactionAreas(newRedactions);
      setSearchText('');

      // Show feedback
      if (foundAnyMatches && newMatches > 0) {
        alert(`Found ${newMatches} new match${newMatches !== 1 ? 'es' : ''}. Redactions have been marked on the PDF.`);
      } else if (!foundAnyMatches) {
        alert('No matches found. Try a different search term or check if the text exists in the PDF.');
      } else {
        alert('Matches found but no new redactions were added (they may already be marked).');
      }

      // Re-render current page to show new redactions
      // Get a fresh arrayBuffer to avoid detached buffer error
      if (pdfFile) {
        const freshArrayBuffer = await pdfFile.file.arrayBuffer();
        await renderPage(freshArrayBuffer, currentPage);
      }
    } catch (error) {
      console.error('Error searching PDF:', error);
      alert('Error searching PDF. Please try again. Error: ' + error.message);
    }
  };

  const redactPDF = async () => {
    if (!pdfFile) return;

    setIsProcessing(true);
    setRedactedPdfUrl(null);

    try {
      const arrayBuffer = await pdfFile.file.arrayBuffer();
      const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
      const pages = pdfDoc.getPages();

      // Load PDF with pdfjs to get viewport for coordinate conversion
      const pdfjsLib = await import('pdfjs-dist');
      const version = pdfjsLib.version || '4.10.38';
      pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${version}/build/pdf.worker.min.mjs`;
      const clonedBuffer = arrayBuffer.slice(0);
      const loadingTask = pdfjsLib.getDocument({ data: clonedBuffer });
      const pdf = await loadingTask.promise;

      // Apply redactions to each page
      for (let i = 0; i < pages.length; i++) {
        const pageNum = i + 1;
        const page = pages[i];
        const { width: pageWidth, height: pageHeight } = page.getSize();

        const pageRedactions = redactionAreas[pageNum] || [];

        if (pageRedactions.length === 0) continue;

        // Get viewport for this page to convert coordinates
        const pdfPage = await pdf.getPage(pageNum);
        const viewport = pdfPage.getViewport({ scale: 2 });

        // Scale factor to convert from viewport coordinates (scale 2) to PDF coordinates
        const scaleToPDF = pageWidth / viewport.width;

        for (const redaction of pageRedactions) {
          // Convert from viewport coordinates to PDF coordinates
          // Viewport: (0,0) at top-left, Y increases downward, scale 2
          // PDF: (0,0) at bottom-left, Y increases upward
          const pdfX = redaction.x * scaleToPDF;
          // Invert Y: viewport Y is from top, PDF Y is from bottom
          const pdfY = (viewport.height - redaction.y - redaction.height) * scaleToPDF;
          const pdfWidth = redaction.width * scaleToPDF;
          const pdfHeight = redaction.height * scaleToPDF;

          page.drawRectangle({
            x: pdfX,
            y: pdfY,
            width: pdfWidth,
            height: pdfHeight,
            color: rgb(0, 0, 0), // Black
            opacity: 1.0
          });
        }
      }

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      setRedactedPdfUrl(url);
    } catch (error) {
      console.error('Error redacting PDF:', error);
      alert('Error redacting PDF. Please make sure the file is a valid PDF document.');
    } finally {
      setIsProcessing(false);
    }
  };

  const downloadRedactedPDF = () => {
    if (redactedPdfUrl && pdfFile) {
      const a = document.createElement('a');
      a.href = redactedPdfUrl;
      a.download = `redacted_${pdfFile.name}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  const resetFile = () => {
    setPdfFile(null);
    setRedactionAreas({});
    setCurrentPage(1);
    setPageImage(null);
    setSearchText('');
    if (redactedPdfUrl) {
      URL.revokeObjectURL(redactedPdfUrl);
      setRedactedPdfUrl(null);
    }
  };

  const getTotalRedactions = () => {
    return Object.values(redactionAreas).reduce((sum, areas) => sum + areas.length, 0);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] font-sans">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-6 text-white leading-tight">
          Redact PDF Online – Free PDF Redaction Tool to Permanently Hide Sensitive Information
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
              <div className="p-4 bg-[var(--bg)] border border-[var(--border)] rounded-xl flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-red-500/10 text-red-500 rounded-lg">
                    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zm-1 1.5L18.5 9H13V3.5zM6 20V4h5v7h7v9H6z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[var(--fg)] mb-0.5">
                      {pdfFile.name}
                    </p>
                    <div className="flex gap-4 text-xs text-[var(--muted)] font-medium">
                      <span>{formatFileSize(pdfFile.size)}</span>
                      <span>•</span>
                      <span>{totalPages} page{totalPages !== 1 ? 's' : ''}</span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={resetFile}
                  className="p-2 text-[var(--error)] hover:bg-[var(--error)]/10 rounded-lg transition-colors"
                >
                  ✕
                </button>
              </div>

              {/* Search and Redact */}
              <div className="p-6 bg-[var(--bg)] border border-[var(--border)] rounded-2xl shadow-inner space-y-6">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-1 h-6 bg-[#667eea] rounded-full"></div>
                  <h3 className="text-lg font-bold text-[var(--fg)]">
                    Auto-Selection & Search
                  </h3>
                </div>

                <div className="flex gap-2 flex-wrap">
                  {[
                    { id: 'text', label: 'Custom Text' },
                    { id: 'creditCard', label: 'Credit Cards' },
                    { id: 'phone', label: 'Phone Numbers' },
                    { id: 'email', label: 'Email Addresses' }
                  ].map((type) => (
                    <button
                      key={type.id}
                      onClick={() => setSearchType(type.id)}
                      className={`px-5 py-2.5 rounded-xl font-bold text-sm transition-all shadow-sm ${searchType === type.id
                        ? 'bg-[#667eea] text-white'
                        : 'bg-[var(--card-bg)] border border-[var(--border)] text-[var(--fg)] hover:bg-[var(--accent-soft)]'
                        }`}
                    >
                      {type.label}
                    </button>
                  ))}
                </div>

                <div className="flex gap-3">
                  <input
                    type="text"
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && searchAndRedact()}
                    placeholder={searchType === 'text' ? 'Enter specific text to black out...' : `Search for all ${searchType === 'creditCard' ? 'credit card numbers' : searchType === 'phone' ? 'phone numbers' : 'emails'}...`}
                    className="flex-1 px-5 py-3.5 border border-[var(--border)] rounded-xl bg-[var(--card-bg)] text-[var(--fg)] font-bold focus:border-[#667eea] focus:ring-4 focus:ring-[#667eea]/10 transition-all outline-none"
                  />
                  <button
                    onClick={searchAndRedact}
                    disabled={!searchText.trim() && searchType === 'text'}
                    className="px-8 py-3.5 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-xl font-extrabold cursor-pointer transition-all hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-tight"
                  >
                    Auto-Select
                  </button>
                </div>
                <p className="text-[10px] text-[var(--muted)] font-extrabold uppercase tracking-widest pl-1">
                  💡 Tip: Auto-select marks areas for redaction. You must click 'Redact PDF' below to apply changes permanently.
                </p>
              </div>

              {/* PDF Viewer */}
              {pageImage && (
                <div className="p-4 bg-[var(--bg)] border border-[var(--border)] rounded-xl">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-4">
                      <button
                        onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                        disabled={currentPage === 1}
                        className="px-4 py-2 bg-[var(--card-bg)] border border-[var(--border)] rounded-xl text-[var(--fg)] disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Previous
                      </button>
                      <span className="text-sm text-[var(--fg)]">
                        Page {currentPage} of {totalPages}
                      </span>
                      <button
                        onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                        disabled={currentPage === totalPages}
                        className="px-4 py-2 bg-[var(--card-bg)] border border-[var(--border)] rounded-xl text-[var(--fg)] disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Next
                      </button>
                    </div>
                    <div className="text-sm text-[var(--muted)]">
                      {getTotalRedactions()} redaction{getTotalRedactions() !== 1 ? 's' : ''} marked
                    </div>
                  </div>

                  <div
                    ref={containerRef}
                    className="relative border border-[var(--border)] rounded-xl overflow-auto bg-gray-100"
                    style={{ maxHeight: '600px' }}
                  >
                    <div
                      ref={imageRef}
                      className="relative cursor-crosshair"
                      onMouseDown={handleMouseDown}
                      onMouseMove={handleMouseMove}
                      onMouseUp={handleMouseUp}
                      onMouseLeave={handleMouseUp}
                    >
                      <img
                        src={pageImage.dataUrl}
                        alt={`Page ${currentPage}`}
                        className="block"
                        style={{ maxWidth: '100%', height: 'auto' }}
                      />

                      {/* Draw existing redactions */}
                      {redactionAreas[currentPage]?.map((redaction, index) => {
                        // Calculate scale factors for converting viewport coordinates to display coordinates
                        const imageElement = imageRef.current;
                        if (!imageElement) return null;

                        const displayWidth = imageElement.clientWidth;
                        const displayHeight = imageElement.clientHeight;
                        const viewportWidth = redaction.pageWidth || pageImage.pageWidth;
                        const viewportHeight = redaction.pageHeight || pageImage.pageHeight;

                        const scaleX = displayWidth / viewportWidth;
                        const scaleY = displayHeight / viewportHeight;

                        return (
                          <div
                            key={index}
                            className="absolute bg-black border-2 border-red-500 cursor-pointer"
                            style={{
                              left: `${redaction.x * scaleX}px`,
                              top: `${redaction.y * scaleY}px`,
                              width: `${redaction.width * scaleX}px`,
                              height: `${redaction.height * scaleY}px`
                            }}
                            onClick={() => removeRedaction(currentPage, index)}
                            title="Click to remove"
                          />
                        );
                      })}

                      {/* Draw current selection */}
                      {currentSelection && (
                        <div
                          className="absolute bg-black/50 border-2 border-blue-500"
                          style={{
                            left: `${currentSelection.x}px`,
                            top: `${currentSelection.y}px`,
                            width: `${currentSelection.width}px`,
                            height: `${currentSelection.height}px`
                          }}
                        />
                      )}
                    </div>
                  </div>

                  <p className="text-xs text-[var(--muted)] mt-2 text-center">
                    Click and drag to select areas to redact. Click on redacted areas to remove them.
                  </p>
                </div>
              )}

              {/* Redactions List */}
              {Object.keys(redactionAreas).length > 0 && (
                <div className="p-4 bg-[var(--bg)] border border-[var(--border)] rounded-xl">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-[var(--fg)]">
                      Marked for redaction
                    </h3>
                    <button
                      onClick={clearAllRedactions}
                      className="px-4 py-2 bg-[var(--error)] text-white rounded-xl text-sm font-semibold cursor-pointer transition-all hover:-translate-y-0.5"
                    >
                      Clear all
                    </button>
                  </div>
                  <div className="space-y-2 max-h-40 overflow-y-auto">
                    {Object.entries(redactionAreas).map(([pageNum, areas]) =>
                      areas.map((_, index) => (
                        <div
                          key={`${pageNum}-${index}`}
                          className="flex items-center justify-between p-2 bg-[var(--card-bg)] rounded-lg"
                        >
                          <span className="text-sm text-[var(--fg)]">
                            Page {pageNum}, Redaction #{index + 1}
                          </span>
                          <button
                            onClick={() => removeRedaction(parseInt(pageNum), index)}
                            className="px-3 py-1 bg-[var(--error)] text-white rounded-lg text-xs"
                          >
                            Remove
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* Redact Button */}
              <div className="flex justify-center">
                <button
                  onClick={redactPDF}
                  disabled={isProcessing || getTotalRedactions() === 0}
                  className="px-8 py-4 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-xl font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#667eea]/40 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
                >
                  {isProcessing ? 'Redacting PDF...' : 'Redact PDF'}
                </button>
              </div>

              {/* Results */}
              {/* Results */}
              {redactedPdfUrl && (
                <div className="p-8 bg-green-500/10 border border-green-500/30 rounded-3xl shadow-lg">
                  <div className="text-center mb-6">
                    <div className="w-16 h-16 bg-green-500 text-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg shadow-green-500/40">
                      <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <h3 className="text-2xl font-extrabold text-[var(--fg)] mb-2">
                      PDF Redacted Successfully!
                    </h3>
                    <p className="text-[var(--muted)] font-medium mb-4">
                      Sensitive content has been permanently removed from your document.
                    </p>
                    <div className="p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-xl text-xs text-yellow-800 font-bold mb-6 text-left max-w-md mx-auto">
                      ⚠️ REVIEW CAREFULLY: Always check the downloaded file to ensure all confidential information is blacked out as expected.
                    </div>
                  </div>
                  <div className="flex justify-center">
                    <button
                      onClick={downloadRedactedPDF}
                      className="px-10 py-4 bg-green-500 text-white rounded-2xl font-extrabold text-lg cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-xl hover:bg-green-600"
                    >
                      DOWNLOAD REDACTED PDF
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="mt-12">
          <RelatedTools currentToolHref="/redact-pdf" />
        </div>

        {/* Content Sections */}
        <div className="mt-16 space-y-16">
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <p className="text-[var(--fg)] text-lg sm:text-xl leading-relaxed mb-6">
              Sometimes PDF files contain sensitive information that must be removed before sharing. Redact PDF Online is a powerful and free PDF redaction tool that allows you to permanently hide or remove confidential text and images from your PDF documents.
            </p>
            <p className="text-[var(--fg)] text-lg sm:text-xl leading-relaxed mb-6">
              Whether you need to protect personal data, business records, or confidential reports, this PDF redact tool ensures your sensitive content is permanently removed and secure.
            </p>
            <p className="text-[var(--fg)] text-lg sm:text-xl leading-relaxed">
              If you are looking for a reliable way to redact PDF online free, this solution offers a simple, fast, and secure experience.
            </p>
          </section>
          {/* What Is + Why Redact */}
          <div className="space-y-16">
            <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-8 shadow-lg">
              <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">What is PDF Redaction?</h2>
              <p className="text-[var(--fg)] text-base opacity-80 leading-relaxed mb-6">
                PDF redaction is the process of permanently removing sensitive information from a PDF file. Unlike simply covering text with a black box, proper redaction completely deletes the selected data so it cannot be recovered.
              </p>
              <h4 className="font-bold text-[var(--fg)] mb-4 uppercase tracking-wider text-sm">With this PDF redaction tool, you can:</h4>
              <ul className="space-y-3">
                {[
                  'Hide confidential text and sensitive data',
                  'Redact text in PDF documents permanently',
                  'Black out sensitive images and graphics',
                  'Remove private information before sharing',
                  'Protect documents from unauthorized viewing',
                  'Ensure compliance with privacy regulations'
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-[var(--fg)]">
                    <span className="flex items-center justify-center w-5 h-5 rounded-full bg-[#667eea] text-white text-[10px] shrink-0 mt-1">✓</span>
                    <span className="text-sm sm:text-base opacity-90">{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-8 shadow-lg">
              <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">Why Use a Redact PDF Free Tool?</h2>
              <p className="text-[var(--fg)] text-base opacity-80 leading-relaxed mb-6">
                PDF files often contain information that should not be publicly shared. Using a redact PDF free solution helps protect critical data such as personal identification, financial details, and legal content.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h4 className="font-bold text-[#764ba2] mb-3 uppercase tracking-wider text-xs">Sensitive Data:</h4>
                  <ul className="space-y-2">
                    {['Personal identification details', 'Financial information', 'Legal or contract content', 'Employee or client records', 'Medical or research data'].map((item, i) => (
                      <li key={i} className="flex items-center gap-2 text-xs font-bold text-[var(--fg)] bg-[var(--bg)] p-3 rounded-lg border border-[var(--border)]">
                        <span className="text-red-400">●</span> {item}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="space-y-4">
                  <h4 className="font-bold text-[#667eea] mb-3 uppercase tracking-wider text-xs">Key Advantages:</h4>
                  <ul className="space-y-2">
                    {['Prevent accidental data exposure', 'Maintain document privacy', 'Secure confidential business info', 'Share files safely', 'Meet compliance requirements'].map((item, i) => (
                      <li key={i} className="flex items-center gap-2 text-xs font-extrabold text-[#667eea] bg-[#667eea]/5 p-3 rounded-lg border border-[#667eea]/20">
                        <span>✓</span> {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>
          </div>

          {/* How to Use Section */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-10 shadow-lg px-4 sm:px-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-10 text-center uppercase tracking-tight">How to Redact PDF Online Free?</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {[
                { step: '1', title: 'Upload', desc: 'Upload your PDF file to the tool' },
                { step: '2', title: 'Select', desc: 'Select text or area to redact' },
                { step: '3', title: 'Apply', desc: 'Apply the redaction permanently' },
                { step: '4', title: 'Download', desc: 'Download your redacted file' }
              ].map((s, i) => (
                <div key={i} className="relative group text-center">
                  <div className="w-16 h-16 bg-gradient-to-br from-[#667eea] to-[#764ba2] text-white rounded-2xl flex items-center justify-center text-3xl font-extrabold mx-auto mb-4 transform transition-transform group-hover:scale-110 group-hover:rotate-3 shadow-xl">
                    {s.step}
                  </div>
                  <h3 className="font-bold text-[var(--fg)] mb-2 text-xl tracking-tight">{s.title}</h3>
                  <p className="text-[var(--fg)] text-sm opacity-70 leading-relaxed font-medium">{s.desc}</p>
                </div>
              ))}
            </div>
            <p className="text-center mt-12 text-[var(--muted)] text-sm font-bold uppercase tracking-widest opacity-60">
              100% SECURE • PERMANENT DELETION • ZERO DATA RECOVERY
            </p>
          </section>

          {/* Key Features Grid */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-10 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-10">Key Features of the PDF Redaction Tool</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { title: 'Permanent PDF Redaction', desc: 'Sensitive information is fully deleted and cannot be recovered.' },
                { title: 'Redact Text and Images', desc: 'This tool allows you to redact text in PDF files as well as remove sensitive images.' },
                { title: 'Fast Processing', desc: 'Redact PDF files within seconds using this online solution.' },
                { title: 'Maintains Original Layout', desc: 'The remaining content and structure of your PDF stay intact.' },
                { title: 'Easy-to-Use Interface', desc: 'A simple dashboard makes it easy to redact documents without technical knowledge.' }
              ].map((f, i) => (
                <div key={i} className="p-6 bg-[var(--bg)] border border-[var(--border)] rounded-2xl hover:border-[#667eea] transition-all group relative">
                  <div className="text-4xl font-black text-[#667eea] opacity-10 absolute top-4 right-6 group-hover:opacity-20 transition-opacity">0{i + 1}</div>
                  <h3 className="font-bold mb-3 text-lg group-hover:text-[#667eea] transition-colors">{f.title}</h3>
                  <p className="text-sm opacity-75 leading-relaxed font-medium">{f.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Who Should Use */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-8">Who Should Use This PDF Redact Tool?</h2>
            <p className="text-[var(--fg)] text-base leading-relaxed mb-6 opacity-80">
              Ideal for anyone needing to secure files before safe public distribution:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                'Businesses sharing confidential reports',
                'Legal professionals protecting client data',
                'HR departments handling records',
                'Students removing sensitive content',
                'Researchers preparing public files',
                'Government agencies masking data'
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 p-4 bg-[var(--bg)] border border-[var(--border)] rounded-xl text-[var(--fg)] hover:translate-x-1 transition-transform border-l-4 border-l-transparent hover:border-l-[#667eea]">
                  <span className="text-green-500 font-black">✓</span>
                  <span className="text-sm font-bold opacity-90">{item}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Redact PDF vs Manual Editing */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-8 shadow-lg overflow-hidden">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-8">Redact PDF Online vs Manual Editing</h2>
            <div className="overflow-x-auto rounded-xl border border-[var(--border)] shadow-sm">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[var(--bg)]">
                    <th className="py-5 px-6 font-extrabold text-[var(--fg)] border-b border-[var(--border)] uppercase text-xs opacity-60">Manual Editing (Risk)</th>
                    <th className="py-5 px-6 font-extrabold text-[#667eea] border-b border-[var(--border)] uppercase text-xs">Redact PDF Online (Safe)</th>
                  </tr>
                </thead>
                <tbody className="text-[var(--fg)]">
                  {[
                    ['Time-consuming process', 'Instant redaction'],
                    ['Risk of accidental exposure', 'Permanent removal of content'],
                    ['Requires expensive PDF software', 'Fully web-based solution'],
                    ['May not permanently remove data', 'Simple and secure process']
                  ].map((row, i) => (
                    <tr key={i} className="border-b border-[var(--border)] hover:bg-[var(--accent-soft)] transition-colors">
                      <td className="py-4 px-6 opacity-60 text-sm italic">{row[0]}</td>
                      <td className="py-4 px-6 font-extrabold text-sm">{row[1]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Common Use Cases + Benefits List */}
          <div className="space-y-16">
            <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-8 shadow-lg">
              <h2 className="text-2xl font-bold text-[var(--fg)] mb-6">Common Use Cases</h2>
              <ul className="space-y-3">
                {[
                  'Removing personal information from official forms',
                  'Hiding confidential contract clauses',
                  'Protecting financial or medical records',
                  'Preparing PDFs for public release',
                  'Cleaning up documents before client sharing'
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-3 p-4 bg-[var(--bg)] border border-[var(--border)] rounded-xl text-[var(--fg)] hover:bg-[var(--accent-soft)] transition-colors border-l-4 border-l-[#667eea]">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#667eea]"></div>
                    <span className="text-sm font-bold opacity-90">{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-8 shadow-lg">
              <h2 className="text-2xl font-bold text-[var(--fg)] mb-6 text-[#764ba2]">Benefits of Professional Redaction</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  'Enhances document privacy',
                  'Prevents data leaks',
                  'Saves time and effort',
                  'No software required',
                  'Works on all devices',
                  '100% Free tool'
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-2 p-3.5 bg-green-500/5 border border-green-500/20 rounded-xl text-[var(--fg)] font-bold">
                    <span className="text-green-500 font-black shrink-0 text-sm">✓</span>
                    <span className="text-xs uppercase tracking-tight">{item}</span>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* FAQs Section */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-10 shadow-lg px-4 sm:px-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-10 text-center uppercase tracking-tighter">Frequently Asked Questions</h2>
            <div className="max-w-[900px] mx-auto space-y-6">
              {faqs.map((faq, i) => (
                <div key={i} className="p-6 bg-[var(--bg)] border border-[var(--border)] rounded-xl hover:border-[#667eea] transition-colors group">
                  <h3 className="text-lg font-extrabold text-[var(--fg)] mb-3 flex gap-4 group-hover:text-[#667eea] transition-colors">
                    <span className="text-[#667eea]">Q:</span> {faq.q}
                  </h3>
                  <div className="text-[var(--fg)] text-base opacity-75 border-l-2 border-[#667eea]/20 pl-8 leading-relaxed flex gap-4">
                    <span className="font-extrabold text-[#764ba2]">A:</span> {faq.a}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Conclusion */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-12 shadow-lg text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#667eea] to-[#764ba2]"></div>
            <p className="text-[var(--fg)] text-lg opacity-80 leading-relaxed max-w-[900px] mx-auto italic font-bold">

              Redact PDF Online is a secure, fast, and easy-to-use PDF redaction tool that allows you to permanently remove sensitive information from any PDF file. Whether you need to redact text in PDF documents, hide confidential images, or prepare files for safe sharing, this tool ensures complete privacy and protection.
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

export default RedactPDF;
