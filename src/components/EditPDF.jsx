import { useState, useRef, useEffect } from 'react';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import RelatedTools from './RelatedTools';
import { Link } from 'react-router-dom';
import { useToolFaqs } from '../hooks/useToolFaqs';

// Shown unless the FAQs are edited in the admin panel (Admin → FAQs).
const DEFAULT_FAQS = [
  { q: 'Can I edit PDF text online in a scanned file?', a: 'Yes, OCR technology can be used to convert scanned PDFs into editable text before making changes.' },
  { q: 'Can I insert images or logos using this PDF editor?', a: 'Yes, you can easily add or replace images inside your PDF document.' },
  { q: 'Does editing affect the file quality?', a: 'No, the formatting and layout remain intact after editing.' },
  { q: 'Is this edit PDF free tool really free?', a: 'Yes, you can edit PDF online free without hidden charges.' }
];

const EditPDF = () => {
  const faqs = useToolFaqs('/edit-pdf', DEFAULT_FAQS);
  const [pdfFile, setPdfFile] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [totalPages, setTotalPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [tool, setTool] = useState('select'); // 'select', 'text', 'rectangle', 'circle', 'line', 'highlight', 'image'
  const [elements, setElements] = useState({}); // {pageNum: [{id, type, x, y, width, height, ...}]}
  const [selectedElement, setSelectedElement] = useState(null);
  const [pageImage, setPageImage] = useState(null);
  const [editedPdfUrl, setEditedPdfUrl] = useState(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [isDraggingElement, setIsDraggingElement] = useState(false);
  const [dragOffset, setDragOffset] = useState(null);
  const [startPos, setStartPos] = useState(null);
  const [currentElement, setCurrentElement] = useState(null);
  const [textInput, setTextInput] = useState('');
  const [fontSize, setFontSize] = useState(12);
  const [textColor, setTextColor] = useState('#000000');
  const [shapeColor, setShapeColor] = useState('#000000');
  const [highlightColor, setHighlightColor] = useState('#ffff00');
  const [elementIdCounter, setElementIdCounter] = useState(1);
  const fileInputRef = useRef(null);
  const imageInputRef = useRef(null);
  const dropZoneRef = useRef(null);
  const containerRef = useRef(null);
  const imageRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    // Set meta tags
    document.title = 'Edit PDF Online – Free PDF Editor to Modify Your PDF Documents Easily';
    const metaDescription = document.querySelector('meta[name="description"]');
    const description = 'Edit PDF online free. Professional PDF editor to modify text, images, and content in your PDF documents instantly without software installation. Fast, secure, and easy.';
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
      setEditedPdfUrl(null);
      setElements({});
      setSelectedElement(null);

      try {
        const arrayBuffer = await file.arrayBuffer();
        const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
        const pages = pdfDoc.getPageCount();
        setTotalPages(pages);
        setCurrentPage(1);
        await renderPage(arrayBuffer, 1);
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
      setEditedPdfUrl(null);
      setElements({});
      setSelectedElement(null);

      try {
        const arrayBuffer = await file.arrayBuffer();
        const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
        const pages = pdfDoc.getPageCount();
        setTotalPages(pages);
        setCurrentPage(1);
        await renderPage(arrayBuffer, 1);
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

  const renderPage = async (arrayBuffer, pageNum) => {
    try {
      const pdfjsLib = await import('pdfjs-dist');
      const version = pdfjsLib.version || '4.10.38';
      pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${version}/build/pdf.worker.min.mjs`;

      const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
      const pdf = await loadingTask.promise;
      const page = await pdf.getPage(pageNum);
      const viewport = page.getViewport({ scale: 2 });

      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');
      canvas.height = viewport.height;
      canvas.width = viewport.width;

      await page.render({
        canvasContext: context,
        viewport: viewport
      }).promise;

      const imageData = canvas.toDataURL('image/png');
      setPageImage({
        dataUrl: imageData,
        width: viewport.width,
        height: viewport.height,
        pageWidth: viewport.width,
        pageHeight: viewport.height
      });
    } catch (error) {
      console.error('Error rendering page:', error);
    }
  };

  useEffect(() => {
    if (pdfFile && currentPage) {
      pdfFile.file.arrayBuffer().then(arrayBuffer => {
        renderPage(arrayBuffer, currentPage);
      });
    }
  }, [currentPage]);

  const handleMouseDown = (e) => {
    if (!pageImage || !imageRef.current) return;

    const rect = imageRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Check if clicking on an existing element
    const pageElements = elements[currentPage] || [];
    const scaleX = (imageRef.current?.clientWidth || 1) / pageImage.pageWidth;
    const scaleY = (imageRef.current?.clientHeight || 1) / pageImage.pageHeight;

    const clickedElement = pageElements.slice().reverse().find(el => {
      const elX = el.x * scaleX;
      const elY = el.y * scaleY;
      const elWidth = el.width * scaleX;
      const elHeight = el.height * scaleY;

      return x >= elX && x <= elX + elWidth && y >= elY && y <= elY + elHeight;
    });

    if (clickedElement) {
      if (tool === 'select') {
        setSelectedElement({ page: currentPage, id: clickedElement.id });
        // Start dragging the selected element
        setIsDraggingElement(true);
        const elementX = clickedElement.x * scaleX;
        const elementY = clickedElement.y * scaleY;
        setDragOffset({
          x: x - elementX,
          y: y - elementY
        });
        setIsDrawing(false);
        return;
      } else {
        // If another tool is selected and clicking on element, delete it
        deleteElement(currentPage, clickedElement.id);
        return;
      }
    }

    if (tool === 'select') {
      setSelectedElement(null);
      setIsDraggingElement(false);
      return;
    }

    setIsDrawing(true);
    setIsDraggingElement(false);
    setStartPos({ x, y });

    if (tool === 'text') {
      // Create text element immediately
      const pdfScaleX = pageImage.pageWidth / (imageRef.current?.clientWidth || 1);
      const pdfScaleY = pageImage.pageHeight / (imageRef.current?.clientHeight || 1);
      const newElement = {
        id: elementIdCounter,
        type: 'text',
        x: x * pdfScaleX,
        y: y * pdfScaleY,
        width: 200,
        height: fontSize * 1.5,
        text: '',
        fontSize: fontSize,
        color: textColor
      };
      setElementIdCounter(elementIdCounter + 1);
      const pageElements = elements[currentPage] || [];
      setElements({
        ...elements,
        [currentPage]: [...pageElements, newElement]
      });
      setSelectedElement({ page: currentPage, id: newElement.id });
      setTextInput('');
    } else {
      setCurrentElement({ x, y, width: 0, height: 0 });
    }
  };

  const handleMouseMove = (e) => {
    if (!imageRef.current) return;

    const rect = imageRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Handle dragging selected element
    if (isDraggingElement && selectedElement && dragOffset) {
      const scaleX = pageImage.pageWidth / (imageRef.current?.clientWidth || 1);
      const scaleY = pageImage.pageHeight / (imageRef.current?.clientHeight || 1);

      const newX = (x - dragOffset.x) * scaleX;
      const newY = (y - dragOffset.y) * scaleY;

      updateElement(selectedElement.page, selectedElement.id, {
        x: newX,
        y: newY
      });
      return;
    }

    // Handle drawing new elements
    if (isDrawing && startPos) {
      const width = x - startPos.x;
      const height = y - startPos.y;

      setCurrentElement({
        x: Math.min(startPos.x, x),
        y: Math.min(startPos.y, y),
        width: Math.abs(width),
        height: Math.abs(height)
      });
    }
  };

  const handleMouseUp = () => {
    // Handle finishing drag
    if (isDraggingElement) {
      setIsDraggingElement(false);
      setDragOffset(null);
      return;
    }

    // Handle finishing drawing
    if (!isDrawing || !currentElement || !pageImage) {
      setIsDrawing(false);
      setStartPos(null);
      setCurrentElement(null);
      return;
    }

    const scaleX = pageImage.pageWidth / (imageRef.current?.clientWidth || 1);
    const scaleY = pageImage.pageHeight / (imageRef.current?.clientHeight || 1);

    // Only create element if it has minimum size
    if (currentElement.width < 5 && currentElement.height < 5) {
      setIsDrawing(false);
      setStartPos(null);
      setCurrentElement(null);
      return;
    }

    let newElement;
    if (tool === 'rectangle') {
      newElement = {
        id: elementIdCounter,
        type: 'rectangle',
        x: currentElement.x * scaleX,
        y: currentElement.y * scaleY,
        width: currentElement.width * scaleX,
        height: currentElement.height * scaleY,
        color: shapeColor
      };
    } else if (tool === 'circle') {
      const size = Math.max(currentElement.width, currentElement.height);
      newElement = {
        id: elementIdCounter,
        type: 'circle',
        x: currentElement.x * scaleX,
        y: currentElement.y * scaleY,
        width: size * scaleX,
        height: size * scaleY,
        color: shapeColor
      };
    } else if (tool === 'line') {
      newElement = {
        id: elementIdCounter,
        type: 'line',
        x: currentElement.x * scaleX,
        y: currentElement.y * scaleY,
        width: currentElement.width * scaleX,
        height: currentElement.height * scaleY,
        color: shapeColor
      };
    } else if (tool === 'highlight') {
      newElement = {
        id: elementIdCounter,
        type: 'highlight',
        x: currentElement.x * scaleX,
        y: currentElement.y * scaleY,
        width: currentElement.width * scaleX,
        height: currentElement.height * scaleY,
        color: highlightColor
      };
    }

    if (newElement) {
      setElementIdCounter(elementIdCounter + 1);
      const pageElements = elements[currentPage] || [];
      setElements({
        ...elements,
        [currentPage]: [...pageElements, newElement]
      });
      setSelectedElement({ page: currentPage, id: newElement.id });
    }

    setIsDrawing(false);
    setStartPos(null);
    setCurrentElement(null);
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const imageData = event.target.result;
        // Image will be placed on click
        setTool('image');
        setTextInput(imageData); // Reuse textInput to store image data temporarily
      };
      reader.readAsDataURL(file);
    }
  };

  const handleImageClick = (e) => {
    if (tool !== 'image' || !textInput) return;

    if (!pageImage || !imageRef.current) return;

    const rect = imageRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const scaleX = pageImage.pageWidth / (imageRef.current?.clientWidth || 1);
    const scaleY = pageImage.pageHeight / (imageRef.current?.clientHeight || 1);

    // Create image element
    const img = new Image();
    img.onload = () => {
      const newElement = {
        id: elementIdCounter,
        type: 'image',
        x: x * scaleX,
        y: y * scaleY,
        width: img.width * 0.5 * scaleX,
        height: img.height * 0.5 * scaleY,
        imageData: textInput
      };
      setElementIdCounter(elementIdCounter + 1);
      const pageElements = elements[currentPage] || [];
      setElements({
        ...elements,
        [currentPage]: [...pageElements, newElement]
      });
      setSelectedElement({ page: currentPage, id: newElement.id });
      setTextInput('');
      setTool('select');
    };
    img.src = textInput;
  };

  const updateElement = (pageNum, elementId, updates) => {
    const pageElements = elements[pageNum] || [];
    const updatedElements = pageElements.map(el =>
      el.id === elementId ? { ...el, ...updates } : el
    );
    setElements({
      ...elements,
      [pageNum]: updatedElements
    });
  };

  const deleteElement = (pageNum, elementId) => {
    const pageElements = elements[pageNum] || [];
    const updatedElements = pageElements.filter(el => el.id !== elementId);
    setElements({
      ...elements,
      [pageNum]: updatedElements
    });
    if (selectedElement && selectedElement.page === pageNum && selectedElement.id === elementId) {
      setSelectedElement(null);
    }
  };

  const moveElementToFront = (pageNum, elementId) => {
    const pageElements = elements[pageNum] || [];
    const element = pageElements.find(el => el.id === elementId);
    if (!element) return;

    const otherElements = pageElements.filter(el => el.id !== elementId);
    setElements({
      ...elements,
      [pageNum]: [...otherElements, element]
    });
  };

  const moveElementToBack = (pageNum, elementId) => {
    const pageElements = elements[pageNum] || [];
    const element = pageElements.find(el => el.id === elementId);
    if (!element) return;

    const otherElements = pageElements.filter(el => el.id !== elementId);
    setElements({
      ...elements,
      [pageNum]: [element, ...otherElements]
    });
  };

  const clearAllElements = () => {
    setElements({});
    setSelectedElement(null);
  };

  const editPDF = async () => {
    if (!pdfFile) return;

    setIsProcessing(true);
    setEditedPdfUrl(null);

    try {
      const arrayBuffer = await pdfFile.file.arrayBuffer();
      const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
      const pages = pdfDoc.getPages();
      const font = await pdfDoc.embedFont(StandardFonts.Helvetica);

      // Apply elements to each page
      for (let i = 0; i < pages.length; i++) {
        const pageNum = i + 1;
        const page = pages[i];
        const { width: pageWidth, height: pageHeight } = page.getSize();
        const pageElements = elements[pageNum] || [];

        // Get viewport for coordinate conversion
        const pdfjsLib = await import('pdfjs-dist');
        const version = pdfjsLib.version || '4.10.38';
        pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${version}/build/pdf.worker.min.mjs`;
        const clonedBuffer = arrayBuffer.slice(0);
        const loadingTask = pdfjsLib.getDocument({ data: clonedBuffer });
        const pdf = await loadingTask.promise;
        const pdfPage = await pdf.getPage(pageNum);
        const viewport = pdfPage.getViewport({ scale: 2 });
        const scaleToPDF = pageWidth / viewport.width;

        for (const element of pageElements) {
          const pdfX = element.x * scaleToPDF;
          const pdfY = (viewport.height - element.y - element.height) * scaleToPDF;
          const pdfWidth = element.width * scaleToPDF;
          const pdfHeight = element.height * scaleToPDF;

          if (element.type === 'text') {
            const color = hexToRgb(element.color || '#000000');
            page.drawText(element.text || '', {
              x: pdfX,
              y: pdfY + pdfHeight,
              size: (element.fontSize || 12) * scaleToPDF,
              font: font,
              color: rgb(color.r / 255, color.g / 255, color.b / 255)
            });
          } else if (element.type === 'rectangle') {
            const color = hexToRgb(element.color || '#000000');
            page.drawRectangle({
              x: pdfX,
              y: pdfY,
              width: pdfWidth,
              height: pdfHeight,
              borderColor: rgb(color.r / 255, color.g / 255, color.b / 255),
              borderWidth: 2
            });
          } else if (element.type === 'circle') {
            const color = hexToRgb(element.color || '#000000');
            const radius = Math.min(pdfWidth, pdfHeight) / 2;
            const centerX = pdfX + pdfWidth / 2;
            const centerY = pdfY + pdfHeight / 2;
            page.drawCircle({
              x: centerX,
              y: centerY,
              size: radius,
              borderColor: rgb(color.r / 255, color.g / 255, color.b / 255),
              borderWidth: 2
            });
          } else if (element.type === 'line') {
            const color = hexToRgb(element.color || '#000000');
            page.drawLine({
              start: { x: pdfX, y: pdfY },
              end: { x: pdfX + pdfWidth, y: pdfY + pdfHeight },
              thickness: 2,
              color: rgb(color.r / 255, color.g / 255, color.b / 255)
            });
          } else if (element.type === 'highlight') {
            const color = hexToRgb(element.color || '#ffff00');
            page.drawRectangle({
              x: pdfX,
              y: pdfY,
              width: pdfWidth,
              height: pdfHeight,
              color: rgb(color.r / 255, color.g / 255, color.b / 255),
              opacity: 0.5
            });
          } else if (element.type === 'image' && element.imageData) {
            try {
              const image = await pdfDoc.embedPng(element.imageData);
              page.drawImage(image, {
                x: pdfX,
                y: pdfY,
                width: pdfWidth,
                height: pdfHeight
              });
            } catch (error) {
              console.error('Error embedding image:', error);
            }
          }
        }
      }

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      setEditedPdfUrl(url);
    } catch (error) {
      console.error('Error editing PDF:', error);
      alert('Error editing PDF. Please make sure the file is a valid PDF document.');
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
    } : { r: 0, g: 0, b: 0 };
  };

  const downloadEditedPDF = () => {
    if (editedPdfUrl && pdfFile) {
      const a = document.createElement('a');
      a.href = editedPdfUrl;
      a.download = `edited_${pdfFile.name}`;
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
    setElements({});
    setSelectedElement(null);
    setCurrentPage(1);
    setPageImage(null);
    if (editedPdfUrl) {
      URL.revokeObjectURL(editedPdfUrl);
      setEditedPdfUrl(null);
    }
  };

  const selectedElementData = selectedElement
    ? (elements[selectedElement.page] || []).find(el => el.id === selectedElement.id)
    : null;

  // Update textInput when text element is selected
  useEffect(() => {
    if (selectedElementData && selectedElementData.type === 'text') {
      setTextInput(selectedElementData.text || '');
      setFontSize(selectedElementData.fontSize || 12);
      setTextColor(selectedElementData.color || '#000000');
    } else if (selectedElementData && selectedElementData.type === 'rectangle' || selectedElementData?.type === 'circle' || selectedElementData?.type === 'line') {
      setShapeColor(selectedElementData.color || '#000000');
    } else if (selectedElementData && selectedElementData.type === 'highlight') {
      setHighlightColor(selectedElementData.color || '#ffff00');
    }
  }, [selectedElement]);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] font-sans">
      <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-6 text-white leading-tight">
          Edit PDF Online – Free PDF Editor to Modify Your PDF Documents Easily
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

              {/* Toolbar */}
              <div className="p-4 bg-[var(--bg)] border border-[var(--border)] rounded-xl">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-1 h-6 bg-[#667eea] rounded-full"></div>
                  <h3 className="text-lg font-bold text-[var(--fg)] uppercase tracking-tight">
                    Editing Toolbar
                  </h3>
                </div>
                <div className="flex flex-wrap gap-2 mb-4">
                  <button
                    onClick={() => setTool('select')}
                    className={`px-4 py-2 rounded-xl transition-colors ${tool === 'select'
                      ? 'bg-[var(--accent)] text-white'
                      : 'bg-[var(--card-bg)] border border-[var(--border)] text-[var(--fg)]'
                      }`}
                  >
                    Select
                  </button>
                  <button
                    onClick={() => setTool('text')}
                    className={`px-4 py-2 rounded-xl transition-colors ${tool === 'text'
                      ? 'bg-[var(--accent)] text-white'
                      : 'bg-[var(--card-bg)] border border-[var(--border)] text-[var(--fg)]'
                      }`}
                  >
                    Text
                  </button>
                  <button
                    onClick={() => setTool('rectangle')}
                    className={`px-4 py-2 rounded-xl transition-colors ${tool === 'rectangle'
                      ? 'bg-[var(--accent)] text-white'
                      : 'bg-[var(--card-bg)] border border-[var(--border)] text-[var(--fg)]'
                      }`}
                  >
                    Rectangle
                  </button>
                  <button
                    onClick={() => setTool('circle')}
                    className={`px-4 py-2 rounded-xl transition-colors ${tool === 'circle'
                      ? 'bg-[var(--accent)] text-white'
                      : 'bg-[var(--card-bg)] border border-[var(--border)] text-[var(--fg)]'
                      }`}
                  >
                    Circle
                  </button>
                  <button
                    onClick={() => setTool('line')}
                    className={`px-4 py-2 rounded-xl transition-colors ${tool === 'line'
                      ? 'bg-[var(--accent)] text-white'
                      : 'bg-[var(--card-bg)] border border-[var(--border)] text-[var(--fg)]'
                      }`}
                  >
                    Line
                  </button>
                  <button
                    onClick={() => setTool('highlight')}
                    className={`px-4 py-2 rounded-xl transition-colors ${tool === 'highlight'
                      ? 'bg-[var(--accent)] text-white'
                      : 'bg-[var(--card-bg)] border border-[var(--border)] text-[var(--fg)]'
                      }`}
                  >
                    Highlight
                  </button>
                  <button
                    onClick={() => imageInputRef.current?.click()}
                    className="px-4 py-2 bg-[var(--card-bg)] border border-[var(--border)] rounded-xl text-[var(--fg)] hover:bg-[var(--accent-soft)] transition-colors"
                  >
                    Image
                  </button>
                  <input
                    ref={imageInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                  <button
                    onClick={clearAllElements}
                    className="px-4 py-2 bg-[var(--error)] text-white rounded-xl hover:bg-[var(--error)]/90 transition-colors"
                  >
                    Remove all
                  </button>
                </div>

                <div className="flex items-center gap-2 text-xs text-[var(--muted)] font-bold tracking-widest uppercase mt-4">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></span>
                  Select elements to edit, move, or delete with precision.
                </div>
              </div>

              {/* Properties Panel */}
              {selectedElementData && (
                <div className="p-4 bg-[var(--bg)] border border-[var(--border)] rounded-xl">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-1 h-6 bg-[#764ba2] rounded-full"></div>
                    <h3 className="text-lg font-bold text-[var(--fg)] uppercase tracking-tight">
                      Edit Item Properties
                    </h3>
                  </div>
                  {selectedElementData.type === 'text' && (
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-[var(--fg)] mb-2">
                          Text
                        </label>
                        <input
                          type="text"
                          value={textInput}
                          onChange={(e) => {
                            setTextInput(e.target.value);
                            updateElement(selectedElement.page, selectedElement.id, { text: e.target.value });
                          }}
                          className="w-full px-4 py-2 border border-[var(--border)] rounded-xl bg-[var(--card-bg)] text-[var(--fg)]"
                          placeholder="Enter text"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-[var(--fg)] mb-2">
                          Font Size: {fontSize}
                        </label>
                        <input
                          type="range"
                          min="8"
                          max="72"
                          value={fontSize}
                          onChange={(e) => {
                            const size = parseInt(e.target.value);
                            setFontSize(size);
                            updateElement(selectedElement.page, selectedElement.id, { fontSize: size });
                          }}
                          className="w-full"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-[var(--fg)] mb-2">
                          Color
                        </label>
                        <input
                          type="color"
                          value={textColor}
                          onChange={(e) => {
                            setTextColor(e.target.value);
                            updateElement(selectedElement.page, selectedElement.id, { color: e.target.value });
                          }}
                          className="w-full h-10 rounded-xl"
                        />
                      </div>
                    </div>
                  )}
                  {(selectedElementData.type === 'rectangle' || selectedElementData.type === 'circle' || selectedElementData.type === 'line') && (
                    <div>
                      <label className="block text-sm font-medium text-[var(--fg)] mb-2">
                        Color
                      </label>
                      <input
                        type="color"
                        value={shapeColor}
                        onChange={(e) => {
                          setShapeColor(e.target.value);
                          updateElement(selectedElement.page, selectedElement.id, { color: e.target.value });
                        }}
                        className="w-full h-10 rounded-xl"
                      />
                    </div>
                  )}
                  {selectedElementData.type === 'highlight' && (
                    <div>
                      <label className="block text-sm font-medium text-[var(--fg)] mb-2">
                        Highlight Color
                      </label>
                      <input
                        type="color"
                        value={highlightColor}
                        onChange={(e) => {
                          setHighlightColor(e.target.value);
                          updateElement(selectedElement.page, selectedElement.id, { color: e.target.value });
                        }}
                        className="w-full h-10 rounded-xl"
                      />
                    </div>
                  )}
                  <div className="flex gap-2 mt-4">
                    <button
                      onClick={() => moveElementToBack(selectedElement.page, selectedElement.id)}
                      className="px-4 py-2 bg-[var(--card-bg)] border border-[var(--border)] rounded-xl text-sm text-[var(--fg)]"
                    >
                      Move to Back
                    </button>
                    <button
                      onClick={() => moveElementToFront(selectedElement.page, selectedElement.id)}
                      className="px-4 py-2 bg-[var(--card-bg)] border border-[var(--border)] rounded-xl text-sm text-[var(--fg)]"
                    >
                      Move to Front
                    </button>
                    <button
                      onClick={() => deleteElement(selectedElement.page, selectedElement.id)}
                      className="px-4 py-2 bg-[var(--error)] text-white rounded-xl text-sm"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              )}

              {/* PDF Viewer */}
              {pageImage && (
                <div className="p-4 bg-[var(--bg)] border border-[var(--border)] rounded-xl">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-4">
                      <button
                        onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                        disabled={currentPage === 1}
                        className="px-4 py-2 bg-[var(--card-bg)] border border-[var(--border)] rounded-xl text-[var(--fg)] disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Previous
                      </button>
                      <span className="text-sm text-[var(--fg)]">
                        Page {currentPage} of {totalPages}
                      </span>
                      <button
                        onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                        disabled={currentPage === totalPages}
                        className="px-4 py-2 bg-[var(--card-bg)] border border-[var(--border)] rounded-xl text-[var(--fg)] disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Next
                      </button>
                    </div>
                  </div>

                  <div
                    ref={containerRef}
                    className="relative border border-[var(--border)] rounded-xl overflow-auto bg-gray-100"
                    style={{ maxHeight: '600px' }}
                    onClick={tool === 'image' && textInput ? handleImageClick : undefined}
                  >
                    <div
                      ref={imageRef}
                      className="relative"
                      style={{ cursor: isDraggingElement ? 'move' : tool === 'select' ? 'default' : 'crosshair' }}
                      onMouseDown={handleMouseDown}
                      onMouseMove={handleMouseMove}
                      onMouseUp={handleMouseUp}
                      onMouseLeave={handleMouseUp}
                    >
                      <img
                        src={pageImage.dataUrl}
                        alt={`Page ${currentPage}`}
                        className="block"
                        style={{ maxWidth: '100%', height: 'auto' }}
                        draggable={false}
                      />

                      {/* Draw elements */}
                      {(elements[currentPage] || []).map((element) => {
                        const scaleX = (imageRef.current?.clientWidth || 1) / pageImage.pageWidth;
                        const scaleY = (imageRef.current?.clientHeight || 1) / pageImage.pageHeight;
                        const isSelected = selectedElement && selectedElement.page === currentPage && selectedElement.id === element.id;

                        if (element.type === 'text') {
                          return (
                            <div
                              key={element.id}
                              className={`absolute ${isSelected ? 'ring-2 ring-blue-500' : ''}`}
                              style={{
                                left: `${element.x * scaleX}px`,
                                top: `${element.y * scaleY}px`,
                                width: `${element.width * scaleX}px`,
                                height: `${element.height * scaleY}px`,
                                color: element.color,
                                fontSize: `${(element.fontSize || 12) * scaleX}px`,
                                fontFamily: 'Arial, sans-serif'
                              }}
                            >
                              {element.text || 'Text'}
                            </div>
                          );
                        } else if (element.type === 'rectangle') {
                          return (
                            <div
                              key={element.id}
                              className={`absolute border-2 ${isSelected ? 'ring-2 ring-blue-500' : ''}`}
                              style={{
                                left: `${element.x * scaleX}px`,
                                top: `${element.y * scaleY}px`,
                                width: `${element.width * scaleX}px`,
                                height: `${element.height * scaleY}px`,
                                borderColor: element.color,
                                backgroundColor: 'transparent'
                              }}
                            />
                          );
                        } else if (element.type === 'circle') {
                          return (
                            <div
                              key={element.id}
                              className={`absolute border-2 rounded-full ${isSelected ? 'ring-2 ring-blue-500' : ''}`}
                              style={{
                                left: `${element.x * scaleX}px`,
                                top: `${element.y * scaleY}px`,
                                width: `${element.width * scaleX}px`,
                                height: `${element.height * scaleY}px`,
                                borderColor: element.color,
                                backgroundColor: 'transparent'
                              }}
                            />
                          );
                        } else if (element.type === 'line') {
                          const angle = Math.atan2(element.height, element.width) * 180 / Math.PI;
                          const length = Math.sqrt(element.width * element.width + element.height * element.height);
                          return (
                            <div
                              key={element.id}
                              className={`absolute ${isSelected ? 'ring-2 ring-blue-500' : ''}`}
                              style={{
                                left: `${element.x * scaleX}px`,
                                top: `${element.y * scaleY}px`,
                                width: `${length * scaleX}px`,
                                height: '2px',
                                backgroundColor: element.color,
                                transform: `rotate(${angle}deg)`,
                                transformOrigin: '0 0'
                              }}
                            />
                          );
                        } else if (element.type === 'highlight') {
                          return (
                            <div
                              key={element.id}
                              className={`absolute ${isSelected ? 'ring-2 ring-blue-500' : ''}`}
                              style={{
                                left: `${element.x * scaleX}px`,
                                top: `${element.y * scaleY}px`,
                                width: `${element.width * scaleX}px`,
                                height: `${element.height * scaleY}px`,
                                backgroundColor: element.color,
                                opacity: 0.5
                              }}
                            />
                          );
                        } else if (element.type === 'image') {
                          return (
                            <img
                              key={element.id}
                              src={element.imageData}
                              alt=""
                              className={`absolute ${isSelected ? 'ring-2 ring-blue-500' : ''}`}
                              style={{
                                left: `${element.x * scaleX}px`,
                                top: `${element.y * scaleY}px`,
                                width: `${element.width * scaleX}px`,
                                height: `${element.height * scaleY}px`,
                                objectFit: 'contain'
                              }}
                            />
                          );
                        }
                        return null;
                      })}

                      {/* Draw current element being created */}
                      {currentElement && (
                        <div
                          className="absolute border-2 border-blue-500"
                          style={{
                            left: `${currentElement.x}px`,
                            top: `${currentElement.y}px`,
                            width: `${currentElement.width}px`,
                            height: `${currentElement.height}px`,
                            borderColor: tool === 'highlight' ? highlightColor : shapeColor,
                            backgroundColor: tool === 'highlight' ? highlightColor : 'transparent',
                            opacity: tool === 'highlight' ? 0.5 : 1
                          }}
                        />
                      )}
                    </div>
                  </div>

                  <p className="text-xs text-[var(--muted)] mt-2 text-center">
                    {tool === 'select' ? 'Select text to edit, move, or delete the existing content.' : `Click and drag to add ${tool}.`}
                  </p>
                </div>
              )}

              {/* Edit Button */}
              <div className="flex justify-center flex-col items-center gap-4 pt-8">
                <button
                  onClick={editPDF}
                  disabled={isProcessing}
                  className="px-12 py-5 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-2xl font-extrabold text-xl cursor-pointer transition-all hover:-translate-y-1 hover:shadow-2xl hover:shadow-[#667eea]/40 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
                >
                  {isProcessing ? 'PROCESSING PDF...' : 'APPLY EDITS & DOWNLOAD'}
                </button>
                <div className="flex items-center gap-2 text-xs text-[var(--muted)] font-bold tracking-widest uppercase">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></span>
                  Professional Redaction Quality
                </div>
              </div>

              {/* Results */}
              {editedPdfUrl && (
                <div className="p-8 bg-green-500/10 border border-green-500/30 rounded-3xl shadow-lg">
                  <div className="text-center mb-6">
                    <div className="w-16 h-16 bg-green-500 text-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg shadow-green-500/40">
                      <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <h3 className="text-2xl font-extrabold text-[var(--fg)] mb-2">
                      PDF Edited Successfully!
                    </h3>
                    <p className="text-[var(--muted)] font-medium mb-4">
                      Your document has been updated with all your annotations and elements.
                    </p>
                  </div>
                  <div className="flex justify-center">
                    <button
                      onClick={downloadEditedPDF}
                      className="px-10 py-4 bg-green-500 text-white rounded-2xl font-extrabold text-lg cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-xl hover:bg-green-600"
                    >
                      DOWNLOAD EDITED PDF
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className='mt-12'>
          {/* Related Tools */}
          <RelatedTools currentToolHref="/edit-pdf" />
        </div>

        {/* Content Sections */}
        <div className="mt-16 space-y-16">
          {/* Main Description */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-10 shadow-lg">
            <p className="text-[var(--fg)] text-lg sm:text-xl leading-relaxed mb-4">
              PDF files are usually read-only, making it difficult to make changes. Edit PDF online is a free and powerful PDF editor that allows you to modify text, images, and other content in your documents instantly.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed opacity-80 mb-4">
              Whether you need to correct typos, update information, or add new content, this PDF edit tool provides a simple and efficient solution without requiring any software installation.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed opacity-80">
              If you are searching for a fast and reliable way to edit PDF online free, this online PDF editor makes the process smooth and hassle-free.
            </p>
          </section>
          {/* What Is + Benefits */}
          <div className="space-y-16">
            <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-8 shadow-lg">
              <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6">What Is Edit PDF Online?</h2>
              <p className="text-[var(--fg)] text-base opacity-80 leading-relaxed mb-6 font-medium">
                Edit PDF is a professional online PDF editor that allows you to make changes directly inside your PDF document without converting it to another format. This PDF editor online solution helps users update files quickly while maintaining the original formatting and layout.
              </p>
              <h4 className="text-[var(--fg)] text-base font-bold mb-6 italic text-[#764ba2]">With this edit PDF document tool, you can:</h4>
              <ul className="space-y-4">
                {[
                  'Edit PDF text online and correct mistakes',
                  'Add new text anywhere in the document',
                  'Insert or replace images',
                  'Highlight and annotate important content',
                  'Rearrange or reorder PDF pages'
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-[var(--fg)] group">
                    <span className="flex items-center justify-center w-6 h-6 rounded-full bg-[#667eea] text-white text-[12px] shrink-0 mt-0.5 shadow-md group-hover:scale-110 transition-transform">✓</span>
                    <span className="text-sm sm:text-base opacity-95 font-bold">{item}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-8 text-[var(--muted)] text-sm font-black uppercase tracking-widest opacity-60">
                This PDF editor gives you complete flexibility to manage and update documents easily.
              </p>
            </section>

            <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-8 shadow-lg">
              <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-6 text-[#764ba2]">Why Use an Online PDF Editor?</h2>
              <p className="text-[var(--fg)] text-base opacity-80 leading-relaxed mb-6 font-medium">
                PDF documents are widely used for business, education, and official purposes. However, editing them manually often requires expensive desktop software. Using an edit PDF free tool online offers a faster and more convenient alternative.
              </p>
              <h4 className="text-[var(--fg)] text-base font-bold mb-6 italic text-[#667eea]">Benefits of using this PDF edit tool include:</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  'Save time on document modifications',
                  'Edit PDF text online without conversion',
                  'Add images, logos, or additional content',
                  'Highlight or annotate important sections',
                  'Maintain a professional layout and formatting'
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3 text-[var(--fg)] p-4 bg-[var(--bg)] border border-[var(--border)] rounded-xl border-l-4 border-l-[#764ba2] hover:bg-[var(--accent-soft)] transition-all">
                    <span className="text-green-500 font-extrabold text-sm">✓</span>
                    <span className="text-[10px] font-black uppercase tracking-widest opacity-80 leading-tight">{item}</span>
                  </div>
                ))}
              </div>
              <p className="mt-8 text-[var(--muted)] text-sm italic font-black text-center opacity-70">This online PDF editor simplifies document management and improves productivity.</p>
            </section>
          </div>

          {/* How to Edit Section */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-3xl p-8 sm:p-12 shadow-xl px-4 sm:px-16 overflow-hidden relative">
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#667eea] opacity-5 rounded-bl-full"></div>
            <h2 className="text-3xl sm:text-4xl font-black text-[var(--fg)] mb-6 text-center uppercase tracking-tighter text-[#764ba2]">How to Edit PDF Online Free?</h2>
            <p className="text-center text-[var(--fg)] text-lg opacity-80 mb-10 max-w-3xl mx-auto font-medium leading-relaxed">
              Using this PDF editor online is simple and user-friendly. Follow these steps to edit your PDF document:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 relative z-10">
              {[
                { step: '1', title: 'Upload', desc: 'Upload your PDF file' },
                { step: '2', title: 'Select', desc: 'Select the text or image you want to edit' },
                { step: '3', title: 'Edit', desc: 'Make necessary changes using the edit PDF tool' },
                { step: '4', title: 'Annotate', desc: 'Add annotations, highlights, or new elements' },
                { step: '5', title: 'Download', desc: 'Download the edited file instantly' }
              ].map((s, i) => (
                <div key={i} className="relative group text-center">
                  <div className="w-14 h-14 bg-gradient-to-br from-[#667eea] to-[#764ba2] text-white rounded-2xl flex items-center justify-center text-2xl font-black mx-auto mb-4 transform transition-transform group-hover:scale-110 group-hover:rotate-6 shadow-lg shadow-[#667eea]/20">
                    {s.step}
                  </div>
                  <h3 className="font-extrabold text-[var(--fg)] mb-2 text-lg tracking-tight leading-none uppercase">{s.title}</h3>
                  <p className="text-[var(--fg)] text-xs opacity-75 leading-relaxed font-bold">{s.desc}</p>
                </div>
              ))}
            </div>
            <p className="text-center mt-10 text-[var(--fg)] text-base opacity-90 font-bold max-w-2xl mx-auto">
              The tool processes files quickly while preserving formatting and overall structure.
            </p>

          </section>
          {/* Key Features Grid */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-10 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[var(--fg)] mb-10 tracking-tight uppercase">Key Features of the Edit PDF Tool</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[
                { title: 'Edit PDF Text Online', desc: 'Modify, delete, or add new text directly inside your PDF document with ease.' },
                { title: 'Add or Replace Images', desc: 'Insert new images or replace existing visuals without affecting layout quality.' },
                { title: 'Highlight and Annotate', desc: 'Use highlighting and commenting features to mark important content clearly.' },
                { title: 'Rearrange Pages', desc: 'Reorder pages within your PDF to improve document flow and organization.' },
                { title: 'User-Friendly Interface', desc: 'The drag-and-drop interface makes this PDF editor intuitive and easy to use for everyone.' }
              ].map((f, i) => (
                <div key={i} className="p-8 bg-[var(--bg)] border border-[var(--border)] rounded-3xl hover:border-[#667eea] transition-all group relative overflow-hidden border-b-4 hover:border-b-[#667eea]">
                  <div className="text-6xl font-black text-[#667eea] opacity-5 absolute -top-2 -right-2 group-hover:opacity-10 transition-opacity">0{i + 1}</div>
                  <h3 className="font-black mb-4 text-xl group-hover:text-[#667eea] transition-colors tracking-tight leading-none uppercase">{f.title}</h3>
                  <p className="text-sm opacity-80 leading-relaxed font-bold">{f.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Who Can Benefit */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-10 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-black text-[var(--fg)] mb-8 tracking-tighter uppercase">Who Can Benefit from This PDF Editor?</h2>
            <p className="text-[var(--fg)] text-base leading-relaxed mb-8 opacity-80 font-bold max-w-2xl">
              This edit PDF online tool is ideal for professionals and individuals across all sectors:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { label: 'Students', desc: 'Updating assignments and notes' },
                { label: 'Professionals', desc: 'Editing reports and presentations' },
                { label: 'Businesses', desc: 'Modifying contracts and proposals' },
                { label: 'Designers', desc: 'Updating brochures and eBooks' },
                { label: 'Universal', desc: 'Anyone needing to edit PDF documents quickly' }
              ].map((item, i) => (
                <div key={i} className="flex flex-col gap-2 p-6 bg-[var(--bg)] border border-[var(--border)] rounded-2xl text-[var(--fg)] hover:-translate-y-1 transition-all border-l-4 border-l-[#764ba2]">
                  <span className="text-xs font-black uppercase text-[#764ba2] tracking-widest">{item.label}</span>
                  <span className="text-sm font-bold opacity-90">{item.desc}</span>
                </div>
              ))}
            </div>
            <p className="mt-8 text-[var(--muted)] text-sm font-black italic text-center uppercase tracking-widest opacity-60">It ensures your documents remain accurate, professional, and ready to share.</p>
          </section>

          {/* Edit PDF vs Manual */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-10 shadow-lg overflow-hidden">
            <h2 className="text-2xl sm:text-3xl font-black text-[var(--fg)] mb-8 tracking-tighter uppercase">Edit PDF Online vs Manual Editing</h2>
            <p className="text-[var(--fg)] text-base leading-relaxed mb-10 opacity-80 font-bold max-w-3xl">
              Manual editing often requires paid software and technical knowledge. An online PDF editor provides a quicker and more efficient alternative.
            </p>
            <div className="overflow-x-auto rounded-3xl border border-[var(--border)] shadow-xl">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[var(--bg)]">
                    <th className="py-6 px-8 font-black text-[var(--fg)] border-b border-[var(--border)] uppercase tracking-widest text-xs opacity-50">Manual Editing (Slow)</th>
                    <th className="py-6 px-8 font-black text-[#667eea] border-b border-[var(--border)] uppercase tracking-widest text-xs tracking-tighter">Edit PDF Free Online (Fast)</th>
                  </tr>
                </thead>
                <tbody className="text-[var(--fg)]">
                  {[
                    ['Installing complex PDF software', 'No installation required'],
                    ['Time-consuming processes', 'Fast and simple editing'],
                    ['Risk of formatting errors', 'Preserved layout and formatting'],
                    ['File conversion issues', 'Easy drag-and-drop functionality']
                  ].map((row, i) => (
                    <tr key={i} className="border-b border-[var(--border)] hover:bg-[var(--accent-soft)] transition-all group">
                      <td className="py-5 px-8 opacity-60 text-sm font-bold italic uppercase tracking-tight group-hover:opacity-100 transition-opacity">{row[0]}</td>
                      <td className="py-5 px-8 font-black text-sm text-[#764ba2]">{row[1]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <div className=" gap-12">
            {/* Common Use Cases */}
            <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-10 shadow-lg">
              <h2 className="text-2xl sm:text-3xl font-black text-[var(--fg)] mb-8 tracking-tight">Common Use Cases for Editing PDF Documents</h2>
              <p className="text-[var(--fg)] text-sm font-bold opacity-70 mb-8 uppercase tracking-widest">You can use this PDF edit tool for various tasks, including:</p>
              <div className="space-y-4">
                {[
                  'Correcting typos in official reports',
                  'Updating scanned documents with OCR',
                  'Adding logos or branding elements',
                  'Highlighting important sections',
                  'Rearranging pages for presentations'
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-4 p-4 bg-[var(--bg)] border border-[var(--border)] rounded-2xl text-[var(--fg)] group hover:bg-[var(--accent-soft)] transition-all">
                    <span className="w-8 h-8 rounded-xl bg-[#667eea]/10 text-[#667eea] flex items-center justify-center font-black text-sm shadow-inner group-hover:scale-110 transition-transform">{i + 1}</span>
                    <span className="text-sm font-black opacity-90">{item}</span>
                  </div>
                ))}
              </div>
              <p className="mt-8 text-[var(--muted)] text-base font-bold text-center opacity-80">
                This online PDF editor ensures your content remains clear, accurate, and professional.
              </p>
            </section>

            {/* Benefits of Using Edit PDF Online Free */}
            <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl p-6 sm:p-10 shadow-lg relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#764ba2] opacity-5 rounded-bl-full"></div>
              <h2 className="text-2xl sm:text-3xl font-black text-[var(--fg)] mb-8 tracking-tight">Benefits of Using Edit PDF Online Free</h2>
              <div className="grid grid-cols-1 gap-4">
                {[
                  'Saves time and effort',
                  'Completely free to use',
                  'Works on any device',
                  'No software installation required',
                  'Maintains document quality',
                  'Allows instant downloads'
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-4 p-5 bg-[var(--bg)] border border-[var(--border)] rounded-2xl group hover:border-[#764ba2] transition-colors">
                    <div className="w-10 h-10 bg-[#764ba2] text-white rounded-xl flex items-center justify-center shrink-0 shadow-lg shadow-[#764ba2]/20 font-black">✓</div>
                    <div>
                      <p className="text-lg font-bold text-[var(--fg)] opacity-95">{item}</p>
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-8 text-[var(--muted)] text-base font-bold text-center opacity-80">You can edit PDF documents anytime and anywhere with full convenience.</p>
            </section>
          </div>

          {/* FAQs Section */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-3xl p-8 sm:p-12 shadow-xl px-4 sm:px-16 bg-gradient-to-br from-[var(--card-bg)] to-[var(--bg)]">
            <h2 className="text-3xl sm:text-4xl font-black text-[var(--fg)] mb-12 text-center uppercase tracking-tighter text-[#667eea]">Frequently Asked Questions (FAQs)</h2>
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
            <h2 className="text-4xl font-black text-[var(--fg)] mb-6 uppercase tracking-tighter">Ready to Perfect Your PDF?</h2>
            <p className="text-[var(--fg)] text-lg opacity-90 leading-relaxed max-w-[900px] mx-auto font-bold mb-10">
              Edit PDF online is a fast, reliable, and easy-to-use PDF editor that allows you to modify text, images, and pages without installing any software. Whether you need to edit PDF text online, update documents, or rearrange pages, this online PDF editor ensures your files remain professional, accurate, and ready to share.
            </p>
            <button
              onClick={() => {
                window.scrollTo({ top: 0, behavior: 'smooth' });
                if (!pdfFile) fileInputRef.current?.click();
              }}
              className="px-12 py-5 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-2xl font-black text-2xl hover:-translate-y-1 hover:shadow-2xl transition-all uppercase tracking-[0.2em]"
            >
              Start Editing Now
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

export default EditPDF;
