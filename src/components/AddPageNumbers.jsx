import { useState, useRef, useEffect } from 'react';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import RelatedTools from './RelatedTools';
import { Link } from 'react-router-dom';

const AddPageNumbers = () => {
  const [pdfFile, setPdfFile] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [totalPages, setTotalPages] = useState(0);
  const [pageMode, setPageMode] = useState('single'); // 'single' or 'facing'
  const [firstPageIsCover, setFirstPageIsCover] = useState(false);
  const [position, setPosition] = useState('bottom-center'); // 'top-left', 'top-center', 'top-right', 'bottom-left', 'bottom-center', 'bottom-right'
  const [margin, setMargin] = useState('recommended'); // 'small', 'recommended', 'big'
  const [fromPage, setFromPage] = useState(1);
  const [toPage, setToPage] = useState(1);
  const [firstNumber, setFirstNumber] = useState(1);
  const [textFormat, setTextFormat] = useState('number'); // 'number', 'page-n', 'page-n-of-p', 'custom'
  const [customText, setCustomText] = useState('');
  const [fontFamily, setFontFamily] = useState('Arial');
  const [fontSize, setFontSize] = useState(12);
  const [backgroundColor, setBackgroundColor] = useState('#ffffff');
  const [fontColor, setFontColor] = useState('#000000');
  const [fontShadow, setFontShadow] = useState(false);
  const [opacity, setOpacity] = useState(100);
  const [numberedPdfUrl, setNumberedPdfUrl] = useState(null);
  const fileInputRef = useRef(null);
  const dropZoneRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const fonts = [
    { name: 'Arial', value: StandardFonts.Helvetica },
    { name: 'Impact', value: StandardFonts.HelveticaBold },
    { name: 'Verdana', value: StandardFonts.Helvetica },
    { name: 'Courier', value: StandardFonts.Courier },
    { name: 'Comic', value: StandardFonts.Helvetica },
    { name: 'Times New Roman', value: StandardFonts.TimesRoman }
  ];

  useEffect(() => {
    // Set meta tags
    document.title = 'Add Page Numbers to PDF Online Free';
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 'Add page numbers to PDF online in seconds. Choose position, style, and format, then download your updated PDF easily. No signup required.');
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = 'Add page numbers to PDF online in seconds. Choose position, style, and format, then download your updated PDF easily. No signup required.';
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
      setNumberedPdfUrl(null);

      try {
        const arrayBuffer = await file.arrayBuffer();
        const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
        const pages = pdfDoc.getPageCount();
        setTotalPages(pages);
        setToPage(pages);
        setFromPage(firstPageIsCover ? 2 : 1);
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
      setNumberedPdfUrl(null);

      try {
        const arrayBuffer = await file.arrayBuffer();
        const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
        const pages = pdfDoc.getPageCount();
        setTotalPages(pages);
        setToPage(pages);
        setFromPage(firstPageIsCover ? 2 : 1);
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

  const getMarginSize = () => {
    switch (margin) {
      case 'small': return 10;
      case 'recommended': return 20;
      case 'big': return 40;
      default: return 20;
    }
  };

  const getPageNumberText = (pageNum, totalPagesInRange, totalPages) => {
    const rangeTotal = toPage - fromPage + 1;

    if (textFormat === 'number') {
      return String(pageNum);
    } else if (textFormat === 'page-n') {
      return `Page ${pageNum}`;
    } else if (textFormat === 'page-n-of-p') {
      return `Page ${pageNum} of ${totalPages}`;
    } else if (textFormat === 'custom') {
      let text = customText || '{n}';
      text = text.replace(/{n}/g, String(pageNum));
      text = text.replace(/{p}/g, String(totalPages));
      text = text.replace(/{r}/g, String(rangeTotal));
      text = text.replace(/{rf}/g, String(firstNumber + rangeTotal - 1));
      return text;
    }
    return String(pageNum);
  };

  const addPageNumbers = async () => {
    if (!pdfFile) return;

    setIsProcessing(true);
    setNumberedPdfUrl(null);

    try {
      const arrayBuffer = await pdfFile.file.arrayBuffer();
      const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
      const pages = pdfDoc.getPages();

      // Get font
      const fontData = fonts.find(f => f.name === fontFamily) || fonts[0];
      const font = await pdfDoc.embedFont(fontData.value);

      // Calculate margin
      const marginSize = getMarginSize();

      // Determine which pages to number
      // Convert from 1-based to 0-based indexing
      const startPage = firstPageIsCover ? 1 : 0; // Skip page 0 if cover
      const endPage = pages.length - 1;
      const actualFromPage = Math.max(startPage, fromPage - 1); // Convert to 0-based
      const actualToPage = Math.min(endPage, toPage - 1); // Convert to 0-based

      console.log('Page numbering settings:', {
        totalPages: pages.length,
        firstPageIsCover,
        fromPage,
        toPage,
        actualFromPage,
        actualToPage,
        firstNumber,
        marginSize,
        position,
        fontSize,
        textFormat,
        fontColor,
        opacity
      });

      // Validate page range
      if (actualFromPage > actualToPage) {
        alert(`Invalid page range. From page ${fromPage} is after to page ${toPage}.`);
        setIsProcessing(false);
        return;
      }

      let pagesProcessed = 0;

      // Process each page
      for (let i = actualFromPage; i <= actualToPage; i++) {
        const page = pages[i];
        const { width: pageWidth, height: pageHeight } = page.getSize();

        // Calculate page number (accounting for first number offset)
        const pageNumber = firstNumber + (i - actualFromPage);
        const totalPagesInRange = actualToPage - actualFromPage + 1;
        const pageNumberText = getPageNumberText(pageNumber, totalPagesInRange, pages.length);

        // Calculate position based on position setting
        // PDF coordinates: (0,0) is bottom-left, Y increases upward
        let x = 0;
        let y = 0;

        // Calculate text dimensions
        const textWidth = font.widthOfTextAtSize(pageNumberText, fontSize);

        // Set X position
        if (position.includes('left')) {
          x = marginSize;
        } else if (position.includes('right')) {
          x = pageWidth - marginSize - textWidth;
        } else {
          // Center
          x = (pageWidth - textWidth) / 2;
        }

        // Set Y position (PDF Y is from bottom, drawText Y is baseline)
        // pdf-lib drawText: Y coordinate is the baseline (bottom of text)
        // Text extends upward from baseline by approximately fontSize
        if (position.includes('top')) {
          // Top: text top should be marginSize from top
          // Baseline = pageHeight - marginSize - fontSize (text extends upward)
          y = pageHeight - marginSize - fontSize;
        } else {
          // Bottom: text bottom should be marginSize from bottom
          // Baseline = marginSize (text extends upward from here)
          // But we need some padding to ensure visibility
          y = marginSize + fontSize * 0.5;
        }

        // Ensure Y is within valid bounds (with padding)
        const minY = fontSize;
        const maxY = pageHeight - fontSize;
        y = Math.max(minY, Math.min(y, maxY));

        // Adjust for facing pages mode
        if (pageMode === 'facing') {
          const isEvenPage = (i + 1) % 2 === 0;
          if (position.includes('left') && isEvenPage) {
            x = pageWidth - marginSize - textWidth;
          } else if (position.includes('right') && !isEvenPage) {
            x = marginSize;
          }
        }

        // Convert colors
        const bgColor = hexToRgb(backgroundColor);
        const textColor = hexToRgb(fontColor);
        const opacityValue = opacity / 100;

        // Calculate background rectangle position (bottom-left corner)
        const bgPadding = 5;
        const bgX = x - bgPadding;
        // Background Y: position rectangle below baseline to cover text
        const bgY = y - fontSize * 0.2 - 2;
        const bgWidth = textWidth + bgPadding * 2;
        const bgHeight = fontSize + 4;

        // Draw background if not white
        if (backgroundColor !== '#ffffff' && backgroundColor !== '#FFFFFF') {
          page.drawRectangle({
            x: bgX,
            y: bgY,
            width: bgWidth,
            height: bgHeight,
            color: rgb(bgColor.r / 255, bgColor.g / 255, bgColor.b / 255),
            opacity: opacityValue
          });
        }

        // Draw text with shadow if enabled
        if (fontShadow) {
          page.drawText(pageNumberText, {
            x: x + 1,
            y: y + 1,
            size: fontSize,
            font: font,
            color: rgb(0.5, 0.5, 0.5),
            opacity: opacityValue * 0.5
          });
        }

        // Draw main text - ensure it's visible
        if (pageNumberText && pageNumberText.trim() !== '') {
          try {
            // Ensure coordinates are valid
            if (x >= 0 && x <= pageWidth && y >= 0 && y <= pageHeight) {
              page.drawText(pageNumberText, {
                x: x,
                y: y,
                size: fontSize,
                font: font,
                color: rgb(textColor.r / 255, textColor.g / 255, textColor.b / 255),
                opacity: opacityValue
              });
              pagesProcessed++;
              console.log(`✓ Page ${i + 1}: Added "${pageNumberText}" at (${x.toFixed(1)}, ${y.toFixed(1)})`);
            } else {
              console.warn(`⚠ Page ${i + 1}: Coordinates out of bounds: (${x.toFixed(1)}, ${y.toFixed(1)})`);
            }
          } catch (error) {
            console.error(`✗ Error drawing text on page ${i + 1}:`, error);
          }
        } else {
          console.warn(`⚠ Page ${i + 1}: Empty page number text`);
        }
      }

      console.log(`Total pages processed: ${pagesProcessed} out of ${actualToPage - actualFromPage + 1} pages`);

      if (pagesProcessed === 0) {
        alert('No page numbers were added. Please check your settings and try again.');
        setIsProcessing(false);
        return;
      }

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      setNumberedPdfUrl(url);
    } catch (error) {
      console.error('Error adding page numbers:', error);
      alert('Error adding page numbers. Please make sure the file is a valid PDF document.');
    } finally {
      setIsProcessing(false);
    }
  };

  const hexToRgb = (hex) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : { r: 255, g: 255, b: 255 };
  };

  const downloadNumberedPDF = () => {
    if (numberedPdfUrl && pdfFile) {
      const a = document.createElement('a');
      a.href = numberedPdfUrl;
      a.download = `numbered_${pdfFile.name}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  const resetFile = () => {
    setPdfFile(null);
    setNumberedPdfUrl(null);
    if (numberedPdfUrl) {
      URL.revokeObjectURL(numberedPdfUrl);
      setNumberedPdfUrl(null);
    }
  };

  useEffect(() => {
    if (firstPageIsCover && pdfFile) {
      setFromPage(Math.max(2, fromPage));
    }
  }, [firstPageIsCover]);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-6 text-white leading-tight">
          Add Page Numbers to PDF Online – Keep Your Documents Organized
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
                      File size: {formatFileSize(pdfFile.size)} • {totalPages} page{totalPages !== 1 ? 's' : ''}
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
                  Page numbers will be applied to these files
                </p>
              </div>

              {/* Page Number Options */}
              <div className="p-4 bg-[var(--bg)] border border-[var(--border)] rounded-xl space-y-6">
                <h3 className="text-lg font-semibold text-[var(--fg)]">
                  Page Number options
                </h3>

                {/* Page Mode */}
                <div>
                  <label className="block text-sm font-medium text-[var(--fg)] mb-2">
                    Page mode
                  </label>
                  <div className="flex gap-3">
                    <button
                      onClick={() => setPageMode('single')}
                      className={`px-4 py-2 rounded-xl transition-colors flex-1 ${pageMode === 'single'
                        ? 'bg-[var(--accent)] text-white'
                        : 'bg-[var(--card-bg)] border border-[var(--border)] text-[var(--fg)]'
                        }`}
                    >
                      Single page
                    </button>
                    <button
                      onClick={() => setPageMode('facing')}
                      className={`px-4 py-2 rounded-xl transition-colors flex-1 ${pageMode === 'facing'
                        ? 'bg-[var(--accent)] text-white'
                        : 'bg-[var(--card-bg)] border border-[var(--border)] text-[var(--fg)]'
                        }`}
                    >
                      Facing pages
                    </button>
                  </div>
                </div>

                {/* First page is cover */}
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="coverPage"
                    checked={firstPageIsCover}
                    onChange={(e) => setFirstPageIsCover(e.target.checked)}
                    className="w-4 h-4"
                  />
                  <label htmlFor="coverPage" className="text-sm text-[var(--fg)] cursor-pointer">
                    First page is cover page
                  </label>
                </div>

                {/* Position */}
                <div>
                  <label className="block text-sm font-medium text-[var(--fg)] mb-2">
                    Position:
                  </label>
                  <div className="grid grid-cols-3 gap-2 mb-2">
                    {['top-left', 'top-center', 'top-right', 'bottom-left', 'bottom-center', 'bottom-right'].map((pos) => (
                      <button
                        key={pos}
                        onClick={() => setPosition(pos)}
                        className={`px-3 py-2 rounded-xl text-xs transition-colors ${position === pos
                          ? 'bg-[var(--accent)] text-white'
                          : 'bg-[var(--card-bg)] border border-[var(--border)] text-[var(--fg)]'
                          }`}
                      >
                        {pos.replace('-', ' ')}
                      </button>
                    ))}
                  </div>
                  <div className="mt-2">
                    <label className="block text-sm font-medium text-[var(--fg)] mb-2">
                      Margin: {margin === 'small' ? 'Small' : margin === 'recommended' ? 'Recommended' : 'Big'}
                    </label>
                    <div className="flex gap-2">
                      {['small', 'recommended', 'big'].map((m) => (
                        <button
                          key={m}
                          onClick={() => setMargin(m)}
                          className={`px-4 py-2 rounded-xl transition-colors flex-1 ${margin === m
                            ? 'bg-[var(--accent)] text-white'
                            : 'bg-[var(--card-bg)] border border-[var(--border)] text-[var(--fg)]'
                            }`}
                        >
                          {m === 'small' ? 'Small' : m === 'recommended' ? 'Recommended' : 'Big'}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Pages Range */}
                <div>
                  <label className="block text-sm font-medium text-[var(--fg)] mb-2">
                    Which pages do you want to number?
                  </label>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-[var(--muted)]">from page</span>
                    <input
                      type="number"
                      min="1"
                      max={totalPages}
                      value={fromPage}
                      onChange={(e) => setFromPage(Math.max(1, Math.min(totalPages, parseInt(e.target.value) || 1)))}
                      className="w-20 px-3 py-2 border border-[var(--border)] rounded-xl bg-[var(--card-bg)] text-[var(--fg)]"
                    />
                    <span className="text-sm text-[var(--muted)]">to</span>
                    <input
                      type="number"
                      min="1"
                      max={totalPages}
                      value={toPage}
                      onChange={(e) => setToPage(Math.max(1, Math.min(totalPages, parseInt(e.target.value) || 1)))}
                      className="w-20 px-3 py-2 border border-[var(--border)] rounded-xl bg-[var(--card-bg)] text-[var(--fg)]"
                    />
                  </div>
                </div>

                {/* First Number */}
                <div>
                  <label className="block text-sm font-medium text-[var(--fg)] mb-2">
                    First number:
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={firstNumber}
                    onChange={(e) => setFirstNumber(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-32 px-3 py-2 border border-[var(--border)] rounded-xl bg-[var(--card-bg)] text-[var(--fg)]"
                  />
                </div>

                {/* Text Format */}
                <div>
                  <label className="block text-sm font-medium text-[var(--fg)] mb-2">
                    Text:
                  </label>
                  <div className="space-y-2">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="textFormat"
                        value="number"
                        checked={textFormat === 'number'}
                        onChange={(e) => setTextFormat(e.target.value)}
                        className="w-4 h-4"
                      />
                      <span className="text-sm text-[var(--fg)]">Insert only page number (recommended)</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="textFormat"
                        value="page-n"
                        checked={textFormat === 'page-n'}
                        onChange={(e) => setTextFormat(e.target.value)}
                        className="w-4 h-4"
                      />
                      <span className="text-sm text-[var(--fg)]">Page {'{n}'}</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="textFormat"
                        value="page-n-of-p"
                        checked={textFormat === 'page-n-of-p'}
                        onChange={(e) => setTextFormat(e.target.value)}
                        className="w-4 h-4"
                      />
                      <span className="text-sm text-[var(--fg)]">Page {'{n}'} of {'{p}'}</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="textFormat"
                        value="custom"
                        checked={textFormat === 'custom'}
                        onChange={(e) => setTextFormat(e.target.value)}
                        className="w-4 h-4"
                      />
                      <span className="text-sm text-[var(--fg)]">Custom</span>
                    </label>
                    {textFormat === 'custom' && (
                      <div className="ml-6">
                        <input
                          type="text"
                          value={customText}
                          onChange={(e) => setCustomText(e.target.value)}
                          placeholder="e.g., {n}, Page {n}, Page {n} of {p}"
                          className="w-full px-3 py-2 border border-[var(--border)] rounded-xl bg-[var(--card-bg)] text-[var(--fg)]"
                        />
                        <p className="text-xs text-[var(--muted)] mt-1">
                          {'{n}'} = current page, {'{p}'} = total pages, {'{r}'} = range pages, {'{rf}'} = range from first
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Text Format Options */}
                <div>
                  <label className="block text-sm font-medium text-[var(--fg)] mb-2">
                    Text format:
                  </label>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs text-[var(--muted)] mb-1">Font:</label>
                      <select
                        value={fontFamily}
                        onChange={(e) => setFontFamily(e.target.value)}
                        className="w-full px-3 py-2 border border-[var(--border)] rounded-xl bg-[var(--card-bg)] text-[var(--fg)]"
                      >
                        {fonts.map((font) => (
                          <option key={font.name} value={font.name}>{font.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs text-[var(--muted)] mb-1">
                        Font Size: {fontSize}
                      </label>
                      <input
                        type="range"
                        min="8"
                        max="72"
                        value={fontSize}
                        onChange={(e) => setFontSize(parseInt(e.target.value))}
                        className="w-full"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs text-[var(--muted)] mb-1">Background color</label>
                        <input
                          type="color"
                          value={backgroundColor}
                          onChange={(e) => setBackgroundColor(e.target.value)}
                          className="w-full h-10 rounded-xl"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-[var(--muted)] mb-1">Font color</label>
                        <input
                          type="color"
                          value={fontColor}
                          onChange={(e) => setFontColor(e.target.value)}
                          className="w-full h-10 rounded-xl"
                        />
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id="fontShadow"
                        checked={fontShadow}
                        onChange={(e) => setFontShadow(e.target.checked)}
                        className="w-4 h-4"
                      />
                      <label htmlFor="fontShadow" className="text-sm text-[var(--fg)] cursor-pointer">
                        Font shadow
                      </label>
                    </div>
                    <div>
                      <label className="block text-xs text-[var(--muted)] mb-1">
                        Opacity: {opacity}%
                      </label>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={opacity}
                        onChange={(e) => setOpacity(parseInt(e.target.value))}
                        className="w-full"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Add Page Numbers Button */}
              <div className="flex justify-center">
                <button
                  onClick={addPageNumbers}
                  disabled={isProcessing}
                  className="px-8 py-4 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-xl font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#667eea]/40 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
                >
                  {isProcessing ? 'Adding page numbers...' : 'Add Page Numbers'}
                </button>
              </div>

              {/* Results */}
              {numberedPdfUrl && (
                <div className="p-6 bg-[var(--success)]/10 border border-[var(--success)] rounded-xl">
                  <div className="text-center mb-4">
                    <h3 className="text-lg font-semibold text-[var(--fg)] mb-2">
                      Page Numbers Added Successfully!
                    </h3>
                    <p className="text-sm text-[var(--muted)] mb-2">
                      Your PDF has been updated with page numbers.
                    </p>
                  </div>
                  <div className="flex justify-center">
                    <button
                      onClick={downloadNumberedPDF}
                      className="px-6 py-3 bg-[var(--success)] text-white rounded-xl font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg"
                    >
                      Download Numbered PDF
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className='mt-12'>
          {/* Related Tools */}
          <RelatedTools currentToolHref="/add-page-numbers" />
        </div>

        {/* Content Sections */}
        <div className="mt-16 space-y-12">
          {/* H1 / Intro */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4 text-[var(--fg)]">
              Add Page Numbers to PDF – Free Online Page Numbering PDF Tool
            </h2>
            <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed mb-4">
              Managing long PDF documents without proper numbering can look unprofessional and make navigation difficult. Our Add Page Number PDF tool is a free and powerful PDF page numbering tool that helps you add page numbers to PDF online in just a few clicks.
            </p>
            <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed mb-4">
              Whether you are preparing reports, assignments, contracts, presentations, or eBooks, this PDF numbering tool allows you to insert page numbers PDF files quickly while maintaining the original layout and formatting.
            </p>
            <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
              If you are searching for a reliable way to add page numbers to PDF free, this solution is simple, secure, and efficient.
            </p>
          </section>

          {/* What Is the Tool */}
          <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4 text-[var(--fg)]">
              What Is the Add Page Number PDF Tool?
            </h2>
            <p className="text-base text-[var(--muted)] mb-4 leading-relaxed">
              The Add Page Number tool is an online utility designed to help users insert page number in PDF documents without installing any software. It works directly in your browser and keeps your document structure intact.
            </p>
            <h3 className="text-xl font-bold mb-3 text-[var(--fg)]">With this tool, you can:</h3>
            <ul className="list-disc list-inside space-y-2 text-[var(--muted)] mb-6">
              <li>Add page numbers to PDF instantly</li>
              <li>Choose number position: top, bottom, left, right, or center</li>
              <li>Customize font size and style</li>
              <li>Start page numbering PDF from a specific page</li>
              <li>Select a custom starting number</li>
            </ul>
            <p className="text-base text-[var(--muted)] mb-4">
              This add page numbers to PDF online solution ensures your documents look structured, clean, and professional.
            </p>
          </div>

          {/* Why Add Page Numbers */}
          <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4 text-[var(--fg)]">
              Why Add Page Numbers to PDF Files?
            </h2>
            <p className="text-base text-[var(--muted)] mb-4 leading-relaxed">
              Adding page numbers improves document organization and usability. Without proper page numbering PDF, navigating multi-page documents becomes confusing.
            </p>
            <h3 className="text-xl font-bold mb-3 text-[var(--fg)]">When you insert page numbers PDF, you can:</h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              {[
                'Improve document readability',
                'Make reports and proposals look professional',
                'Organize academic assignments and research papers',
                'Simplify referencing and citations',
                'Structure contracts and business presentations'
              ].map((benefit, index) => (
                <li key={index} className="flex items-start gap-3 text-[var(--muted)] p-4 bg-[var(--bg)] border border-[var(--border)] rounded-xl">
                  <span className="text-[var(--accent)] text-xl leading-none mt-1">•</span>
                  {benefit}
                </li>
              ))}
            </ul>
            <p className="text-base text-[var(--muted)]">
              Using a reliable PDF numbering tool ensures consistency across all pages.
            </p>
          </div>

          {/* How to Add Page Numbers to PDF Online */}
          <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-6 text-[var(--fg)] text-center">
              How to Add Page Numbers to PDF Online
            </h2>
            <p className="text-base text-[var(--muted)] mb-6 text-center">
              Adding page numbers is fast and simple. Follow these steps:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {[
                { step: '1', title: 'Upload', desc: 'Upload your PDF file' },
                { step: '2', title: 'Position', desc: 'Choose the page number position' },
                { step: '3', title: 'Customize', desc: 'Customize font size and style if needed' },
                { step: '4', title: 'Settings', desc: 'Select the starting page and number' },
                { step: '5', title: 'Download', desc: 'Click apply and download your updated file' }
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
              This add page numbers to PDF free tool processes files securely and keeps your original formatting untouched.
            </p>
          </div>

          {/* Key Features */}
          <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-6 text-[var(--fg)]">
              Key Features of the PDF Page Numbering Tool
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                { title: '1. Custom Positioning', desc: 'Place page numbers at the top, bottom, center, or corners' },
                { title: '2. Flexible Page Numbering PDF Options', desc: 'Start numbering from any page. Choose any starting number.' },
                { title: '3. Preserves Original Layout', desc: 'Does not disturb existing content and maintains fonts and formatting.' },
                { title: '4. Works on All Devices', desc: 'Compatible with desktop, tablet, and mobile. No installation required.' },
                { title: '5. Fast and Easy Processing', desc: 'Simple interface with an instant download after processing.' }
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
            <p className="text-base text-[var(--muted)] mt-6">
              This advanced insert page number in PDF tool makes document management effortless.
            </p>
          </div>

          {/* Who Should Use */}
          <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4 text-[var(--fg)]">
              Who Should Use This PDF Numbering Tool?
            </h2>
            <p className="text-base text-[var(--muted)] mb-4">
              This tool is ideal for:
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[var(--muted)] mb-6">
              {[
                'Students submitting assignments or thesis',
                'Professionals preparing business reports',
                'Companies managing contracts and invoices',
                'Authors creating structured eBooks',
                'Anyone handling multi page PDF documents'
              ].map((user, index) => (
                <li key={index} className="flex items-center gap-3 bg-[var(--bg)] border border-[var(--border)] p-3 rounded-xl">
                  <span className="text-[var(--accent)] font-bold">»</span>
                  {user}
                </li>
              ))}
            </ul>
            <p className="text-base text-[var(--muted)]">
              If you regularly work with PDFs, using an add page number PDF tool saves time and improves document clarity.
            </p>
          </div>

          {/* Add Page Numbers to PDF Online vs Manual Method */}
          <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-6 text-[var(--fg)] text-center">
              Add Page Numbers to PDF Online vs Manual Method
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Manual */}
              <div className="bg-[var(--bg)] border border-[var(--error)] rounded-xl p-6">
                <h3 className="text-xl font-bold text-[var(--error)] mb-4 flex items-center gap-2">
                  <span>✕</span> Manual Method
                </h3>
                <ul className="space-y-3">
                  {['Requires paid PDF software', 'Time consuming process', 'Complex settings', 'Risk of formatting issues'].map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-[var(--muted)] text-sm">
                      <span className="text-[var(--error)] mt-0.5">•</span> {item}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Online Tool */}
              <div className="bg-[var(--success-soft)] border border-[var(--success)] rounded-xl p-6">
                <h3 className="text-xl font-bold text-[var(--success)] mb-4 flex items-center gap-2">
                  <span>✓</span> Online PDF Page Numbering Tool
                </h3>
                <ul className="space-y-3">
                  {['No installation required', 'Instant processing', 'Easy customization', 'Maintains original layout'].map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-[var(--success)] text-sm font-medium">
                      <span className="text-[var(--success)] mt-0.5">•</span> {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <p className="text-base text-[var(--muted)] mt-6 text-center">
              Choosing a professional PDF page numbering tool ensures accuracy and efficiency.
            </p>
          </div>

          {/* Common Use Cases */}
          <div className="bg-[var(--card-bg)] text-white border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-6">
              Common Use Cases for Page Numbering PDF
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
              {[
                'Numbering thesis or research documents',
                'Adding page numbers to contracts',
                'Organizing scanned PDF files',
                'Structuring presentations',
                'Managing business and financial reports'
              ].map((useCase, index) => (
                <div key={index} className="bg-white/10 backdrop-blur-sm p-4 rounded-xl border border-white/20 hover:bg-white/20 transition-colors">
                  <p className="text-sm font-medium">{useCase}</p>
                </div>
              ))}
            </div>
            <p className="text-base text-white/90">
              Using an insert page numbers PDF solution guarantees consistency across all pages.
            </p>
          </div>

          {/* Benefits of Adding Page Numbers to PDF Free Online */}
          <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-6 text-[var(--fg)]">
              Benefits of Adding Page Numbers to PDF Free Online
            </h2>
            <div className="flex flex-wrap gap-3 mb-6">
              {[
                'Quick and simple process',
                'Secure file handling',
                'No software download required',
                'Fully customizable options',
                'Maintains document quality'
              ].map((benefit, index) => (
                <span key={index} className="inline-block px-4 py-2 bg-[var(--accent-soft)] text-[var(--accent)] rounded-full text-sm font-medium border border-[var(--accent)]/20">
                  {benefit}
                </span>
              ))}
            </div>
            <p className="text-base text-[var(--muted)]">
              You can add page numbers to PDF online anytime, from any device, without technical expertise.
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
                  q: 'Can I start page numbering from page 3?',
                  a: 'Yes, you can select any page to begin page numbering PDF.'
                },
                {
                  q: 'Can I customize the font style and position?',
                  a: 'Yes, this insert page number in PDF tool allows full customization of size and placement.'
                },
                {
                  q: 'Will adding page numbers affect my content?',
                  a: 'No, the original formatting and layout remain unchanged.'
                },
                {
                  q: 'Is adding page numbers to PDF free tool really free?',
                  a: 'Yes, you can add page numbers to PDF free without hidden charges.'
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
              Our Add Page Numbers to PDF tool is a fast, secure, and easy to use PDF numbering tool designed to help you organize multi page documents professionally. Whether you need to add page number PDF, insert page numbers PDF, or manage complete page numbering PDF projects, this tool provides a seamless online solution that keeps your documents structured and easy to navigate.
            </p>
            <button
              onClick={() => {
                window.scrollTo({ top: 0, behavior: 'smooth' });
                // Ensure fileInputRef is available in scope or handle scroll to top natively.
                const fileInput = document.querySelector('input[type="file"]');
                if (fileInput) fileInput.click();
              }}
              className="px-8 py-4 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-xl font-bold text-lg hover:-translate-y-1 hover:shadow-xl transition-all"
            >
              Start Numbering Now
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

export default AddPageNumbers;
