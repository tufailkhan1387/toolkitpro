import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PDFDocument, rgb } from 'pdf-lib';
import RelatedTools from './RelatedTools';
import { useToolFaqs } from '../hooks/useToolFaqs';

// Shown unless the FAQs are edited in the admin panel (Admin → FAQs).
const DEFAULT_FAQS = [
  { q: 'Can I convert multiple JPG images at once?', a: 'Yes, you can combine multiple images into one PDF using this JPG to PDF converter.' },
  { q: 'Does conversion reduce image quality?', a: 'No, the tool maintains original clarity and resolution.' },
  { q: 'Is it free to use?', a: 'Yes, this JPG to PDF free tool is completely free.' },
  { q: 'Can I rearrange images before converting?', a: 'Yes, you can adjust the order before generating the final PDF file.' }
];

const JPGToPDF = () => {
  const faqs = useToolFaqs('/jpg-to-pdf', DEFAULT_FAQS);
  const [imageFiles, setImageFiles] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [orientation, setOrientation] = useState('portrait'); // 'portrait' or 'landscape'
  const [pageSize, setPageSize] = useState('fit'); // 'fit', 'a4', 'us-letter'
  const [margin, setMargin] = useState('none'); // 'none', 'small', 'big'
  const [mergeAll, setMergeAll] = useState(true);
  const [convertedPdfUrl, setConvertedPdfUrl] = useState(null);
  const fileInputRef = useRef(null);
  const dropZoneRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    // Set meta tags
    document.title = 'JPG to PDF Converter – Free Online Tool to Convert Images into PDF Files';
    const metaDescription = document.querySelector('meta[name="description"]');
    const description = 'Convert JPG to PDF online for free. Combine multiple images into a single organized PDF file quickly. High-quality JPG to PDF converter with no signup required.';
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

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    const imageFilesOnly = files.filter(file =>
      file.type.startsWith('image/') &&
      (file.type === 'image/jpeg' || file.type === 'image/jpg' || file.type === 'image/png')
    );

    const newFiles = imageFilesOnly.map((file, index) => ({
      id: Date.now() + index,
      file,
      name: file.name,
      size: file.size,
      preview: URL.createObjectURL(file),
      order: imageFiles.length + index
    }));

    setImageFiles(prev => [...prev, ...newFiles]);
    setConvertedPdfUrl(null);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);

    const files = Array.from(e.dataTransfer.files);
    const imageFilesOnly = files.filter(file =>
      file.type.startsWith('image/') &&
      (file.type === 'image/jpeg' || file.type === 'image/jpg' || file.type === 'image/png')
    );

    const newFiles = imageFilesOnly.map((file, index) => ({
      id: Date.now() + index,
      file,
      name: file.name,
      size: file.size,
      preview: URL.createObjectURL(file),
      order: imageFiles.length + index
    }));

    setImageFiles(prev => [...prev, ...newFiles]);
    setConvertedPdfUrl(null);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const removeFile = (id) => {
    setImageFiles(prev => {
      const file = prev.find(f => f.id === id);
      if (file && file.preview) {
        URL.revokeObjectURL(file.preview);
      }
      return prev.filter(f => f.id !== id);
    });
    if (convertedPdfUrl) {
      URL.revokeObjectURL(convertedPdfUrl);
      setConvertedPdfUrl(null);
    }
  };

  const moveFile = (id, direction) => {
    setImageFiles(prev => {
      const index = prev.findIndex(f => f.id === id);
      if (index === -1) return prev;

      const newIndex = direction === 'up' ? index - 1 : index + 1;
      if (newIndex < 0 || newIndex >= prev.length) return prev;

      const newFiles = [...prev];
      [newFiles[index], newFiles[newIndex]] = [newFiles[newIndex], newFiles[index]];
      return newFiles;
    });

    if (convertedPdfUrl) {
      URL.revokeObjectURL(convertedPdfUrl);
      setConvertedPdfUrl(null);
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  const getPageDimensions = (imageWidth, imageHeight) => {
    let pageWidth, pageHeight;

    if (pageSize === 'fit') {
      // Use image dimensions
      const scale = orientation === 'landscape' && imageWidth < imageHeight
        ? Math.max(imageHeight / imageWidth, imageWidth / imageHeight)
        : 1;
      pageWidth = orientation === 'landscape'
        ? Math.max(imageWidth, imageHeight) * scale
        : Math.min(imageWidth, imageHeight) * scale;
      pageHeight = orientation === 'landscape'
        ? Math.min(imageWidth, imageHeight) * scale
        : Math.max(imageWidth, imageHeight) * scale;
    } else if (pageSize === 'a4') {
      // A4: 210 x 297 mm (at 72 DPI: 595 x 842 points)
      pageWidth = orientation === 'landscape' ? 842 : 595;
      pageHeight = orientation === 'landscape' ? 595 : 842;
    } else if (pageSize === 'us-letter') {
      // US Letter: 8.5 x 11 inches (at 72 DPI: 612 x 792 points)
      pageWidth = orientation === 'landscape' ? 792 : 612;
      pageHeight = orientation === 'landscape' ? 612 : 792;
    }

    // Apply margins
    const marginSize = margin === 'none' ? 0 : margin === 'small' ? 20 : 40;
    const availableWidth = pageWidth - (marginSize * 2);
    const availableHeight = pageHeight - (marginSize * 2);

    // Calculate scale to fit image
    const scaleX = availableWidth / imageWidth;
    const scaleY = availableHeight / imageHeight;
    const scale = Math.min(scaleX, scaleY);

    const scaledWidth = imageWidth * scale;
    const scaledHeight = imageHeight * scale;

    // Center the image   
    const x = marginSize + (availableWidth - scaledWidth) / 2;
    const y = marginSize + (availableHeight - scaledHeight) / 2;

    return {
      pageWidth,
      pageHeight,
      imageWidth: scaledWidth,
      imageHeight: scaledHeight,
      x,
      y
    };
  };

  const convertJPGToPDF = async () => {
    if (imageFiles.length === 0) return;

    setIsProcessing(true);
    setConvertedPdfUrl(null);

    try {
      if (mergeAll) {
        // Merge all images into one PDF
        const pdfDoc = await PDFDocument.create();

        for (const imageFile of imageFiles) {
          const imageBytes = await imageFile.file.arrayBuffer();
          let image;

          // Handle both JPG and PNG
          if (imageFile.file.type === 'image/png') {
            image = await pdfDoc.embedPng(imageBytes);
          } else {
            image = await pdfDoc.embedJpg(imageBytes);
          }

          // Get image dimensions
          const imageDims = image.scale(1);
          const { pageWidth, pageHeight, imageWidth, imageHeight, x, y } =
            getPageDimensions(imageDims.width, imageDims.height);

          const page = pdfDoc.addPage([pageWidth, pageHeight]);
          page.drawImage(image, {
            x,
            y,
            width: imageWidth,
            height: imageHeight,
          });
        }

        const pdfBytes = await pdfDoc.save();
        const blob = new Blob([pdfBytes], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);
        setConvertedPdfUrl(url);
      } else {
        // Create separate PDFs (for now, we'll create one with all pages)
        const pdfDoc = await PDFDocument.create();

        for (const imageFile of imageFiles) {
          const imageBytes = await imageFile.file.arrayBuffer();
          let image;

          if (imageFile.file.type === 'image/png') {
            image = await pdfDoc.embedPng(imageBytes);
          } else {
            image = await pdfDoc.embedJpg(imageBytes);
          }

          const imageDims = image.scale(1);
          const { pageWidth, pageHeight, imageWidth, imageHeight, x, y } =
            getPageDimensions(imageDims.width, imageDims.height);

          const page = pdfDoc.addPage([pageWidth, pageHeight]);
          page.drawImage(image, {
            x,
            y,
            width: imageWidth,
            height: imageHeight,
          });
        }

        const pdfBytes = await pdfDoc.save();
        const blob = new Blob([pdfBytes], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);
        setConvertedPdfUrl(url);
      }
    } catch (error) {
      console.error('Error converting JPG to PDF:', error);
      alert('Error converting images to PDF. Please make sure all files are valid image files (JPG, PNG).');
    } finally {
      setIsProcessing(false);
    }
  };

  const downloadPDF = () => {
    if (convertedPdfUrl) {
      const a = document.createElement('a');
      a.href = convertedPdfUrl;
      a.download = 'converted.pdf';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  const resetFiles = () => {
    imageFiles.forEach(file => {
      if (file.preview) URL.revokeObjectURL(file.preview);
    });
    setImageFiles([]);
    if (convertedPdfUrl) {
      URL.revokeObjectURL(convertedPdfUrl);
      setConvertedPdfUrl(null);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-6 text-white leading-tight">
          JPG to PDF Converter – Free Online Tool to Convert Images into PDF Files
        </h1>
      </div>

      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Main Content */}
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
          {/* Upload Area */}
          {imageFiles.length === 0 ? (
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
                Select JPG images
              </h3>
              <p className="text-sm sm:text-base text-[var(--muted)] mb-4">
                Upload from computer
              </p>
              <p className="text-xs sm:text-sm text-[var(--muted)] mb-6">
                or drop JPG images here
              </p>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-6 py-3 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-xl font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#667eea]/40"
              >
                Select JPG images
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/jpg,image/png"
                multiple
                onChange={handleFileSelect}
                className="hidden"
              />
            </div>
          ) : (
            <div className="space-y-6">
              {/* File List */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-[var(--fg)]">
                    Images ({imageFiles.length})
                  </h3>
                  <button
                    onClick={resetFiles}
                    className="text-sm text-[var(--error)] hover:underline flex items-center gap-1"
                  >
                    <span>✕</span> Clear All
                  </button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 max-h-80 overflow-y-auto p-2">
                  {imageFiles.map((imageFile, index) => (
                    <div
                      key={imageFile.id}
                      className="relative group bg-[var(--bg)] border border-[var(--border)] rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow"
                    >
                      <img
                        src={imageFile.preview}
                        alt={imageFile.name}
                        className="w-full h-32 object-cover"
                      />
                      <div className="absolute top-1 right-1 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => moveFile(imageFile.id, 'up')}
                          disabled={index === 0}
                          className="p-1.5 bg-black/70 text-white rounded-lg text-xs disabled:opacity-30 backdrop-blur-sm"
                        >
                          ↑
                        </button>
                        <button
                          onClick={() => moveFile(imageFile.id, 'down')}
                          disabled={index === imageFiles.length - 1}
                          className="p-1.5 bg-black/70 text-white rounded-lg text-xs disabled:opacity-30 backdrop-blur-sm"
                        >
                          ↓
                        </button>
                        <button
                          onClick={() => removeFile(imageFile.id)}
                          className="p-1.5 bg-red-500/80 text-white rounded-lg text-xs backdrop-blur-sm"
                        >
                          ✕
                        </button>
                      </div>
                      <div className="p-2 bg-[var(--card-bg)]/90 backdrop-blur-sm border-t border-[var(--border)]">
                        <p className="text-[10px] text-[var(--muted)] font-medium mb-1 truncate">
                          {imageFile.name}
                        </p>
                        <p className="text-[10px] text-[#667eea] font-bold">
                          {formatFileSize(imageFile.size)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Conversion Options */}
              <div className="p-6 bg-[var(--bg)] border border-[var(--border)] rounded-2xl shadow-inner space-y-8">
                <h3 className="text-lg font-bold text-[var(--fg)] flex items-center gap-2">
                  <span className="w-1 h-6 bg-[#667eea] rounded-full"></span>
                  Document Options
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {/* Page Orientation */}
                  <div className="space-y-3">
                    <h4 className="text-sm font-bold text-[var(--fg)] uppercase tracking-wider opacity-60">Orientation</h4>
                    <div className="flex gap-2">
                      {['portrait', 'landscape'].map((opt) => (
                        <button
                          key={opt}
                          onClick={() => setOrientation(opt)}
                          className={`flex-1 py-3 px-4 rounded-xl border text-sm font-bold capitalize transition-all ${orientation === opt
                            ? 'bg-[#667eea] border-[#667eea] text-white shadow-lg shadow-[#667eea]/40'
                            : 'bg-[var(--card-bg)] border-[var(--border)] text-[var(--fg)] hover:border-[#667eea]'
                            }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Page Size */}
                  <div className="space-y-3">
                    <h4 className="text-sm font-bold text-[var(--fg)] uppercase tracking-wider opacity-60">Page Size</h4>
                    <select
                      value={pageSize}
                      onChange={(e) => setPageSize(e.target.value)}
                      className="w-full py-3 px-4 bg-[var(--card-bg)] border border-[var(--border)] rounded-xl text-[var(--fg)] text-sm font-bold outline-none focus:border-[#667eea] transition-colors"
                    >
                      <option value="fit">Fit (Image Size)</option>
                      <option value="a4">A4 (210 x 297 mm)</option>
                      <option value="us-letter">US Letter (8.5 x 11 in)</option>
                    </select>
                  </div>

                  {/* Margin */}
                  <div className="space-y-3">
                    <h4 className="text-sm font-bold text-[var(--fg)] uppercase tracking-wider opacity-60">Margin</h4>
                    <div className="flex gap-2">
                      {['none', 'small', 'big'].map((opt) => (
                        <button
                          key={opt}
                          onClick={() => setMargin(opt)}
                          className={`flex-1 py-3 px-2 rounded-xl border text-[10px] font-bold uppercase transition-all ${margin === opt
                            ? 'bg-[#764ba2] border-[#764ba2] text-white shadow-lg shadow-[#764ba2]/40'
                            : 'bg-[var(--card-bg)] border-[var(--border)] text-[var(--fg)] hover:border-[#764ba2]'
                            }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-[var(--border)]">
                  <label className="flex items-center gap-3 cursor-pointer group">
                    <div className="relative">
                      <input
                        type="checkbox"
                        checked={mergeAll}
                        onChange={(e) => setMergeAll(e.target.checked)}
                        className="sr-only p-2"
                      />
                      <div className={`w-12 h-6 rounded-full transition-colors ${mergeAll ? 'bg-[#667eea]' : 'bg-[var(--muted)]/20'}`}></div>
                      <div className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${mergeAll ? 'translate-x-6' : ''}`}></div>
                    </div>
                    <span className="text-sm font-bold text-[var(--fg)] group-hover:text-[#667eea] transition-colors">
                      Merge all images in one PDF file
                    </span>
                  </label>
                </div>
              </div>

              {/* Convert Button */}
              <div className="flex justify-center pt-4">
                <button
                  onClick={convertJPGToPDF}
                  disabled={isProcessing || imageFiles.length === 0}
                  className="px-12 py-5 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-2xl font-extrabold text-lg cursor-pointer transition-all hover:-translate-y-1 hover:shadow-2xl hover:shadow-[#667eea]/40 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
                >
                  {isProcessing ? 'GENERATING PDF...' : 'CONVERT TO PDF NOW'}
                </button>
              </div>

              {/* Results */}
              {convertedPdfUrl && (
                <div className="p-8 bg-green-500/10 border border-green-500/30 rounded-3xl animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <div className="text-center mb-6">
                    <div className="w-16 h-16 bg-green-500 text-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg shadow-green-500/40">
                      <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <h3 className="text-2xl font-extrabold text-[var(--fg)] mb-2">
                      Conversion Complete!
                    </h3>
                    <p className="text-[var(--muted)] font-medium">
                      Your high-quality PDF is ready for download.
                    </p>
                  </div>
                  <div className="flex justify-center">
                    <button
                      onClick={downloadPDF}
                      className="px-10 py-4 bg-green-500 text-white rounded-2xl font-bold text-lg cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-xl hover:bg-green-600"
                    >
                      Download PDF Document
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="mt-12">
          <RelatedTools currentToolHref="/jpg-to-pdf" />
        </div>

        {/* SEO Content Sections */}
        <div className="mt-16 space-y-12">
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <p className="text-[var(--fg)] text-lg sm:text-xl leading-relaxed">
              If you have images that need to be shared, printed, or submitted as a document, our JPG to PDF converter is the perfect solution. This free JPG to PDF online tool allows you to convert JPG images into a single, organized PDF file quickly and easily.
            </p>
          </section>
          {/* What is JPG to PDF + Why Convert */}
          <div className="space-y-8">
            <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
              <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">What is JPG to PDF?</h2>
              <p className="text-[var(--fg)] text-base leading-relaxed mb-4 opacity-80">
                JPG to PDF is an online conversion tool that transforms JPG image files into professional PDF documents. Instead of sharing multiple image files separately, you can combine them into one structured and easy-to-manage document.
              </p>
              <p className="text-[var(--fg)] text-base leading-relaxed mb-4 opacity-80">
                With this photo to PDF converter, you can:
              </p>
              <ul className="space-y-3">
                {[
                  'Convert one or multiple JPG images into PDF',
                  'Combine images into a single PDF file',
                  'Maintain original image quality',
                  'Organize images in your preferred order'
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-[var(--fg)]">
                    <span className="flex items-center justify-center w-5 h-5 rounded-full bg-[#667eea] text-white text-[10px] shrink-0 mt-1">✓</span>
                    <span className="text-sm sm:text-base opacity-90">{item}</span>
                  </li>
                ))}
              </ul>
              <p className="text-[var(--fg)] text-sm mt-4 opacity-70 italic">
                It helps you turn image files into a clean and professional document format suitable for official use.
              </p>
            </section>

            <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
              <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">Why Convert JPG to PDF?</h2>
              <p className="text-[var(--fg)] text-base leading-relaxed mb-4 opacity-80">
                JPG images are widely used, but PDF files are more suitable for structured document sharing. Converting JPG to PDF improves organization and presentation.
              </p>
              <p className="text-[var(--fg)] text-base leading-relaxed mb-4 opacity-80">
                PDF files are ideal for:
              </p>
              <ul className="space-y-3">
                {[
                  'Official submissions',
                  'Printing documents',
                  'Email attachments',
                  'Business reports',
                  'Academic assignments'
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-[var(--fg)]">
                    <span className="flex items-center justify-center w-5 h-5 rounded-full bg-[#764ba2] text-white text-[10px] shrink-0 mt-1">✓</span>
                    <span className="text-sm sm:text-base opacity-90">{item}</span>
                  </li>
                ))}
              </ul>
              <p className="text-[var(--fg)] text-sm mt-4 opacity-70 italic">
                When you convert JPG to PDF, you create a single document that is easy to manage, share, and store.
              </p>
            </section>
          </div>

          {/* How to Use */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-8 text-center">How to Use the JPG to PDF Online Tool?</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {[
                { step: '1', title: 'Upload', desc: 'Upload one or multiple JPG images.' },
                { step: '2', title: 'Arrange', desc: 'Arrange images in your desired order.' },
                { step: '3', title: 'Convert', desc: 'Click the convert button.' },
                { step: '4', title: 'Download', desc: 'Download the generated PDF file instantly.' }
              ].map((s, i) => (
                <div key={i} className="relative group">
                  <div className="w-14 h-14 bg-gradient-to-br from-[#667eea] to-[#764ba2] text-white rounded-2xl flex items-center justify-center text-2xl font-bold mx-auto mb-4 transform transition-transform group-hover:scale-110 group-hover:rotate-3 shadow-lg">
                    {s.step}
                  </div>
                  <h3 className="font-bold text-[var(--fg)] mb-2 text-center text-lg">{s.title}</h3>
                  <p className="text-[var(--fg)] text-sm opacity-70 text-center leading-relaxed">{s.desc}</p>
                  {i < 3 && <div className="hidden lg:block absolute top-7 -right-4 w-8 h-[2px] bg-gradient-to-r from-[#667eea] to-[#764ba2] opacity-30"></div>}
                </div>
              ))}
            </div>
            <p className="text-center mt-8 text-[var(--muted)] text-sm sm:text-base">
              Within seconds, your images are combined into a high-quality PDF document.
            </p>
          </section>

          {/* Key Features */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-8">Key Features of the JPG to PDF Converter</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { title: 'Convert Multiple Images', desc: 'Merge several JPG files into one PDF document effortlessly.' },
                { title: 'High-Quality Output', desc: 'This high quality JPG to PDF converter maintains original image clarity and resolution.' },
                { title: 'Custom Image Order', desc: 'Rearrange images before conversion to match your preferred layout.' },
                { title: 'Fast Processing', desc: 'Instant PDF creation without delays.' },
                { title: 'User-Friendly Interface', desc: 'A simple and clean design ensures smooth and quick usage for everyone.' }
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
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-8">Who Can Benefit from JPG to PDF?</h2>
            <p className="text-[var(--fg)] text-base leading-relaxed mb-6 opacity-80">
              This image to PDF tool is ideal for:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                'Students submitting scanned assignments',
                'Professionals sending reports',
                'Businesses sharing documents',
                'Designers creating portfolios',
                'Anyone converting image files into document format'
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 p-4 bg-[var(--bg)] border border-[var(--border)] rounded-xl text-[var(--fg)] hover:bg-[var(--accent-soft)] transition-colors">
                  <span className="text-[#667eea] font-bold">✓</span>
                  <span className="text-sm font-medium">{item}</span>
                </div>
              ))}
            </div>
            <p className="mt-6 text-[var(--muted)] text-sm text-center">
              It ensures your images are organized into one professional file.
            </p>
          </section>

          {/* JPG vs PDF */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">JPG vs PDF – Why Convert?</h2>
            <p className="text-[var(--fg)] text-base leading-relaxed mb-4 opacity-80">
              <strong>JPG Format:</strong> Separate image files, less structured, not ideal for official submission, harder to manage multiple files.
            </p>
            <p className="text-[var(--fg)] text-base leading-relaxed mb-4 opacity-80">
              <strong>PDF Format:</strong> Single organized document, professional layout, widely accepted format, easy to share and print.
            </p>
            <p className="text-[var(--fg)] text-base leading-relaxed opacity-80">
              Converting JPG to PDF improves document organization, professionalism, and accessibility.
            </p>
          </section>

          {/* Common Use Cases + Benefits */}
          <div className="space-y-8">
            <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
              <h2 className="text-2xl font-bold text-[var(--fg)] mb-6">Common Use Cases</h2>
              <ul className="space-y-4">
                {[
                  'Converting scanned documents to PDF',
                  'Creating digital portfolios',
                  'Submitting image-based forms',
                  'Combining receipts into one file',
                  'Printing multiple images in one document'
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-3 p-3 bg-[var(--bg)] border border-[var(--border)] rounded-lg text-[var(--fg)] hover:translate-x-1 transition-transform">
                    <span className="w-2 h-2 rounded-full bg-[#667eea]"></span>
                    <span className="text-sm sm:text-base opacity-90">{item}</span>
                  </li>
                ))}
              </ul>
              <p className="text-[var(--muted)] text-sm mt-4">
                This JPG to PDF free tool makes image-to-document conversion effortless.
              </p>
            </section>

            <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
              <h2 className="text-2xl font-bold text-[var(--fg)] mb-6">Benefits of Using an Online JPG to PDF Converter</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  'Saves time',
                  'No software installation required',
                  'Maintains image quality',
                  'Easy document sharing',
                  'Works on all devices'
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-2 p-3 bg-[var(--bg)] border border-[var(--border)] rounded-lg text-[var(--fg)]">
                    <span className="text-green-500 font-bold shrink-0">✓</span>
                    <span className="text-sm font-medium">{item}</span>
                  </div>
                ))}
              </div>
              <p className="mt-6 text-sm text-[var(--muted)] leading-relaxed">
                You can convert JPG to PDF online anytime with just a few clicks.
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

          {/* Closing Statement */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <p className="text-[var(--fg)] text-base leading-relaxed opacity-80 text-center">
              JPG to PDF is a fast, reliable, and easy-to-use JPG to PDF converter that transforms images into professional PDF documents instantly. Whether you need to convert JPG to PDF, use a photo to PDF tool, or rely on a high quality JPG to PDF converter, this solution simplifies document submission, sharing, and organization for students, professionals, and businesses alike.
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

export default JPGToPDF;
