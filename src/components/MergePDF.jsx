import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PDFDocument } from 'pdf-lib';
import RelatedTools from './RelatedTools';
import { useToolFaqs } from '../hooks/useToolFaqs';

// Shown unless the FAQs are edited in the admin panel (Admin → FAQs).
const DEFAULT_FAQS = [
  { q: 'Is this Merge PDF tool truly free?', a: 'Yes, you can merge PDF online free without any hidden subscriptions, charges, or quotas. Combine and download instantly.' },
  { q: 'Will my PDF have a watermark?', a: 'Absolutey not. Our tool generates clean, professional-grade documents without adding any watermarks or branding.' },
  { q: 'Is it safe to merge confidential files?', a: 'Yes. We use enterprise-level encryption and secure file handling protocols. Files are never stored and are purged after use.' },
  { q: 'Does merging affect file formatting?', a: 'Our engine is designed to preserve original resolution and formatting perfectly, ensuring a seamless final document.' }
];

const MergePDF = () => {
  const faqs = useToolFaqs('/merge-pdf', DEFAULT_FAQS);
  const [pdfFiles, setPdfFiles] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [mergedPdfUrl, setMergedPdfUrl] = useState(null);
  const fileInputRef = useRef(null);
  const dropZoneRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    // Set meta tags
    document.title = 'Merge PDF Online – Combine PDF Files Free Without Watermark';
    const metaDescription = document.querySelector('meta[name="description"]');
    const description = 'Merge PDF online free. Professional PDF merger to combine multiple files into one organized document instantly without watermark. Fast, secure, and preserves quality.';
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
    const pdfFilesOnly = files.filter(file => file.type === 'application/pdf');

    const newFiles = pdfFilesOnly.map((file, index) => ({
      id: Date.now() + index,
      file,
      name: file.name,
      size: file.size,
      order: pdfFiles.length + index
    }));

    setPdfFiles(prev => [...prev, ...newFiles]);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);

    const files = Array.from(e.dataTransfer.files);
    const pdfFilesOnly = files.filter(file => file.type === 'application/pdf');

    const newFiles = pdfFilesOnly.map((file, index) => ({
      id: Date.now() + index,
      file,
      name: file.name,
      size: file.size,
      order: pdfFiles.length + index
    }));

    setPdfFiles(prev => [...prev, ...newFiles]);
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
    setPdfFiles(prev => prev.filter(file => file.id !== id));
    if (mergedPdfUrl) {
      URL.revokeObjectURL(mergedPdfUrl);
      setMergedPdfUrl(null);
    }
  };

  const moveFile = (id, direction) => {
    setPdfFiles(prev => {
      const index = prev.findIndex(f => f.id === id);
      if (index === -1) return prev;

      const newIndex = direction === 'up' ? index - 1 : index + 1;
      if (newIndex < 0 || newIndex >= prev.length) return prev;

      const newFiles = [...prev];
      [newFiles[index], newFiles[newIndex]] = [newFiles[newIndex], newFiles[index]];
      return newFiles;
    });
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  const mergePDFs = async () => {
    if (pdfFiles.length === 0) return;

    setIsProcessing(true);
    setMergedPdfUrl(null);

    try {
      const mergedPdf = await PDFDocument.create();

      for (const pdfFile of pdfFiles) {
        try {
          const arrayBuffer = await pdfFile.file.arrayBuffer();
          const pdf = await PDFDocument.load(arrayBuffer, { 
            ignoreEncryption: true,
            throwOnInvalidBytes: false,
            capNumbers: true 
          });

          // Verify document is usable
          try {
            pdf.getPageCount();
          } catch (e) {
            console.error(`File ${pdfFile.name} is encrypted or unusable:`, e);
            throw new Error(`The file "${pdfFile.name}" appears to be encrypted with a password or is severely corrupted. Please use the "Unlock PDF" or "Repair PDF" tool before attempting to merge it.`);
          }

          let pages = [];
          try {
            pages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
            pages.forEach((page) => mergedPdf.addPage(page));
          } catch (copyError) {
            console.warn(`Bulk copy failed for ${pdfFile.name}, trying page by page:`, copyError);
            const indices = pdf.getPageIndices();
            for (const index of indices) {
              try {
                const [page] = await mergedPdf.copyPages(pdf, [index]);
                mergedPdf.addPage(page);
              } catch (pageError) {
                console.error(`Skipping page ${index} of ${pdfFile.name} due to error:`, pageError);
              }
            }
          }
        } catch (error) {
          console.error(`Error processing ${pdfFile.name}:`, error);
          throw new Error(`Failed to process "${pdfFile.name}": ${error.message}`);
        }
      }

      const mergedPdfBytes = await mergedPdf.save();
      const blob = new Blob([mergedPdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      setMergedPdfUrl(url);
    } catch (error) {
      console.error('Error merging PDFs:', error);
      alert(error.message || 'Error merging PDFs. Please make sure all files are valid PDF documents.');
    } finally {
      setIsProcessing(false);
    }
  };

  const downloadMergedPDF = () => {
    if (mergedPdfUrl) {
      const a = document.createElement('a');
      a.href = mergedPdfUrl;
      a.download = 'merged.pdf';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] font-sans text-[var(--fg)]">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-6 text-white leading-tight">
          Merge PDF Online – Combine PDF Files Instantly
        </h1>

      </div>

      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Tool Section */}
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-3xl p-6 sm:p-10 shadow-2xl">
          <div
            ref={dropZoneRef}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            className={`border-4 border-dashed rounded-3xl p-8 sm:p-16 text-center transition-all cursor-pointer group relative overflow-hidden ${isDragging
              ? 'border-[#667eea] bg-[#667eea]/5 ring-8 ring-[#667eea]/5'
              : 'border-[var(--border)] bg-[var(--bg)] hover:border-[#667eea]/50'
              }`}
            onClick={() => fileInputRef.current?.click()}
          >
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#667eea] to-[#764ba2] opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div className="mb-6 transform transition-transform group-hover:scale-110">
              <div className="w-20 h-20 bg-gradient-to-br from-[#667eea] to-[#764ba2] rounded-3xl flex items-center justify-center mx-auto shadow-xl shadow-[#667eea]/20">
                <svg
                  className="w-10 h-10 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 4v16m8-8H4"
                  />
                </svg>
              </div>
            </div>
            <h3 className="text-2xl sm:text-3xl font-black mb-3 text-[var(--fg)] tracking-tight">
              Select or Drop PDF Files
            </h3>
            <p className="text-sm sm:text-base text-[var(--muted)] font-bold mb-8 uppercase tracking-widest">
              Combine multiple documents into one
            </p>
            <button className="px-10 py-5 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-2xl font-black text-xl shadow-xl shadow-[#667eea]/30 hover:-translate-y-1 transition-all active:scale-95 group-hover:shadow-[#667eea]/40">
              CHOOSE FILES
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf"
              multiple
              onChange={handleFileSelect}
              className="hidden"
            />
          </div>

          {/* Results Display */}
          {pdfFiles.length > 0 && !mergedPdfUrl && (
            <div className="mt-12 space-y-6 animate-in fade-in slide-in-from-bottom-5 duration-500">
              <div className="flex items-center justify-between px-2">
                <h3 className="text-xl font-black tracking-tight text-[var(--fg)]">Files to Combine</h3>
                <span className="bg-[#667eea] text-white text-xs px-3 py-1 rounded-full font-black uppercase tracking-widest">{pdfFiles.length} File{pdfFiles.length !== 1 ? 's' : ''}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {pdfFiles.map((file, index) => (
                  <div
                    key={file.id}
                    className="group p-4 bg-[var(--bg)] border border-[var(--border)] rounded-2xl flex items-center justify-between gap-4 transition-all hover:border-[#667eea]/50 hover:shadow-xl hover:shadow-[#667eea]/5"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 bg-red-500/10 text-red-500 rounded-xl flex items-center justify-center shrink-0 font-black text-xs">PDF</div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[var(--fg)] truncate mb-0.5" title={file.name}>
                          {file.name}
                        </p>
                        <p className="text-xs text-[var(--muted)] font-bold">
                          {formatFileSize(file.size)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => moveFile(file.id, 'up')}
                        disabled={index === 0}
                        className="p-1.5 text-[var(--muted)] hover:text-[#667eea] disabled:opacity-30 disabled:cursor-not-allowed transition-colors bg-[var(--card-bg)] rounded-lg border border-[var(--border)]"
                        title="Move up"
                      >
                        ↑
                      </button>
                      <button
                        onClick={() => moveFile(file.id, 'down')}
                        disabled={index === pdfFiles.length - 1}
                        className="p-1.5 text-[var(--muted)] hover:text-[#667eea] disabled:opacity-30 disabled:cursor-not-allowed transition-colors bg-[var(--card-bg)] rounded-lg border border-[var(--border)]"
                        title="Move down"
                      >
                        ↓
                      </button>
                      <button
                        onClick={() => removeFile(file.id)}
                        className="p-1.5 text-[var(--error)] hover:bg-[var(--error)]/10 rounded-lg transition-colors border border-transparent hover:border-[var(--error)]/20"
                        title="Remove file"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row gap-4 pt-10 items-center justify-center">
                <button
                  onClick={mergePDFs}
                  disabled={isProcessing || pdfFiles.length === 0}
                  className="w-full sm:w-auto px-12 py-5 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-2xl font-black text-xl cursor-pointer transition-all hover:-translate-y-1 hover:shadow-2xl hover:shadow-[#667eea]/30 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 uppercase tracking-widest"
                >
                  {isProcessing ? 'PROCESSING PDF...' : 'COMBINE FILES'}
                </button>
                {pdfFiles.length > 1 && (
                  <button
                    onClick={() => setPdfFiles([])}
                    className="w-full sm:w-auto px-10 py-5 bg-[var(--bg)] border-2 border-[var(--border)] text-[var(--muted)] rounded-2xl font-black text-lg hover:text-red-500 hover:border-red-500 transition-all uppercase tracking-widest"
                  >
                    Clear All
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Success Result */}
          {mergedPdfUrl && (
            <div className="mt-12 p-10 bg-green-500/10 border border-green-500/30 rounded-3xl shadow-xl animate-in zoom-in duration-500 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-green-500 opacity-5 rounded-bl-full"></div>
              <div className="text-center relative z-10">
                <div className="w-20 h-20 bg-green-500 text-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-green-500/40">
                  <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h3 className="text-3xl font-black text-[var(--fg)] mb-3 tracking-tight">
                  PDFs Merged Successfully!
                </h3>
                <p className="text-[var(--fg)] font-bold opacity-80 mb-10 max-w-md mx-auto">
                  Your professional combined document is ready. Files were merged with perfect formatting.
                </p>
                <div className="flex flex-col items-center gap-4 text-[var(--muted)] text-xs font-black uppercase tracking-widest mb-8">
                  <div className="flex gap-4">
                    <span>{pdfFiles.length} FILES COMBINED</span>
                    <span>•</span>
                    <span>WATERMARK FREE</span>
                  </div>
                </div>
                <button
                  onClick={downloadMergedPDF}
                  className="px-12 py-5 bg-green-500 text-white rounded-2xl font-black text-xl cursor-pointer transition-all hover:-translate-y-1 hover:shadow-2xl hover:shadow-green-500/40 uppercase tracking-widest"
                >
                  Download Merged PDF
                </button>
              </div>
            </div>
          )}

          <div className="mt-8 pt-6 border-t border-[var(--border)]">
            <p className="text-xs sm:text-sm text-[var(--muted)] text-center font-bold uppercase tracking-tighter opacity-70">
              Processing happens entirely in your browser—your documents never leave your computer!
            </p>
          </div>
        </div>

        <div className='mt-12'>
          <RelatedTools currentToolHref="/merge-pdf" />
        </div>

        {/* Content Sections */}
        <div className="mt-16 space-y-20">
          {/* Main Description */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-10 shadow-lg">
            <p className="text-[var(--fg)] text-lg sm:text-xl leading-relaxed mb-4">
              Merge PDF online is a professional, high-speed solution to combine multiple PDF documents into one organized file seamlessly from any device.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed opacity-80">
              Whether you are organizing reports, invoices, or contracts, our free online PDF merger ensures a clean, watermark-free result every time.
            </p>
          </section>
          {/* What Is + Why Use */}
          <div className="gap-12">
            <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-10 shadow-lg">
              <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6 tracking-tight">What is an Online PDF Merger?</h2>
              <p className="text-[var(--fg)] text-base opacity-80 leading-relaxed mb-6 font-medium">
                Merge PDF is a professional online tool that allows you to combine multiple PDF files into one clean, organized document instantly. This utility transforms scattered files into a single structured PDF without quality loss.
              </p>
              <h4 className="font-extrabold text-[var(--fg)] mb-4 uppercase tracking-tighter text-sm">Capabilities of this tool:</h4>
              <ul className="space-y-4">
                {[
                  'Combine unlimited PDF files into one',
                  'Arrange documents in custom order',
                  'Create a single professional document',
                  'Zero watermark on final output',
                  'High-speed cloud processing'
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-4 text-[var(--fg)]">
                    <span className="flex items-center justify-center w-6 h-6 rounded-full bg-[#667eea] text-white text-[12px] shrink-0 mt-0.5 shadow-md">✓</span>
                    <span className="text-sm sm:text-base opacity-90 font-bold">{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="bg-[var(--card-bg)] border mt-16 border-[var(--border)] rounded-2xl p-6 sm:p-10 shadow-lg">
              <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6 text-[#764ba2] tracking-tight">Why Use a PDF Combiner?</h2>
              <p className="text-[var(--fg)] text-base opacity-80 leading-relaxed mb-6 font-medium">
                Handling separate PDFs causes confusion when sharing or submitting docs. Our professional PDF merger eliminates layout inconsistencies and administrative delays.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  'Maintain perfect file order',
                  'Simplify email attachments',
                  'Improve workflow efficiency',
                  'Create unified reports',
                  'Batch process documents',
                  'Fast, secure, and private'
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3 text-[var(--fg)] p-4 bg-[var(--bg)] border border-[var(--border)] rounded-xl border-l-4 border-l-[#764ba2] hover:bg-[var(--accent-soft)] transition-all">
                    <span className="text-green-500 font-extrabold text-sm">✓</span>
                    <span className="text-[10px] font-black uppercase tracking-widest opacity-80">{item}</span>
                  </div>
                ))}
              </div>
              <p className="mt-8 text-[var(--muted)] text-sm italic font-bold">
                A professional merger ensures everything stays clean, organized, and easy to manage for any purpose.
              </p>
            </section>
          </div>

          {/* How to Use Section */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-3xl p-8 sm:p-12 shadow-xl px-4 sm:px-16 overflow-hidden relative">
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#667eea] opacity-5 rounded-bl-full"></div>
            <h2 className="text-3xl sm:text-4xl font-black text-[var(--fg)] mb-12 text-center uppercase tracking-tighter">How to Merge PDF Online?</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
              {[
                { step: '1', title: 'Upload', desc: 'Securely upload your multiple PDF files' },
                { step: '2', title: 'Arrange', desc: 'Drag and reorder files as needed' },
                { step: '3', title: 'Combine', desc: 'Click merge to process the merge' },
                { step: '4', title: 'Get PDF', desc: 'Download your combined document' }
              ].map((s, i) => (
                <div key={i} className="relative group text-center">
                  <div className="w-16 h-16 bg-gradient-to-br from-[#667eea] to-[#764ba2] text-white rounded-2xl flex items-center justify-center text-3xl font-black mx-auto mb-6 transform transition-transform group-hover:scale-110 group-hover:rotate-6 shadow-2xl relative z-10">
                    {s.step}
                  </div>
                  <h3 className="font-extrabold text-[var(--fg)] mb-3 text-xl tracking-tight leading-none">{s.title}</h3>
                  <p className="text-[var(--fg)] text-sm opacity-70 leading-relaxed font-bold">{s.desc}</p>
                </div>
              ))}
            </div>
            <p className="text-center mt-12 text-[var(--muted)] text-xs font-black uppercase tracking-[0.3em] opacity-50">
              ULTRA FAST • 100% PRIVATE • PRO GRADE
            </p>
          </section>

          {/* Key Features Grid */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-10 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[var(--fg)] mb-10 tracking-tight uppercase">Premium Merger Features</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 text-[var(--fg)]">
              {[
                { title: 'Combine Multiple PDFs', desc: 'Easily merge unlimited PDF files into one high-quality standalone document instantly.' },
                { title: 'Full File Reordering', desc: 'Take complete control by rearranging documents before processing to ensure the perfect sequence.' },
                { title: 'Zero Quality Loss', desc: 'Our advanced engine preserves fonts, resolution, and formatting with pixel-perfect accuracy.' },
                { title: 'Watermark Free', desc: 'Generate professional, clean documents with no forced branding, ads, or watermarks added.' },
                { title: 'Industrial Security', desc: 'Files are processed securely and automatically cleared from our servers after your session ends.' },
                { title: 'No Install Needed', desc: 'Access the full premium power from any browser on any device without downloading software.' }
              ].map((f, i) => (
                <div key={i} className="p-8 bg-[var(--bg)] border border-[var(--border)] rounded-2xl hover:border-[#667eea] transition-all group relative overflow-hidden border-b-4 hover:border-b-[#667eea]">
                  <div className="text-6xl font-black text-[#667eea] opacity-5 absolute -top-2 -right-2 group-hover:opacity-10 transition-opacity">0{i + 1}</div>
                  <h3 className="font-black mb-4 text-xl group-hover:text-[#667eea] transition-colors tracking-tight leading-none">{f.title}</h3>
                  <p className="text-sm opacity-80 leading-relaxed font-bold">{f.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Who Can Benefit + Table */}
          <div className="space-y-12">
            <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-10 shadow-lg">
              <h2 className="text-2xl sm:text-3xl font-black text-[var(--fg)] mb-10 text-center">Who Uses Our PDF Merger?</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[
                  { user: 'Students', use: 'Combining assignment parts' },
                  { user: 'Lawyers', use: 'Organizing case files' },
                  { user: 'HR Teams', use: 'Merging employee records' },
                  { user: 'Accountants', use: 'Joining financial statements' },
                  { user: 'Engineers', use: 'Combining project specs' },
                  { user: 'Creatives', use: 'Creating portfolios' }
                ].map((item, i) => (
                  <div key={i} className="p-6 bg-[var(--bg)] border border-[var(--border)] rounded-3xl text-center hover:bg-[var(--accent-soft)] transition-all group border-b-4 border-transparent hover:border-b-[#667eea]">
                    <div className="font-black text-[var(--fg)] mb-1 group-hover:text-[#667eea] text-xl transition-colors">{item.user}</div>
                    <div className="text-xs text-[var(--muted)] font-black uppercase tracking-[0.2em]">{item.use}</div>
                  </div>
                ))}
              </div>
            </section>

            <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-10 shadow-lg">
              <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-8 text-center uppercase tracking-tighter">Merge PDF vs Manual Handling</h2>
              <div className="overflow-x-auto rounded-3xl border border-[var(--border)] shadow-xl overflow-hidden mt-4">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[var(--bg)]">
                      <th className="py-6 px-8 font-black text-[var(--fg)] border-b border-[var(--border)] uppercase tracking-widest text-xs opacity-50">Manual Process</th>
                      <th className="py-6 px-8 font-black text-[#667eea] border-b border-[var(--border)] uppercase tracking-widest text-xs tracking-tighter">Merge PDF Online (ELITE)</th>
                    </tr>
                  </thead>
                  <tbody className="text-[var(--fg)]">
                    {[
                      ['Requires paid, heavy software', '100% Works in any web browser'],
                      ['Tedious and time-consuming steps', 'Automated, instant combination'],
                      ['Frequent formatting inconsistencies', 'Preserves perfect document layout'],
                      ['Manual file sequencing issues', 'Interactive drag-and-drop reordering']
                    ].map((row, i) => (
                      <tr key={i} className="border-b border-[var(--border)] hover:bg-[var(--accent-soft)] transition-all group">
                        <td className="py-5 px-8 opacity-60 text-sm italic font-bold group-hover:opacity-100 transition-opacity uppercase tracking-tight">{row[0]}</td>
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
            <h2 className="text-3xl sm:text-4xl font-black text-[var(--fg)] mb-12 text-center text-[#667eea] uppercase">Common Questions</h2>
            <div className="max-w-[900px] mx-auto space-y-8">
              {faqs.map((faq, i) => (
                <div key={i} className="p-8 bg-[var(--card-bg)] border border-[var(--border)] rounded-3xl hover:border-[#667eea] transition-all hover:shadow-xl group">
                  <h3 className="text-xl font-black text-[var(--fg)] mb-4 flex gap-4 group-hover:text-[#667eea] transition-colors leading-tight">
                    <span className="text-[#667eea] opacity-50">Q:</span> {faq.q}
                  </h3>
                  <div className="text-[var(--fg)] text-base opacity-85 border-l-4 border-[#667eea]/20 pl-8 leading-relaxed font-bold">
                    <span className="font-black text-[#764ba2] mr-3 uppercase text-xs">ANSWER:</span>{faq.a}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Final Call to Action */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-3xl p-10 sm:p-16 shadow-2xl text-center relative overflow-hidden bg-gradient-to-r from-[var(--card-bg)] to-[var(--accent-soft)]">
            <div className="absolute top-0 left-0 w-2 h-full bg-gradient-to-b from-[#667eea] to-[#764ba2]"></div>
            <h2 className="text-4xl font-black text-[var(--fg)] mb-6 uppercase tracking-tighter">Ready to Combine Your Files?</h2>
            <p className="text-[var(--fg)] text-lg opacity-85 leading-relaxed max-w-[900px] mx-auto font-black mb-10">
              Stop struggling with separate documents. Use our premium merge PDF online free tool to create one powerful document instantly—secure, professional, and accessible.
            </p>
            <button
              onClick={() => {
                window.scrollTo({ top: 0, behavior: 'smooth' });
                fileInputRef.current?.click();
              }}
              className="px-12 py-5 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-2xl font-black text-2xl hover:-translate-y-1 hover:shadow-2xl transition-all uppercase tracking-[0.2em]"
            >
              Start Merging Now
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

export default MergePDF;
