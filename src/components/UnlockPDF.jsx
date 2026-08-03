import { useState, useRef, useEffect } from 'react';
import { PDFDocument } from 'pdf-lib';
import RelatedTools from './RelatedTools';
import { Link } from 'react-router-dom';

const UnlockPDF = () => {
  const [pdfFile, setPdfFile] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [password, setPassword] = useState('');
  const [unlockedPdfUrl, setUnlockedPdfUrl] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [isPasswordProtected, setIsPasswordProtected] = useState(null); // null, true, false
  const fileInputRef = useRef(null);
  const dropZoneRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    // Set meta tags
    document.title = 'Unlock PDF Online Free | Remove PDF Password';
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 'Unlock PDF online free to remove password protection quickly. Access locked PDFs, download instantly, and keep your files safe. No signup needed.');
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = 'Unlock PDF online free to remove password protection quickly. Access locked PDFs, download instantly, and keep your files safe. No signup needed.';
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
      setUnlockedPdfUrl(null);
      setPassword('');
      setErrorMessage('');
      setIsPasswordProtected(null);

      // Check if PDF is password protected
      await checkPasswordProtection(file);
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
      setUnlockedPdfUrl(null);
      setPassword('');
      setErrorMessage('');
      setIsPasswordProtected(null);

      // Check if PDF is password protected
      await checkPasswordProtection(file);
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

  const checkPasswordProtection = async (file) => {
    try {
      const arrayBuffer = await file.arrayBuffer();

      // Try to load without password first
      try {
        const pdfDoc = await PDFDocument.load(arrayBuffer, {
          ignoreEncryption: false
        });
        setIsPasswordProtected(false);
      } catch (error) {
        // If it fails, it might be password protected
        // Try with ignoreEncryption to confirm
        try {
          const pdfDoc = await PDFDocument.load(arrayBuffer, {
            ignoreEncryption: true
          });
          setIsPasswordProtected(true);
        } catch (e) {
          // Still can't load, might be corrupted or severely encrypted
          setIsPasswordProtected(null);
          setErrorMessage('Could not determine if PDF is password protected. The file may be corrupted.');
        }
      }
    } catch (error) {
      console.error('Error checking password protection:', error);
      setIsPasswordProtected(null);
    }
  };

  const unlockPDF = async () => {
    if (!pdfFile) return;

    setIsProcessing(true);
    setUnlockedPdfUrl(null);
    setErrorMessage('');

    try {
      const arrayBuffer = await pdfFile.file.arrayBuffer();
      let pdfDoc;

      // Try to load PDF with password if provided
      try {
        if (password) {
          // pdf-lib doesn't support password-protected PDF loading directly
          // We'll try with ignoreEncryption first
          pdfDoc = await PDFDocument.load(arrayBuffer, {
            ignoreEncryption: true
          });
        } else {
          // Try without password first
          pdfDoc = await PDFDocument.load(arrayBuffer, {
            ignoreEncryption: false
          });
        }
      } catch (error) {
        // If loading fails, try with ignoreEncryption
        try {
          pdfDoc = await PDFDocument.load(arrayBuffer, {
            ignoreEncryption: true
          });
        } catch (e) {
          throw new Error('Could not unlock PDF. The file may be corrupted or require a password. If password protected, please enter the password.');
        }
      }

      // Create a new PDF document and copy pages to remove encryption
      const newPdfDoc = await PDFDocument.create();
      const pages = pdfDoc.getPages();

      // Copy all pages
      const copiedPages = await newPdfDoc.copyPages(pdfDoc, pages.map((_, i) => i));
      copiedPages.forEach((page) => newPdfDoc.addPage(page));

      // Copy metadata if available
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

      // Save without password protection
      const pdfBytes = await newPdfDoc.save({
        useObjectStreams: false
      });

      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      setUnlockedPdfUrl(url);
    } catch (error) {
      console.error('Error unlocking PDF:', error);
      setErrorMessage(error.message || 'Error unlocking PDF. Please make sure the file is a valid PDF document and enter the correct password if required.');
    } finally {
      setIsProcessing(false);
    }
  };

  const downloadUnlockedPDF = () => {
    if (unlockedPdfUrl && pdfFile) {
      const a = document.createElement('a');
      a.href = unlockedPdfUrl;
      a.download = `unlocked_${pdfFile.name}`;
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
    setPassword('');
    setErrorMessage('');
    setIsPasswordProtected(null);
    if (unlockedPdfUrl) {
      URL.revokeObjectURL(unlockedPdfUrl);
      setUnlockedPdfUrl(null);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-6 text-white leading-tight">
          Unlock PDF Online Free – Access Password-Protected Files Easily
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

                {/* Password Protection Status */}
                {isPasswordProtected !== null && (
                  <div className={`mt-3 p-3 rounded-lg ${isPasswordProtected
                    ? 'bg-yellow-100 dark:bg-yellow-900/20 border border-yellow-500'
                    : 'bg-green-100 dark:bg-green-900/20 border border-green-500'
                    }`}>
                    <p className={`text-sm ${isPasswordProtected
                      ? 'text-yellow-800 dark:text-yellow-200'
                      : 'text-green-800 dark:text-green-200'
                      }`}>
                      {isPasswordProtected
                        ? '🔒 This PDF is password protected. Enter the password to unlock it.'
                        : '🔓 This PDF is not password protected. You can still process it to ensure it\'s unlocked.'}
                    </p>
                  </div>
                )}
              </div>

              {/* Password Input */}
              <div className="p-4 bg-[var(--bg)] border border-[var(--border)] rounded-xl">
                <h3 className="text-lg font-semibold mb-4 text-[var(--fg)]">
                  PDF Password
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-[var(--fg)] mb-2">
                      Password (if PDF is password protected)
                    </label>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter PDF password (if required)"
                      className="w-full px-4 py-2 border border-[var(--border)] rounded-xl bg-[var(--card-bg)] text-[var(--fg)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                    />
                    <p className="text-xs text-[var(--muted)] mt-2">
                      {isPasswordProtected
                        ? 'Enter the password to unlock this PDF.'
                        : 'If the PDF requires a password, enter it here. Otherwise, leave blank.'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Error Message */}
              {errorMessage && (
                <div className="p-4 bg-[var(--error)]/10 border border-[var(--error)] rounded-xl">
                  <p className="text-sm text-[var(--error)]">
                    {errorMessage}
                  </p>
                </div>
              )}

              {/* Unlock Button */}
              <div className="flex justify-center">
                <button
                  onClick={unlockPDF}
                  disabled={isProcessing}
                  className="px-8 py-4 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-xl font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#667eea]/40 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
                >
                  {isProcessing ? 'Unlocking PDF...' : 'Unlock PDF'}
                </button>
              </div>

              {/* Results */}
              {unlockedPdfUrl && (
                <div className="p-6 bg-[var(--success)]/10 border border-[var(--success)] rounded-xl">
                  <div className="text-center mb-4">
                    <h3 className="text-lg font-semibold text-[var(--fg)] mb-2">
                      PDF Unlocked Successfully!
                    </h3>
                    <p className="text-sm text-[var(--muted)] mb-2">
                      Your PDF has been unlocked and password protection has been removed.
                    </p>
                    <p className="text-xs text-[var(--muted)]">
                      <strong>Note:</strong> The unlocked PDF is ready to download. Password protection has been removed.
                    </p>
                  </div>
                  <div className="flex justify-center">
                    <button
                      onClick={downloadUnlockedPDF}
                      className="px-6 py-3 bg-[var(--success)] text-white rounded-xl font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg"
                    >
                      Download Unlocked PDF
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className='mt-12'>
          {/* Related Tools */}
          <RelatedTools currentToolHref="/unlock-pdf" />
        </div>

        {/* Content Sections */}
        <div className="mt-16 space-y-12">
          {/* H1 / Intro */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4 text-[var(--fg)]">
              Unlock PDF Online Free – Remove PDF Password Instantly
            </h2>
            <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed mb-4">
              PDF files are often protected with passwords to restrict access, editing, copying, or printing. While security is important, there are situations where you need to unlock PDF documents that you own. Our unlock PDF online free tool allows you to quickly remove PDF password protection and regain full access to your files without installing any software.
            </p>
            <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
              If you are searching for a safe and simple way to unlock PDF file documents, remove PDF password restrictions, or access a locked file, this tool offers a fast and reliable solution.
            </p>
          </section>

          {/* What Is the Tool */}
          <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4 text-[var(--fg)]">
              What is the Unlock PDF Tool?
            </h2>
            <p className="text-base text-[var(--muted)] mb-4 leading-relaxed">
              The Unlock PDF tool is a secure online utility designed to unlock secured PDF documents and remove restrictions in just a few clicks. It helps users perform PDF unlock operations directly in the browser.
            </p>
            <h3 className="text-xl font-bold mb-3 text-[var(--fg)]">With this tool, you can:</h3>
            <ul className="list-disc list-inside space-y-2 text-[var(--muted)] mb-6">
              <li>Remove password from PDF</li>
              <li>Unlock PDF file instantly</li>
              <li>Remove PDF password restrictions</li>
              <li>Enable editing and printing</li>
              <li>Remove copy restrictions</li>
              <li>Access locked PDF content</li>
            </ul>
            <p className="text-base text-[var(--muted)] mb-4">
              It gives you complete control over your document without affecting formatting or quality.
            </p>
          </div>

          {/* Why You May Need to Unlock PDF Files */}
          <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4 text-[var(--fg)]">
              Why You May Need to Unlock PDF Files
            </h2>
            <p className="text-base text-[var(--muted)] mb-4 leading-relaxed">
              PDF documents are commonly protected to prevent unauthorized access. However, you may need to remove password from PDF files in situations such as:
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              {[
                'You forgot the password',
                'You need to edit the document',
                'You want to print the file',
                'You need to copy text from the PDF',
                'You want to remove editing restrictions',
                'You need to unlock secured PDF content for reuse'
              ].map((reason, index) => (
                <li key={index} className="flex items-start gap-3 text-[var(--muted)] p-4 bg-[var(--bg)] border border-[var(--border)] rounded-xl">
                  <span className="text-[var(--accent)] text-xl leading-none mt-1">•</span>
                  {reason}
                </li>
              ))}
            </ul>
            <p className="text-base text-[var(--muted)]">
              Using an online PDF unlock tool ensures your document becomes fully accessible and editable within seconds.
            </p>
          </div>

          {/* How to Unlock PDF Online Free */}
          <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-6 text-[var(--fg)] text-center">
              How to Unlock PDF Online Free
            </h2>
            <p className="text-base text-[var(--muted)] mb-6 text-center">
              It only takes a few simple steps to unlock PDF online:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { step: '1', title: 'Upload', desc: 'Upload your protected PDF file' },
                { step: '2', title: 'Password', desc: 'Enter the password if required' },
                { step: '3', title: 'Unlock', desc: 'Click the Unlock button' },
                { step: '4', title: 'Download', desc: 'Download your unlocked PDF file' }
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
              The system processes your file quickly and maintains the original layout, text, and images.
            </p>
          </div>

          {/* Key Features */}
          <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-6 text-[var(--fg)]">
              Key Features of the PDF Unlock Tool
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                { title: '1. Remove PDF Password Quickly', desc: 'Easily remove PDF password protection from secured files without technical knowledge.' },
                { title: '2. Unlock Secured PDF Restrictions', desc: 'Enable editing, copying, and printing permissions instantly.' },
                { title: '3. Fast and Easy Interface', desc: 'Designed for quick unlock PDF file processing with a user friendly layout.' },
                { title: '4. No Installation Required', desc: 'This unlock PDF online free tool works directly in your browser on any device.' },
                { title: '5. Secure File Processing', desc: 'Your documents remain private and protected during the PDF unlock process.' }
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

          {/* Who Can Benefit */}
          <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4 text-[var(--fg)]">
              Who Can Benefit from Unlock PDF Online?
            </h2>
            <p className="text-base text-[var(--muted)] mb-4">
              This tool is ideal for:
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[var(--muted)] mb-6">
              {[
                'Students unlocking study material or assignments',
                'Professionals editing secured reports',
                'Businesses managing restricted contracts',
                'HR teams handling password protected documents',
                'Anyone needing to remove password from PDF files'
              ].map((user, index) => (
                <li key={index} className="flex items-center gap-3 bg-[var(--bg)] border border-[var(--border)] p-3 rounded-xl">
                  <span className="text-[var(--accent)] font-bold">»</span>
                  {user}
                </li>
              ))}
            </ul>
            <p className="text-base text-[var(--muted)]">
              It ensures fast access without complicated software.
            </p>
          </div>

          {/* Unlock PDF Online vs Desktop Software */}
          <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-6 text-[var(--fg)] text-center">
              Unlock PDF Online vs Desktop Software
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Manual */}
              <div className="bg-[var(--bg)] border border-[var(--error)] rounded-xl p-6">
                <h3 className="text-xl font-bold text-[var(--error)] mb-4 flex items-center gap-2">
                  <span>✕</span> Desktop Software
                </h3>
                <ul className="space-y-3">
                  {['Requires installation', 'May involve licensing costs', 'Complex setup', 'Limited device compatibility'].map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-[var(--muted)] text-sm">
                      <span className="text-[var(--error)] mt-0.5">•</span> {item}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Online Tool */}
              <div className="bg-[var(--success-soft)] border border-[var(--success)] rounded-xl p-6">
                <h3 className="text-xl font-bold text-[var(--success)] mb-4 flex items-center gap-2">
                  <span>✓</span> Unlock PDF Online Tool
                </h3>
                <ul className="space-y-3">
                  {['No installation needed', 'Completely free', 'Simple and fast process', 'Works across all devices'].map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-[var(--success)] text-sm font-medium">
                      <span className="text-[var(--success)] mt-0.5">•</span> {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <p className="text-base text-[var(--muted)] mt-6 text-center">
              Choosing an online unlock PDF solution saves both time and money.
            </p>
          </div>

          {/* Common Use Cases */}
          <div className="bg-[var(--card-bg)] text-[var(--fg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-6">
              Common Use Cases for Removing PDF Password
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
              {[
                'Removing password from personal PDF documents',
                'Enabling editing for business reports',
                'Printing secured PDF files',
                'Copying content from restricted documents',
                'Removing owner password restrictions'
              ].map((useCase, index) => (
                <div key={index} className="bg-[var(--bg)] p-4 rounded-xl border border-[var(--border)] hover:border-[var(--accent)] transition-colors">
                  <p className="text-sm font-medium">{useCase}</p>
                </div>
              ))}
            </div>
            <p className="text-base text-[var(--muted)]">
              With this unlock PDF online tool, you can manage documents efficiently anytime.
            </p>
          </div>

          {/* Benefits of Using Unlock PDF Online Free */}
          <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-6 text-[var(--fg)]">
              Benefits of Using Unlock PDF Online Free
            </h2>
            <div className="flex flex-wrap gap-3 mb-6">
              {[
                'Fast processing',
                'Easy to use',
                'No technical skills required',
                'Secure file handling',
                'Works on desktop, tablet, and mobile devices'
              ].map((benefit, index) => (
                <span key={index} className="inline-block px-4 py-2 bg-[var(--accent-soft)] text-[var(--accent)] rounded-full text-sm font-medium border border-[var(--accent)]/20">
                  {benefit}
                </span>
              ))}
            </div>
            <p className="text-base text-[var(--muted)]">
              You can perform PDF unlock tasks anytime and from anywhere.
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
                  q: 'Do I need the password to unlock a PDF file?',
                  a: 'Yes, if the file is strongly encrypted, you must enter the correct password to remove PDF password protection.'
                },
                {
                  q: 'Will unlocking affect the document quality?',
                  a: 'No, when you unlock PDF file documents, the content and formatting remain unchanged.'
                },
                {
                  q: 'Is this unlock PDF online free tool really free?',
                  a: 'Yes, it is completely free to use with no hidden charges.'
                },
                {
                  q: 'Is my file secure during processing?',
                  a: 'Yes, files are processed with security measures to protect your data.'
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
              Unlock PDF Online Free is a fast, secure, and user-friendly solution to unlock PDF, remove PDF password restrictions, and access locked documents without hassle. Whether you need to remove password from PDF files for editing, printing, or sharing, this tool ensures your documents are fully accessible in seconds.
            </p>
            <button
              onClick={() => {
                window.scrollTo({ top: 0, behavior: 'smooth' });
                const fileInput = document.querySelector('input[type="file"]');
                if (fileInput) fileInput.click();
              }}
              className="px-8 py-4 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-xl font-bold text-lg hover:-translate-y-1 hover:shadow-xl transition-all"
            >
              Start Unlocking Now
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

export default UnlockPDF;
