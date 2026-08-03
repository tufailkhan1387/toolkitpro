import { useState, useRef, useEffect } from 'react';
import { PDFDocument } from 'pdf-lib';
import RelatedTools from './RelatedTools';
import { Link } from 'react-router-dom';

const RepairPDF = () => {
  const [pdfFile, setPdfFile] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [repairedPdfUrl, setRepairedPdfUrl] = useState(null);
  const [repairStatus, setRepairStatus] = useState(null); // 'success', 'partial', 'failed'
  const [repairMessage, setRepairMessage] = useState('');
  const fileInputRef = useRef(null);
  const dropZoneRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    // Set meta tags
    document.title = 'Free Online PDF Repair Tool | Fix Files Fast';
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 'Use a free online PDF repair tool to fix damaged or corrupted PDF files quickly. Upload, repair, and download your PDF in seconds.');
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = 'Use a free online PDF repair tool to fix damaged or corrupted PDF files quickly. Upload, repair, and download your PDF in seconds.';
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
      setRepairedPdfUrl(null);
      setRepairStatus(null);
      setRepairMessage('');
    } else if (file) {
      alert('Please select a PDF file.');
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
      setRepairedPdfUrl(null);
      setRepairStatus(null);
      setRepairMessage('');
    } else if (file) {
      alert('Please drop a PDF file.');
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

  const repairPDF = async () => {
    if (!pdfFile) return;

    setIsProcessing(true);
    setRepairedPdfUrl(null);
    setRepairStatus(null);
    setRepairMessage('');

    try {
      const arrayBuffer = await pdfFile.file.arrayBuffer();
      const originalSize = arrayBuffer.byteLength;

      // Try to load the PDF - this will fail if severely corrupted
      let pdfDoc;
      let loadError = null;

      try {
        // Try loading with various options to handle corruption
        pdfDoc = await PDFDocument.load(arrayBuffer, {
          ignoreEncryption: true,
          capNumbers: false,
          parseSpeed: 1,
          throwOnInvalidBytes: false
        });
      } catch (error) {
        loadError = error;
        console.error('Error loading PDF:', error);

        // Try alternative loading method
        try {
          pdfDoc = await PDFDocument.load(arrayBuffer, {
            ignoreEncryption: true,
            capNumbers: true,
            parseSpeed: 0,
            throwOnInvalidBytes: false
          });
          loadError = null;
        } catch (altError) {
          console.error('Alternative loading also failed:', altError);
          throw new Error('PDF is too corrupted to repair. The file structure is severely damaged.');
        }
      }

      // If we got here, PDF loaded successfully
      const pages = pdfDoc.getPages();
      const pageCount = pages.length;

      // Create a new PDF and copy pages to repair structure
      const newPdfDoc = await PDFDocument.create();

      let pagesCopied = 0;
      let pagesSkipped = 0;

      // Try to copy each page
      for (let i = 0; i < pageCount; i++) {
        try {
          const [copiedPage] = await newPdfDoc.copyPages(pdfDoc, [i]);
          newPdfDoc.addPage(copiedPage);
          pagesCopied++;
        } catch (error) {
          console.warn(`Could not copy page ${i + 1}:`, error);
          pagesSkipped++;
        }
      }

      if (pagesCopied === 0) {
        throw new Error('Could not recover any pages from the PDF. The file may be too severely corrupted.');
      }

      // Try to preserve metadata
      try {
        const title = pdfDoc.getTitle();
        if (title) newPdfDoc.setTitle(title);
        const author = pdfDoc.getAuthor();
        if (author) newPdfDoc.setAuthor(author);
        const subject = pdfDoc.getSubject();
        if (subject) newPdfDoc.setSubject(subject);
        const creator = pdfDoc.getCreator();
        if (creator) newPdfDoc.setCreator(creator);
        const producer = pdfDoc.getProducer();
        if (producer) newPdfDoc.setProducer(producer);
      } catch (e) {
        // Ignore metadata errors
      }

      // Save the repaired PDF
      const pdfBytes = await newPdfDoc.save({
        useObjectStreams: false, // More compatible format
        addDefaultPage: false
      });

      const repairedSize = pdfBytes.length;
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      setRepairedPdfUrl(url);

      // Determine repair status
      if (pagesCopied === pageCount && !loadError) {
        setRepairStatus('success');
        setRepairMessage(`PDF repaired successfully! All ${pageCount} page${pageCount !== 1 ? 's' : ''} recovered.`);
      } else if (pagesCopied > 0) {
        setRepairStatus('partial');
        setRepairMessage(`PDF partially repaired. Recovered ${pagesCopied} out of ${pageCount} page${pageCount !== 1 ? 's' : ''}. ${pagesSkipped > 0 ? `${pagesSkipped} page${pagesSkipped !== 1 ? 's' : ''} could not be recovered.` : ''}`);
      } else {
        setRepairStatus('failed');
        setRepairMessage('Could not repair the PDF. The file may be too severely corrupted.');
      }

    } catch (error) {
      console.error('Error repairing PDF:', error);
      setRepairStatus('failed');
      setRepairMessage(error.message || 'Error repairing PDF. The file may be too severely corrupted or in an unsupported format.');
    } finally {
      setIsProcessing(false);
    }
  };

  const downloadRepairedPDF = () => {
    if (repairedPdfUrl && pdfFile) {
      const a = document.createElement('a');
      a.href = repairedPdfUrl;
      a.download = `repaired_${pdfFile.name}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  const resetFile = () => {
    setPdfFile(null);
    setRepairStatus(null);
    setRepairMessage('');
    if (repairedPdfUrl) {
      URL.revokeObjectURL(repairedPdfUrl);
      setRepairedPdfUrl(null);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg)] py-6 sm:py-8 lg:py-12">
      <div className="max-w-[900px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8 sm:mb-12">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4 bg-gradient-to-r from-[#667eea] to-[#764ba2] bg-clip-text text-transparent">
            Free Online PDF Repair Tool – Fix Corrupted or Damaged Files Instantly
          </h1>

        </div>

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
                    <p className="text-xs text-[var(--muted)]">
                      File size: {formatFileSize(pdfFile.size)}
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
                <p className="text-xs text-[var(--muted)] mt-2">
                  We will try to repair your PDFs. You can get a different file format on download if we detect that format in your file.
                </p>
              </div>

              {/* Repair Button */}
              <div className="flex justify-center">
                <button
                  onClick={repairPDF}
                  disabled={isProcessing}
                  className="px-8 py-4 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-xl font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#667eea]/40 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
                >
                  {isProcessing ? 'Trying to repair PDF...' : 'Repair PDF'}
                </button>
              </div>

              {/* Results */}
              {repairStatus && (
                <div className={`p-6 rounded-xl border ${repairStatus === 'success'
                  ? 'bg-[var(--success)]/10 border-[var(--success)]'
                  : repairStatus === 'partial'
                    ? 'bg-yellow-100 dark:bg-yellow-900/20 border-yellow-500'
                    : 'bg-[var(--error)]/10 border-[var(--error)]'
                  }`}>
                  <div className="text-center mb-4">
                    <h3 className={`text-lg font-semibold mb-2 ${repairStatus === 'success'
                      ? 'text-[var(--success)]'
                      : repairStatus === 'partial'
                        ? 'text-yellow-700 dark:text-yellow-300'
                        : 'text-[var(--error)]'
                      }`}>
                      {repairStatus === 'success'
                        ? 'PDF Repaired Successfully!'
                        : repairStatus === 'partial'
                          ? 'PDF Partially Repaired'
                          : 'PDF Repair Failed'}
                    </h3>
                    <p className="text-sm text-[var(--muted)] mb-2">
                      {repairMessage}
                    </p>
                    {repairStatus === 'partial' && (
                      <p className="text-xs text-[var(--muted)]">
                        Some pages may be missing or corrupted. Please review the repaired PDF.
                      </p>
                    )}
                    {repairStatus === 'failed' && (
                      <p className="text-xs text-[var(--muted)]">
                        The PDF may be too severely corrupted for browser-based repair. Try using a desktop PDF repair tool or contact the file creator.
                      </p>
                    )}
                  </div>
                  {repairedPdfUrl && (
                    <div className="flex justify-center">
                      <button
                        onClick={downloadRepairedPDF}
                        className="px-6 py-3 bg-[var(--accent)] text-white rounded-xl font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg"
                      >
                        Download Repaired PDF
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
          <RelatedTools currentToolHref="/repair-pdf" />
        </div>

        {/* Content Sections */}
        <div className="mt-16 space-y-12">
          {/* H1 / Intro */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4 text-[var(--fg)]">
              Repair PDF Online – Fix Corrupted PDF Files Online for Free
            </h2>
            <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed mb-4">
              PDF files can sometimes become corrupted due to incomplete downloads, transfer errors, system crashes, or damaged storage devices. When this happens, the file may not open properly or may display error messages. Repair PDF Online is a free and reliable solution that helps you repair PDF files quickly and safely without installing any software.
            </p>
            <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
              If you are searching for the best PDF repair tool or a free online PDF repair tool, this solution provides a simple, secure, and efficient way to fix PDF documents in just a few clicks. Whether you need to repair PDF free, fix PDF errors, or perform a complete PDF file repair online, this tool is designed to make the process smooth and hassle free.
            </p>
          </section>

          {/* What Is the Tool */}
          <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4 text-[var(--fg)]">
              What is the Repair PDF Tool?
            </h2>
            <p className="text-base text-[var(--muted)] mb-4 leading-relaxed">
              Repair PDF is an advanced PDF repair online utility designed to restore damaged, unreadable, or corrupted PDF documents. It analyzes the internal file structure and automatically repairs broken elements so your file becomes accessible again.
            </p>
            <h3 className="text-xl font-bold mb-3 text-[var(--fg)]">With this repair PDF file tool, you can:</h3>
            <ul className="list-disc list-inside space-y-2 text-[var(--muted)] mb-6">
              <li>Fix corrupted PDF files</li>
              <li>Recover unreadable PDF documents</li>
              <li>Restore damaged PDF structure</li>
              <li>Repair incomplete or broken downloads</li>
              <li>Make PDFs accessible again</li>
            </ul>
            <p className="text-base text-[var(--muted)] mb-4">
              This free online PDF repair tool ensures your document remains usable while preserving formatting as much as possible.
            </p>
          </div>

          {/* Why Do PDF Files Get Corrupted */}
          <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4 text-[var(--fg)]">
              Why Do PDF Files Get Corrupted?
            </h2>
            <p className="text-base text-[var(--muted)] mb-4 leading-relaxed">
              PDF corruption can occur for several reasons, including:
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              {[
                'Interrupted downloads',
                'Virus or malware attacks',
                'Hard drive or storage failure',
                'Improper file transfer',
                'Software crashes'
              ].map((reason, index) => (
                <li key={index} className="flex items-start gap-3 text-[var(--muted)] p-4 bg-[var(--bg)] border border-[var(--border)] rounded-xl">
                  <span className="text-[var(--accent)] text-xl leading-none mt-1">•</span>
                  {reason}
                </li>
              ))}
            </ul>

            <h3 className="text-xl font-bold mb-3 text-[var(--fg)]">When you need to repair PDF documents, you may notice errors such as:</h3>
            <ul className="list-disc list-inside space-y-2 text-[var(--muted)] mb-6 ml-4">
              <li>Cannot open PDF file</li>
              <li>Blank pages</li>
              <li>Missing content</li>
              <li>File format not recognized</li>
            </ul>

            <p className="text-base text-[var(--muted)]">
              Using a professional PDF repair online free solution helps resolve these issues quickly and securely.
            </p>
          </div>

          {/* How to Repair PDF Online? */}
          <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-6 text-[var(--fg)] text-center">
              How to Repair PDF Online?
            </h2>
            <p className="text-base text-[var(--muted)] mb-6 text-center">
              Repairing a damaged file is simple with this PDF file repair online tool:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { step: '1', title: 'Upload', desc: 'Upload your corrupted PDF file' },
                { step: '2', title: 'Scan', desc: 'The system scans the file for structural errors' },
                { step: '3', title: 'Repair', desc: 'It automatically performs the repair process' },
                { step: '4', title: 'Download', desc: 'Download the fixed PDF file' }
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
              This repair PDF online free system works instantly while keeping the original layout intact whenever possible.
            </p>
          </div>

          {/* Key Features */}
          <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-6 text-[var(--fg)]">
              Key Features of the Best PDF Repair Tool
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                { title: 'Fix Corrupted Files', desc: 'Restores damaged PDFs that fail to open properly' },
                { title: 'Recover Missing Content', desc: 'Attempts to retrieve lost text, pages, and structure' },
                { title: 'No Software Required', desc: '100 percent browser based and accessible from any device' },
                { title: 'Fast Processing', desc: 'Quick scanning and automatic repair system' },
                { title: 'Secure File Handling', desc: 'Files are processed safely and confidentially' }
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
              Who Should Use PDF Repair Online?
            </h2>
            <p className="text-base text-[var(--muted)] mb-4">
              This free PDF repair solution is ideal for:
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[var(--muted)] mb-6">
              {[
                'Students recovering damaged assignments',
                'Professionals fixing contracts or reports',
                'Businesses restoring critical documents',
                'Anyone facing PDF file errors'
              ].map((user, index) => (
                <li key={index} className="flex items-center gap-3 bg-[var(--bg)] border border-[var(--border)] p-3 rounded-xl">
                  <span className="text-[var(--accent)] font-bold">»</span>
                  {user}
                </li>
              ))}
            </ul>
            <p className="text-base text-[var(--muted)]">
              If you need to fix PDF issues instantly, this tool saves time and prevents data loss.
            </p>
          </div>

          {/* Repair PDF Online vs Manual Fix */}
          <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-6 text-[var(--fg)] text-center">
              Repair PDF Online vs Manual Fix
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Manual */}
              <div className="bg-[var(--bg)] border border-[var(--error)] rounded-xl p-6">
                <h3 className="text-xl font-bold text-[var(--error)] mb-4 flex items-center gap-2">
                  <span>✕</span> Manual Fix
                </h3>
                <ul className="space-y-3">
                  {['Requires technical knowledge', 'Time consuming process', 'Risk of permanent data loss', 'Complex software installation'].map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-[var(--muted)] text-sm">
                      <span className="text-[var(--error)] mt-0.5">•</span> {item}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Online Tool */}
              <div className="bg-[var(--success-soft)] border border-[var(--success)] rounded-xl p-6">
                <h3 className="text-xl font-bold text-[var(--success)] mb-4 flex items-center gap-2">
                  <span>✓</span> Repair PDF Tool
                </h3>
                <ul className="space-y-3">
                  {['Automatic structured repair', 'Quick and user friendly', 'Safe file recovery process', 'Fully online and free'].map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-[var(--success)] text-sm font-medium">
                      <span className="text-[var(--success)] mt-0.5">•</span> {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <p className="text-base text-[var(--muted)] mt-6 text-center">
              Choosing a repair PDF online solution is faster, safer, and more convenient.
            </p>
          </div>

          {/* Common Use Cases */}
          <div className="bg-[var(--card-bg)] text-[var(--fg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-6">
              Common Use Cases for PDF Repair
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
              {[
                'Fixing corrupted contract files',
                'Restoring incomplete PDF downloads',
                'Repairing damaged scanned documents',
                'Recovering reports that will not open',
                'Resolving file format recognition errors'
              ].map((useCase, index) => (
                <div key={index} className="bg-[var(--bg)] p-4 rounded-xl border border-[var(--border)] hover:border-[var(--accent)] transition-colors">
                  <p className="text-sm font-medium">{useCase}</p>
                </div>
              ))}
            </div>
            <p className="text-base text-[var(--muted)]">
              This PDF repair system ensures your files become readable again without complicated steps.
            </p>
          </div>

          {/* Benefits of Using a Free Online PDF Repair Tool */}
          <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-6 text-[var(--fg)]">
              Benefits of Using a Free Online PDF Repair Tool
            </h2>
            <div className="flex flex-wrap gap-3 mb-6">
              {[
                'Saves important documents from permanent damage',
                'Easy and quick repair process',
                'No installation required',
                'Maintains original formatting',
                'Works on desktop, tablet, and mobile devices'
              ].map((benefit, index) => (
                <span key={index} className="inline-block px-4 py-2 bg-[var(--accent-soft)] text-[var(--accent)] rounded-full text-sm font-medium border border-[var(--accent)]/20">
                  {benefit}
                </span>
              ))}
            </div>
            <p className="text-base text-[var(--muted)]">
              With this best PDF repair tool, you can repair PDF files anytime and from anywhere.
            </p>
          </div>

          {/* FAQ Section */}
          <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-6 text-[var(--fg)]">
              Frequently Asked Questions
            </h2>
            <div className="space-y-6">
              {[
                {
                  q: 'Can I repair severely corrupted PDF files?',
                  a: 'The tool attempts to recover as much content as possible depending on the level of damage.'
                },
                {
                  q: 'Will the formatting remain the same after PDF repair?',
                  a: 'In most cases, the original layout and formatting are preserved.'
                },
                {
                  q: 'Is this repair PDF free to use?',
                  a: 'Yes, you can repair PDF free without hidden charges.'
                },
                {
                  q: 'Is my file secure during PDF repair online?',
                  a: 'Yes, files are processed securely to ensure privacy and protection.'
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
              Repair PDF Online is a fast, secure, and easy to use PDF repair online free solution that helps you repair PDF files without technical expertise. Whether you need to fix PDF errors, perform a complete PDF file repair, or use the best PDF repair tool available online, this solution ensures your important documents are restored quickly and efficiently.
            </p>
            <button
              onClick={() => {
                window.scrollTo({ top: 0, behavior: 'smooth' });
                const fileInput = document.querySelector('input[type="file"]');
                if (fileInput) fileInput.click();
              }}
              className="px-8 py-4 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-xl font-bold text-lg hover:-translate-y-1 hover:shadow-xl transition-all"
            >
              Start Repairing Now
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

export default RepairPDF;
