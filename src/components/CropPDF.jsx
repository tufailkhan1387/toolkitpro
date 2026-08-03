import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PDFDocument } from 'pdf-lib';
import RelatedTools from './RelatedTools';

const CropPDF = () => {
  const [pdfFile, setPdfFile] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [totalPages, setTotalPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageMode, setPageMode] = useState('all'); // 'all' or 'current'
  const [cropArea, setCropArea] = useState(null); // {x, y, width, height}
  const [isSelecting, setIsSelecting] = useState(false);
  const [startPos, setStartPos] = useState(null);
  const [pageImage, setPageImage] = useState(null);
  const [croppedPdfUrl, setCroppedPdfUrl] = useState(null);
  const fileInputRef = useRef(null);
  const dropZoneRef = useRef(null);
  const containerRef = useRef(null);
  const imageRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    // Set meta tags
    document.title = 'Crop PDF Online – Free PDF Crop Tool to Trim and Resize PDF Pages';
    const metaDescription = document.querySelector('meta[name="description"]');
    const description = 'Crop PDF online free. Trim, resize, and adjust PDF pages quickly. Remove unwanted margins and white space with this powerful PDF crop tool. No signup required.';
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
      setCroppedPdfUrl(null);
      setCropArea(null);

      // Load PDF to get page count and render first page
      try {
        const arrayBuffer = await file.arrayBuffer();
        const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
        const pages = pdfDoc.getPageCount();
        setTotalPages(pages);
        setCurrentPage(1);
        await renderPage(arrayBuffer, 1);
      } catch (error) {
        console.error('Error loading PDF:', error);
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
      setCroppedPdfUrl(null);
      setCropArea(null);

      try {
        const arrayBuffer = await file.arrayBuffer();
        const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
        const pages = pdfDoc.getPageCount();
        setTotalPages(pages);
        setCurrentPage(1);
        await renderPage(arrayBuffer, 1);
      } catch (error) {
        console.error('Error loading PDF:', error);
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

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  const renderPage = async (pdfBytes, pageNumber) => {
    try {
      const pdfjsLib = await import('pdfjs-dist');
      const version = pdfjsLib.version || '5.4.530';
      pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${version}/build/pdf.worker.min.mjs`;

      const data = pdfBytes instanceof Uint8Array ? pdfBytes.buffer : pdfBytes;
      const loadingTask = pdfjsLib.getDocument({ data, useSystemFonts: true });
      const pdf = await loadingTask.promise;
      const page = await pdf.getPage(pageNumber);

      const viewport = page.getViewport({ scale: 1.5 });
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      canvas.width = viewport.width;
      canvas.height = viewport.height;

      const renderContext = {
        canvasContext: ctx,
        viewport: viewport
      };

      await page.render(renderContext).promise;
      await new Promise(resolve => setTimeout(resolve, 100));

      const imageUrl = canvas.toDataURL('image/png');
      setPageImage({
        url: imageUrl,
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
      setCropArea(null); // Reset crop area when page changes
      pdfFile.file.arrayBuffer().then(arrayBuffer => {
        renderPage(arrayBuffer, currentPage);
      });
    }
  }, [currentPage]);

  const handleMouseDown = (e) => {
    if (!pageImage || !imageRef.current) return;
    e.preventDefault();
    const rect = containerRef.current.getBoundingClientRect();
    const imgRect = imageRef.current.getBoundingClientRect();

    // Calculate position relative to the actual image
    const x = e.clientX - imgRect.left;
    const y = e.clientY - imgRect.top;

    // Only start selection if click is within image bounds
    if (x >= 0 && x <= imgRect.width && y >= 0 && y <= imgRect.height) {
      setIsSelecting(true);
      setStartPos({ x, y });
      setCropArea({ x, y, width: 0, height: 0 });
    }
  };

  const handleMouseMove = (e) => {
    if (!isSelecting || !startPos || !pageImage || !imageRef.current) return;
    e.preventDefault();

    const imgRect = imageRef.current.getBoundingClientRect();
    const currentX = e.clientX - imgRect.left;
    const currentY = e.clientY - imgRect.top;

    // Calculate relative to image
    const scaleX = pageImage.width / imgRect.width;
    const scaleY = pageImage.height / imgRect.height;

    const startX = startPos.x * scaleX;
    const startY = startPos.y * scaleY;
    const endX = currentX * scaleX;
    const endY = currentY * scaleY;

    const x = Math.min(startX, endX);
    const y = Math.min(startY, endY);
    const width = Math.abs(endX - startX);
    const height = Math.abs(endY - startY);

    // Constrain to image bounds
    const maxX = pageImage.width;
    const maxY = pageImage.height;

    setCropArea({
      x: Math.max(0, Math.min(x, maxX)),
      y: Math.max(0, Math.min(y, maxY)),
      width: Math.min(width, maxX - Math.max(0, Math.min(x, maxX))),
      height: Math.min(height, maxY - Math.max(0, Math.min(y, maxY)))
    });
  };

  const handleMouseUp = () => {
    setIsSelecting(false);
  };

  const resetCrop = () => {
    setCropArea(null);
  };

  const cropPDF = async () => {
    if (!pdfFile || !cropArea || !pageImage) return;

    setIsProcessing(true);
    setCroppedPdfUrl(null);

    try {
      const arrayBuffer = await pdfFile.file.arrayBuffer();
      const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
      const pages = pdfDoc.getPages();

      // Get the actual PDF page size for the first page (used as reference)
      const firstPage = pages[0];
      const { width: pdfWidth, height: pdfHeight } = firstPage.getSize();

      // Calculate scale factor: PDF dimensions / rendered image dimensions
      const scaleX = pdfWidth / pageImage.pageWidth;
      const scaleY = pdfHeight / pageImage.pageHeight;

      // Convert crop area from image coordinates to PDF coordinates
      // PDF coordinate system: origin at bottom-left, Y increases upward
      const cropX = cropArea.x * scaleX;
      const cropY = (pageImage.pageHeight - cropArea.y - cropArea.height) * scaleY;
      const cropWidth = cropArea.width * scaleX;
      const cropHeight = cropArea.height * scaleY;

      // Ensure crop box is within page bounds
      const finalX = Math.max(0, Math.min(cropX, pdfWidth));
      const finalY = Math.max(0, Math.min(cropY, pdfHeight));
      const finalWidth = Math.min(cropWidth, pdfWidth - finalX);
      const finalHeight = Math.min(cropHeight, pdfHeight - finalY);

      const pagesToCrop = pageMode === 'all'
        ? Array.from({ length: totalPages }, (_, i) => i)
        : [currentPage - 1];

      for (const pageIndex of pagesToCrop) {
        const page = pages[pageIndex];
        const { width: pageWidth, height: pageHeight } = page.getSize();

        // Calculate scale for this page (in case pages have different sizes)
        const pageScaleX = pageWidth / pdfWidth;
        const pageScaleY = pageHeight / pdfHeight;

        // Apply crop box to this page
        const pageCropX = finalX * pageScaleX;
        const pageCropY = finalY * pageScaleY;
        const pageCropWidth = finalWidth * pageScaleX;
        const pageCropHeight = finalHeight * pageScaleY;

        // Set crop box using pdf-lib's setCropBox method
        // The method expects: x, y, width, height (all in PDF points)
        page.setCropBox(pageCropX, pageCropY, pageCropWidth, pageCropHeight);
      }

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      setCroppedPdfUrl(url);
    } catch (error) {
      console.error('Error cropping PDF:', error);
      alert('Error cropping PDF. Please make sure the file is a valid PDF document and that the crop area is valid.');
    } finally {
      setIsProcessing(false);
    }
  };

  const downloadCroppedPDF = () => {
    if (croppedPdfUrl && pdfFile) {
      const a = document.createElement('a');
      a.href = croppedPdfUrl;
      a.download = `cropped_${pdfFile.name}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  const resetFile = () => {
    setPdfFile(null);
    setTotalPages(0);
    setCurrentPage(1);
    setCropArea(null);
    setPageImage(null);
    if (croppedPdfUrl) {
      URL.revokeObjectURL(croppedPdfUrl);
      setCroppedPdfUrl(null);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-6 text-white leading-tight">
          Crop PDF Online – Free PDF Crop Tool to Trim and Resize PDF Pages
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

              {/* Page Preview and Crop Area */}
              {pageImage && (
                <div className="space-y-4">
                  <div className="text-center">
                    <p className="text-sm text-[var(--muted)] mb-2">
                      Click and drag to select the area you want to keep. Resize if needed.
                    </p>
                  </div>

                  <div
                    ref={containerRef}
                    className="relative border-2 border-[var(--border)] rounded-xl overflow-hidden bg-gray-100"
                    style={{ maxHeight: '600px', overflow: 'auto' }}
                    onMouseDown={handleMouseDown}
                    onMouseMove={handleMouseMove}
                    onMouseUp={handleMouseUp}
                    onMouseLeave={handleMouseUp}
                  >
                    <img
                      ref={imageRef}
                      src={pageImage.url}
                      alt={`Page ${currentPage}`}
                      className="block max-w-full h-auto"
                      style={{ userSelect: 'none', pointerEvents: 'none' }}
                      draggable={false}
                    />

                    {cropArea && cropArea.width > 0 && cropArea.height > 0 && imageRef.current && (
                      <div
                        className="absolute border-2 border-[var(--accent)] bg-[var(--accent-soft)]/20"
                        style={{
                          left: imageRef.current.offsetLeft + (cropArea.x / pageImage.width) * imageRef.current.offsetWidth + 'px',
                          top: imageRef.current.offsetTop + (cropArea.y / pageImage.height) * imageRef.current.offsetHeight + 'px',
                          width: (cropArea.width / pageImage.width) * imageRef.current.offsetWidth + 'px',
                          height: (cropArea.height / pageImage.height) * imageRef.current.offsetHeight + 'px',
                          pointerEvents: 'none'
                        }}
                      >
                        <div className="absolute -top-6 left-0 text-xs text-[var(--accent)] font-medium whitespace-nowrap">
                          {Math.round(cropArea.width)} × {Math.round(cropArea.height)} px
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Page Navigation */}
                  {totalPages > 1 && (
                    <div className="flex items-center justify-center gap-4">
                      <button
                        onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                        disabled={currentPage === 1}
                        className="px-4 py-2 border border-[var(--border)] rounded-xl text-[var(--fg)] hover:bg-[var(--accent-soft)] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                      >
                        ← Previous
                      </button>
                      <span className="text-sm text-[var(--fg)]">
                        Page {currentPage} of {totalPages}
                      </span>
                      <button
                        onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                        disabled={currentPage === totalPages}
                        className="px-4 py-2 border border-[var(--border)] rounded-xl text-[var(--fg)] hover:bg-[var(--accent-soft)] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                      >
                        Next →
                      </button>
                    </div>
                  )}

                  {/* Reset Crop Button */}
                  {cropArea && (
                    <div className="flex justify-center">
                      <button
                        onClick={resetCrop}
                        className="px-4 py-2 text-[var(--fg)] border border-[var(--border)] rounded-xl hover:bg-[var(--accent-soft)] transition-colors"
                      >
                        Reset all
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Pages Option */}
              <div className="space-y-3">
                <h4 className="text-sm font-bold text-[var(--fg)] uppercase tracking-wider opacity-60">Apply To</h4>
                <div className="flex gap-2">
                  {[
                    { value: 'all', label: 'All Pages' },
                    { value: 'current', label: 'Current Page' }
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => setPageMode(opt.value)}
                      className={`flex-1 py-3 px-4 rounded-xl border text-sm font-bold transition-all ${pageMode === opt.value
                        ? 'bg-[#667eea] border-[#667eea] text-white shadow-lg shadow-[#667eea]/40'
                        : 'bg-[var(--card-bg)] border-[var(--border)] text-[var(--fg)] hover:border-[#667eea]'
                        }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Crop Button */}
              <div className="flex justify-center pt-4">
                <button
                  onClick={cropPDF}
                  disabled={isProcessing || !cropArea || cropArea.width === 0 || cropArea.height === 0}
                  className="px-12 py-5 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-2xl font-extrabold text-lg cursor-pointer transition-all hover:-translate-y-1 hover:shadow-2xl hover:shadow-[#667eea]/40 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
                >
                  {isProcessing ? 'CROPPING PDF...' : 'CROP PDF'}
                </button>
              </div>

              {/* Results */}
              {croppedPdfUrl && (
                <div className="p-8 bg-green-500/10 border border-green-500/30 rounded-3xl">
                  <div className="text-center mb-6">
                    <div className="w-16 h-16 bg-green-500 text-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg shadow-green-500/40">
                      <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <h3 className="text-2xl font-extrabold text-[var(--fg)] mb-2">
                      PDF Cropped Successfully!
                    </h3>
                    <p className="text-[var(--muted)] font-medium">
                      Your cropped PDF is ready for download.
                    </p>
                  </div>
                  <div className="flex justify-center">
                    <button
                      onClick={downloadCroppedPDF}
                      className="px-10 py-4 bg-green-500 text-white rounded-2xl font-bold text-lg cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-xl hover:bg-green-600"
                    >
                      Download Cropped PDF
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
        <div className="mt-12">
          <RelatedTools currentToolHref="/crop-pdf" />
        </div>

        {/* SEO Content Sections */}
        <div className="mt-16 space-y-12">
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <p className="text-[var(--fg)] text-lg sm:text-xl leading-relaxed mb-6">
              Sometimes PDF files contain unwanted margins, blank spaces, or unnecessary content around the edges. Crop PDF Online is a free and powerful PDF crop tool that allows you to trim, resize, and adjust PDF pages quickly and accurately.
            </p>
            <p className="text-[var(--fg)] text-lg sm:text-xl leading-relaxed">
              Whether you want to remove white space, focus on specific content, or adjust page layout for printing, this PDF page cropper makes the process simple and efficient. If you are searching for a way to crop PDF free without installing software, this online solution provides a fast and reliable way to customize your documents.
            </p>
          </section>
          {/* What is + Why Crop */}
          <div className="space-y-8">
            <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
              <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">What is Crop PDF?</h2>
              <p className="text-[var(--fg)] text-base leading-relaxed mb-4 opacity-80">
                Crop PDF is an easy-to-use online tool that lets you adjust the visible area of your PDF pages by trimming unwanted edges. It works as a professional PDF page cropper, allowing you to crop PDF pages online in just a few clicks.
              </p>
              <p className="text-[var(--fg)] text-base leading-relaxed mb-4 opacity-80">
                With this tool, you can:
              </p>
              <ul className="space-y-3">
                {[
                  'Remove extra margins from PDF',
                  'Trim white space',
                  'Resize PDF pages',
                  'Focus on specific sections',
                  'Improve document presentation'
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-[var(--fg)]">
                    <span className="flex items-center justify-center w-5 h-5 rounded-full bg-[#667eea] text-white text-[10px] shrink-0 mt-1">✓</span>
                    <span className="text-sm sm:text-base opacity-90">{item}</span>
                  </li>
                ))}
              </ul>
              <p className="text-[var(--fg)] text-sm mt-4 opacity-70 italic">
                It helps you create cleaner, sharper, and more professional-looking documents without altering the original content.
              </p>
            </section>

            <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
              <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">Why Crop a PDF File?</h2>
              <p className="text-[var(--fg)] text-base leading-relaxed mb-4 opacity-80">
                PDF files often include:
              </p>
              <ul className="space-y-3 mb-6">
                {[
                  'Large white margins',
                  'Scanned borders',
                  'Unnecessary page edges',
                  'Formatting inconsistencies'
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-[var(--fg)]">
                    <span className="flex items-center justify-center w-5 h-5 rounded-full bg-[#764ba2] text-white text-[10px] shrink-0 mt-1">✓</span>
                    <span className="text-sm sm:text-base opacity-90">{item}</span>
                  </li>
                ))}
              </ul>
              <p className="text-[var(--fg)] text-base leading-relaxed mb-4 opacity-80">
                When you crop PDF pages online, you can:
              </p>
              <ul className="space-y-3">
                {[
                  'Improve readability',
                  'Reduce visual clutter',
                  'Optimize pages for printing',
                  'Create a cleaner layout',
                  'Highlight important content'
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-[var(--fg)]">
                    <span className="flex items-center justify-center w-5 h-5 rounded-full bg-[#667eea] text-white text-[10px] shrink-0 mt-1">✓</span>
                    <span className="text-sm sm:text-base opacity-90">{item}</span>
                  </li>
                ))}
              </ul>
              <p className="text-[var(--fg)] text-sm mt-4 opacity-70 italic">
                Cropping enhances document quality while maintaining the original text and formatting.
              </p>
            </section>
          </div>

          {/* How to Use */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-8 text-center">How to Use the PDF Crop Tool?</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
              {[
                { step: '1', title: 'Upload', desc: 'Upload your PDF file.' },
                { step: '2', title: 'Select', desc: 'Select the area you want to keep.' },
                { step: '3', title: 'Adjust', desc: 'Adjust margins as needed.' },
                { step: '4', title: 'Crop', desc: 'Click the crop button.' },
                { step: '5', title: 'Download', desc: 'Download the cropped PDF instantly.' }
              ].map((s, i) => (
                <div key={i} className="relative group">
                  <div className="w-14 h-14 bg-gradient-to-br from-[#667eea] to-[#764ba2] text-white rounded-2xl flex items-center justify-center text-2xl font-bold mx-auto mb-4 transform transition-transform group-hover:scale-110 group-hover:rotate-3 shadow-lg">
                    {s.step}
                  </div>
                  <h3 className="font-bold text-[var(--fg)] mb-2 text-center text-lg">{s.title}</h3>
                  <p className="text-[var(--fg)] text-sm opacity-70 text-center leading-relaxed">{s.desc}</p>
                  {i < 4 && <div className="hidden lg:block absolute top-7 -right-3 w-6 h-[2px] bg-gradient-to-r from-[#667eea] to-[#764ba2] opacity-30"></div>}
                </div>
              ))}
            </div>
            <p className="text-center mt-8 text-[var(--muted)] text-sm sm:text-base">
              The tool processes your file quickly while maintaining original formatting and high-quality output.
            </p>
          </section>

          {/* Key Features */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-8">Key Features of Crop PDF Free Tool</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { title: 'Remove Unwanted Margins', desc: 'Trim extra white space from all sides.' },
                { title: 'Custom Crop Area', desc: 'Select specific sections of each page.' },
                { title: 'Batch Cropping', desc: 'Apply cropping settings to multiple pages at once.' },
                { title: 'Fast Processing', desc: 'Get your edited PDF within seconds.' },
                { title: 'Maintains Quality', desc: 'Preserves text clarity and layout structure.' }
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
            <p className="mt-6 text-[var(--muted)] text-sm text-center">
              This makes it one of the most reliable tools to crop PDF free online.
            </p>
          </section>

          {/* Who Can Benefit */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-8">Who Can Benefit from This PDF Page Cropper?</h2>
            <p className="text-[var(--fg)] text-base leading-relaxed mb-6 opacity-80">
              This online PDF page cropper is ideal for:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                'Students cleaning scanned assignments',
                'Professionals preparing reports',
                'Designers adjusting layouts',
                'Businesses formatting official documents',
                'Anyone improving PDF presentation'
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 p-4 bg-[var(--bg)] border border-[var(--border)] rounded-xl text-[var(--fg)] hover:bg-[var(--accent-soft)] transition-colors">
                  <span className="text-[#667eea] font-bold">✓</span>
                  <span className="text-sm font-medium">{item}</span>
                </div>
              ))}
            </div>
            <p className="mt-6 text-[var(--muted)] text-sm text-center">
              It helps make documents more polished and professional.
            </p>
          </section>

          {/* Crop PDF vs Manual Editing */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">Crop PDF vs Manual Editing</h2>
            <div className="overflow-x-auto rounded-xl border border-[var(--border)]">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[var(--bg)] text-[var(--fg)]">
                    <th className="py-5 px-6 font-bold border-b border-[var(--border)]">Manual PDF Editing</th>
                    <th className="py-5 px-6 font-bold border-b border-[var(--border)]">Online PDF Crop Tool</th>
                  </tr>
                </thead>
                <tbody className="text-[var(--fg)]">
                  {[
                    ['Requires advanced software', 'Works directly in your browser'],
                    ['Time-consuming', 'Quick and simple process'],
                    ['Complex adjustments', 'Easy margin control'],
                    ['Risk of formatting issues', 'Maintains original layout']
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
              Using an online tool to crop PDF pages online saves time and effort.
            </p>
          </section>

          {/* Common Use Cases + Benefits */}
          <div className="space-y-8">
            <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
              <h2 className="text-2xl font-bold text-[var(--fg)] mb-6">Common Use Cases</h2>
              <ul className="space-y-4">
                {[
                  'Removing scan borders',
                  'Trimming white margins',
                  'Preparing PDFs for printing',
                  'Cleaning up eBook pages',
                  'Adjusting presentation slides'
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-3 p-3 bg-[var(--bg)] border border-[var(--border)] rounded-lg text-[var(--fg)] hover:translate-x-1 transition-transform">
                    <span className="w-2 h-2 rounded-full bg-[#667eea]"></span>
                    <span className="text-sm sm:text-base opacity-90">{item}</span>
                  </li>
                ))}
              </ul>
              <p className="text-[var(--muted)] text-sm mt-4">
                This PDF crop tool ensures your document looks clean, structured, and professional.
              </p>
            </section>

            <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
              <h2 className="text-2xl font-bold text-[var(--fg)] mb-6">Benefits of Using Crop PDF Online</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  'Saves time',
                  'No software installation required',
                  'Maintains document quality',
                  'Easy to use',
                  'Works on all devices'
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-2 p-3 bg-[var(--bg)] border border-[var(--border)] rounded-lg text-[var(--fg)]">
                    <span className="text-green-500 font-bold shrink-0">✓</span>
                    <span className="text-sm font-medium">{item}</span>
                  </div>
                ))}
              </div>
              <p className="mt-6 text-sm text-[var(--muted)] leading-relaxed">
                You can crop PDF online anytime and anywhere without technical skills.
              </p>
            </section>
          </div>

          {/* Closing Statement */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <p className="text-[var(--fg)] text-base leading-relaxed opacity-80 text-center">
              Crop PDF Online is a fast, reliable, and easy-to-use solution for trimming unwanted margins and adjusting page layout instantly. Whether you want to crop PDF free, resize pages, or improve document presentation, this professional PDF page cropper delivers high-quality results in seconds.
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

export default CropPDF;
