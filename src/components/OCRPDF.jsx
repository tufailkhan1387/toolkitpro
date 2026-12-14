import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import { createWorker } from 'tesseract.js';
import RelatedTools from './RelatedTools';
import { useToolFaqs } from '../hooks/useToolFaqs';

// Shown unless the FAQs are edited in the admin panel (Admin → FAQs).
const DEFAULT_FAQS = [
  { q: 'Can I edit the file after OCR conversion?', a: 'Yes, after using the OCR PDF tool, the converted file becomes fully editable.' },
  { q: 'Does OCR work on scanned images?', a: 'Yes, the PDF OCR online tool recognizes text from scanned image-based PDFs.' },
  { q: 'Is it free to use?', a: 'Yes, this OCR PDF converter is completely free.' },
  { q: 'Does it maintain formatting?', a: 'It preserves layout and formatting as much as possible while performing PDF to text OCR conversion.' }
];

const OCRPDF = () => {
  const faqs = useToolFaqs('/ocr-pdf', DEFAULT_FAQS);
  const [pdfFile, setPdfFile] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('eng'); // Default to English
  const [totalPages, setTotalPages] = useState(0);
  const [processedPdfUrl, setProcessedPdfUrl] = useState(null);
  const fileInputRef = useRef(null);
  const dropZoneRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [progress, setProgress] = useState(0);

  const languages = [
    { code: 'eng', name: 'English' },
    { code: 'spa', name: 'Spanish' },
    { code: 'fra', name: 'French' },
    { code: 'deu', name: 'German' },
    { code: 'ita', name: 'Italian' },
    { code: 'por', name: 'Portuguese' },
    { code: 'rus', name: 'Russian' },
    { code: 'jpn', name: 'Japanese' },
    { code: 'kor', name: 'Korean' },
    { code: 'chi_sim', name: 'Chinese - Simplified' },
    { code: 'chi_tra', name: 'Chinese - Traditional' },
    { code: 'ara', name: 'Arabic' },
    { code: 'hin', name: 'Hindi' },
    { code: 'tur', name: 'Turkish' },
    { code: 'pol', name: 'Polish' },
    { code: 'nld', name: 'Dutch' },
    { code: 'swe', name: 'Swedish' },
    { code: 'nor', name: 'Norwegian' },
    { code: 'dan', name: 'Danish' },
    { code: 'fin', name: 'Finnish' },
    { code: 'ces', name: 'Czech' },
    { code: 'ron', name: 'Romanian' },
    { code: 'ukr', name: 'Ukrainian' },
    { code: 'heb', name: 'Hebrew' },
    { code: 'tha', name: 'Thai' },
    { code: 'vie', name: 'Vietnamese' },
    { code: 'ind', name: 'Indonesian' },
    { code: 'msa', name: 'Malay' },
  ];

  useEffect(() => {
    // Set meta tags
    document.title = 'PDF OCR Online – Free OCR PDF Tool to Convert Scanned PDF to Editable Text';
    const metaDescription = document.querySelector('meta[name="description"]');
    const description = 'PDF OCR online free. Convert scanned PDF to editable text instantly. Extract text from image-based PDFs with this powerful OCR PDF tool. No signup required.';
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
      setProcessedPdfUrl(null);
      setProgress(0);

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
      setProcessedPdfUrl(null);
      setProgress(0);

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

  const processOCR = async () => {
    if (!pdfFile) return;

    setIsProcessing(true);
    setProcessedPdfUrl(null);
    setProgress(0);

    try {
      // Create Tesseract worker
      const worker = await createWorker(selectedLanguage);

      // Load PDF and convert pages to images
      const pdfjsLib = await import('pdfjs-dist');
      const version = pdfjsLib.version || '5.4.530';
      pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${version}/build/pdf.worker.min.mjs`;

      const arrayBuffer = await pdfFile.file.arrayBuffer();
      const data = arrayBuffer instanceof Uint8Array ? arrayBuffer.buffer : arrayBuffer;
      const loadingTask = pdfjsLib.getDocument({ data, useSystemFonts: true });
      const pdf = await loadingTask.promise;
      const numPages = pdf.numPages;

      // Create new PDF with OCR text
      const newPdfDoc = await PDFDocument.create();

      // Embed a Unicode-compatible font (Noto Sans TTF supports many languages)
      let font;
      let isUnicodeFont = false;
      try {
        // Try to load Noto Sans TTF font from CDN for Unicode support
        // Using jsDelivr CDN for Noto Sans font
        const fontUrl = 'https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/notosans/NotoSans-Regular.ttf';
        const fontResponse = await fetch(fontUrl);
        if (!fontResponse.ok) {
          throw new Error('Failed to fetch font');
        }
        const fontBytes = await fontResponse.arrayBuffer();
        font = await newPdfDoc.embedFont(fontBytes);
        isUnicodeFont = true;
      } catch (error) {
        console.warn('Failed to load Unicode font, using fallback approach:', error);
        // Fallback: Use Helvetica but handle Unicode characters differently
        font = await newPdfDoc.embedFont(StandardFonts.Helvetica);
        isUnicodeFont = false;
      }

      for (let pageNum = 1; pageNum <= numPages; pageNum++) {
        setProgress(Math.round((pageNum / numPages) * 100));

        // Render page to canvas
        const page = await pdf.getPage(pageNum);
        const viewport = page.getViewport({ scale: 2.0 });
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

        // Perform OCR on the canvas
        const { data: { text } } = await worker.recognize(canvas);

        // Create new page in PDF
        const newPage = newPdfDoc.addPage([viewport.width, viewport.height]);

        // Draw original page as background (optional - you can skip this)
        const imageBytes = canvas.toDataURL('image/png');
        const pngImage = await newPdfDoc.embedPng(imageBytes);
        newPage.drawImage(pngImage, {
          x: 0,
          y: 0,
          width: viewport.width,
          height: viewport.height,
          opacity: 0.5, // Make background semi-transparent so text is visible
        });

        // Add OCR text as invisible/selectable text layer
        if (text.trim()) {
          // Split text into lines and add them
          const lines = text.split('\n').filter(line => line.trim());
          const lineHeight = 20;
          let yPos = viewport.height - 30;

          for (const line of lines) {
            if (yPos < 0) break;
            try {
              // Check if line contains non-ASCII characters
              const hasUnicode = /[^\x00-\x7F]/.test(line);

              if (hasUnicode && !isUnicodeFont) {
                // If we're using Helvetica and have Unicode, skip this line
                // (Unicode font loading failed, can't render these characters)
                console.warn('Skipping line with Unicode characters (Unicode font not loaded):', line.substring(0, 50));
                yPos -= lineHeight;
                continue;
              }

              newPage.drawText(line, {
                x: 20,
                y: yPos,
                size: 12,
                font: font,
                color: rgb(0, 0, 0),
                opacity: 0.01, // Nearly invisible but selectable
              });
            } catch (textError) {
              // If text encoding fails, skip this line
              console.warn('Error drawing text line (skipping):', textError.message);
              // Continue to next line
            }
            yPos -= lineHeight;
          }
        }
      }

      await worker.terminate();

      const pdfBytes = await newPdfDoc.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      setProcessedPdfUrl(url);
      setProgress(100);
    } catch (error) {
      console.error('Error processing OCR:', error);
      alert('Error processing OCR. Please make sure the file is a valid PDF document. Note: OCR processing may take some time for large files.');
    } finally {
      setIsProcessing(false);
    }
  };

  const downloadProcessedPDF = () => {
    if (processedPdfUrl) {
      const a = document.createElement('a');
      a.href = processedPdfUrl;
      a.download = `ocr_${pdfFile.name}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  const resetFile = () => {
    setPdfFile(null);
    setTotalPages(0);
    setProgress(0);
    if (processedPdfUrl) {
      URL.revokeObjectURL(processedPdfUrl);
      setProcessedPdfUrl(null);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-6 text-white leading-tight">
          PDF OCR Online – Free OCR PDF Tool to Convert Scanned PDF to Editable Text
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

              {/* OCR Options */}
              <div className="p-6 bg-[var(--bg)] border border-[var(--border)] rounded-2xl shadow-inner space-y-5">
                <h3 className="text-lg font-bold text-[var(--fg)] flex items-center gap-2">
                  <span className="w-1 h-6 bg-[#667eea] rounded-full"></span>
                  OCR Options
                </h3>

                <div className="space-y-3">
                  <h4 className="text-sm font-bold text-[var(--fg)] uppercase tracking-wider opacity-60">Document Language</h4>
                  <p className="text-xs text-[var(--muted)]">
                    Selecting the correct language improves text recognition accuracy.
                  </p>
                  <select
                    value={selectedLanguage}
                    onChange={(e) => setSelectedLanguage(e.target.value)}
                    className="w-full px-4 py-3 border border-[var(--border)] rounded-xl bg-[var(--card-bg)] text-[var(--fg)] font-medium focus:border-[#667eea] focus:outline-none transition-colors"
                  >
                    {languages.map(lang => (
                      <option key={lang.code} value={lang.code}>
                        {lang.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Progress Bar */}
              {isProcessing && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-[var(--fg)]">Recognising text...</span>
                    <span className="text-[var(--muted)]">{progress}%</span>
                  </div>
                  <div className="w-full bg-[var(--bg)] border border-[var(--border)] rounded-full h-3 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#667eea] to-[#764ba2] transition-all duration-300"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Process Button */}
              <div className="flex justify-center pt-4">
                <button
                  onClick={processOCR}
                  disabled={isProcessing}
                  className="px-12 py-5 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-2xl font-extrabold text-lg cursor-pointer transition-all hover:-translate-y-1 hover:shadow-2xl hover:shadow-[#667eea]/40 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
                >
                  {isProcessing ? 'PROCESSING OCR...' : 'OCR PDF'}
                </button>
              </div>

              {/* Results */}
              {processedPdfUrl && (
                <div className="p-8 bg-green-500/10 border border-green-500/30 rounded-3xl">
                  <div className="text-center mb-6">
                    <div className="w-16 h-16 bg-green-500 text-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg shadow-green-500/40">
                      <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <h3 className="text-2xl font-extrabold text-[var(--fg)] mb-2">
                      PDF Processed Successfully!
                    </h3>
                    <p className="text-[var(--muted)] font-medium">
                      Your PDF has been processed with OCR and is now searchable.
                    </p>
                  </div>
                  <div className="flex justify-center">
                    <button
                      onClick={downloadProcessedPDF}
                      className="px-10 py-4 bg-green-500 text-white rounded-2xl font-bold text-lg cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-xl hover:bg-green-600"
                    >
                      Download OCR PDF
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="mt-12">
          <RelatedTools currentToolHref="/ocr-pdf" />
        </div>

        {/* SEO Content Sections */}
        <div className="mt-16 space-y-12">
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <p className="text-[var(--fg)] text-lg sm:text-xl leading-relaxed mb-6">
              Scanned PDF files are often difficult to edit because the content is saved as an image. PDF OCR online is a free and powerful solution that allows you to convert scanned PDF documents into fully editable and searchable text instantly.
            </p>
            <p className="text-[var(--fg)] text-lg sm:text-xl leading-relaxed mb-6">
              Whether you need to edit scanned contracts, extract text from printed documents, or make PDFs searchable, this OCR PDF tool provides a fast and accurate solution.
            </p>
            <p className="text-[var(--fg)] text-lg sm:text-xl leading-relaxed">
              If you are searching for an OCR PDF converter, a reliable PDF to text OCR solution, or a tool to perform OCR on scanned PDF files, this online service makes the process simple and efficient.
            </p>
          </section>
          {/* What is + Why Use */}
          <div className="space-y-8">
            <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
              <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">What is OCR PDF?</h2>
              <p className="text-[var(--fg)] text-base leading-relaxed mb-4 opacity-80">
                OCR stands for Optical Character Recognition. An OCR PDF tool scans image-based PDF files and converts visible text into editable digital content. This process allows you to transform non-editable scanned documents into searchable and editable files.
              </p>
              <p className="text-[var(--fg)] text-base leading-relaxed mb-4 opacity-80">
                With this PDF OCR online tool, you can:
              </p>
              <ul className="space-y-3">
                {[
                  'Convert scanned PDF to editable Word or text',
                  'Extract text from image-based PDFs',
                  'Make PDF files searchable',
                  'Edit previously locked scanned documents',
                  'Save time on manual typing'
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-[var(--fg)]">
                    <span className="flex items-center justify-center w-5 h-5 rounded-full bg-[#667eea] text-white text-[10px] shrink-0 mt-1">✓</span>
                    <span className="text-sm sm:text-base opacity-90">{item}</span>
                  </li>
                ))}
              </ul>
              <p className="text-[var(--fg)] text-sm mt-4 opacity-70 italic">
                It transforms non-editable documents into usable digital files within seconds.
              </p>
            </section>

            <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
              <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">Why Use an OCR PDF Tool?</h2>
              <p className="text-[var(--fg)] text-base leading-relaxed mb-4 opacity-80">
                Scanned documents usually:
              </p>
              <ul className="space-y-3 mb-6">
                {[
                  'Cannot be edited',
                  'Cannot be searched',
                  'Require manual retyping',
                  'Are difficult to copy content from'
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-[var(--fg)]">
                    <span className="flex items-center justify-center w-5 h-5 rounded-full bg-[#764ba2] text-white text-[10px] shrink-0 mt-1">✓</span>
                    <span className="text-sm sm:text-base opacity-90">{item}</span>
                  </li>
                ))}
              </ul>
              <p className="text-[var(--fg)] text-base leading-relaxed mb-4 opacity-80">
                Using an OCR scanned PDF converter helps you:
              </p>
              <ul className="space-y-3">
                {[
                  'Edit scanned text easily',
                  'Search keywords inside the document',
                  'Extract important information quickly',
                  'Improve overall document usability'
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-[var(--fg)]">
                    <span className="flex items-center justify-center w-5 h-5 rounded-full bg-[#667eea] text-white text-[10px] shrink-0 mt-1">✓</span>
                    <span className="text-sm sm:text-base opacity-90">{item}</span>
                  </li>
                ))}
              </ul>
              <p className="text-[var(--fg)] text-sm mt-4 opacity-70 italic">
                An efficient PDF to text OCR solution significantly increases productivity and reduces manual effort.
              </p>
            </section>
          </div>

          {/* How to Use */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-8 text-center">How to Use the PDF OCR Online Tool?</h2>
            <p className="text-center text-[var(--fg)] opacity-80 mb-8">Using the OCR PDF converter is simple and quick:</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { step: '1', title: 'Upload', desc: 'Upload your scanned PDF file.' },
                { step: '2', title: 'Convert', desc: 'Click the OCR or convert button.' },
                { step: '3', title: 'Wait', desc: 'Wait for text recognition processing.' },
                { step: '4', title: 'Download', desc: 'Download the editable file instantly.' }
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
              The tool automatically detects text from images and converts it into digital format with high accuracy.
            </p>
          </section>

          {/* Key Features */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-8">Key Features of OCR PDF Tool</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { title: 'Accurate Text Recognition', desc: 'Detects printed text from scanned images with high precision.' },
                { title: 'Converts to Editable Format', desc: 'Download files in editable Word or text format for easy modification.' },
                { title: 'Searchable PDF Output', desc: 'Make scanned documents fully searchable.' },
                { title: 'Fast Processing', desc: 'Quick conversion within seconds.' },
                { title: 'User-Friendly Interface', desc: 'Simple and easy-to-use design for a smooth experience.' }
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
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-8">Who Can Benefit from OCR Scanned PDF Conversion?</h2>
            <p className="text-[var(--fg)] text-base leading-relaxed mb-6 opacity-80">
              This PDF OCR online tool is ideal for:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                'Students converting scanned notes',
                'Businesses digitizing documents',
                'Legal professionals editing scanned contracts',
                'Researchers extracting printed data',
                'Offices managing paper records'
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 p-4 bg-[var(--bg)] border border-[var(--border)] rounded-xl text-[var(--fg)] hover:bg-[var(--accent-soft)] transition-colors">
                  <span className="text-[#667eea] font-bold">✓</span>
                  <span className="text-sm font-medium">{item}</span>
                </div>
              ))}
            </div>
            <p className="mt-6 text-[var(--muted)] text-sm text-center">
              It helps convert paper-based information into digital, searchable content.
            </p>
          </section>

          {/* OCR PDF vs Manual Typing */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">OCR PDF vs Manual Typing</h2>
            <div className="overflow-x-auto rounded-xl border border-[var(--border)]">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[var(--bg)] text-[var(--fg)]">
                    <th className="py-5 px-6 font-bold border-b border-[var(--border)]">Manual Typing</th>
                    <th className="py-5 px-6 font-bold border-b border-[var(--border)]">OCR PDF Converter</th>
                  </tr>
                </thead>
                <tbody className="text-[var(--fg)]">
                  {[
                    ['Time-consuming', 'Instant text extraction'],
                    ['Prone to errors', 'Accurate recognition'],
                    ['Requires full retyping', 'Automated conversion'],
                    ['Difficult for large documents', 'Fast and efficient solution']
                  ].map((row, i) => (
                    <tr key={i} className="border-b border-[var(--border)] hover:bg-[var(--accent-soft)] transition-colors">
                      <td className="py-4 px-6 opacity-70 italic text-sm">{row[0]}</td>
                      <td className="py-4 px-6 font-bold text-[#667eea] text-sm">{row[1]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Common Use Cases + Benefits */}
          <div className="space-y-8">
            <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
              <h2 className="text-2xl font-bold text-[var(--fg)] mb-6">Common Use Cases of PDF to Text OCR</h2>
              <ul className="space-y-4">
                {[
                  'Converting scanned contracts to editable files',
                  'Extracting text from printed books',
                  'Making archived documents searchable',
                  'Digitizing paper-based reports',
                  'Editing scanned academic papers'
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-3 p-3 bg-[var(--bg)] border border-[var(--border)] rounded-lg text-[var(--fg)] hover:translate-x-1 transition-transform">
                    <span className="w-2 h-2 rounded-full bg-[#667eea]"></span>
                    <span className="text-sm sm:text-base opacity-90">{item}</span>
                  </li>
                ))}
              </ul>
              <p className="text-[var(--muted)] text-sm mt-4">
                The OCR PDF tool simplifies document conversion and editing for various professional and personal needs.
              </p>
            </section>

            <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
              <h2 className="text-2xl font-bold text-[var(--fg)] mb-6">Benefits of Using PDF OCR Online</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  'Saves time',
                  'Reduces manual work',
                  'Makes documents searchable',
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
                You can convert scanned PDFs anytime and anywhere using this online OCR PDF converter.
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
            <p className="text-[var(--fg)] text-base leading-relaxed opacity-80 text-center max-w-3xl mx-auto">
              PDF OCR online is a fast, reliable, and easy-to-use OCR PDF tool that converts scanned PDF files into editable and searchable documents instantly. Whether you need an OCR PDF converter, a PDF to text OCR solution, or a tool to process OCR scanned PDF documents, this platform simplifies document digitization and improves productivity for students, professionals, and businesses.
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

export default OCRPDF;
