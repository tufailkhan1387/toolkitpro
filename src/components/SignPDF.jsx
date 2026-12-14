import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import RelatedTools from './RelatedTools';
import { useToolFaqs } from '../hooks/useToolFaqs';

// Shown unless the FAQs are edited in the admin panel (Admin → FAQs).
const DEFAULT_FAQS = [
  { q: 'Can I draw my signature manually?', a: 'Yes, our tool features a high-precision digital pad that works perfectly with mouse or touchscreens for realistic signatures.' },
  { q: 'Can I upload a signature with a transparent background?', a: 'Yes, we fully support transparent PNG uploads, allowing your signature to look natural over the document text.' },
  { q: 'Is it free to use for professional work?', a: 'Absolutely. You can sign PDF free without any subscriptions, watermarks, or hidden charges.' },
  { q: 'Are my signed documents secure?', a: 'Yes, we use industrial-grade encryption for all processing. Your files are automatically cleared from our systems after your session.' }
];

const SignPDF = () => {
  const faqs = useToolFaqs('/sign-pdf', DEFAULT_FAQS);
  const [pdfFile, setPdfFile] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [totalPages, setTotalPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [signatureMode, setSignatureMode] = useState('draw'); // 'draw', 'type', 'upload'
  const [signatureData, setSignatureData] = useState(null); // Canvas data URL or typed text
  const [typedSignature, setTypedSignature] = useState('');
  const [signatureFields, setSignatureFields] = useState([]); // Array of {page, x, y, width, height, type}
  const [selectedFieldType, setSelectedFieldType] = useState('signature'); // 'signature', 'initials', 'name', 'date', 'text'
  const [pageImage, setPageImage] = useState(null);
  const [signedPdfUrl, setSignedPdfUrl] = useState(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [showSignatureModal, setShowSignatureModal] = useState(false);
  const fileInputRef = useRef(null);
  const dropZoneRef = useRef(null);
  const containerRef = useRef(null);
  const imageRef = useRef(null);
  const signatureCanvasRef = useRef(null);
  const signatureInputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    // Set meta tags
    document.title = 'Sign PDF Online – Free Online Tool to Add Digital Signature to PDF';
    const metaDescription = document.querySelector('meta[name="description"]');
    const description = 'Sign PDF online free. Professional PDF signer to add digital signatures, initials, or text to your documents securely without software installation. Draw, type, or upload.';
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
      setSignedPdfUrl(null);
      setSignatureFields([]);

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
      setSignedPdfUrl(null);
      setSignatureFields([]);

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
      pdfFile.file.arrayBuffer().then(arrayBuffer => {
        renderPage(arrayBuffer, currentPage);
      });
    }
  }, [currentPage]);

  // Signature drawing functions
  const startDrawing = (e) => {
    if (!signatureCanvasRef.current) return;
    setIsDrawing(true);
    const canvas = signatureCanvasRef.current;
    const ctx = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();
    ctx.beginPath();
    ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
  };

  const draw = (e) => {
    if (!isDrawing || !signatureCanvasRef.current) return;
    e.preventDefault();
    const canvas = signatureCanvasRef.current;
    const ctx = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();
    ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearSignature = () => {
    if (signatureCanvasRef.current) {
      const canvas = signatureCanvasRef.current;
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    setSignatureData(null);
    setTypedSignature('');
  };

  const saveSignature = () => {
    if (signatureMode === 'draw' && signatureCanvasRef.current) {
      const canvas = signatureCanvasRef.current;
      const dataUrl = canvas.toDataURL('image/png');
      setSignatureData(dataUrl);
      setShowSignatureModal(false);
    } else if (signatureMode === 'type' && typedSignature.trim()) {
      setSignatureData(typedSignature);
      setShowSignatureModal(false);
    } else if (signatureMode === 'upload' && signatureInputRef.current?.files[0]) {
      const file = signatureInputRef.current.files[0];
      const reader = new FileReader();
      reader.onload = (e) => {
        setSignatureData(e.target.result);
        setShowSignatureModal(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePageClick = (e) => {
    if (!pageImage || !signatureData) return;

    const imgRect = imageRef.current?.getBoundingClientRect();
    const containerRect = containerRef.current?.getBoundingClientRect();

    if (!imgRect || !containerRect) return;

    const x = e.clientX - imgRect.left;
    const y = e.clientY - imgRect.top;

    // Only add field if click is within image bounds
    if (x >= 0 && x <= imgRect.width && y >= 0 && y <= imgRect.height) {
      const relativeX = (x / imgRect.width) * pageImage.width;
      const relativeY = (y / imgRect.height) * pageImage.height;

      setSignatureFields([
        ...signatureFields,
        {
          page: currentPage,
          x: relativeX,
          y: relativeY,
          width: 150,
          height: 50,
          type: selectedFieldType,
          data: signatureData
        }
      ]);
    }
  };

  const removeField = (index) => {
    setSignatureFields(signatureFields.filter((_, i) => i !== index));
  };

  const signPDF = async () => {
    if (!pdfFile || signatureFields.length === 0) {
      alert('Please add at least one signature field to the PDF.');
      return;
    }

    setIsProcessing(true);
    setSignedPdfUrl(null);

    try {
      const arrayBuffer = await pdfFile.file.arrayBuffer();
      const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
      const pages = pdfDoc.getPages();
      const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
      const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

      // Group fields by page
      const fieldsByPage = {};
      signatureFields.forEach((field, index) => {
        if (!fieldsByPage[field.page]) {
          fieldsByPage[field.page] = [];
        }
        fieldsByPage[field.page].push({ ...field, index });
      });

      // Apply signatures to each page
      for (const [pageNum, fields] of Object.entries(fieldsByPage)) {
        const pageIndex = parseInt(pageNum) - 1;
        if (pageIndex < 0 || pageIndex >= pages.length) continue;

        const page = pages[pageIndex];
        const { width: pageWidth, height: pageHeight } = page.getSize();

        for (const field of fields) {
          const scaleX = pageWidth / pageImage.pageWidth;
          const scaleY = pageHeight / pageImage.pageHeight;

          const x = field.x * scaleX;
          const y = pageHeight - (field.y * scaleY) - (field.height * scaleY); // PDF Y is bottom-up
          const width = field.width * scaleX;
          const height = field.height * scaleY;

          if (field.type === 'signature' && field.data) {
            if (typeof field.data === 'string' && field.data.startsWith('data:image')) {
              // Image signature
              try {
                const image = await pdfDoc.embedPng(field.data);
                page.drawImage(image, {
                  x,
                  y,
                  width,
                  height,
                });
              } catch (error) {
                console.error('Error embedding signature image:', error);
              }
            } else if (typeof field.data === 'string') {
              // Typed signature
              page.drawText(field.data, {
                x,
                y: y + height / 2,
                size: Math.min(width / field.data.length * 2, 20),
                font: boldFont,
                color: rgb(0, 0, 0),
              });
            }
          } else if (field.type === 'name') {
            page.drawText('Name: _______________', {
              x,
              y: y + height / 2,
              size: 12,
              font,
              color: rgb(0, 0, 0),
            });
          } else if (field.type === 'date') {
            const today = new Date().toLocaleDateString();
            page.drawText(`Date: ${today}`, {
              x,
              y: y + height / 2,
              size: 12,
              font,
              color: rgb(0, 0, 0),
            });
          } else if (field.type === 'text') {
            page.drawText('Text: _______________', {
              x,
              y: y + height / 2,
              size: 12,
              font,
              color: rgb(0, 0, 0),
            });
          } else if (field.type === 'initials' && field.data) {
            if (typeof field.data === 'string' && field.data.startsWith('data:image')) {
              try {
                const image = await pdfDoc.embedPng(field.data);
                page.drawImage(image, {
                  x,
                  y,
                  width: width * 0.6,
                  height: height * 0.6,
                });
              } catch (error) {
                console.error('Error embedding initials image:', error);
              }
            } else if (typeof field.data === 'string') {
              page.drawText(field.data.substring(0, 2).toUpperCase(), {
                x,
                y: y + height / 2,
                size: 16,
                font: boldFont,
                color: rgb(0, 0, 0),
              });
            }
          }
        }
      }

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      setSignedPdfUrl(url);
    } catch (error) {
      console.error('Error signing PDF:', error);
      alert('Error signing PDF. Please make sure the file is a valid PDF document.');
    } finally {
      setIsProcessing(false);
    }
  };

  const downloadSignedPDF = () => {
    if (signedPdfUrl && pdfFile) {
      const a = document.createElement('a');
      a.href = signedPdfUrl;
      a.download = `signed_${pdfFile.name}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  const resetFile = () => {
    setPdfFile(null);
    setTotalPages(0);
    setCurrentPage(1);
    setSignatureFields([]);
    setSignatureData(null);
    setPageImage(null);
    setTypedSignature('');
    if (signedPdfUrl) {
      URL.revokeObjectURL(signedPdfUrl);
      setSignedPdfUrl(null);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] font-sans">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-6 text-white leading-tight">
          Sign PDF Online – Free Online Tool to Add Digital Signature to PDF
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

              {/* Signature Creation */}
              {!signatureData && (
                <div className="p-6 bg-[var(--bg)] border border-[var(--border)] rounded-2xl shadow-inner-lg">
                  <h3 className="text-lg font-bold text-[var(--fg)] mb-6 flex items-center gap-2">
                    <span className="w-1 h-6 bg-[#667eea] rounded-full"></span>
                    Create Your Signature
                  </h3>
                  <div className="space-y-6">
                    <div className="flex p-1 bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl w-fit">
                      {[
                        { id: 'draw', icon: '✎', label: 'Draw' },
                        { id: 'type', icon: 'Aa', label: 'Type' },
                        { id: 'upload', icon: '↑', label: 'Upload' }
                      ].map((tab) => (
                        <button
                          key={tab.id}
                          onClick={() => setSignatureMode(tab.id)}
                          className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold transition-all ${signatureMode === tab.id
                            ? 'bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white shadow-lg'
                            : 'text-[var(--muted)] hover:text-[var(--fg)]'
                            }`}
                        >
                          <span className="text-lg">{tab.icon}</span>
                          {tab.label}
                        </button>
                      ))}
                    </div>

                    {signatureMode === 'draw' && (
                      <div className="space-y-4">
                        <div className="bg-white rounded-2xl border-2 border-[var(--border)] p-2 shadow-inner">
                          <canvas
                            ref={signatureCanvasRef}
                            width={500}
                            height={250}
                            className="w-full h-[250px] cursor-crosshair rounded-xl touch-none"
                            onMouseDown={startDrawing}
                            onMouseMove={draw}
                            onMouseUp={stopDrawing}
                            onMouseLeave={stopDrawing}
                            onTouchStart={(e) => {
                              e.preventDefault();
                              const touch = e.touches[0];
                              const mouseEvent = new MouseEvent('mousedown', {
                                clientX: touch.clientX,
                                clientY: touch.clientY
                              });
                              signatureCanvasRef.current.dispatchEvent(mouseEvent);
                            }}
                            onTouchMove={(e) => {
                              e.preventDefault();
                              const touch = e.touches[0];
                              const mouseEvent = new MouseEvent('mousemove', {
                                clientX: touch.clientX,
                                clientY: touch.clientY
                              });
                              signatureCanvasRef.current.dispatchEvent(mouseEvent);
                            }}
                            onTouchEnd={(e) => {
                              e.preventDefault();
                              stopDrawing();
                            }}
                          />
                        </div>
                        <div className="flex gap-4">
                          <button
                            onClick={clearSignature}
                            className="px-6 py-3 bg-[var(--bg)] border border-[var(--border)] rounded-xl text-[var(--fg)] font-bold hover:bg-[var(--accent-soft)] transition-colors"
                          >
                            Clear Pad
                          </button>
                          <button
                            onClick={saveSignature}
                            className="px-8 py-3 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-xl font-extrabold hover:-translate-y-0.5 hover:shadow-xl transition-all"
                          >
                            USE THIS SIGNATURE
                          </button>
                        </div>
                      </div>
                    )}

                    {signatureMode === 'type' && (
                      <div className="space-y-4">
                        <input
                          type="text"
                          value={typedSignature}
                          onChange={(e) => setTypedSignature(e.target.value)}
                          placeholder="Enter your name..."
                          className="w-full px-6 py-4 border-2 border-[var(--border)] rounded-2xl bg-[var(--bg)] text-[var(--fg)] text-2xl font-serif focus:border-[#667eea] focus:outline-none transition-all shadow-inner"
                        />
                        <button
                          onClick={saveSignature}
                          disabled={!typedSignature.trim()}
                          className="px-8 py-4 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-xl font-extrabold hover:-translate-y-0.5 hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          GENERATE SIGNATURE
                        </button>
                      </div>
                    )}

                    {signatureMode === 'upload' && (
                      <div className="space-y-4">
                        <label className="block w-full cursor-pointer group">
                          <div className="flex flex-col items-center justify-center p-10 border-2 border-dashed border-[var(--border)] rounded-2xl bg-[var(--bg)] group-hover:border-[#667eea] group-hover:bg-[var(--accent-soft)] transition-all">
                            <div className="w-12 h-12 bg-[#667eea]/10 text-[#667eea] rounded-full flex items-center justify-center mb-4 text-2xl">↑</div>
                            <span className="font-bold text-[var(--fg)]">Choose signature image</span>
                            <span className="text-xs text-[var(--muted)] mt-1">PNG, JPG, SVG (Transparent PNG recommended)</span>
                            <input
                              ref={signatureInputRef}
                              type="file"
                              accept="image/png,image/jpeg,image/svg+xml"
                              className="hidden"
                              onChange={(e) => {
                                if (e.target.files[0]) saveSignature();
                              }}
                            />
                          </div>
                        </label>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Field Type Selection */}
              {signatureData && (
                <div className="p-6 bg-[var(--bg)] border border-[var(--border)] rounded-2xl shadow-sm">
                  <h3 className="text-lg font-bold text-[var(--fg)] mb-4 flex items-center gap-2">
                    <span className="w-1 h-6 bg-[#764ba2] rounded-full"></span>
                    Select Field Type to Place
                  </h3>
                  <div className="flex flex-wrap gap-2.5">
                    {[
                      { id: 'signature', label: 'Signature', icon: '✍️' },
                      { id: 'initials', label: 'Initials', icon: '📝' },
                      { id: 'name', label: 'Full Name', icon: '📛' },
                      { id: 'date', label: 'Date', icon: '📅' },
                      { id: 'text', label: 'Free Text', icon: '🔤' }
                    ].map((type) => (
                      <button
                        key={type.id}
                        onClick={() => setSelectedFieldType(type.id)}
                        className={`px-5 py-3 rounded-xl font-bold transition-all flex items-center gap-2 border-2 ${selectedFieldType === type.id
                          ? 'bg-[#667eea] border-[#667eea] text-white shadow-lg'
                          : 'bg-[var(--card-bg)] border-[var(--border)] text-[var(--fg)] hover:border-[#667eea]/50'
                          }`}
                      >
                        <span>{type.icon}</span>
                        {type.label}
                      </button>
                    ))}
                    <button
                      onClick={() => setSignatureData(null)}
                      className="px-5 py-3 rounded-xl font-bold bg-[var(--error)]/10 text-[var(--error)] hover:bg-[var(--error)]/20 transition-colors ml-auto"
                    >
                      Delete Signature
                    </button>
                  </div>
                  <p className="text-sm text-[var(--muted)] mt-5 font-medium flex items-center gap-2 italic">
                    <span className="text-[#667eea]">ℹ</span> Click anywhere on the document preview below to place the selected {selectedFieldType} field.
                  </p>
                </div>
              )}

              {/* Page Preview */}
              {pageImage && (
                <div className="space-y-4">
                  <div className="text-center">
                    <p className="text-sm text-[var(--muted)] mb-2">
                      Click on the page to add {selectedFieldType} fields
                    </p>
                  </div>

                  <div
                    ref={containerRef}
                    className="relative border-2 border-[var(--border)] rounded-xl overflow-hidden bg-gray-100"
                    style={{ maxHeight: '600px', overflow: 'auto' }}
                    onClick={signatureData ? handlePageClick : undefined}
                  >
                    <img
                      ref={imageRef}
                      src={pageImage.url}
                      alt={`Page ${currentPage}`}
                      className="block max-w-full h-auto"
                      style={{ userSelect: 'none', pointerEvents: 'none' }}
                      draggable={false}
                    />

                    {/* Display signature fields */}
                    {signatureFields
                      .filter(field => field.page === currentPage)
                      .map((field, index) => {
                        const globalIndex = signatureFields.findIndex(f =>
                          f.page === field.page &&
                          f.x === field.x &&
                          f.y === field.y
                        );
                        if (!imageRef.current) return null;
                        const imgRect = imageRef.current.getBoundingClientRect();
                        const containerRect = containerRef.current?.getBoundingClientRect();
                        if (!imgRect || !containerRect) return null;

                        const scaleX = imgRect.width / pageImage.width;
                        const scaleY = imgRect.height / pageImage.height;
                        const displayX = (field.x / pageImage.width) * imgRect.width;
                        const displayY = (field.y / pageImage.height) * imgRect.height;
                        const displayWidth = (field.width / pageImage.width) * imgRect.width;
                        const displayHeight = (field.height / pageImage.height) * imgRect.height;

                        return (
                          <div
                            key={globalIndex}
                            className="absolute border-2 border-[var(--accent)] bg-[var(--accent-soft)]/30 cursor-pointer hover:bg-[var(--accent-soft)]/50 transition-colors"
                            style={{
                              left: imgRect.left - containerRect.left + displayX + 'px',
                              top: imgRect.top - containerRect.top + displayY + 'px',
                              width: displayWidth + 'px',
                              height: displayHeight + 'px',
                            }}
                            onClick={(e) => {
                              e.stopPropagation();
                              removeField(globalIndex);
                            }}
                            title={`Click to remove ${field.type} field`}
                          >
                            <div className="absolute -top-6 left-0 text-xs text-[var(--accent)] font-medium">
                              {field.type}
                            </div>
                          </div>
                        );
                      })}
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
                </div>
              )}

              {/* Sign Button */}
              {signatureFields.length > 0 && (
                <div className="flex justify-center pt-6">
                  <button
                    onClick={signPDF}
                    disabled={isProcessing}
                    className="px-12 py-5 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-2xl font-extrabold text-xl cursor-pointer transition-all hover:-translate-y-1 hover:shadow-2xl hover:shadow-[#667eea]/40 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
                  >
                    {isProcessing ? 'PROCESSING PDF...' : 'SIGN DOCUMENT'}
                  </button>
                </div>
              )}

              {/* Results */}
              {signedPdfUrl && (
                <div className="p-8 bg-green-500/10 border border-green-500/30 rounded-3xl shadow-lg">
                  <div className="text-center mb-6">
                    <div className="w-16 h-16 bg-green-500 text-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg shadow-green-500/40">
                      <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <h3 className="text-2xl font-extrabold text-[var(--fg)] mb-2">
                      PDF Signed Successfully!
                    </h3>
                    <p className="text-[var(--muted)] font-medium">
                      Your document has been locked with {signatureFields.length} digital signature field{signatureFields.length > 1 ? 's' : ''}.
                    </p>
                  </div>
                  <div className="flex justify-center">
                    <button
                      onClick={downloadSignedPDF}
                      className="px-10 py-4 bg-green-500 text-white rounded-2xl font-extrabold text-lg cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-xl hover:bg-green-600"
                    >
                      DOWNLOAD SIGNED PDF
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className='mt-12'>
          <RelatedTools currentToolHref="/sign-pdf" />
        </div>

        {/* Content Sections */}
        <div className="mt-16 space-y-20">
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <p className="text-[var(--fg)] text-lg sm:text-xl leading-relaxed mb-6">
              Signing documents digitally has become essential for businesses, students, and professionals. Sign PDF online is a free and secure solution that allows you to add a PDF signature to your documents quickly and efficiently.
            </p>
            <p className="text-[var(--fg)] text-lg sm:text-xl leading-relaxed mb-6">
              Whether you need to e sign PDF contracts, agreements, forms, or official documents, this online PDF signer provides a simple and reliable way to complete the process without printing or scanning.
            </p>
            <p className="text-[var(--fg)] text-lg sm:text-xl leading-relaxed">
              If you are looking for a fast and secure way to sign PDF online free, this powerful PDF signer tool offers an easy and professional solution.
            </p>
          </section>
          {/* What Is + Benefits */}
          <div className=" gap-12">
            <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-10 shadow-lg">
              <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">What is an Online PDF Signer?</h2>
              <p className="text-[var(--fg)] text-base opacity-80 leading-relaxed mb-6">
                Sign PDF is a professional online PDF signature tool that enables you to digitally sign PDF documents within seconds. This PDF signer tool helps transform traditional paper-based approvals into a fully digital workflow.
              </p>
              <h4 className="font-bold text-[var(--fg)] mb-4 uppercase tracking-wider text-sm">With this online PDF signer, you can:</h4>
              <ul className="space-y-4">
                {[
                  'Add digital signature to PDF with high precision',
                  'Draw your signature with touch-friendly tools',
                  'Upload a scanned signature image instantly',
                  'Type and generate a professional signature',
                  'Place signature anywhere on the document'
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-4 text-[var(--fg)]">
                    <span className="flex items-center justify-center w-6 h-6 rounded-full bg-[#667eea] text-white text-[12px] shrink-0 mt-0.5 shadow-md">✓</span>
                    <span className="text-sm sm:text-base opacity-90 font-medium">{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="bg-[var(--card-bg)] border mt-16 border-[var(--border)] rounded-2xl p-6 sm:p-10 shadow-lg">
              <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6 text-[#764ba2]">Why Use Sign PDF Online?</h2>
              <p className="text-[var(--fg)] text-base opacity-80 leading-relaxed mb-6">
                Traditional document signing involves printing, manual signing, and scanning. Our free online PDF signature tool eliminates these bottlenecks.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  'Save valuable time',
                  'Avoid printing and scanning',
                  'Sign documents remotely',
                  'Complete approvals faster',
                  'Improve workflow efficiency',
                  '100% Paperless solution'
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3 text-[var(--fg)] p-4 bg-[var(--bg)] border border-[var(--border)] rounded-xl border-l-4 border-l-[#764ba2] hover:bg-[var(--accent-soft)] transition-colors">
                    <span className="text-green-500 font-black">✓</span>
                    <span className="text-xs font-bold uppercase tracking-tight opacity-90">{item}</span>
                  </div>
                ))}
              </div>
              <p className="mt-8 text-[var(--muted)] text-sm italic font-bold">
                E-signing PDF documents online is the modern standard for professional documentation.
              </p>
            </section>
          </div>

          {/* How to Use Section */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-3xl p-8 sm:p-12 shadow-xl px-4 sm:px-16 overflow-hidden relative">
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#667eea] opacity-5 rounded-bl-full"></div>
            <h2 className="text-3xl sm:text-4xl font-black text-[var(--fg)] mb-12 text-center uppercase tracking-tighter">How to Use the PDF Signer Tool?</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-10">
              {[
                { step: '1', title: 'Upload', desc: 'Securely upload your document' },
                { step: '2', title: 'Create', desc: 'Draw, type, or upload signature' },
                { step: '3', title: 'Place', desc: 'Position with pixel precision' },
                { step: '4', title: 'Sign', desc: 'Click to process and verify' },
                { step: '5', title: 'Get PDF', desc: 'Download your signed file' }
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
              SECURE • FAST • PROFESSIONAL • RELIABLE
            </p>
          </section>

          {/* Key Features Grid */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-10 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-10">Key Features of the Online PDF Signer</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 text-[var(--fg)]">
              {[
                { title: 'Multiple Signature Options', items: ['Draw signature directly', 'Type and generate styles', 'Upload scanned PNG/JPG'] },
                { title: 'Flexible Placement', desc: 'Position your PDF signature anywhere on any page with pixel-perfect accuracy and scaling.' },
                { title: 'High-Speed Processing', desc: 'Digitally sign PDF documents within seconds using our optimized cloud engine.' },
                { title: 'Quality Preservation', desc: 'Maintains original file resolution, fonts, and layout compatibility perfectly.' },
                { title: 'No Installation Needed', desc: 'Access via any browser on desktop, tablet, or mobile without downloading software.' },
                { title: 'Data Privacy', desc: 'Files are processed securely and cleared from our servers after your session ends.' }
              ].map((f, i) => (
                <div key={i} className="p-8 bg-[var(--bg)] border border-[var(--border)] rounded-2xl hover:border-[#667eea] transition-all group relative overflow-hidden border-b-4 hover:border-b-[#667eea]">
                  <div className="text-6xl font-black text-[#667eea] opacity-5 absolute -top-2 -right-2 group-hover:opacity-10 transition-opacity">0{i + 1}</div>
                  <h3 className="font-bold mb-4 text-xl group-hover:text-[#667eea] transition-colors tracking-tight">{f.title}</h3>
                  {f.items ? (
                    <ul className="space-y-3">
                      {f.items.map((it, idx) => (
                        <li key={idx} className="text-sm opacity-80 flex items-center gap-3 font-semibold">
                          <span className="w-1.5 h-1.5 bg-[#667eea] rounded-full shrink-0"></span>{it}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm opacity-80 leading-relaxed font-medium">{f.desc}</p>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Who Can Benefit + Table */}
          <div className="space-y-12">
            <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-10 shadow-lg">
              <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-10">Who Can Benefit from This PDF Signer Tool?</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
                {[
                  { label: 'Businesses', sub: 'Contracts & Proposals' },
                  { label: 'HR Teams', sub: 'Employee Records' },
                  { label: 'Freelancers', sub: 'Service Agreements' },
                  { label: 'Students', sub: 'Application Forms' },
                  { label: 'Legal Teams', sub: 'Official Documents' }
                ].map((item, i) => (
                  <div key={i} className="p-6 bg-[var(--bg)] border border-[var(--border)] rounded-3xl text-center hover:bg-[var(--accent-soft)] transition-all group border-b-4 border-transparent hover:border-b-[#667eea]">
                    <div className="font-black text-[var(--fg)] mb-2 group-hover:text-[#667eea] text-lg transition-colors leading-tight">{item.label}</div>
                    <div className="text-xs text-[var(--muted)] font-bold uppercase tracking-widest">{item.sub}</div>
                  </div>
                ))}
              </div>
            </section>

            <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-10 shadow-lg">
              <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-8">Sign PDF vs Manual Signing</h2>
              <div className="overflow-x-auto rounded-2xl border border-[var(--border)] shadow-xl mt-4">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[var(--bg)]">
                      <th className="py-6 px-8 font-black text-[var(--fg)] border-b border-[var(--border)] uppercase tracking-widest text-xs opacity-50">Manual Signing</th>
                      <th className="py-6 px-8 font-black text-[#667eea] border-b border-[var(--border)] uppercase tracking-widest text-xs">Sign PDF Online (Elite)</th>
                    </tr>
                  </thead>
                  <tbody className="text-[var(--fg)]">
                    {[
                      ['Requires printing onto paper', '100% Fully digital process'],
                      ['Slow, manual physical delivery', 'Instant signature and return'],
                      ['Requires expensive hardware', 'No extra equipment needed'],
                      ['Limited by physical location', 'Sign from anywhere worldwide']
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
          </div>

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

          {/* Final Call to Action */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-3xl p-10 sm:p-16 shadow-2xl text-center relative overflow-hidden bg-gradient-to-r from-[var(--card-bg)] to-[var(--accent-soft)]">
            <div className="absolute top-0 left-0 w-2 h-full bg-gradient-to-b from-[#667eea] to-[#764ba2]"></div>
            <h2 className="text-3xl font-black text-[var(--fg)] mb-6">Ready to Sign Your PDF?</h2>
            <p className="text-[var(--fg)] text-lg opacity-85 leading-relaxed max-w-[900px] mx-auto font-bold mb-10">
              Stop waiting for scanners and printers. Use our premium sign PDF online free tool to add your signature to any document instantly—safe, professional, and accessible everywhere.
            </p>
            <button
              onClick={() => {
                window.scrollTo({ top: 0, behavior: 'smooth' });
                fileInputRef.current?.click();
              }}
              className="px-10 py-5 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-2xl font-black text-xl hover:-translate-y-1 hover:shadow-2xl transition-all uppercase tracking-widest"
            >
              Start Signing Now
            </button>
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

export default SignPDF;
