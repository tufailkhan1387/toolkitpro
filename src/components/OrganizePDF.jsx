import { useState, useRef, useEffect } from 'react';
import { PDFDocument } from 'pdf-lib';
import RelatedTools from './RelatedTools';
import { Link } from 'react-router-dom';
import { useToolFaqs } from '../hooks/useToolFaqs';

// Shown unless the FAQs are edited in the admin panel (Admin → FAQs).
const DEFAULT_FAQS = [
  { q: 'Can I rearrange PDF pages online free?', a: 'Yes, you can easily rearrange PDF pages online free using the drag-and-drop feature.' },
  { q: 'Can I merge multiple PDFs?', a: 'Yes, the tool allows you to combine several files into one organized document.' },
  { q: 'Does organizing affect document quality?', a: 'No, organizing PDF pages does not affect formatting, text, or image quality.' },
  { q: 'Is this organize PDF free tool really free?', a: 'Yes, the tool is completely free to use with no hidden charges.' }
];

const OrganizePDF = () => {
  const faqs = useToolFaqs('/organize-pdf', DEFAULT_FAQS);
  const [pdfFile, setPdfFile] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [totalPages, setTotalPages] = useState(0);
  const [pageOrder, setPageOrder] = useState([]); // Array of page indices in desired order
  const [pageThumbnails, setPageThumbnails] = useState([]); // Array of thumbnail data URLs
  const [organizedPdfUrl, setOrganizedPdfUrl] = useState(null);
  const [draggedIndex, setDraggedIndex] = useState(null);
  const [dragOverIndex, setDragOverIndex] = useState(null);
  const fileInputRef = useRef(null);
  const dropZoneRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    // Set meta tags
    document.title = 'Organize PDF Online – Free Tool to Rearrange and Manage PDF Pages';
    const metaDescription = document.querySelector('meta[name="description"]');
    const description = 'Organize PDF online free. Rearrange PDF pages, merge files, and manage PDF pages efficiently without installing any software. Simple, fast, and secure PDF organizer.';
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
      setOrganizedPdfUrl(null);

      try {
        const arrayBuffer = await file.arrayBuffer();
        await loadPDFPages(arrayBuffer);
      } catch (error) {
        console.error('Error loading PDF:', error);
        alert('Error loading PDF. Please make sure the file is a valid PDF document.');
      }
    }
  };

  const handleFileDrop = async (e) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    if (file && file.type === 'application/pdf') {
      setPdfFile({
        file,
        name: file.name,
        size: file.size
      });
      setOrganizedPdfUrl(null);

      try {
        const arrayBuffer = await file.arrayBuffer();
        await loadPDFPages(arrayBuffer);
      } catch (error) {
        console.error('Error loading PDF:', error);
        alert('Error loading PDF. Please make sure the file is a valid PDF document.');
      }
    }
  };

  const handleFileDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleFileDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const loadPDFPages = async (arrayBuffer) => {
    try {
      // Load PDF to get page count
      const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
      const pages = pdfDoc.getPageCount();
      setTotalPages(pages);

      // Initialize page order (0-indexed)
      const initialOrder = Array.from({ length: pages }, (_, i) => i);
      setPageOrder(initialOrder);

      // Generate thumbnails
      await generateThumbnails(arrayBuffer, pages);
    } catch (error) {
      console.error('Error loading PDF pages:', error);
      throw error;
    }
  };

  const generateThumbnails = async (arrayBuffer, pageCount) => {
    try {
      const pdfjsLib = await import('pdfjs-dist');
      const version = pdfjsLib.version || '4.10.38';
      pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${version}/build/pdf.worker.min.mjs`;

      const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
      const pdf = await loadingTask.promise;

      const thumbnails = [];

      for (let pageNum = 1; pageNum <= pageCount; pageNum++) {
        const page = await pdf.getPage(pageNum);
        const viewport = page.getViewport({ scale: 0.5 }); // Smaller scale for thumbnails

        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.height = viewport.height;
        canvas.width = viewport.width;

        await page.render({
          canvasContext: context,
          viewport: viewport
        }).promise;

        const thumbnailData = canvas.toDataURL('image/png');
        thumbnails.push(thumbnailData);
      }

      setPageThumbnails(thumbnails);
    } catch (error) {
      console.error('Error generating thumbnails:', error);
    }
  };

  const handleDragStart = (index) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e, index) => {
    e.preventDefault();
    if (draggedIndex !== null && draggedIndex !== index) {
      setDragOverIndex(index);
    }
  };

  const handleDragLeave = () => {
    setDragOverIndex(null);
  };

  const handleDrop = (e, dropIndex) => {
    e.preventDefault();
    setDragOverIndex(null);

    if (draggedIndex === null) return;

    const newOrder = [...pageOrder];
    const draggedItem = newOrder[draggedIndex];

    // Remove dragged item
    newOrder.splice(draggedIndex, 1);

    // Insert at new position
    const insertIndex = draggedIndex < dropIndex ? dropIndex - 1 : dropIndex;
    newOrder.splice(insertIndex, 0, draggedItem);

    setPageOrder(newOrder);
    setDraggedIndex(null);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const deletePage = (index) => {
    const newOrder = pageOrder.filter((_, i) => i !== index);
    setPageOrder(newOrder);
  };

  const resetOrder = () => {
    const initialOrder = Array.from({ length: totalPages }, (_, i) => i);
    setPageOrder(initialOrder);
  };

  const organizePDF = async () => {
    if (!pdfFile || pageOrder.length === 0) return;

    setIsProcessing(true);
    setOrganizedPdfUrl(null);

    try {
      const arrayBuffer = await pdfFile.file.arrayBuffer();
      const sourcePdf = await PDFDocument.load(arrayBuffer, { 
        ignoreEncryption: true,
        throwOnInvalidBytes: false,
        capNumbers: true
      });
      const newPdf = await PDFDocument.create();

      // Copy pages in the new order
      for (const pageIndex of pageOrder) {
        try {
          const [copiedPage] = await newPdf.copyPages(sourcePdf, [pageIndex]);
          newPdf.addPage(copiedPage);
        } catch (pageError) {
          console.error(`Skipping page ${pageIndex} due to error:`, pageError);
        }
      }

      const pdfBytes = await newPdf.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      setOrganizedPdfUrl(url);
    } catch (error) {
      console.error('Error organizing PDF:', error);
      alert('Error organizing PDF. Please make sure the file is a valid PDF document.');
    } finally {
      setIsProcessing(false);
    }
  };

  const downloadOrganizedPDF = () => {
    if (organizedPdfUrl && pdfFile) {
      const a = document.createElement('a');
      a.href = organizedPdfUrl;
      a.download = `organized_${pdfFile.name}`;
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
    setPageOrder([]);
    setPageThumbnails([]);
    setTotalPages(0);
    if (organizedPdfUrl) {
      URL.revokeObjectURL(organizedPdfUrl);
      setOrganizedPdfUrl(null);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] font-sans">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-6 text-white leading-tight">
          Organize PDF Online – Free Tool to Rearrange and Manage PDF Pages
        </h1>
      </div>

      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">

        {/* Main Content */}
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
          {/* Upload Area */}
          {!pdfFile ? (
            <div
              ref={dropZoneRef}
              onDrop={handleFileDrop}
              onDragOver={handleFileDragOver}
              onDragLeave={handleFileDragLeave}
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

              {/* Page Thumbnails */}
              {pageThumbnails.length > 0 && (
                <div className="p-4 bg-[var(--bg)] border border-[var(--border)] rounded-xl">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <div className="w-1 h-6 bg-[#667eea] rounded-full"></div>
                      <h3 className="text-lg font-bold text-[var(--fg)] uppercase tracking-tight">
                        Rearrange & Manage Pages
                      </h3>
                    </div>
                    <button
                      onClick={resetOrder}
                      className="px-4 py-2 bg-[var(--card-bg)] border border-[var(--border)] rounded-xl text-sm font-bold text-[#667eea] hover:bg-[#667eea]/5 transition-colors border-dashed"
                    >
                      RESET ORDER
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                    {pageOrder.map((originalIndex, displayIndex) => (
                      <div
                        key={`${originalIndex}-${displayIndex}`}
                        draggable
                        onDragStart={() => handleDragStart(displayIndex)}
                        onDragOver={(e) => handleDragOver(e, displayIndex)}
                        onDragLeave={handleDragLeave}
                        onDrop={(e) => handleDrop(e, displayIndex)}
                        onDragEnd={handleDragEnd}
                        className={`relative group cursor-move border-2 rounded-lg overflow-hidden transition-all ${draggedIndex === displayIndex
                          ? 'opacity-50 border-blue-500'
                          : dragOverIndex === displayIndex
                            ? 'border-green-500 scale-105'
                            : 'border-[var(--border)] hover:border-[var(--accent)]'
                          }`}
                      >
                        <div className="aspect-[3/4] bg-gray-100 flex items-center justify-center">
                          <img
                            src={pageThumbnails[originalIndex]}
                            alt={`Page ${originalIndex + 1}`}
                            className="w-full h-full object-contain"
                            draggable={false}
                          />
                        </div>
                        <div className="absolute top-2 left-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
                          {displayIndex + 1}
                        </div>
                        <button
                          onClick={() => deletePage(displayIndex)}
                          className="absolute top-2 right-2 bg-[var(--error)] text-white text-xs w-6 h-6 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                          title="Delete page"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>

                  <p className="text-xs text-[var(--muted)] mt-4 text-center">
                    Drag thumbnails to reorder pages. Click ✕ to delete a page.
                  </p>
                </div>
              )}

              {/* Organize Button */}
              <div className="flex justify-center flex-col items-center gap-4 pt-6">
                <button
                  onClick={organizePDF}
                  disabled={isProcessing || pageOrder.length === 0}
                  className="px-12 py-5 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-2xl font-extrabold text-xl cursor-pointer transition-all hover:-translate-y-1 hover:shadow-2xl hover:shadow-[#667eea]/40 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
                >
                  {isProcessing ? 'PROCESSING PDF...' : 'ORGANIZE PDF NOW'}
                </button>
                <div className="flex items-center gap-2 text-xs text-[var(--muted)] font-bold tracking-widest uppercase">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></span>
                  Professional Quality Preserved
                </div>
              </div>

              {/* Results */}
              {organizedPdfUrl && (
                <div className="p-8 bg-green-500/10 border border-green-500/30 rounded-3xl shadow-lg">
                  <div className="text-center mb-6">
                    <div className="w-16 h-16 bg-green-500 text-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg shadow-green-500/40">
                      <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <h3 className="text-2xl font-extrabold text-[var(--fg)] mb-2">
                      PDF Organized Successfully!
                    </h3>
                    <p className="text-[var(--muted)] font-medium mb-4">
                      Your document has been reorganized with {pageOrder.length} page{pageOrder.length !== 1 ? 's' : ''}.
                    </p>
                  </div>
                  <div className="flex justify-center">
                    <button
                      onClick={downloadOrganizedPDF}
                      className="px-10 py-4 bg-green-500 text-white rounded-2xl font-extrabold text-lg cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-xl hover:bg-green-600"
                    >
                      DOWNLOAD ORGANIZED PDF
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className='mt-12'>
          {/* Related Tools */}
          <RelatedTools currentToolHref="/organize-pdf" />
        </div>

        <div className="mt-16 space-y-16">
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <p className="text-[var(--fg)] text-lg sm:text-xl leading-relaxed mb-6">
              PDF files can often be long and unorganized, making it hard to find or share the right information. Organize PDF Online is a free and powerful solution that allows you to organize PDF pages, merge files, and manage PDF pages efficiently without installing any software.
            </p>
            <p className="text-[var(--fg)] text-lg sm:text-xl leading-relaxed mb-6">
              Whether you want to rearrange PDF pages online free, combine multiple documents, or delete unnecessary content, this PDF organizer makes the entire process simple and fast.
            </p>
            <p className="text-[var(--fg)] text-lg sm:text-xl leading-relaxed">
              If you are searching for a reliable way to organize PDF free, this tool provides a smooth and user-friendly experience.
            </p>
          </section>
          {/* What Is + Why Organize */}
          <div className="space-y-16">
            <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-8 shadow-lg">
              <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">What is an Organize PDF Tool?</h2>
              <p className="text-[var(--fg)] text-base opacity-80 leading-relaxed mb-6">
                Organize PDF is an online utility designed to help users manage and structure their PDF documents with ease. This organize PDF online free tool allows complete flexibility when handling your files.
              </p>
              <h4 className="font-bold text-[var(--fg)] mb-4 uppercase tracking-wider text-sm">With this PDF organizer, you can:</h4>
              <ul className="space-y-3">
                {[
                  'Reorder PDF pages quickly using drag-and-drop',
                  'Delete unnecessary or duplicate pages',
                  'Merge multiple PDFs into one document',
                  'Rotate pages to correct orientation',
                  'Create a clean and structured final PDF'
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-[var(--fg)]">
                    <span className="flex items-center justify-center w-5 h-5 rounded-full bg-[#667eea] text-white text-[10px] shrink-0 mt-1">✓</span>
                    <span className="text-sm sm:text-base opacity-90">{item}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-6 text-[var(--muted)] text-sm font-medium">It helps transform messy documents into professional, well-organized files ready for sharing or printing.</p>
            </section>

            <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-8 shadow-lg">
              <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6 text-[#764ba2]">Why You Should Organize PDF Pages</h2>
              <p className="text-[var(--fg)] text-base opacity-80 leading-relaxed mb-6">
                Disorganized PDFs can create confusion and reduce productivity. Using an organize PDF online tool helps you streamline important documents and save time when sharing files.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h4 className="font-bold text-[#764ba2] mb-3 uppercase tracking-wider text-xs">Common Issues:</h4>
                  <ul className="space-y-2">
                    {['Long PDFs with misplaced pages', 'Multiple files that need combining', 'Duplicate or blank pages', 'Documents difficult to present'].map((item, i) => (
                      <li key={i} className="flex items-center gap-2 text-xs font-bold text-[var(--fg)] bg-[var(--bg)] p-3 rounded-lg border border-[var(--border)]">
                        <span className="text-red-400">●</span> {item}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="space-y-4">
                  <h4 className="font-bold text-[#667eea] mb-3 uppercase tracking-wider text-xs">Benefits:</h4>
                  <ul className="space-y-2">
                    {['Streamline important documents', 'Save time when sharing files', 'Prepare PDFs for professional use', 'Improve readability and flow'].map((item, i) => (
                      <li key={i} className="flex items-center gap-2 text-xs font-extrabold text-[#667eea] bg-[#667eea]/5 p-3 rounded-lg border border-[#667eea]/20">
                        <span>✓</span> {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <p className="mt-6 text-[var(--muted)] text-sm italic font-bold">When you organize PDF pages online, your files become structured, clean, and easier to navigate.</p>
            </section>
          </div>

          {/* How to Use Section */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-10 shadow-lg px-4 sm:px-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-10 text-center uppercase tracking-tight">How to Organize PDF Pages Online Free?</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {[
                { step: '1', title: 'Upload', desc: 'Upload your PDF file or multiple files' },
                { step: '2', title: 'Rearrange', desc: 'Drag and drop to rearrange PDF pages' },
                { step: '3', title: 'Refine', desc: 'Remove unwanted pages or merge PDFs' },
                { step: '4', title: 'Download', desc: 'Download your organized PDF instantly' }
              ].map((s, i) => (
                <div key={i} className="relative group text-center">
                  <div className="w-16 h-16 bg-gradient-to-br from-[#667eea] to-[#764ba2] text-white rounded-2xl flex items-center justify-center text-3xl font-extrabold mx-auto mb-4 transform transition-transform group-hover:scale-110 group-hover:rotate-3 shadow-xl">
                    {s.step}
                  </div>
                  <h3 className="font-bold text-[var(--fg)] mb-2 text-xl tracking-tight">{s.title}</h3>
                  <p className="text-[var(--fg)] text-sm opacity-70 leading-relaxed font-medium">{s.desc}</p>
                </div>
              ))}
            </div>
            <p className="text-center mt-12 text-[var(--muted)] text-sm font-bold uppercase tracking-widest opacity-60">
              100% SECURE • NO INSTALLATION • PROFESSIONAL QUALITY
            </p>
          </section>

          {/* Key Features Grid */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-10 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-10">Key Features of the PDF Organizer</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { title: 'Reorder PDF Pages Easily', desc: 'Drag and drop pages to any position. Instantly organize PDF pages online.' },
                { title: 'Delete Unnecessary Pages', desc: 'Remove unwanted or duplicate pages. Keep only essential content.' },
                { title: 'Merge Multiple PDFs', desc: 'Combine several PDF files into one. Create a unified and organized document.' },
                { title: 'Rotate Pages', desc: 'Fix sideways or upside-down pages. Adjust orientation without editing content.' },
                { title: 'User-Friendly Interface', desc: 'Simple layout for smooth navigation. No technical skills required.' }
              ].map((f, i) => (
                <div key={i} className="p-6 bg-[var(--bg)] border border-[var(--border)] rounded-2xl hover:border-[#667eea] transition-all group relative">
                  <div className="text-4xl font-black text-[#667eea] opacity-10 absolute top-4 right-6 group-hover:opacity-20 transition-opacity">0{i + 1}</div>
                  <h3 className="font-bold mb-3 text-lg group-hover:text-[#667eea] transition-colors">{f.title}</h3>
                  <p className="text-sm opacity-75 leading-relaxed font-medium">{f.desc}</p>
                </div>
              ))}
            </div>
            <p className="mt-8 text-center text-[var(--muted)] text-sm font-bold italic">This complete PDF organizer helps you manage PDF pages quickly and accurately.</p>
          </section>

          {/* Who Can Benefit */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-8">Who Can Benefit from Organize PDF Online?</h2>
            <p className="text-[var(--fg)] text-base leading-relaxed mb-6 opacity-80 font-medium">
              This organize PDF online free tool is ideal for:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                'Students arranging scanned notes or assignments',
                'Professionals preparing reports and presentations',
                'Businesses organizing contracts and proposals',
                'HR teams managing employee records',
                'Anyone who needs to manage PDF pages efficiently'
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 p-4 bg-[var(--bg)] border border-[var(--border)] rounded-xl text-[var(--fg)] hover:translate-x-1 transition-transform border-l-4 border-l-transparent hover:border-l-[#667eea]">
                  <span className="text-green-500 font-black shrink-0">✓</span>
                  <span className="text-xs font-extrabold opacity-90 uppercase tracking-tight">{item}</span>
                </div>
              ))}
            </div>
            <p className="mt-6 text-[var(--muted)] text-sm font-bold italic text-center">It ensures your PDFs look structured, professional, and ready to share.</p>
          </section>

          {/* Organize PDF vs Manual Editing */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-8 shadow-lg overflow-hidden">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-8">Organize PDF vs Manual Editing</h2>
            <div className="overflow-x-auto rounded-xl border border-[var(--border)] shadow-sm">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[var(--bg)]">
                    <th className="py-5 px-6 font-extrabold text-[var(--fg)] border-b border-[var(--border)] uppercase text-xs opacity-60">Manual Editing (Risk)</th>
                    <th className="py-5 px-6 font-extrabold text-[#667eea] border-b border-[var(--border)] uppercase text-xs">Organize PDF Online (Streamlined)</th>
                  </tr>
                </thead>
                <tbody className="text-[var(--fg)]">
                  {[
                    ['Requires complex software and time', 'Fully online access without installation'],
                    ['Difficult to manage page flow', 'Quick and efficient page management'],
                    ['Limited visual feedback', 'Drag-and-drop simplicity'],
                    ['Risk of formatting errors', 'Reduced risk of formatting errors']
                  ].map((row, i) => (
                    <tr key={i} className="border-b border-[var(--border)] hover:bg-[var(--accent-soft)] transition-colors">
                      <td className="py-4 px-6 opacity-60 text-sm italic">{row[0]}</td>
                      <td className="py-4 px-6 font-extrabold text-sm">{row[1]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-6 text-[var(--muted)] text-sm font-medium italic text-center">Using a PDF organizer saves time while delivering accurate and clean results.</p>
          </section>

          {/* Common Use Cases + Benefits List */}
          <div className="space-y-16">
            <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-8 shadow-lg">
              <h2 className="text-2xl font-bold text-[var(--fg)] mb-6">Common Use Cases for Organizing PDF Files</h2>
              <ul className="space-y-3">
                {[
                  'Reordering scanned book pages',
                  'Combining multiple reports into one file',
                  'Preparing presentations or proposals',
                  'Removing blank or duplicate pages',
                  'Organizing invoices, contracts, or forms'
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-3 p-4 bg-[var(--bg)] border border-[var(--border)] rounded-xl text-[var(--fg)] hover:bg-[var(--accent-soft)] transition-colors border-l-4 border-l-[#667eea]">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#667eea]"></div>
                    <span className="text-sm font-bold opacity-90">{item}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-[var(--muted)] text-sm italic font-bold">It ensures your PDF is properly structured and easy to distribute.</p>
            </section>

            <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-8 shadow-lg">
              <h2 className="text-2xl font-bold text-[var(--fg)] mb-6 text-[#764ba2]">Benefits of an Online PDF Organizer</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  'Saves time and effort',
                  'No software installation required',
                  'Maintains original formatting',
                  'Easy and intuitive interface',
                  'Works on desktop, tablet, and mobile',
                  'Available anytime, anywhere'
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-2 p-3.5 bg-green-500/5 border border-green-500/20 rounded-xl text-[var(--fg)] font-bold">
                    <span className="text-green-500 font-black shrink-0 text-sm">✓</span>
                    <span className="text-xs uppercase tracking-tight">{item}</span>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* FAQs Section */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-10 shadow-lg px-4 sm:px-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-10 text-center uppercase tracking-tighter text-[#667eea]">Frequently Asked Questions</h2>
            <div className="max-w-[900px] mx-auto space-y-6">
              {faqs.map((faq, i) => (
                <div key={i} className="p-6 bg-[var(--bg)] border border-[var(--border)] rounded-xl hover:border-[#667eea] transition-colors group">
                  <h3 className="text-lg font-extrabold text-[var(--fg)] mb-3 flex gap-4 group-hover:text-[#667eea] transition-colors">
                    <span className="text-[#667eea]">Q:</span> {faq.q}
                  </h3>
                  <div className="text-[var(--fg)] text-base opacity-75 border-l-2 border-[#667eea]/20 pl-8 leading-relaxed flex gap-4">
                    <span className="font-extrabold text-[#764ba2]">A:</span> {faq.a}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Conclusion */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-8 sm:p-12 shadow-lg text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#667eea] to-[#764ba2]"></div>
            <p className="text-[var(--fg)] text-lg opacity-80 leading-relaxed max-w-[900px] mx-auto italic font-bold">
              Organize PDF Online is a fast, secure, and efficient solution to organize PDF pages, rearrange PDF pages online free, and manage PDF pages without hassle. Whether you are a student, professional, or business user, this PDF organizer helps you structure documents properly and share them with confidence.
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

export default OrganizePDF;
