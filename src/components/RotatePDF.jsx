import { useState, useRef, useEffect } from 'react';
import { PDFDocument, degrees } from 'pdf-lib';
import RelatedTools from './RelatedTools';
import { Link } from 'react-router-dom';
import { useToolFaqs } from '../hooks/useToolFaqs';

// Shown unless the FAQs are edited in the admin panel (Admin → FAQs).
const DEFAULT_FAQS = [
  { q: 'Can I rotate a single page in a PDF file?', a: 'Yes, you can rotate specific pages in PDF without affecting the rest of the document.' },
  { q: 'Does PDF rotate affect document quality?', a: 'No, rotating a PDF file does not reduce text clarity or image quality.' },
  { q: 'Can I rotate the entire PDF document at once?', a: 'Yes, you can rotate all pages in your PDF document using the "Rotate All" buttons.' },
  { q: 'Is the rotate PDF tool free?', a: 'Yes, you can rotate PDF online free without any cost or hidden charges.' }
];

const RotatePDF = () => {
  const faqs = useToolFaqs('/rotate-pdf', DEFAULT_FAQS);
  const [pdfFile, setPdfFile] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [totalPages, setTotalPages] = useState(0);
  const [pageRotations, setPageRotations] = useState({}); // {pageIndex: rotationAngle}
  const [pageImages, setPageImages] = useState([]);
  const [rotatedPdfUrl, setRotatedPdfUrl] = useState(null);
  const fileInputRef = useRef(null);
  const dropZoneRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    // Set meta tags
    document.title = 'Rotate PDF Online Free – Rotate PDF Pages Instantly';
    const metaDescription = document.querySelector('meta[name="description"]');
    const description = 'Rotate PDF online free. Rotate PDF pages instantly without affecting document quality. Fix sideways or upside-down pages in seconds. No signup required.';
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
      setRotatedPdfUrl(null);
      setPageRotations({});

      try {
        const arrayBuffer = await file.arrayBuffer();
        await loadPDFPages(arrayBuffer);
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
      setRotatedPdfUrl(null);
      setPageRotations({});

      try {
        const arrayBuffer = await file.arrayBuffer();
        await loadPDFPages(arrayBuffer);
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

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  const loadPDFPages = async (pdfBytes) => {
    try {
      const pdfjsLib = await import('pdfjs-dist');
      const version = pdfjsLib.version || '5.4.530';
      pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${version}/build/pdf.worker.min.mjs`;

      const data = pdfBytes instanceof Uint8Array ? pdfBytes.buffer : pdfBytes;
      const loadingTask = pdfjsLib.getDocument({ data, useSystemFonts: true });
      const pdf = await loadingTask.promise;
      const numPages = pdf.numPages;
      setTotalPages(numPages);

      const images = [];
      for (let i = 1; i <= numPages; i++) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 1.2 });
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = viewport.width;
        canvas.height = viewport.height;

        const renderContext = {
          canvasContext: ctx,
          viewport: viewport
        };

        await page.render(renderContext).promise;
        await new Promise(resolve => setTimeout(resolve, 50));

        const imageUrl = canvas.toDataURL('image/png');
        images.push({
          url: imageUrl,
          width: viewport.width,
          height: viewport.height
        });
      }

      setPageImages(images);
    } catch (error) {
      console.error('Error loading PDF pages:', error);
      throw error;
    }
  };

  const rotatePage = (pageIndex, direction) => {
    const currentRotation = pageRotations[pageIndex] || 0;
    const rotationChange = direction === 'right' ? 90 : -90;
    const newRotation = (currentRotation + rotationChange) % 360;
    // Normalize to 0, 90, 180, 270
    const normalizedRotation = ((newRotation % 360) + 360) % 360;

    setPageRotations({
      ...pageRotations,
      [pageIndex]: normalizedRotation
    });
  };

  const rotateAllPages = (direction) => {
    const rotationChange = direction === 'right' ? 90 : -90;
    const newRotations = {};

    for (let i = 0; i < totalPages; i++) {
      const currentRotation = pageRotations[i] || 0;
      const newRotation = (currentRotation + rotationChange) % 360;
      const normalizedRotation = ((newRotation % 360) + 360) % 360;
      newRotations[i] = normalizedRotation;
    }

    setPageRotations(newRotations);
  };

  const resetRotations = () => {
    setPageRotations({});
  };

  const rotatePDF = async () => {
    if (!pdfFile) return;

    setIsProcessing(true);
    setRotatedPdfUrl(null);

    try {
      const arrayBuffer = await pdfFile.file.arrayBuffer();
      const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
      const pages = pdfDoc.getPages();

      // Apply rotations to each page using setRotation
      for (let i = 0; i < pages.length; i++) {
        const targetRotation = pageRotations[i];
        if (targetRotation !== undefined && targetRotation !== 0) {
          // pdf-lib setRotation accepts degrees helper or number
          // Ensure rotation is one of: 0, 90, 180, 270
          const validRotation = targetRotation % 360;
          if (validRotation === 90 || validRotation === 180 || validRotation === 270) {
            pages[i].setRotation(degrees(validRotation));
          } else if (validRotation === 0) {
            pages[i].setRotation(degrees(0));
          }
        }
      }

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      setRotatedPdfUrl(url);
    } catch (error) {
      console.error('Error rotating PDF:', error);
      // Fallback: try without degrees helper
      try {
        await rotatePDFFallback();
      } catch (fallbackError) {
        console.error('Fallback rotation method also failed:', fallbackError);
        alert('Error rotating PDF. Please make sure the file is a valid PDF document.');
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const rotatePDFFallback = async () => {
    const arrayBuffer = await pdfFile.file.arrayBuffer();
    const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
    const pages = pdfDoc.getPages();

    // Apply rotations - get current rotation and add relative rotation
    for (let i = 0; i < pages.length; i++) {
      const targetRotation = pageRotations[i];
      if (targetRotation !== undefined && targetRotation !== 0) {
        try {
          // Get current rotation angle
          const rotationObj = pages[i].getRotation();
          const currentRotation = rotationObj ? rotationObj.angle : 0;

          // Calculate the relative rotation needed
          const relativeRotation = targetRotation - currentRotation;
          const normalizedRotation = ((relativeRotation % 360) + 360) % 360;

          // Only apply if rotation is needed
          if (normalizedRotation !== 0) {
            // Convert to valid rotation: 90, 180, or 270
            const validRotation = Math.round(normalizedRotation / 90) * 90;
            if (validRotation === 90 || validRotation === 180 || validRotation === 270) {
              const newRotation = (currentRotation + validRotation) % 360;
              pages[i].setRotation(degrees(newRotation));
            }
          }
        } catch (e) {
          console.warn(`Could not rotate page ${i + 1}:`, e);
        }
      }
    }

    const pdfBytes = await pdfDoc.save();
    const blob = new Blob([pdfBytes], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    setRotatedPdfUrl(url);
  };

  const downloadRotatedPDF = () => {
    if (rotatedPdfUrl && pdfFile) {
      const a = document.createElement('a');
      a.href = rotatedPdfUrl;
      a.download = `rotated_${pdfFile.name}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  const resetFile = () => {
    setPdfFile(null);
    setTotalPages(0);
    setPageRotations({});
    setPageImages([]);
    if (rotatedPdfUrl) {
      URL.revokeObjectURL(rotatedPdfUrl);
      setRotatedPdfUrl(null);
    }
  };

  const getRotationStyle = (rotation) => {
    return {
      transform: `rotate(${rotation}deg)`,
      transition: 'transform 0.3s ease'
    };
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] font-sans">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-6 text-white leading-tight">
          Rotate PDF Online Free – Rotate PDF Pages Instantly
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

              {/* Rotation Controls Panel */}
              <div className="p-6 bg-[var(--bg)] border border-[var(--border)] rounded-2xl shadow-sm overflow-hidden relative group">
                <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-[#667eea] to-[#764ba2]"></div>
                <div className="flex flex-wrap items-center justify-between gap-6 relative z-10">
                  <div>
                    <h3 className="text-lg font-bold text-[var(--fg)] uppercase tracking-wider mb-1">
                      Rotation Controls
                    </h3>
                    <p className="text-sm text-[var(--muted)] font-medium">
                      Adjust all pages at once or individual previews below
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2.5">
                    <button
                      onClick={() => rotateAllPages('left')}
                      className="px-5 py-3 bg-[var(--card-bg)] border-2 border-[var(--border)] rounded-xl text-[var(--fg)] font-bold hover:border-[#667eea] hover:text-[#667eea] transition-all flex items-center gap-2 active:scale-95"
                    >
                      <span className="text-lg rotate-45">↺</span>
                      <span>Rotate All Left</span>
                    </button>
                    <button
                      onClick={() => rotateAllPages('right')}
                      className="px-5 py-3 bg-[var(--card-bg)] border-2 border-[var(--border)] rounded-xl text-[var(--fg)] font-bold hover:border-[#764ba2] hover:text-[#764ba2] transition-all flex items-center gap-2 active:scale-95"
                    >
                      <span className="text-lg -rotate-45">↻</span>
                      <span>Rotate All Right</span>
                    </button>
                    <button
                      onClick={resetRotations}
                      className="px-5 py-3 bg-[var(--error)]/5 border-2 border-[var(--error)]/20 text-[var(--error)] rounded-xl font-bold hover:bg-[var(--error)] hover:text-white transition-all active:scale-95"
                    >
                      Reset All
                    </button>
                  </div>
                </div>
              </div>

              {/* Page Previews */}
              {pageImages.length > 0 && (
                <div className="space-y-6">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-1 bg-[#667eea] rounded-full"></div>
                    <h3 className="text-xl font-bold text-[var(--fg)]">
                      PDF Page Previews
                    </h3>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {pageImages.map((pageImage, index) => {
                      const rotation = pageRotations[index] || 0;
                      return (
                        <div
                          key={index}
                          className="relative p-5 bg-[var(--bg)] border border-[var(--border)] rounded-2xl shadow-sm hover:shadow-md hover:border-[#667eea]/50 transition-all group"
                        >
                          <div className="flex justify-between items-center mb-4">
                            <span className="text-xs font-bold text-[var(--muted)] uppercase tracking-widest bg-[var(--card-bg)] px-2 py-1 rounded">
                              Page {index + 1}
                            </span>
                            {rotation !== 0 && (
                              <span className="text-xs font-bold text-[#667eea] bg-[#667eea]/10 px-2 py-1 rounded-full animate-pulse">
                                {rotation}° Rotated
                              </span>
                            )}
                          </div>

                          <div className="relative flex justify-center items-center min-h-[250px] bg-white border border-[var(--border)] shadow-inner rounded-xl overflow-hidden p-4 group-hover:bg-[var(--accent-soft)]/20 transition-colors">
                            <img
                              src={pageImage.url}
                              alt={`Page ${index + 1}`}
                              className="max-w-full max-h-[220px] object-contain shadow-lg"
                              style={getRotationStyle(rotation)}
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-3 mt-4">
                            <button
                              onClick={() => rotatePage(index, 'left')}
                              className="px-4 py-2.5 bg-[var(--card-bg)] border border-[var(--border)] rounded-xl text-[var(--fg)] font-bold hover:bg-[#667eea] hover:text-white transition-all flex items-center justify-center gap-2"
                            >
                              <span className="text-lg">↺</span> Left
                            </button>
                            <button
                              onClick={() => rotatePage(index, 'right')}
                              className="px-4 py-2.5 bg-[var(--card-bg)] border border-[var(--border)] rounded-xl text-[var(--fg)] font-bold hover:bg-[#764ba2] hover:text-white transition-all flex items-center justify-center gap-2"
                            >
                              <span className="text-lg">↻</span> Right
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Rotate Button */}
              <div className="flex justify-center flex-col items-center gap-4 pt-6">
                <button
                  onClick={rotatePDF}
                  disabled={isProcessing}
                  className="px-12 py-5 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-2xl font-extrabold text-xl cursor-pointer transition-all hover:-translate-y-1 hover:shadow-2xl hover:shadow-[#667eea]/40 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
                >
                  {isProcessing ? 'PROCESSING ROTATION...' : 'ROTATE PDF NOW'}
                </button>
                <p className="text-xs text-[var(--muted)] font-bold uppercase tracking-tighter">Instant processing • No quality loss</p>
              </div>

              {/* Results */}
              {rotatedPdfUrl && (
                <div className="p-8 bg-green-500/10 border border-green-500/30 rounded-3xl shadow-lg">
                  <div className="text-center mb-6">
                    <div className="w-16 h-16 bg-green-500 text-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg shadow-green-500/40">
                      <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <h3 className="text-2xl font-extrabold text-[var(--fg)] mb-2">
                      PDF Rotated Successfully!
                    </h3>
                    <p className="text-[var(--muted)] font-medium">
                      All orientation adjustments have been applied to your document.
                    </p>
                  </div>
                  <div className="flex justify-center">
                    <button
                      onClick={downloadRotatedPDF}
                      className="px-10 py-4 bg-green-500 text-white rounded-2xl font-extrabold text-lg cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-xl hover:bg-green-600"
                    >
                      DOWNLOAD UPDATED PDF
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className='mt-12'>
          {/* Related Tools */}
          <RelatedTools currentToolHref="/rotate-pdf" />
        </div>

        {/* Content Sections */}
        <div className="mt-16 space-y-16">
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <p className="text-[var(--fg)] text-lg sm:text-xl leading-relaxed mb-6">
              Sometimes PDF pages appear sideways or upside down, making them difficult to read. Rotate PDF online free is a simple and efficient solution that allows you to rotate PDF pages instantly without affecting document quality.
            </p>
            <p className="text-[var(--fg)] text-lg sm:text-xl leading-relaxed mb-6">
              Whether you need to rotate a PDF document from a scanner or adjust a PDF file captured on your phone, this rotate PDF tool helps you fix page orientation in seconds.
            </p>
            <p className="text-[var(--fg)] text-lg sm:text-xl leading-relaxed">
              If you are looking for a fast and reliable way to rotate PDF pages online, this free tool makes the process quick and hassle free.
            </p>
          </section>
          {/* What Is + Why Rotate */}
          <div className="gap-8">
            <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-8 shadow-lg">
              <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">What is Rotate PDF?</h2>
              <p className="text-[var(--fg)] text-base opacity-80 leading-relaxed mb-6">
                Rotate PDF is an online utility designed to help you rotate PDF pages and correct orientation issues easily. With this PDF rotate tool, you can adjust the layout of your document without changing its content or formatting.
              </p>
              <h4 className="font-bold text-[var(--fg)] mb-4 uppercase tracking-wider text-sm">Capabilities:</h4>
              <ul className="space-y-3">
                {[
                  'Rotate PDF pages 90, 180, or 270 degrees',
                  'Rotate specific pages in PDF',
                  'Rotate an entire PDF file at once',
                  'Fix sideways or upside down documents',
                  'Maintain original formatting and quality'
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-[var(--fg)]">
                    <span className="flex items-center justify-center w-5 h-5 rounded-full bg-[#667eea] text-white text-[10px] shrink-0 mt-1">✓</span>
                    <span className="text-sm sm:text-base opacity-90">{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="bg-[var(--card-bg)] border border-[var(--border)] mt-16 rounded-2xl p-6 sm:p-8 shadow-lg">
              <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">Why Rotate PDF Pages?</h2>
              <p className="text-[var(--fg)] text-base opacity-80 leading-relaxed mb-6">
                Sometimes PDF pages appear sideways or upside down due to scanning or mobile capture errors. Using a rotate PDF tool ensures your document looks professionally aligned.
              </p>
              <h4 className="font-bold text-[var(--fg)] mb-4 uppercase tracking-wider text-sm text-[#764ba2]">Main Benefits:</h4>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  'Improve readability',
                  'Correct alignment',
                  'Prepare for printing',
                  'Ensure professionalism',
                  'Fix scanner errors'
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-2 text-[var(--fg)] p-3 bg-[var(--bg)] border border-[var(--border)] rounded-xl hover:translate-x-1 transition-transform">
                    <span className="text-green-500 font-bold">✓</span>
                    <span className="text-sm font-medium opacity-90">{item}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-6 text-[var(--muted)] text-sm italic">Using a rotate PDF online tool ensures your document looks clean and properly aligned.</p>
            </section>
          </div>

          {/* How to Use Section */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-10 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-10 text-center">How to Use the Rotate PDF Tool?</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
              {[
                { step: '1', title: 'Upload', desc: 'Upload your PDF file' },
                { step: '2', title: 'Select', desc: 'Select the page or pages to rotate' },
                { step: '3', title: 'Choose', desc: 'Choose 90°, 180°, or 270°' },
                { step: '4', title: 'Rotate', desc: 'Click the rotate button to process' },
                { step: '5', title: 'Download', desc: 'Get your updated PDF instantly' }
              ].map((s, i) => (
                <div key={i} className="relative group text-center">
                  <div className="w-14 h-14 bg-gradient-to-br from-[#667eea] to-[#764ba2] text-white rounded-2xl flex items-center justify-center text-2xl font-extrabold mx-auto mb-4 transform transition-transform group-hover:scale-110 group-hover:rotate-3 shadow-lg">
                    {s.step}
                  </div>
                  <h3 className="font-bold text-[var(--fg)] mb-2 text-lg">{s.title}</h3>
                  <p className="text-[var(--fg)] text-sm opacity-70 leading-relaxed">{s.desc}</p>
                </div>
              ))}
            </div>
            <p className="text-center mt-10 text-[var(--muted)] text-sm font-medium">The tool processes instantly while preserving layout, structure, and quality.</p>
          </section>

          {/* Key Features Grid */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-10">Key Features of the Rotate PDF Tool</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-[var(--fg)]">
              {[
                { step: '1', title: 'Multiple Rotation Angles', desc: 'Rotate PDF pages in different directions based on your needs.' },
                { step: '2', title: 'Rotate Specific Pages', desc: 'Rotate pages in PDF individually instead of changing the whole file.' },
                { step: '3', title: 'Fast Processing', desc: 'Rotate PDF online within seconds.' },
                { step: '4', title: 'Maintains File Quality', desc: 'No impact on text clarity, images, or formatting.' },
                { step: '5', title: 'Easy to Use Interface', desc: 'Simple design for quick PDF page rotation.' }
              ].map((f, i) => (
                <div key={i} className="p-6 bg-[var(--bg)] border border-[var(--border)] rounded-2xl hover:border-[#667eea] transition-all group relative">
                  <div className="absolute top-4 right-4 text-4xl font-black opacity-5 group-hover:opacity-10 transition-opacity">0{f.step}</div>
                  <h3 className="font-bold mb-3 text-lg group-hover:text-[#667eea] transition-colors">{f.title}</h3>
                  <p className="text-sm opacity-75 leading-relaxed">{f.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Who Can Benefit + Comparison */}
          <div className="space-y-8">
            <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-8 shadow-lg">
              <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-8">Who Can Benefit from Rotating PDF Pages?</h2>
              <p className="text-[var(--fg)] text-base leading-relaxed mb-6 opacity-80">
                This rotate PDF online tool is ideal for:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  'Students correcting assignments',
                  'Professionals adjusting reports',
                  'HR approving contracts',
                  'Businesses preparing for print',
                  'Designers fixing alignment',
                  'Anyone managing PDF files'
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3 p-4 bg-[var(--bg)] border border-[var(--border)] rounded-xl text-[var(--fg)] hover:bg-[var(--accent-soft)] transition-colors">
                    <span className="text-[#667eea] font-bold">✓</span>
                    <span className="text-sm font-medium">{item}</span>
                  </div>
                ))}
              </div>
              <p className="mt-6 text-[var(--muted)] text-sm text-center">
                It helps keep your PDF documents properly aligned and easy to read.
              </p>
            </section>

            <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-8 shadow-lg">
              <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-8">Rotate PDF vs Manual Editing</h2>
              <div className="overflow-x-auto rounded-2xl border border-[var(--border)] shadow-sm">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[var(--bg)]">
                      <th className="py-5 px-6 font-extrabold text-[var(--fg)] border-b border-[var(--border)] uppercase tracking-wider text-sm opacity-60">Manual Editing</th>
                      <th className="py-5 px-6 font-extrabold text-[#667eea] border-b border-[var(--border)] uppercase tracking-wider text-sm">Rotate PDF Tool</th>
                    </tr>
                  </thead>
                  <tbody className="text-[var(--fg)]">
                    {[
                      ['Requires paid or advanced software', 'Works directly in your browser'],
                      ['Time consuming process', 'Quick and easy process'],
                      ['Risk of formatting issues', 'One click PDF rotate function'],
                      ['Complex learning curve', 'Maintains original layout and structure']
                    ].map((row, i) => (
                      <tr key={i} className="border-b border-[var(--border)] hover:bg-[var(--accent-soft)] transition-colors">
                        <td className="py-4 px-6 opacity-60 text-sm italic">{row[0]}</td>
                        <td className="py-4 px-6 font-bold text-sm tracking-tight">{row[1]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          {/* Use Cases + Benefits List */}
          <div className="gap-8">
            <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-8 shadow-lg">
              <h2 className="text-2xl font-bold text-[var(--fg)] mb-6">Common Use Cases</h2>
              <ul className="space-y-3">
                {[
                  'Fixing sideways scanned documents',
                  'Rotating contract pages before submission',
                  'Adjusting presentation slides',
                  'Preparing PDFs for official submission',
                  'Correcting mobile scanned PDF files'
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-3 p-4 bg-[var(--bg)] border border-[var(--border)] rounded-xl text-[var(--fg)] hover:translate-x-1 transition-transform">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#667eea]"></span>
                    <span className="text-sm font-medium opacity-90">{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="bg-[var(--card-bg)] border border-[var(--border)] mt-16 rounded-2xl p-6 sm:p-8 shadow-lg">
              <h2 className="text-2xl font-bold text-[var(--fg)] mb-6">Benefits of Choice</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  'Saves valuable time',
                  'No software installation',
                  'Works on all devices',
                  'Preserves original formatting',
                  'Completely free to use'
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-2 p-3.5 bg-green-500/5 border border-green-500/20 rounded-xl text-[var(--fg)]">
                    <span className="text-green-500 font-bold shrink-0">✓</span>
                    <span className="text-sm font-semibold">{item}</span>
                  </div>
                ))}
              </div>
              <p className="mt-8 text-[var(--muted)] text-sm italic">You can rotate PDF pages anytime and anywhere without technical skills.</p>
            </section>
          </div>

          {/* FAQs Section */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-10 shadow-lg px-4 sm:px-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-10 text-center">Frequently Asked Questions</h2>
            <div className="max-w-[900px] mx-auto space-y-6">
              {faqs.map((faq, i) => (
                <div key={i} className="p-6 bg-[var(--bg)] border border-[var(--border)] rounded-xl hover:border-[#667eea] transition-colors group">
                  <h3 className="text-lg font-bold text-[var(--fg)] mb-3 flex gap-3 group-hover:text-[#667eea] transition-colors">
                    <span className="text-[#667eea]">Q:</span> {faq.q}
                  </h3>
                  <div className="text-[var(--fg)] text-base opacity-75 border-l-2 border-[#667eea]/20 pl-6 leading-relaxed flex gap-3">
                    <span className="font-bold text-[#764ba2]">A:</span> {faq.a}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Final Conclusion */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-12 shadow-lg text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#667eea] to-[#764ba2]"></div>
            <p className="text-[var(--fg)] text-lg opacity-80 leading-relaxed max-w-[900px] mx-auto italic font-medium">
              Rotate PDF online free is a fast, secure, and user friendly solution for correcting PDF page orientation. Whether you need to rotate PDF pages, adjust a rotated PDF file, or perform quick PDF page rotation, this tool makes the process simple and efficient. It helps students, professionals, and businesses keep their PDF documents properly aligned and easy to read.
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

export default RotatePDF;
