import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PDFDocument, rgb, StandardFonts, degrees } from 'pdf-lib';
import RelatedTools from './RelatedTools';
import { useToolFaqs } from '../hooks/useToolFaqs';

// Shown unless the FAQs are edited in the admin panel (Admin → FAQs).
const DEFAULT_FAQS = [
  { q: 'Can I add a logo as a watermark?', a: 'Yes, you can easily add image watermark to PDF by uploading your logo or any image file.' },
  { q: 'Does the watermark affect file quality?', a: 'No, this PDF watermark creator maintains the original document quality and formatting.' },
  { q: 'Can I adjust watermark transparency and position?', a: 'Yes, you can fully control opacity, size, and placement using this watermark PDF online tool.' },
  { q: 'Is this PDF watermark tool free?', a: 'Yes, you can add watermark to PDF online free without any hidden charges.' }
];

const AddWatermark = () => {
  const faqs = useToolFaqs('/add-watermark', DEFAULT_FAQS);
  const [pdfFile, setPdfFile] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [watermarkType, setWatermarkType] = useState('text'); // 'text' or 'image'
  const [watermarkText, setWatermarkText] = useState('');
  const [fontFamily, setFontFamily] = useState('Arial');
  const [fontSize, setFontSize] = useState(50);
  const [backgroundColor, setBackgroundColor] = useState('#ffffff');
  const [fontColor, setFontColor] = useState('#000000');
  const [fontShadow, setFontShadow] = useState(false);
  const [opacity, setOpacity] = useState(50);
  const [watermarkImage, setWatermarkImage] = useState(null);
  const [imageTransparency, setImageTransparency] = useState(50);
  const [rotation, setRotation] = useState(0);
  const [position, setPosition] = useState('mosaic'); // 'mosaic' or specific positions
  const [fromPage, setFromPage] = useState(1);
  const [toPage, setToPage] = useState(1);
  const [layer, setLayer] = useState('over'); // 'over' or 'below'
  const [totalPages, setTotalPages] = useState(0);
  const [watermarkedPdfUrl, setWatermarkedPdfUrl] = useState(null);
  const fileInputRef = useRef(null);
  const imageInputRef = useRef(null);
  const dropZoneRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const fonts = [
    'Arial',
    'Impact',
    'Verdana',
    'Courier',
    'Comic Sans MS',
    'Times New Roman'
  ];

  useEffect(() => {
    // Set meta tags
    document.title = 'Watermark PDF Online – Free Tool to Add Watermark to PDF Instantly';
    const metaDescription = document.querySelector('meta[name="description"]');
    const description = 'Add watermark to PDF online free. Insert text or image watermarks to protect and brand your PDF documents. Fast, secure PDF watermark tool with no signup required.';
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
      setWatermarkedPdfUrl(null);

      // Load PDF to get page count
      try {
        const arrayBuffer = await file.arrayBuffer();
        const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
        const pages = pdfDoc.getPageCount();
        setTotalPages(pages);
        setToPage(pages);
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
      setWatermarkedPdfUrl(null);

      try {
        const arrayBuffer = await file.arrayBuffer();
        const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
        const pages = pdfDoc.getPageCount();
        setTotalPages(pages);
        setToPage(pages);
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

  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith('image/')) {
      setWatermarkImage({
        file,
        name: file.name,
        preview: URL.createObjectURL(file)
      });
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  const hexToRgb = (hex) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16) / 255,
      g: parseInt(result[2], 16) / 255,
      b: parseInt(result[3], 16) / 255
    } : { r: 0, g: 0, b: 0 };
  };

  const getFont = async (pdfDoc, fontName) => {
    // Map font names to StandardFonts
    const fontMap = {
      'Arial': StandardFonts.Helvetica,
      'Impact': StandardFonts.HelveticaBold,
      'Verdana': StandardFonts.Helvetica,
      'Courier': StandardFonts.Courier,
      'Comic Sans MS': StandardFonts.Helvetica,
      'Times New Roman': StandardFonts.TimesRoman
    };

    const standardFont = fontMap[fontName] || StandardFonts.Helvetica;
    return await pdfDoc.embedFont(standardFont);
  };

  const addWatermark = async () => {
    if (!pdfFile) return;
    if (watermarkType === 'text' && !watermarkText.trim()) {
      alert('Please enter watermark text');
      return;
    }
    if (watermarkType === 'image' && !watermarkImage) {
      alert('Please select a watermark image');
      return;
    }

    setIsProcessing(true);
    setWatermarkedPdfUrl(null);

    try {
      const arrayBuffer = await pdfFile.file.arrayBuffer();
      const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
      const pages = pdfDoc.getPages();

      const startPage = Math.max(1, Math.min(fromPage, totalPages));
      const endPage = Math.max(startPage, Math.min(toPage, totalPages));

      if (watermarkType === 'text') {
        const font = await getFont(pdfDoc, fontFamily);
        const textColor = hexToRgb(fontColor);
        const bgColor = hexToRgb(backgroundColor);
        const alpha = opacity / 100;

        for (let i = startPage - 1; i < endPage; i++) {
          const page = pages[i];
          const { width, height } = page.getSize();

          // Calculate text dimensions
          const textWidth = font.widthOfTextAtSize(watermarkText, fontSize);
          const textHeight = fontSize;

          if (position === 'mosaic') {
            // Create mosaic pattern with better spacing
            const spacingX = Math.max(textWidth * 3, width / 3); // Larger spacing
            const spacingY = Math.max(textHeight * 3, height / 3); // Larger spacing

            for (let x = spacingX / 2; x < width; x += spacingX) {
              for (let y = spacingY / 2; y < height; y += spacingY) {
                const rotatedX = x + Math.cos(rotation * Math.PI / 180) * textWidth / 2;
                const rotatedY = y + Math.sin(rotation * Math.PI / 180) * textHeight / 2;

                if (layer === 'below') {
                  page.drawRectangle({
                    x: rotatedX - 5,
                    y: rotatedY - 5,
                    width: textWidth + 10,
                    height: textHeight + 10,
                    color: rgb(bgColor.r, bgColor.g, bgColor.b),
                    opacity: alpha * 0.3,
                  });
                }

                // Draw text with rotation
                const textOptions = {
                  x: rotatedX,
                  y: rotatedY,
                  size: fontSize,
                  font: font,
                  color: rgb(textColor.r, textColor.g, textColor.b),
                  opacity: alpha,
                };

                if (rotation !== 0) {
                  textOptions.rotate = degrees(rotation);
                }

                page.drawText(watermarkText, textOptions);

                if (fontShadow && layer === 'over') {
                  const shadowOptions = {
                    x: rotatedX + 2,
                    y: rotatedY - 2,
                    size: fontSize,
                    font: font,
                    color: rgb(0, 0, 0),
                    opacity: alpha * 0.3,
                  };

                  if (rotation !== 0) {
                    shadowOptions.rotate = degrees(rotation);
                  }

                  page.drawText(watermarkText, shadowOptions);
                }
              }
            }
          } else {
            // Center position
            const x = (width - textWidth) / 2;
            const y = (height - textHeight) / 2;

            if (layer === 'below') {
              page.drawRectangle({
                x: x - 5,
                y: y - 5,
                width: textWidth + 10,
                height: textHeight + 10,
                color: rgb(bgColor.r, bgColor.g, bgColor.b),
                opacity: alpha * 0.3,
              });
            }

            // Draw text with rotation
            const textOptions = {
              x: x,
              y: y,
              size: fontSize,
              font: font,
              color: rgb(textColor.r, textColor.g, textColor.b),
              opacity: alpha,
            };

            if (rotation !== 0) {
              textOptions.rotate = degrees(rotation);
            }

            page.drawText(watermarkText, textOptions);

            if (fontShadow && layer === 'over') {
              const shadowOptions = {
                x: x + 2,
                y: y - 2,
                size: fontSize,
                font: font,
                color: rgb(0, 0, 0),
                opacity: alpha * 0.3,
              };

              if (rotation !== 0) {
                shadowOptions.rotate = degrees(rotation);
              }

              page.drawText(watermarkText, shadowOptions);
            }
          }
        }
      } else {
        // Image watermark
        const imageBytes = await watermarkImage.file.arrayBuffer();
        let image;

        if (watermarkImage.file.type === 'image/png') {
          image = await pdfDoc.embedPng(imageBytes);
        } else {
          image = await pdfDoc.embedJpg(imageBytes);
        }

        const imageDims = image.scale(0.3); // Scale down image
        const alpha = imageTransparency / 100;

        for (let i = startPage - 1; i < endPage; i++) {
          const page = pages[i];
          const { width, height } = page.getSize();

          if (position === 'mosaic') {
            // Create mosaic pattern with better spacing
            const spacingX = Math.max(imageDims.width * 3, width / 3); // Larger spacing
            const spacingY = Math.max(imageDims.height * 3, height / 3); // Larger spacing

            for (let x = spacingX / 2; x < width; x += spacingX) {
              for (let y = spacingY / 2; y < height; y += spacingY) {
                // Draw image with rotation
                const imageOptions = {
                  x: x,
                  y: y,
                  width: imageDims.width,
                  height: imageDims.height,
                  opacity: alpha,
                };

                if (rotation !== 0) {
                  imageOptions.rotate = degrees(rotation);
                }

                page.drawImage(image, imageOptions);
              }
            }
          } else {
            // Center position
            const x = (width - imageDims.width) / 2;
            const y = (height - imageDims.height) / 2;

            // Draw image with rotation
            const imageOptions = {
              x: x,
              y: y,
              width: imageDims.width,
              height: imageDims.height,
              opacity: alpha,
            };

            if (rotation !== 0) {
              imageOptions.rotate = degrees(rotation);
            }

            page.drawImage(image, imageOptions);
          }
        }
      }

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      setWatermarkedPdfUrl(url);
    } catch (error) {
      console.error('Error adding watermark:', error);
      alert('Error adding watermark to PDF. Please make sure the file is a valid PDF document.');
    } finally {
      setIsProcessing(false);
    }
  };

  const downloadWatermarkedPDF = () => {
    if (watermarkedPdfUrl) {
      const a = document.createElement('a');
      a.href = watermarkedPdfUrl;
      a.download = `watermarked_${pdfFile.name}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  const resetFile = () => {
    setPdfFile(null);
    setTotalPages(0);
    setFromPage(1);
    setToPage(1);
    if (watermarkedPdfUrl) {
      URL.revokeObjectURL(watermarkedPdfUrl);
      setWatermarkedPdfUrl(null);
    }
    if (watermarkImage && watermarkImage.preview) {
      URL.revokeObjectURL(watermarkImage.preview);
      setWatermarkImage(null);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-6 text-white leading-tight">
          Watermark PDF Online – Free Tool to Add Watermark to PDF Instantly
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

              {/* Watermark Options */}
              <div className="p-6 bg-[var(--bg)] border border-[var(--border)] rounded-2xl shadow-inner space-y-6">
                <h3 className="text-lg font-bold text-[var(--fg)] flex items-center gap-2">
                  <span className="w-1 h-6 bg-[#667eea] rounded-full"></span>
                  Watermark Options
                </h3>

                {/* Watermark Type */}
                <div className="space-y-3">
                  <h4 className="text-sm font-bold text-[var(--fg)] uppercase tracking-wider opacity-60">Type</h4>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => setWatermarkType('text')}
                      className={`p-4 rounded-xl border text-left transition-all ${watermarkType === 'text'
                        ? 'bg-[#667eea] border-[#667eea] text-white shadow-lg shadow-[#667eea]/40'
                        : 'bg-[var(--card-bg)] border-[var(--border)] text-[var(--fg)] hover:border-[#667eea]'
                        }`}
                    >
                      <div className="font-bold text-sm">Text Watermark</div>
                      <div className={`text-xs mt-1 ${watermarkType === 'text' ? 'text-white/80' : 'text-[var(--muted)]'}`}>Add custom text</div>
                    </button>
                    <button
                      onClick={() => setWatermarkType('image')}
                      className={`p-4 rounded-xl border text-left transition-all ${watermarkType === 'image'
                        ? 'bg-[#764ba2] border-[#764ba2] text-white shadow-lg shadow-[#764ba2]/40'
                        : 'bg-[var(--card-bg)] border-[var(--border)] text-[var(--fg)] hover:border-[#764ba2]'
                        }`}
                    >
                      <div className="font-bold text-sm">Image Watermark</div>
                      <div className={`text-xs mt-1 ${watermarkType === 'image' ? 'text-white/80' : 'text-[var(--muted)]'}`}>Add logo or image</div>
                    </button>
                  </div>
                </div>

                {/* Text Watermark Options */}
                {watermarkType === 'text' && (
                  <div className="space-y-4 p-4 bg-[var(--bg)] border border-[var(--border)] rounded-xl">
                    <div>
                      <label className="text-sm font-medium text-[var(--fg)] mb-2 block">
                        Text:
                      </label>
                      <input
                        type="text"
                        value={watermarkText}
                        onChange={(e) => setWatermarkText(e.target.value)}
                        placeholder="Enter watermark text"
                        className="w-full px-4 py-2 border border-[var(--border)] rounded-xl bg-[var(--card-bg)] text-[var(--fg)]"
                      />
                    </div>

                    <div>
                      <label className="text-sm font-medium text-[var(--fg)] mb-2 block">
                        Text format:
                      </label>
                      <select
                        value={fontFamily}
                        onChange={(e) => setFontFamily(e.target.value)}
                        className="w-full px-4 py-2 border border-[var(--border)] rounded-xl bg-[var(--card-bg)] text-[var(--fg)]"
                      >
                        {fonts.map(font => (
                          <option key={font} value={font}>{font}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-sm font-medium text-[var(--fg)] mb-2 block">
                        Font Size: {fontSize}
                      </label>
                      <input
                        type="range"
                        min="10"
                        max="200"
                        value={fontSize}
                        onChange={(e) => setFontSize(parseInt(e.target.value))}
                        className="w-full"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium text-[var(--fg)] mb-2 block">
                          Background color
                        </label>
                        <input
                          type="color"
                          value={backgroundColor}
                          onChange={(e) => setBackgroundColor(e.target.value)}
                          className="w-full h-10 border border-[var(--border)] rounded-xl"
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium text-[var(--fg)] mb-2 block">
                          Font color
                        </label>
                        <input
                          type="color"
                          value={fontColor}
                          onChange={(e) => setFontColor(e.target.value)}
                          className="w-full h-10 border border-[var(--border)] rounded-xl"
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
                      <label className="text-sm font-medium text-[var(--fg)] mb-2 block">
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
                )}

                {/* Image Watermark Options */}
                {watermarkType === 'image' && (
                  <div className="space-y-4 p-4 bg-[var(--bg)] border border-[var(--border)] rounded-xl">
                    {watermarkImage ? (
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium text-[var(--fg)]">Image: {watermarkImage.name}</span>
                          <button
                            onClick={() => {
                              if (watermarkImage.preview) URL.revokeObjectURL(watermarkImage.preview);
                              setWatermarkImage(null);
                            }}
                            className="text-[var(--error)] text-sm hover:underline"
                          >
                            Change image
                          </button>
                        </div>
                        <img
                          src={watermarkImage.preview}
                          alt="Watermark preview"
                          className="max-w-full h-32 object-contain border border-[var(--border)] rounded-lg"
                        />
                      </div>
                    ) : (
                      <div>
                        <button
                          onClick={() => imageInputRef.current?.click()}
                          className="w-full px-4 py-3 border border-[var(--border)] rounded-xl text-[var(--fg)] hover:bg-[var(--accent-soft)] transition-colors"
                        >
                          Add image
                        </button>
                        <input
                          ref={imageInputRef}
                          type="file"
                          accept="image/*"
                          onChange={handleImageSelect}
                          className="hidden"
                        />
                      </div>
                    )}

                    <div>
                      <label className="text-sm font-medium text-[var(--fg)] mb-2 block">
                        Transparency: {imageTransparency}%
                      </label>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={imageTransparency}
                        onChange={(e) => setImageTransparency(parseInt(e.target.value))}
                        className="w-full"
                      />
                    </div>
                  </div>
                )}

                {/* Position */}
                <div>
                  <label className="text-sm font-medium text-[var(--fg)] mb-2 block">
                    Position:
                  </label>
                  <select
                    value={position}
                    onChange={(e) => setPosition(e.target.value)}
                    className="w-full px-4 py-2 border border-[var(--border)] rounded-xl bg-[var(--card-bg)] text-[var(--fg)]"
                  >
                    <option value="mosaic">Mosaic</option>
                    <option value="center">Center</option>
                  </select>
                </div>

                {/* Rotation */}
                <div>
                  <label className="text-sm font-medium text-[var(--fg)] mb-2 block">
                    Rotation:
                  </label>
                  <select
                    value={rotation}
                    onChange={(e) => setRotation(parseInt(e.target.value))}
                    className="w-full px-4 py-2 border border-[var(--border)] rounded-xl bg-[var(--card-bg)] text-[var(--fg)]"
                  >
                    <option value="0">Do not rotate</option>
                    <option value="45">45 degrees</option>
                    <option value="90">90 degrees</option>
                    <option value="180">180 degrees</option>
                    <option value="270">270 degrees</option>
                  </select>
                </div>

                {/* Pages */}
                <div>
                  <label className="text-sm font-medium text-[var(--fg)] mb-2 block">
                    Pages:
                  </label>
                  <div className="flex items-center gap-3">
                    <div className="flex-1">
                      <label className="text-xs text-[var(--muted)] mb-1 block">from page</label>
                      <input
                        type="number"
                        min="1"
                        max={totalPages}
                        value={fromPage}
                        onChange={(e) => setFromPage(Math.max(1, Math.min(totalPages, parseInt(e.target.value) || 1)))}
                        className="w-full px-3 py-2 border border-[var(--border)] rounded-lg bg-[var(--card-bg)] text-[var(--fg)]"
                      />
                    </div>
                    <div className="flex-1">
                      <label className="text-xs text-[var(--muted)] mb-1 block">to</label>
                      <input
                        type="number"
                        min="1"
                        max={totalPages}
                        value={toPage}
                        onChange={(e) => setToPage(Math.max(1, Math.min(totalPages, parseInt(e.target.value) || 1)))}
                        className="w-full px-3 py-2 border border-[var(--border)] rounded-lg bg-[var(--card-bg)] text-[var(--fg)]"
                      />
                    </div>
                  </div>
                </div>

                {/* Layer */}
                <div className="space-y-3">
                  <h4 className="text-sm font-bold text-[var(--fg)] uppercase tracking-wider opacity-60">Layer</h4>
                  <div className="flex gap-2">
                    {[
                      { value: 'over', label: 'Over Content' },
                      { value: 'below', label: 'Below Content' }
                    ].map((opt) => (
                      <button
                        key={opt.value}
                        onClick={() => setLayer(opt.value)}
                        className={`flex-1 py-3 px-4 rounded-xl border text-sm font-bold transition-all ${layer === opt.value
                          ? 'bg-[#667eea] border-[#667eea] text-white shadow-lg shadow-[#667eea]/40'
                          : 'bg-[var(--card-bg)] border-[var(--border)] text-[var(--fg)] hover:border-[#667eea]'
                          }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Watermark Button */}
              <div className="flex justify-center pt-4">
                <button
                  onClick={addWatermark}
                  disabled={isProcessing}
                  className="px-12 py-5 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-2xl font-extrabold text-lg cursor-pointer transition-all hover:-translate-y-1 hover:shadow-2xl hover:shadow-[#667eea]/40 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
                >
                  {isProcessing ? 'ADDING WATERMARK...' : 'ADD WATERMARK'}
                </button>
              </div>

              {/* Results */}
              {watermarkedPdfUrl && (
                <div className="p-8 bg-green-500/10 border border-green-500/30 rounded-3xl">
                  <div className="text-center mb-6">
                    <div className="w-16 h-16 bg-green-500 text-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg shadow-green-500/40">
                      <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <h3 className="text-2xl font-extrabold text-[var(--fg)] mb-2">
                      Watermark Added Successfully!
                    </h3>
                    <p className="text-[var(--muted)] font-medium">
                      Your protected PDF is ready for download.
                    </p>
                  </div>
                  <div className="flex justify-center">
                    <button
                      onClick={downloadWatermarkedPDF}
                      className="px-10 py-4 bg-green-500 text-white rounded-2xl font-bold text-lg cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-xl hover:bg-green-600"
                    >
                      Download Watermarked PDF
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
        <div className="mt-12">
          <RelatedTools currentToolHref="/add-watermark" />
        </div>

        {/* SEO Content Sections */}
        <div className="mt-16 space-y-12">
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <p className="text-[var(--fg)] text-lg sm:text-xl leading-relaxed mb-6">
              Protecting your documents is essential when sharing files online. Add Watermark is a powerful and free PDF watermark tool that allows you to add watermark to PDF files quickly and securely. Whether you need to insert text, a logo, or a confidential label, this PDF watermark creator helps you protect and brand your documents professionally.
            </p>
            <p className="text-[var(--fg)] text-lg sm:text-xl leading-relaxed">
              If you are searching for a reliable way to add watermark to PDF online free, this solution offers a fast, secure, and user-friendly experience on any device.
            </p>
          </section>
          {/* What is + Why Add */}
          <div className="space-y-8">
            <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
              <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">What is a PDF Watermark Tool?</h2>
              <p className="text-[var(--fg)] text-base leading-relaxed mb-4 opacity-80">
                A PDF watermark tool is an online utility that allows you to insert visible text or image marks into your PDF documents. With this watermark PDF online solution, you can easily protect ownership and enhance branding without installing any software.
              </p>
              <p className="text-[var(--fg)] text-base leading-relaxed mb-4 opacity-80">
                Using this PDF watermark creator, you can:
              </p>
              <ul className="space-y-3">
                {[
                  'Add watermark to PDF with custom text',
                  'Add image watermark to PDF using your logo',
                  'Mark documents as confidential',
                  'Protect intellectual property',
                  'Customize watermark size, position, and transparency'
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-[var(--fg)]">
                    <span className="flex items-center justify-center w-5 h-5 rounded-full bg-[#667eea] text-white text-[10px] shrink-0 mt-1">✓</span>
                    <span className="text-sm sm:text-base opacity-90">{item}</span>
                  </li>
                ))}
              </ul>
              <p className="text-[var(--fg)] text-sm mt-4 opacity-70 italic">
                This tool helps prevent unauthorized use while keeping your document layout intact.
              </p>
            </section>

            <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
              <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">Why Add Watermark to PDF?</h2>
              <p className="text-[var(--fg)] text-base leading-relaxed mb-4 opacity-80">
                Adding a watermark to your PDF files provides multiple advantages for individuals and businesses. When you add a watermark to PDF online, you improve both document security and brand visibility.
              </p>
              <p className="text-[var(--fg)] text-base leading-relaxed mb-4 opacity-80">
                Watermarks are useful for:
              </p>
              <ul className="space-y-3">
                {[
                  'Protecting copyrighted content',
                  'Branding official company documents',
                  'Marking drafts or confidential files',
                  'Preventing unauthorized distribution',
                  'Showing ownership of reports, invoices, and presentations'
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-[var(--fg)]">
                    <span className="flex items-center justify-center w-5 h-5 rounded-full bg-[#764ba2] text-white text-[10px] shrink-0 mt-1">✓</span>
                    <span className="text-sm sm:text-base opacity-90">{item}</span>
                  </li>
                ))}
              </ul>
              <p className="text-[var(--fg)] text-sm mt-4 opacity-70 italic">
                Using a professional PDF watermark tool ensures your documents look secure and credible.
              </p>
            </section>
          </div>

          {/* How to Add Watermark */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-8 text-center">How to Add Watermark to PDF Online Free</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
              {[
                { step: '1', title: 'Upload', desc: 'Upload your PDF file.' },
                { step: '2', title: 'Customize', desc: 'Enter watermark text or upload your image/logo.' },
                { step: '3', title: 'Adjust', desc: 'Adjust size, position, and transparency.' },
                { step: '4', title: 'Apply', desc: 'Click the apply button.' },
                { step: '5', title: 'Download', desc: 'Download your watermarked PDF instantly.' }
              ].map((s, i) => (
                <div key={i} className="relative group">
                  <div className="w-14 h-14 bg-gradient-to-br from-[#667eea] to-[#764ba2] text-white rounded-2xl flex items-center justify-center text-2xl font-bold mx-auto mb-4 transform transition-transform group-hover:scale-110 group-hover:rotate-3 shadow-lg">
                    {s.step}
                  </div>
                  <h3 className="font-bold text-[var(--fg)] mb-2 text-center text-lg">{s.title}</h3>
                  <p className="text-[var(--fg)] text-sm opacity-70 text-center leading-relaxed">{s.desc}</p>
                  {i < 4 && <div className="hidden lg:block absolute top-7 -right-3 w-6 h-[2px] bg-gradient-to-r from-[#667eea] to-[#764ba2] opacity-30"></div>}
                </div>
              ))}
            </div>
            <p className="text-center mt-8 text-[var(--muted)] text-sm sm:text-base">
              The tool processes your file quickly while maintaining original formatting and quality.
            </p>
          </section>

          {/* Key Features */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-8">Key Features of This PDF Watermark Creator</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { title: 'Text and Image Watermarks', desc: 'Easily add custom text or add image watermark to PDF using your company logo or brand mark.' },
                { title: 'Adjustable Transparency', desc: 'Control opacity to ensure your watermark is visible without affecting readability.' },
                { title: 'Custom Positioning', desc: 'Place the watermark anywhere on the page including center, header, or footer areas.' },
                { title: 'Fast Processing', desc: 'Get your protected PDF within seconds using this efficient PDF watermark tool.' },
                { title: 'Maintains Document Quality', desc: 'Original layout, formatting, and resolution remain unchanged after watermarking.' }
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
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-8">Who Can Benefit from Adding Watermark to PDF?</h2>
            <p className="text-[var(--fg)] text-base leading-relaxed mb-6 opacity-80">
              This add watermark to PDF online free tool is ideal for:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                'Businesses protecting official documents',
                'Designers branding creative work',
                'Students marking assignments',
                'Legal professionals securing contracts',
                'Marketing teams sharing promotional materials'
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 p-4 bg-[var(--bg)] border border-[var(--border)] rounded-xl text-[var(--fg)] hover:bg-[var(--accent-soft)] transition-colors">
                  <span className="text-[#667eea] font-bold">✓</span>
                  <span className="text-sm font-medium">{item}</span>
                </div>
              ))}
            </div>
            <p className="mt-6 text-[var(--muted)] text-sm text-center">
              It ensures documents stay protected, authentic, and professional.
            </p>
          </section>

          {/* Benefits + Common Use Cases */}
          <div className="space-y-8">
            <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
              <h2 className="text-2xl font-bold text-[var(--fg)] mb-6">Benefits of Using a Watermark PDF Online Tool</h2>
              <p className="text-[var(--fg)] text-base leading-relaxed mb-4 opacity-80">
                Choosing an online PDF watermark creator offers multiple benefits:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  'Protects document ownership',
                  'Enhances brand identity',
                  'Prevents content misuse',
                  'No software installation required',
                  'Works on desktop, tablet, and mobile devices'
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-2 p-3 bg-[var(--bg)] border border-[var(--border)] rounded-lg text-[var(--fg)]">
                    <span className="text-green-500 font-bold shrink-0">✓</span>
                    <span className="text-sm font-medium">{item}</span>
                  </div>
                ))}
              </div>
              <p className="mt-6 text-sm text-[var(--muted)] leading-relaxed">
                You can securely add watermark to PDF online anytime with just a few clicks.
              </p>
            </section>

            <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
              <h2 className="text-2xl font-bold text-[var(--fg)] mb-6">Common Use Cases for PDF Watermark</h2>
              <p className="text-[var(--fg)] text-base leading-relaxed mb-4 opacity-80">
                Many professionals rely on a PDF watermark tool for everyday tasks such as:
              </p>
              <ul className="space-y-4">
                {[
                  'Adding "Confidential" labels to contracts',
                  'Branding PDF brochures and catalogs',
                  'Watermarking invoices and financial documents',
                  'Protecting eBooks and reports',
                  'Marking draft documents before final approval'
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-3 p-3 bg-[var(--bg)] border border-[var(--border)] rounded-lg text-[var(--fg)] hover:translate-x-1 transition-transform">
                    <span className="w-2 h-2 rounded-full bg-[#667eea]"></span>
                    <span className="text-sm sm:text-base opacity-90">{item}</span>
                  </li>
                ))}
              </ul>
              <p className="text-[var(--muted)] text-sm mt-4">
                This makes the watermark PDF online solution essential for secure document sharing.
              </p>
            </section>
          </div>

          {/* Add Watermark Tool vs Manual Editing */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">Add Watermark Tool vs Manual Editing</h2>
            <p className="text-[var(--fg)] text-base leading-relaxed mb-6 opacity-80">
              Manual editing often requires paid software and technical knowledge. In contrast, this add watermark to PDF online free tool provides a faster and easier solution.
            </p>
            <div className="overflow-x-auto rounded-xl border border-[var(--border)]">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[var(--bg)] text-[var(--fg)]">
                    <th className="py-5 px-6 font-bold border-b border-[var(--border)]">Manual Editing</th>
                    <th className="py-5 px-6 font-bold border-b border-[var(--border)]">Online Watermark Tool</th>
                  </tr>
                </thead>
                <tbody className="text-[var(--fg)]">
                  {[
                    ['Requires PDF software', 'Works instantly in your browser'],
                    ['Can be time-consuming', 'Takes only seconds'],
                    ['Limited customization', 'Adjustable size, position, and transparency'],
                    ['Complex steps in desktop tools', 'Simple and user-friendly process']
                  ].map((row, i) => (
                    <tr key={i} className="border-b border-[var(--border)] hover:bg-[var(--accent-soft)] transition-colors">
                      <td className="py-4 px-6 opacity-70 italic text-sm">{row[0]}</td>
                      <td className="py-4 px-6 font-bold text-[#667eea] text-sm">{row[1]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-[var(--muted)] text-sm mt-4">
              The online PDF watermark tool delivers efficiency without complexity.
            </p>
          </section>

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

export default AddWatermark;
