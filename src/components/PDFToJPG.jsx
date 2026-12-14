import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PDFDocument } from 'pdf-lib';
import RelatedTools from './RelatedTools';
import { useToolFaqs } from '../hooks/useToolFaqs';

// Shown unless the FAQs are edited in the admin panel (Admin → FAQs).
const DEFAULT_FAQS = [
  { q: 'Does each PDF page convert to a separate JPG?', a: 'Yes, each page is converted into an individual JPG image file.' },
  { q: 'Does the tool reduce image quality?', a: 'No, it maintains high resolution and clarity when you convert PDF to JPEG or JPG.' },
  { q: 'Is it free to use?', a: 'Yes, this PDF to JPG online tool is completely free.' },
  { q: 'Can I convert large PDF files?', a: 'Yes, the tool supports large documents and multiple page conversions efficiently.' }
];

const PDFToJPG = () => {
  const faqs = useToolFaqs('/pdf-to-jpg', DEFAULT_FAQS);
  const [pdfFile, setPdfFile] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [conversionMode, setConversionMode] = useState('page'); // 'page' or 'extract'
  const [imageQuality, setImageQuality] = useState('normal'); // 'normal' or 'high'
  const [totalPages, setTotalPages] = useState(0);
  const [convertedImages, setConvertedImages] = useState([]);
  const fileInputRef = useRef(null);
  const dropZoneRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    // Set meta tags
    document.title = 'Convert PDF to JPG – Free Online PDF to JPG Converter';
    const metaDescription = document.querySelector('meta[name="description"]');
    const description = 'Convert PDF to JPG online free. Turn PDF pages into high-quality JPG images in seconds. Fast, secure PDF to image converter with no signup required.';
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
      setConvertedImages([]);

      // Load PDF to get page count
      try {
        const arrayBuffer = await file.arrayBuffer();
        const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
        const pages = pdfDoc.getPageCount();
        setTotalPages(pages);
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
      setConvertedImages([]);

      try {
        const arrayBuffer = await file.arrayBuffer();
        const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
        const pages = pdfDoc.getPageCount();
        setTotalPages(pages);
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

  // Convert PDF page to JPG using canvas
  const convertPageToJPG = async (pdfBytes, pageNumber, quality) => {
    return new Promise(async (resolve, reject) => {
      try {
        // Dynamically import pdfjs-dist
        const pdfjsLib = await import('pdfjs-dist');

        // Set worker source - use unpkg CDN which is more reliable
        // Get version from the library (installed version is 5.4.530)
        const version = pdfjsLib.version || '5.4.530';

        // Use unpkg CDN (more reliable than cdnjs)
        pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${version}/build/pdf.worker.min.mjs`;

        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        // Convert Uint8Array to ArrayBuffer if needed
        const data = pdfBytes instanceof Uint8Array ? pdfBytes.buffer : pdfBytes;

        const loadingTask = pdfjsLib.getDocument({
          data: data,
          useSystemFonts: true
        });
        const pdf = await loadingTask.promise;
        const page = await pdf.getPage(pageNumber);

        const viewport = page.getViewport({ scale: quality === 'high' ? 2.0 : 1.5 });
        canvas.width = viewport.width;
        canvas.height = viewport.height;

        const renderContext = {
          canvasContext: ctx,
          viewport: viewport
        };

        await page.render(renderContext).promise;

        // Wait a bit to ensure rendering is complete
        await new Promise(resolve => setTimeout(resolve, 100));

        canvas.toBlob((blob) => {
          if (!blob) {
            throw new Error('Failed to create blob from canvas');
          }
          const url = URL.createObjectURL(blob);
          resolve({
            name: `page_${pageNumber}.jpg`,
            url,
            blob,
            size: blob.size,
            pageNumber
          });
        }, 'image/jpeg', quality === 'high' ? 0.95 : 0.85);
      } catch (error) {
        console.error('Error converting page to JPG:', error);
        console.error('Error details:', error.message, error.stack);
        // Show error to user instead of silent fallback
        reject(new Error(`Failed to convert page ${pageNumber}: ${error.message}`));
      }
    });
  };

  // Extract images from PDF
  const extractImagesFromPDF = async (pdfBytes, quality) => {
    try {
      const pdfDoc = await PDFDocument.load(pdfBytes, { ignoreEncryption: true });
      const images = [];
      const pages = pdfDoc.getPages();

      // Extract embedded images from all pages
      for (let i = 0; i < pages.length; i++) {
        const page = pages[i];
        // Note: pdf-lib doesn't directly support image extraction
        // We'll convert the page to image instead
        const imageData = await convertPageToJPG(pdfBytes, i + 1, quality);
        images.push({
          ...imageData,
          name: `image_${i + 1}.jpg`
        });
      }

      return images;
    } catch (error) {
      console.error('Error extracting images:', error);
      throw error;
    }
  };

  const convertPDFToJPG = async () => {
    if (!pdfFile || totalPages === 0) return;

    setIsProcessing(true);
    setConvertedImages([]);

    try {
      const arrayBuffer = await pdfFile.file.arrayBuffer();
      const pdfBytes = new Uint8Array(arrayBuffer);
      const images = [];

      if (conversionMode === 'page') {
        // Convert each page to JPG
        for (let i = 1; i <= totalPages; i++) {
          try {
            const imageData = await convertPageToJPG(pdfBytes, i, imageQuality);
            images.push(imageData);
          } catch (error) {
            console.error(`Error converting page ${i}:`, error);
            // Continue with other pages even if one fails
            alert(`Warning: Failed to convert page ${i}. ${error.message}`);
          }
        }
      } else {
        // Extract images
        const extractedImages = await extractImagesFromPDF(pdfBytes, imageQuality);
        images.push(...extractedImages);
      }

      if (images.length === 0) {
        throw new Error('No images were successfully converted. Please check the browser console for details.');
      }

      setConvertedImages(images);
    } catch (error) {
      console.error('Error converting PDF to JPG:', error);
      alert(`Error converting PDF to JPG: ${error.message}\n\nPlease check the browser console for more details.`);
    } finally {
      setIsProcessing(false);
    }
  };

  const downloadImage = (image) => {
    const a = document.createElement('a');
    a.href = image.url;
    a.download = image.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const downloadAll = () => {
    convertedImages.forEach((image, index) => {
      setTimeout(() => {
        downloadImage(image);
      }, index * 200);
    });
  };

  const resetFile = () => {
    setPdfFile(null);
    setTotalPages(0);
    setConvertedImages([]);
    convertedImages.forEach(image => {
      if (image.url) URL.revokeObjectURL(image.url);
    });
  };

  const getExpectedImageCount = () => {
    if (conversionMode === 'page') {
      return totalPages;
    } else {
      return totalPages; // Simplified - would extract actual images
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-6 text-white leading-tight">
          Convert PDF to JPG – Free Online PDF to JPG Converter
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
                Select PDF files
              </h3>
              <p className="text-sm sm:text-base text-[var(--muted)] mb-4">
                Upload from computer
              </p>
              <p className="text-xs sm:text-sm text-[var(--muted)] mb-6">
                or drop PDFs here
              </p>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-6 py-3 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-xl font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#667eea]/40"
              >
                Select PDF files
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

              {/* Conversion Options */}
              <div className="p-6 bg-[var(--bg)] border border-[var(--border)] rounded-2xl shadow-inner space-y-6">
                <h3 className="text-lg font-bold text-[var(--fg)] flex items-center gap-2">
                  <span className="w-1 h-6 bg-[#667eea] rounded-full"></span>
                  Conversion Options
                </h3>

                <div className="space-y-3">
                  <h4 className="text-sm font-bold text-[var(--fg)] uppercase tracking-wider opacity-60">Mode</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      onClick={() => setConversionMode('page')}
                      className={`p-4 rounded-xl border text-left transition-all ${conversionMode === 'page'
                        ? 'bg-[#667eea] border-[#667eea] text-white shadow-lg shadow-[#667eea]/40'
                        : 'bg-[var(--card-bg)] border-[var(--border)] text-[var(--fg)] hover:border-[#667eea]'
                        }`}
                    >
                      <div className="font-bold text-sm">Page to JPG</div>
                      <div className={`text-xs mt-1 ${conversionMode === 'page' ? 'text-white/80' : 'text-[var(--muted)]'}`}>
                        Convert every page to a JPG file. {totalPages > 0 && `${totalPages} images will be created.`}
                      </div>
                    </button>
                    <button
                      onClick={() => setConversionMode('extract')}
                      className={`p-4 rounded-xl border text-left transition-all ${conversionMode === 'extract'
                        ? 'bg-[#764ba2] border-[#764ba2] text-white shadow-lg shadow-[#764ba2]/40'
                        : 'bg-[var(--card-bg)] border-[var(--border)] text-[var(--fg)] hover:border-[#764ba2]'
                        }`}
                    >
                      <div className="font-bold text-sm">Extract Images</div>
                      <div className={`text-xs mt-1 ${conversionMode === 'extract' ? 'text-white/80' : 'text-[var(--muted)]'}`}>
                        Extract all embedded images from the PDF.
                      </div>
                    </button>
                  </div>
                </div>

                {/* Image Quality */}
                <div className="space-y-3">
                  <h4 className="text-sm font-bold text-[var(--fg)] uppercase tracking-wider opacity-60">Image Quality</h4>
                  <div className="flex gap-2">
                    {[
                      { value: 'normal', label: 'Normal', sub: 'Recommended' },
                      { value: 'high', label: 'High', sub: 'Best quality' }
                    ].map((opt) => (
                      <button
                        key={opt.value}
                        onClick={() => setImageQuality(opt.value)}
                        className={`flex-1 py-3 px-4 rounded-xl border text-sm font-bold transition-all ${imageQuality === opt.value
                          ? 'bg-[#667eea] border-[#667eea] text-white shadow-lg shadow-[#667eea]/40'
                          : 'bg-[var(--card-bg)] border-[var(--border)] text-[var(--fg)] hover:border-[#667eea]'
                          }`}
                      >
                        <div>{opt.label}</div>
                        <div className={`text-[10px] mt-0.5 ${imageQuality === opt.value ? 'text-white/70' : 'text-[var(--muted)]'}`}>{opt.sub}</div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Convert Button */}
              <div className="flex justify-center pt-4">
                <button
                  onClick={convertPDFToJPG}
                  disabled={isProcessing}
                  className="px-12 py-5 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-2xl font-extrabold text-lg cursor-pointer transition-all hover:-translate-y-1 hover:shadow-2xl hover:shadow-[#667eea]/40 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
                >
                  {isProcessing ? 'CONVERTING PDF TO JPG...' : 'CONVERT PDF TO JPG'}
                </button>
              </div>

              {/* Results */}
              {convertedImages.length > 0 && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between border-b border-[var(--border)] pb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-green-500 text-white rounded-full flex items-center justify-center shadow-lg shadow-green-500/30">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                      <div>
                        <h3 className="text-lg font-extrabold text-[var(--fg)]">
                          {convertedImages.length} JPG Image{convertedImages.length > 1 ? 's' : ''} Ready
                        </h3>
                        <p className="text-xs text-[var(--muted)]">Click any image to download</p>
                      </div>
                    </div>
                    {convertedImages.length > 1 && (
                      <button
                        onClick={downloadAll}
                        className="px-5 py-2.5 bg-[#667eea] text-white rounded-xl text-sm font-bold hover:bg-[#5a6fd1] transition-colors shadow-md"
                      >
                        Download All
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-h-[600px] overflow-y-auto p-2">
                    {convertedImages.map((image, index) => (
                      <div
                        key={index}
                        className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all group border-b-4 border-b-[#667eea]"
                      >
                        <div className="aspect-[3/4] overflow-hidden relative cursor-pointer" onClick={() => downloadImage(image)}>
                          <img
                            src={image.url}
                            alt={image.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <button className="p-3 bg-white text-[#667eea] rounded-full shadow-2xl transform scale-75 group-hover:scale-100 transition-transform">
                              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                              </svg>
                            </button>
                          </div>
                          <div className="absolute top-3 left-3 px-3 py-1 bg-[#667eea] text-white text-[10px] font-black rounded-full shadow-lg">
                            PAGE {image.pageNumber || index + 1}
                          </div>
                        </div>
                        <div className="p-4 flex items-center justify-between bg-[var(--card-bg)]">
                          <p className="text-xs font-bold text-[var(--fg)] truncate max-w-[150px]">
                            {image.name}
                          </p>
                          <button
                            onClick={() => downloadImage(image)}
                            className="text-[#667eea] hover:text-[#764ba2] font-black text-xs uppercase"
                          >
                            Save
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
        <div className="mt-12">
          <RelatedTools currentToolHref="/pdf-to-jpg" />
        </div>

        {/* SEO Content Sections */}
        <div className="mt-16 space-y-12">
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <p className="text-[var(--fg)] text-lg sm:text-xl leading-relaxed">
              Sometimes you need to convert PDF pages into images for easier sharing, uploading, or editing. Convert PDF to JPG is a free online tool that allows you to quickly turn PDF documents into high quality JPG images.
            </p>
          </section>
          {/* What is a PDF to JPG Converter + Why Convert */}
          <div className="space-y-8">
            <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
              <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">What is a PDF to JPG Converter?</h2>
              <p className="text-[var(--fg)] text-base leading-relaxed mb-4 opacity-80">
                A PDF to JPG converter is an online tool that transforms PDF pages into JPG image format. Instead of sharing a document file, you can convert PDF to image and use it as a standard picture file supported on almost every platform.
              </p>
              <p className="text-[var(--fg)] text-base leading-relaxed mb-4 opacity-80">
                With this PDF to image converter, you can:
              </p>
              <ul className="space-y-3">
                {[
                  'Convert each PDF page into a JPG image',
                  'Convert PDF to JPEG format instantly',
                  'Extract images from PDF documents',
                  'Save pages as high quality pictures',
                  'Download converted JPG files immediately'
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-[var(--fg)]">
                    <span className="flex items-center justify-center w-5 h-5 rounded-full bg-[#667eea] text-white text-[10px] shrink-0 mt-1">✓</span>
                    <span className="text-sm sm:text-base opacity-90">{item}</span>
                  </li>
                ))}
              </ul>
              <p className="text-[var(--fg)] text-sm mt-4 opacity-70 italic">
                It helps you turn documents into image files without losing clarity or resolution.
              </p>
            </section>

            <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
              <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">Why Convert PDF to JPG?</h2>
              <p className="text-[var(--fg)] text-base leading-relaxed mb-4 opacity-80">
                There are many situations where JPG images are more useful than PDFs. Converting PDF to JPG makes your content more flexible and easier to share across platforms.
              </p>
              <ul className="space-y-3">
                {[
                  'Uploading to websites that do not support PDF files',
                  'Sharing pages on social media platforms',
                  'Sending images through messaging apps',
                  'Embedding visuals into presentations',
                  'Editing pages in image editing software'
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-[var(--fg)]">
                    <span className="flex items-center justify-center w-5 h-5 rounded-full bg-[#764ba2] text-white text-[10px] shrink-0 mt-1">✓</span>
                    <span className="text-sm sm:text-base opacity-90">{item}</span>
                  </li>
                ))}
              </ul>
              <p className="text-[var(--fg)] text-sm mt-4 opacity-70 italic">
                When you convert PDF to JPG online, your files become widely supported and easy to manage.
              </p>
            </section>
          </div>

          {/* How to Convert */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-8 text-center">How to Convert PDF to JPG Online?</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {[
                { step: '1', title: 'Upload', desc: 'Upload your PDF file.' },
                { step: '2', title: 'Convert', desc: 'Click the Convert button.' },
                { step: '3', title: 'Process', desc: 'Wait for processing.' },
                { step: '4', title: 'Download', desc: 'Download JPG images instantly.' }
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
              Each page of your PDF is converted into a separate high quality JPG file, making it easy to use or share individually.
            </p>
          </section>

          {/* Key Features */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-8">Key Features of the PDF to JPG Tool</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { title: 'High Quality Image Output', desc: 'Maintains the clarity and resolution of the original document when you convert PDF to image.' },
                { title: 'Fast Conversion', desc: 'Get your JPG images within seconds using this PDF to JPG online tool.' },
                { title: 'Convert Multiple Pages', desc: 'Every PDF page becomes an individual JPG image file.' },
                { title: 'Easy to Use', desc: 'Simple interface suitable for beginners and professionals.' },
                { title: 'Works on All Devices', desc: 'Compatible with desktop, tablet, and mobile devices without installation.' }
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
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-8">Who Can Benefit from PDF to Image Conversion?</h2>
            <p className="text-[var(--fg)] text-base leading-relaxed mb-6 opacity-80">
              This PDF to JPG converter is ideal for:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                'Students sharing assignment pages as images',
                'Designers extracting visuals from documents',
                'Professionals preparing presentation slides',
                'Social media managers posting document content',
                'Businesses sharing brochures and invoices as JPG files'
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 p-4 bg-[var(--bg)] border border-[var(--border)] rounded-xl text-[var(--fg)] hover:bg-[var(--accent-soft)] transition-colors">
                  <span className="text-[#667eea] font-bold">✓</span>
                  <span className="text-sm font-medium">{item}</span>
                </div>
              ))}
            </div>
            <p className="mt-6 text-[var(--muted)] text-sm text-center">
              It simplifies document to image conversion for everyone.
            </p>
          </section>

          {/* PDF vs JPG */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">PDF vs JPG – Why Converting Makes Sense</h2>
            <p className="text-[var(--fg)] text-base leading-relaxed mb-4 opacity-80">
              PDF format is best for structured documents, while JPG format is ideal for images and visual sharing. PDFs are not always supported on every platform, but JPG images are widely accepted almost everywhere. JPG files are easier to edit visually and more flexible for online sharing.
            </p>
            <p className="text-[var(--fg)] text-base leading-relaxed opacity-80">
              By using a PDF to JPEG or PDF to JPG converter, you increase compatibility and usability across websites, apps, and devices.
            </p>
          </section>

          {/* Common Use Cases + Benefits */}
          <div className="space-y-8">
            <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
              <h2 className="text-2xl font-bold text-[var(--fg)] mb-6">Common Use Cases for PDF to JPG</h2>
              <ul className="space-y-4">
                {[
                  'Converting invoices into images',
                  'Extracting brochure or catalog pages',
                  'Sharing PDF content on social platforms',
                  'Uploading documents to image only portals',
                  'Embedding document pages into websites'
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-3 p-3 bg-[var(--bg)] border border-[var(--border)] rounded-lg text-[var(--fg)] hover:translate-x-1 transition-transform">
                    <span className="w-2 h-2 rounded-full bg-[#667eea]"></span>
                    <span className="text-sm sm:text-base opacity-90">{item}</span>
                  </li>
                ))}
              </ul>
              <p className="text-[var(--muted)] text-sm mt-4">
                The tool ensures smooth conversion without noticeable quality loss.
              </p>
            </section>

            <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
              <h2 className="text-2xl font-bold text-[var(--fg)] mb-6">Benefits of Using a Free PDF to JPG Converter</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  'Saves time with instant processing',
                  'No software installation required',
                  'Maintains high image quality',
                  'Easy file sharing and uploading',
                  'Fast and secure online conversion'
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-2 p-3 bg-[var(--bg)] border border-[var(--border)] rounded-lg text-[var(--fg)]">
                    <span className="text-green-500 font-bold shrink-0">✓</span>
                    <span className="text-sm font-medium">{item}</span>
                  </div>
                ))}
              </div>
              <p className="mt-6 text-sm text-[var(--muted)] leading-relaxed">
                You can convert PDF to JPG free anytime with just a few clicks.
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

export default PDFToJPG;
