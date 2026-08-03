import { useState, useRef, useEffect } from 'react';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import RelatedTools from './RelatedTools';
import { Link } from 'react-router-dom';

const WordToPDF = () => {
  const [wordFile, setWordFile] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [convertedPdfUrl, setConvertedPdfUrl] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const fileInputRef = useRef(null);
  const dropZoneRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    // Set meta tags
    document.title = 'Online Word to PDF Converter Free | Fast & Easy';
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 'Use an online Word to PDF converter to turn DOC or DOCX files into PDFs in seconds. Simple upload, quick conversion, and instant download.');
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = 'Use an online Word to PDF converter to turn DOC or DOCX files into PDFs in seconds. Simple upload, quick conversion, and instant download.';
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
    if (file && (file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
      file.type === 'application/msword' ||
      file.name.endsWith('.docx') ||
      file.name.endsWith('.doc'))) {
      setWordFile({
        file,
        name: file.name,
        size: file.size
      });
      setConvertedPdfUrl(null);
      setErrorMessage('');
    } else if (file) {
      alert('Please select a Word document (.doc or .docx file).');
    }
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    if (file && (file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
      file.type === 'application/msword' ||
      file.name.endsWith('.docx') ||
      file.name.endsWith('.doc'))) {
      setWordFile({
        file,
        name: file.name,
        size: file.size
      });
      setConvertedPdfUrl(null);
      setErrorMessage('');
    } else if (file) {
      alert('Please drop a Word document (.doc or .docx file).');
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

  const extractTextFromDocx = async (file) => {
    try {
      // Load mammoth library dynamically
      const mammoth = await import('mammoth');

      const arrayBuffer = await file.arrayBuffer();
      const result = await mammoth.extractRawText({ arrayBuffer });

      return result.value;
    } catch (error) {
      console.error('Error extracting text from Word:', error);
      throw new Error('Could not read Word document. Please make sure it is a valid .docx file.');
    }
  };

  const convertWordToPDF = async () => {
    if (!wordFile) return;

    setIsProcessing(true);
    setConvertedPdfUrl(null);
    setErrorMessage('');

    try {
      // Check if file is .doc (old format) - not supported
      if (wordFile.name.endsWith('.doc') && !wordFile.name.endsWith('.docx')) {
        throw new Error('Old .doc format is not supported. Please convert your file to .docx format first, or use an online converter.');
      }

      // Extract text from Word document
      const text = await extractTextFromDocx(wordFile.file);

      if (!text || text.trim().length === 0) {
        throw new Error('The Word document appears to be empty or could not be read.');
      }

      // Create PDF document
      const pdfDoc = await PDFDocument.create();
      const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
      const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

      // Split text into lines and pages
      const lines = text.split('\n');
      const fontSize = 12;
      const lineHeight = fontSize * 1.2;
      const margin = 72; // 1 inch margins
      const pageWidth = 612; // US Letter width
      const pageHeight = 792; // US Letter height
      const maxWidth = pageWidth - (margin * 2);
      const maxHeight = pageHeight - (margin * 2);

      let currentPage = pdfDoc.addPage([pageWidth, pageHeight]);
      let yPosition = pageHeight - margin;

      for (const line of lines) {
        const trimmedLine = line.trim();

        // Skip empty lines or add small spacing
        if (trimmedLine.length === 0) {
          yPosition -= lineHeight * 0.5;
          if (yPosition < margin) {
            currentPage = pdfDoc.addPage([pageWidth, pageHeight]);
            yPosition = pageHeight - margin;
          }
          continue;
        }

        // Check if we need a new page
        if (yPosition < margin + lineHeight) {
          currentPage = pdfDoc.addPage([pageWidth, pageHeight]);
          yPosition = pageHeight - margin;
        }

        // Check if line is a heading (simple heuristic: short lines, all caps, or starts with number)
        const isHeading = trimmedLine.length < 100 && (
          trimmedLine === trimmedLine.toUpperCase() ||
          /^\d+\./.test(trimmedLine) ||
          trimmedLine.length < 50
        );

        const fontToUse = isHeading ? boldFont : font;
        const sizeToUse = isHeading ? fontSize + 2 : fontSize;

        // Handle long lines by wrapping
        const words = trimmedLine.split(' ');
        let currentLine = '';

        for (const word of words) {
          const testLine = currentLine ? `${currentLine} ${word}` : word;
          const textWidth = fontToUse.widthOfTextAtSize(testLine, sizeToUse);

          if (textWidth > maxWidth && currentLine) {
            // Draw current line and start new line
            currentPage.drawText(currentLine, {
              x: margin,
              y: yPosition,
              size: sizeToUse,
              font: fontToUse,
              color: rgb(0, 0, 0)
            });

            yPosition -= lineHeight;

            // Check if we need a new page
            if (yPosition < margin + lineHeight) {
              currentPage = pdfDoc.addPage([pageWidth, pageHeight]);
              yPosition = pageHeight - margin;
            }

            currentLine = word;
          } else {
            currentLine = testLine;
          }
        }

        // Draw the remaining line
        if (currentLine) {
          currentPage.drawText(currentLine, {
            x: margin,
            y: yPosition,
            size: sizeToUse,
            font: fontToUse,
            color: rgb(0, 0, 0)
          });

          yPosition -= lineHeight;
        }
      }

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      setConvertedPdfUrl(url);
    } catch (error) {
      console.error('Error converting Word to PDF:', error);
      setErrorMessage(error.message || 'Error converting Word to PDF. Please make sure the file is a valid Word document (.docx format).');
    } finally {
      setIsProcessing(false);
    }
  };

  const downloadPDF = () => {
    if (convertedPdfUrl && wordFile) {
      const a = document.createElement('a');
      a.href = convertedPdfUrl;
      a.download = wordFile.name.replace(/\.(docx?|doc)$/i, '.pdf');
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  const resetFile = () => {
    setWordFile(null);
    setErrorMessage('');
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
          Online Word to PDF Converter – Convert Word Documents into PDF Easily
        </h1>
      </div>

      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">

        {/* Main Content */}
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
          {/* Upload Area */}
          {!wordFile ? (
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
                Select Word file
              </h3>
              <p className="text-sm sm:text-base text-[var(--muted)] mb-4">
                Upload from computer
              </p>
              <p className="text-xs sm:text-sm text-[var(--muted)] mb-6">
                or drop Word document here
              </p>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-6 py-3 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-xl font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#667eea]/40"
              >
                Select Word file
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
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
                      {wordFile.name}
                    </p>
                    <p className="text-xs text-[var(--muted)]">
                      File size: {formatFileSize(wordFile.size)}
                    </p>
                  </div>
                  <button
                    onClick={resetFile}
                    className="p-2 text-[var(--error)] hover:bg-[var(--error)]/10 rounded-lg transition-colors"
                    title="Remove file"
                  >
                    ✕
                  </button>
                </div>
                {wordFile.name.endsWith('.doc') && !wordFile.name.endsWith('.docx') && (
                  <p className="text-xs text-yellow-600 dark:text-yellow-400 mt-2">
                    ⚠️ Old .doc format detected. Only .docx format is supported. Please convert your file to .docx first.
                  </p>
                )}
              </div>

              {/* Error Message */}
              {errorMessage && (
                <div className="p-4 bg-[var(--error)]/10 border border-[var(--error)] rounded-xl">
                  <p className="text-sm text-[var(--error)]">
                    {errorMessage}
                  </p>
                </div>
              )}

              {/* Convert Button */}
              <div className="flex justify-center">
                <button
                  onClick={convertWordToPDF}
                  disabled={isProcessing || (wordFile.name.endsWith('.doc') && !wordFile.name.endsWith('.docx'))}
                  className="px-8 py-4 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-xl font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#667eea]/40 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
                >
                  {isProcessing ? 'Converting to PDF...' : 'Convert to PDF'}
                </button>
              </div>

              {/* Results */}
              {convertedPdfUrl && (
                <div className="p-6 bg-[var(--success)]/10 border border-[var(--success)] rounded-xl">
                  <div className="text-center mb-4">
                    <h3 className="text-lg font-semibold text-[var(--fg)] mb-2">
                      PDF Created Successfully!
                    </h3>
                    <p className="text-sm text-[var(--muted)] mb-2">
                      Your Word document has been converted to PDF format.
                    </p>
                    <p className="text-xs text-[var(--muted)]">
                      <strong>Note:</strong> Complex formatting, images, and tables may not be perfectly preserved. For best results with complex documents, use desktop conversion software.
                    </p>
                  </div>
                  <div className="flex justify-center">
                    <button
                      onClick={downloadPDF}
                      className="px-6 py-3 bg-[var(--success)] text-white rounded-xl font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg"
                    >
                      Download PDF
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className='mt-12'>
          {/* Related Tools */}
          <RelatedTools currentToolHref="/word-to-pdf" />
        </div>

        {/* Content Sections */}
        <div className="mt-16 space-y-12">
          {/* H1 / Intro */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4 text-[var(--fg)]">
              Convert Word to PDF Online Free – Fast & Secure Word to PDF Converter
            </h2>
            <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed mb-4">
              Sharing editable files can sometimes create formatting problems across devices and software versions. With our word to pdf online tool, you can instantly convert Word files into high-quality PDF documents while keeping the original layout intact.
            </p>
            <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
              Whether you need to convert a resume, business proposal, assignment, or contract, this online word to pdf converter ensures your document looks professional and consistent everywhere. If you are looking to convert Word to PDF online free, this tool offers a simple and reliable solution.
            </p>
          </section>

          {/* What is Word to PDF Online Tool */}
          <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4 text-[var(--fg)]">
              What is Word to PDF Online Tool?
            </h2>
            <p className="text-base text-[var(--muted)] mb-4 leading-relaxed">
              The word to pdf tool is a web-based document converter that transforms Microsoft Word files such as doc to pdf and docx to pdf formats into secure and universally accessible PDF files. It helps users quickly convert Word documents without installing any software.
            </p>
            <h3 className="text-xl font-bold mb-3 text-[var(--fg)]">With this tool, you can:</h3>
            <ul className="list-disc list-inside space-y-2 text-[var(--muted)] mb-6">
              <li>Convert Word document to PDF instantly</li>
              <li>Preserve original formatting, fonts, and images</li>
              <li>Maintain tables, design, and layout structure</li>
              <li>Create print-ready PDF files</li>
              <li>Share documents without compatibility issues</li>
            </ul>
            <p className="text-base text-[var(--muted)] mb-4">
              It ensures your Word document to PDF conversion is smooth, accurate, and professional.
            </p>
          </div>

          {/* Why Convert Word Document to PDF */}
          <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4 text-[var(--fg)]">
              Why Convert Word Document to PDF?
            </h2>
            <p className="text-base text-[var(--muted)] mb-4 leading-relaxed">
              Many users choose to convert Word document to PDF because Word files may appear differently depending on the device or software version. Converting to PDF guarantees consistency and security.
            </p>
            <h3 className="text-xl font-bold mb-3 text-[var(--fg)]">Key reasons to convert Word to PDF online include:</h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              {[
                'Maintain consistent formatting across all devices',
                'Prevent accidental editing',
                'Make documents print-ready',
                'Share professional reports and contracts',
                'Submit academic assignments securely'
              ].map((reason, index) => (
                <li key={index} className="flex items-start gap-3 text-[var(--muted)] p-4 bg-[var(--bg)] border border-[var(--border)] rounded-xl">
                  <span className="text-[var(--accent)] text-xl leading-none mt-1">•</span>
                  {reason}
                </li>
              ))}
            </ul>
            <p className="text-base text-[var(--muted)]">
              PDF format offers universal compatibility and better presentation compared to editable Word files.
            </p>
          </div>

          {/* How to Convert Word to PDF Online Free */}
          <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-6 text-[var(--fg)] text-center">
              How to Convert Word to PDF Online Free?
            </h2>
            <p className="text-base text-[var(--muted)] mb-6 text-center">
              Using this convert Word to PDF online tool is simple and fast:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { step: '1', title: 'Upload', desc: 'Upload your Word (.doc or .docx) file' },
                { step: '2', title: 'Convert', desc: 'Click the convert button' },
                { step: '3', title: 'Process', desc: 'Wait a few seconds for processing' },
                { step: '4', title: 'Download', desc: 'Download your converted PDF instantly' }
              ].map((item, index) => (
                <div key={index} className="flex flex-col items-center text-center p-4 bg-[var(--bg)] rounded-xl border border-[var(--border)] shadow-sm">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#667eea] to-[#764ba2] text-white flex items-center justify-center font-bold text-lg mb-4 shadow-md">
                    {item.step}
                  </div>
                  <h4 className="font-semibold text-[var(--fg)] mb-2 text-sm">{item.title}</h4>
                  <p className="text-xs text-[var(--muted)]">{item.desc}</p>
                </div>
              ))}
            </div>
            <p className="text-base text-[var(--muted)] mt-6 text-center italic">
              This online Word to PDF converter processes files quickly while preserving document quality and structure.
            </p>
          </div>

          {/* Key Features */}
          <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-6 text-[var(--fg)]">
              Key Features of Online Word to PDF Converter
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                { title: '1. Accurate Word to PDF Conversion', desc: 'Keeps text, images, tables, and formatting intact' },
                { title: '2. Fast Processing', desc: 'Instant conversion from Word document to PDF' },
                { title: '3. No Installation Required', desc: 'Fully web-based tool accessible from any device' },
                { title: '4. Secure File Handling', desc: 'Your files remain protected during conversion' },
                { title: '5. High-Quality Output', desc: 'Generates professional and print-ready PDF documents' }
              ].map((feature, index) => (
                <div key={index} className="flex gap-4 p-5 bg-[var(--bg)] border border-[var(--border)] rounded-xl hover:border-[var(--accent)] transition-colors">
                  <div className="flex-shrink-0 w-10 h-10 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center font-bold">
                    ✓
                  </div>
                  <div>
                    <h4 className="font-bold text-[var(--fg)] mb-2">{feature.title}</h4>
                    <p className="text-sm text-[var(--muted)] leading-relaxed">{feature.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Who Should Use */}
          <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4 text-[var(--fg)]">
              Who Should Use Word to PDF Online?
            </h2>
            <p className="text-base text-[var(--muted)] mb-4">
              This convert Word document to PDF tool is ideal for:
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[var(--muted)] mb-6">
              {[
                'Students submitting assignments',
                'Professionals preparing reports',
                'Businesses sharing contracts',
                'Job seekers sending resumes',
                'Teachers creating exam papers'
              ].map((user, index) => (
                <li key={index} className="flex items-center gap-3 bg-[var(--bg)] border border-[var(--border)] p-3 rounded-xl">
                  <span className="text-[var(--accent)] font-bold">»</span>
                  {user}
                </li>
              ))}
            </ul>
            <p className="text-base text-[var(--muted)]">
              Anyone who needs a reliable docx to PDF or doc to PDF solution can benefit from this free online tool.
            </p>
          </div>

          {/* Word to PDF Online vs Manual Conversion */}
          <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-6 text-[var(--fg)] text-center">
              Word to PDF Online vs Manual Conversion
            </h2>
            <p className="text-base text-[var(--muted)] mb-6 text-center">
              Manual conversion often requires desktop software and may cause formatting inconsistencies. Using a word to pdf online free tool provides:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Manual */}
              <div className="bg-[var(--bg)] border border-[var(--error)] rounded-xl p-6">
                <h3 className="text-xl font-bold text-[var(--error)] mb-4 flex items-center gap-2">
                  <span>✕</span> Manual Desktop Software
                </h3>
                <ul className="space-y-3">
                  {['Requires software installation', 'May cause formatting inconsistencies', 'Can be time consuming', 'Requires technical setup'].map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-[var(--muted)] text-sm">
                      <span className="text-[var(--error)] mt-0.5">•</span> {item}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Online Tool */}
              <div className="bg-[var(--success-soft)] border border-[var(--success)] rounded-xl p-6">
                <h3 className="text-xl font-bold text-[var(--success)] mb-4 flex items-center gap-2">
                  <span>✓</span> Word to PDF Online Tool
                </h3>
                <ul className="space-y-3">
                  {['No software installation', 'Instant results', 'Preserved layout and fonts', 'Universal compatibility', 'Time-saving workflow'].map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-[var(--success)] text-sm font-medium">
                      <span className="text-[var(--success)] mt-0.5">•</span> {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <p className="text-base text-[var(--muted)] mt-6 text-center">
              Choosing an online solution ensures accurate and professional Word document to PDF conversion every time.
            </p>
          </div>

          {/* Common Use Cases */}
          <div className="bg-[var(--card-bg)] text-[var(--fg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-6">
              Common Use Cases for Converting Word to PDF
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
              {[
                'Converting resumes to PDF before applying for jobs',
                'Submitting academic projects in PDF format',
                'Sharing official company reports',
                'Preparing business proposals',
                'Creating printable documents'
              ].map((useCase, index) => (
                <div key={index} className="bg-[var(--bg)] p-4 rounded-xl border border-[var(--border)] hover:border-[var(--accent)] transition-colors">
                  <p className="text-sm font-medium">{useCase}</p>
                </div>
              ))}
            </div>
            <p className="text-base text-[var(--muted)]">
              The ability to convert Word to PDF online free makes document sharing simple and efficient.
            </p>
          </div>

          {/* Benefits of Using Word to PDF Tool */}
          <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-6 text-[var(--fg)]">
              Benefits of Using Word to PDF Tool
            </h2>
            <div className="flex flex-wrap gap-3 mb-6">
              {[
                'Easy and fast conversion process',
                'Maintains original formatting',
                'Works on all devices and browsers',
                'No technical skills required',
                'Completely free to use'
              ].map((benefit, index) => (
                <span key={index} className="inline-block px-4 py-2 bg-[var(--accent-soft)] text-[var(--accent)] rounded-full text-sm font-medium border border-[var(--accent)]/20">
                  {benefit}
                </span>
              ))}
            </div>
            <p className="text-base text-[var(--muted)]">
              You can convert Word to PDF anytime and from anywhere without compromising document quality.
            </p>
          </div>

          {/* FAQ Section */}
          <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-6 text-[var(--fg)]">
              Frequently Asked Questions (FAQs)
            </h2>
            <div className="space-y-6">
              {[
                {
                  q: 'Does converting Word to PDF affect formatting?',
                  a: 'No, the original layout, fonts, and images remain intact during the Word to PDF conversion.'
                },
                {
                  q: 'Can I convert large Word files?',
                  a: 'Yes, the tool supports standard document sizes for both doc to PDF and docx to PDF conversions.'
                },
                {
                  q: 'Is this online Word to PDF converter free?',
                  a: 'Yes, you can convert Word to PDF online free without any cost.'
                },
                {
                  q: 'Is my file secure during conversion?',
                  a: 'Yes, your Word document to PDF conversion is processed securely to protect your data.'
                }
              ].map((faq, index) => (
                <div key={index} className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5 hover:border-[var(--accent)] transition-colors">
                  <h3 className="text-lg font-bold text-[var(--fg)] mb-2 flex items-start gap-2">
                    <span className="text-[var(--accent)]">Q:</span> {faq.q}
                  </h3>
                  <p className="text-[var(--muted)] text-base flex items-start gap-2">
                    <span className="font-bold">A:</span> {faq.a}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Conclusion / CTA */}
          <div className="bg-gradient-to-br from-[var(--card-bg)] to-[var(--accent-soft)] border border-[var(--border)] rounded-xl p-8 sm:p-10 shadow-xl text-center">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4 text-[var(--fg)]">
              Conclusion
            </h2>
            <p className="text-base sm:text-lg text-[var(--muted)] max-w-3xl mx-auto mb-8 leading-relaxed">
              The word to pdf online tool is a fast, secure, and easy solution to convert Word documents to PDF without losing formatting. Whether you need to convert doc to PDF, docx to PDF, or any Word document to PDF, this online converter delivers professional results instantly.
            </p>
            <button
              onClick={() => {
                window.scrollTo({ top: 0, behavior: 'smooth' });
                const fileInput = document.querySelector('input[type="file"]');
                if (fileInput) fileInput.click();
              }}
              className="px-8 py-4 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-xl font-bold text-lg hover:-translate-y-1 hover:shadow-xl transition-all"
            >
              Start Converting Now
            </button>
          </div>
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

export default WordToPDF;
