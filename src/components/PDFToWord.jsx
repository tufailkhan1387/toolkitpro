import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, AlignmentType, HeadingLevel, ShadingType } from 'docx';
import RelatedTools from './RelatedTools';
import { useToolFaqs } from '../hooks/useToolFaqs';

// Shown unless the FAQs are edited in the admin panel (Admin → FAQs).
const DEFAULT_FAQS = [
  { q: 'Can I edit the Word file after conversion?', a: 'Yes, once you convert PDF to Word, the downloaded file is fully editable in Microsoft Word or any compatible software.' },
  { q: 'Does the tool maintain the original formatting?', a: 'Yes, our PDF to DOCX technology is designed to preserve layout, fonts, and document structure as accurately as possible.' },
  { q: 'Is this PDF to Word converter really free?', a: 'Absolutely. This is a completely free PDF to Word converter online tool with no hidden charges or subscriptions.' },
  { q: 'Can I convert large PDF documents?', a: 'Yes, you can upload and convert large PDF documents easily and download the editable Word file instantly.' }
];

const PDFToWord = () => {
  const faqs = useToolFaqs('/pdf-to-word', DEFAULT_FAQS);
  const [pdfFile, setPdfFile] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [useOCR, setUseOCR] = useState(false);
  const [hasScannedPages, setHasScannedPages] = useState(false);
  const [convertedDocUrl, setConvertedDocUrl] = useState(null);
  const fileInputRef = useRef(null);
  const dropZoneRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    // Set meta tags
    document.title = 'PDF to Word Online – Convert PDFs to DOCX';
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 'PDF to Word online made it easy. Convert your PDF into an editable Word file in seconds. No signup, fast, and simple.');
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = 'PDF to Word online made it easy. Convert your PDF into an editable Word file in seconds. No signup, fast, and simple.';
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
      setConvertedDocUrl(null);
      setHasScannedPages(false);

      // Check if PDF has extractable text
      try {
        await checkPDFForText(file);
      } catch (error) {
        console.error('Error checking PDF:', error);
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
      setConvertedDocUrl(null);
      setHasScannedPages(false);

      try {
        await checkPDFForText(file);
      } catch (error) {
        console.error('Error checking PDF:', error);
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

  // Check if PDF has extractable text
  const checkPDFForText = async (file) => {
    try {
      const pdfjsLib = await import('pdfjs-dist');
      const version = pdfjsLib.version || '5.4.530';
      pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${version}/build/pdf.worker.min.mjs`;

      const arrayBuffer = await file.arrayBuffer();
      const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer, useSystemFonts: true });
      const pdf = await loadingTask.promise;

      // Check first page for text content
      if (pdf.numPages > 0) {
        const firstPage = await pdf.getPage(1);
        const textContent = await firstPage.getTextContent();
        const hasText = textContent.items.some(item => item.str && item.str.trim().length > 0);

        // If no text found, it's likely a scanned PDF
        setHasScannedPages(!hasText);
      }
    } catch (error) {
      console.error('Error checking PDF for text:', error);
      // Assume it might be scanned if we can't check
      setHasScannedPages(true);
    }
  };

  // Convert PDF color to hex
  const rgbToHex = (r, g, b) => {
    const toHex = (n) => {
      const hex = Math.round(n * 255).toString(16);
      return hex.length === 1 ? '0' + hex : hex;
    };
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  };

  // Extract formatting from PDF text item
  const extractFormatting = (item) => {
    const formatting = {
      fontSize: 22, // default (11pt = 22 half-points)
      bold: false,
      italics: false,
      color: undefined,
      fontName: undefined,
    };

    // Extract font size - try multiple methods
    if (item.height) {
      // item.height is typically in points, convert to half-points
      formatting.fontSize = Math.max(10, Math.round(item.height * 2));
    } else if (item.transform && item.transform.length >= 4) {
      // Estimate from transform matrix [a, b, c, d, e, f]
      // The scale is typically sqrt(a^2 + b^2) or sqrt(c^2 + d^2)
      const scaleX = Math.sqrt(item.transform[0] * item.transform[0] + item.transform[1] * item.transform[1]);
      const scaleY = Math.sqrt(item.transform[2] * item.transform[2] + item.transform[3] * item.transform[3]);
      const avgScale = (scaleX + scaleY) / 2;
      if (avgScale > 0) {
        // Typical PDF font size is around 12pt, so scale accordingly
        formatting.fontSize = Math.max(10, Math.round(avgScale * 12 * 2));
      }
    } else if (item.width && item.str) {
      // Estimate from character width
      const charWidth = item.width / item.str.length;
      if (charWidth > 0) {
        // Rough estimate: 12pt font ≈ 0.12 units per character
        const estimatedSize = (charWidth / 0.12) * 2;
        formatting.fontSize = Math.max(10, Math.min(72, Math.round(estimatedSize)));
      }
    }

    // Extract font name and detect bold/italic
    if (item.fontName) {
      formatting.fontName = item.fontName;
      const fontLower = item.fontName.toLowerCase();
      formatting.bold = fontLower.includes('bold') ||
        fontLower.includes('black') ||
        fontLower.includes('heavy') ||
        fontLower.includes('semibold');
      formatting.italics = fontLower.includes('italic') ||
        fontLower.includes('oblique') ||
        fontLower.includes('ital');
    }

    // Extract color
    if (item.color) {
      if (Array.isArray(item.color) && item.color.length >= 3) {
        formatting.color = rgbToHex(item.color[0], item.color[1], item.color[2]);
      } else if (typeof item.color === 'string') {
        formatting.color = item.color;
      }
    }

    return formatting;
  };

  // Detect text alignment based on X position
  const detectAlignment = (x, pageWidth = 612) => {
    const leftMargin = 72; // 1 inch
    const rightMargin = pageWidth - 72;
    const centerThreshold = pageWidth / 2;

    if (x < leftMargin + 20) {
      return AlignmentType.LEFT;
    } else if (x > rightMargin - 20) {
      return AlignmentType.RIGHT;
    } else if (Math.abs(x - centerThreshold) < 50) {
      return AlignmentType.CENTER;
    }
    return AlignmentType.LEFT;
  };

  // Detect if text is a heading based on formatting
  const isHeading = (formatting, text) => {
    // Large font size (typically > 16pt)
    if (formatting.fontSize > 32) return true;
    // Bold and short text
    if (formatting.bold && text.length < 50) return true;
    // All caps short text
    if (text === text.toUpperCase() && text.length < 50 && text.length > 3) return true;
    return false;
  };

  // Process page content to detect tables and create appropriate Word elements
  const processPageContent = (items, pageWidth = 612) => {
    const elements = [];

    if (!items || items.length === 0) return elements;

    // Group items by Y position (rows) - with adaptive tolerance
    const rows = [];

    items.forEach(item => {
      if (!item || !item.str || !item.str.trim()) return;

      const transform = item.transform || [1, 0, 0, 1, 0, 0];
      const x = transform[4] || 0;
      const y = transform[5] || 0;
      const text = item.str.trim();
      const formatting = extractFormatting(item);

      // Adaptive tolerance based on font size (larger fonts can have more Y variation)
      const baseTolerance = 3;
      const fontSizeTolerance = (formatting.fontSize || 22) / 4; // Allow more tolerance for larger fonts
      const yTolerance = Math.max(baseTolerance, fontSizeTolerance);

      // Find existing row with similar Y position
      let foundRow = false;
      for (const row of rows) {
        // Use the row's average Y or first item's Y
        const rowY = row.avgY !== undefined ? row.avgY : row.y;
        if (Math.abs(rowY - y) <= yTolerance) {
          row.items.push({ x, y, text, item, formatting });
          // Update average Y for the row
          const totalY = row.items.reduce((sum, i) => sum + i.y, 0);
          row.avgY = totalY / row.items.length;
          foundRow = true;
          break;
        }
      }

      // Create new row if not found
      if (!foundRow) {
        rows.push({ y, avgY: y, items: [{ x, y, text, item, formatting }] });
      }
    });

    // Sort rows by Y position (top to bottom - PDF Y is bottom-up, so reverse)
    rows.sort((a, b) => b.y - a.y);

    // Strict table detection: Only create table if there's a clear table structure
    // Criteria:
    // 1. At least 3 rows (to avoid false positives)
    // 2. At least 70% of rows have multiple items (columns)
    // 3. Clear column alignment across rows
    const rowsWithMultipleItems = rows.filter(row => row.items.length > 1).length;
    const tableThreshold = Math.ceil(rows.length * 0.7); // 70% threshold
    const hasTableStructure = rows.length >= 3 && rowsWithMultipleItems >= tableThreshold;

    // If it's a table, try to detect column structure
    if (hasTableStructure) {
      // Find common X positions (columns) across rows
      // Use a more sophisticated approach: cluster X positions
      const xClusters = [];
      const clusterTolerance = 20; // pixels tolerance for same column

      rows.forEach(row => {
        row.items.forEach(item => {
          // Find existing cluster or create new one
          let foundCluster = false;
          for (const cluster of xClusters) {
            const avgX = cluster.items.reduce((sum, i) => sum + i.x, 0) / cluster.items.length;
            if (Math.abs(item.x - avgX) <= clusterTolerance) {
              cluster.items.push(item);
              foundCluster = true;
              break;
            }
          }

          if (!foundCluster) {
            xClusters.push({ x: item.x, items: [item] });
          }
        });
      });

      // Calculate average X for each cluster and sort
      const columnPositions = xClusters
        .map(cluster => ({
          x: cluster.items.reduce((sum, i) => sum + i.x, 0) / cluster.items.length,
          count: cluster.items.length
        }))
        .sort((a, b) => a.x - b.x);

      // Filter columns that appear in multiple rows
      // Require columns to appear in at least 30% of rows to be considered valid
      const minRowCount = Math.max(2, Math.ceil(rows.length * 0.3));
      const validColumns = columnPositions.filter(col => col.count >= minRowCount);

      // Additional validation: Check column consistency and spacing
      // Ensure columns are reasonably spaced apart (not overlapping)
      let hasGoodColumnSpacing = true;
      if (validColumns.length >= 2) {
        for (let i = 0; i < validColumns.length - 1; i++) {
          const colSpacing = validColumns[i + 1].x - validColumns[i].x;
          // Columns should be at least 30 pixels apart (roughly 0.5 inch)
          if (colSpacing < 30) {
            hasGoodColumnSpacing = false;
            break;
          }
        }
      }

      // Calculate how many rows actually have items aligned to these columns
      let rowsWithColumnAlignment = 0;
      rows.forEach(row => {
        if (row.items.length > 1) {
          // Check if at least 2 items in this row align with valid columns
          let alignedItems = 0;
          row.items.forEach(item => {
            validColumns.forEach(col => {
              if (Math.abs(item.x - col.x) <= clusterTolerance) {
                alignedItems++;
              }
            });
          });
          if (alignedItems >= 2) {
            rowsWithColumnAlignment++;
          }
        }
      });

      // Only create table if:
      // 1. At least 2 valid columns
      // 2. Columns are reasonably spaced apart
      // 3. At least 50% of multi-column rows align with the column structure
      const alignmentThreshold = Math.ceil(rowsWithMultipleItems * 0.5);
      const hasConsistentColumns = validColumns.length >= 2 &&
        hasGoodColumnSpacing &&
        rowsWithColumnAlignment >= alignmentThreshold;

      if (hasConsistentColumns) {
        // Create table
        const tableRows = rows.map(row => {
          // Sort items in row by X position
          row.items.sort((a, b) => a.x - b.x);

          // Create cells for each column position
          const cells = [];
          const cellTexts = []; // Track cell texts separately
          const cellRunsArray = []; // Track cell runs for each column
          const usedItems = new Set(); // Track which items have been assigned

          for (let colIndex = 0; colIndex < validColumns.length; colIndex++) {
            const colX = validColumns[colIndex].x;

            // Find items that belong to this column (within tolerance) and haven't been used
            const cellItems = row.items.filter(item => {
              if (usedItems.has(item)) return false;
              const distance = Math.abs(item.x - colX);
              return distance <= clusterTolerance;
            });

            // Mark items as used
            cellItems.forEach(item => usedItems.add(item));

            // Combine cell items with formatting
            const cellRuns = cellItems.map((item, idx) => {
              const format = item.formatting || {};
              return new TextRun({
                text: item.text + (idx < cellItems.length - 1 ? ' ' : ''),
                size: format.fontSize || 22,
                bold: format.bold || false,
                italics: format.italics || false,
                color: format.color || undefined,
              });
            });

            const cellText = cellItems.map(item => item.text).join(' ').trim();
            cellTexts.push(cellText);
            cellRunsArray.push(cellRuns);

            cells.push(
              new TableCell({
                children: [
                  new Paragraph({
                    children: cellRuns.length > 0 ? cellRuns : [
                      new TextRun({
                        text: cellText || ' ',
                        size: 22,
                      }),
                    ],
                  }),
                ],
                width: { size: 100 / validColumns.length, type: WidthType.PERCENTAGE },
              })
            );
          }

          // Add any remaining items that weren't assigned to columns
          const remainingItems = row.items.filter(item => !usedItems.has(item));
          if (remainingItems.length > 0 && cells.length > 0) {
            // Add to the last cell by recreating it with combined text
            const lastCellIndex = cells.length - 1;
            const lastCellRuns = cellRunsArray[lastCellIndex] || [];

            // Create runs for remaining items with formatting
            const remainingRuns = remainingItems.map((item, idx) => {
              const format = item.formatting || {};
              return new TextRun({
                text: item.text + (idx < remainingItems.length - 1 ? ' ' : ''),
                size: format.fontSize || 22,
                bold: format.bold || false,
                italics: format.italics || false,
                color: format.color || undefined,
              });
            });

            cells[lastCellIndex] = new TableCell({
              children: [
                new Paragraph({
                  children: [...lastCellRuns, ...remainingRuns],
                }),
              ],
              width: { size: 100 / validColumns.length, type: WidthType.PERCENTAGE },
            });
          }

          // If no cells created, create one with all row text
          if (cells.length === 0) {
            const rowText = row.items.map(item => item.text).join(' ').trim();
            cells.push(
              new TableCell({
                children: [
                  new Paragraph({
                    children: [
                      new TextRun({
                        text: rowText,
                        size: 22,
                      }),
                    ],
                  }),
                ],
                width: { size: 100, type: WidthType.PERCENTAGE },
              })
            );
          }

          return new TableRow({
            children: cells,
          });
        });

        // Create table
        elements.push(
          new Table({
            rows: tableRows,
            width: { size: 100, type: WidthType.PERCENTAGE },
          })
        );

        return elements;
      }
    }

    // Not a table - create paragraphs with formatting
    rows.forEach((row, rowIndex) => {
      // Sort items by X position
      row.items.sort((a, b) => a.x - b.x);

      if (row.items.length === 0) return;

      // Create text runs with formatting
      const runs = [];
      let lastX = -1;

      row.items.forEach((item, index) => {
        const format = item.formatting || {};

        // Add space if there's a gap between items
        if (lastX > 0 && item.x - lastX > 20) {
          runs.push(new TextRun({ text: ' ', size: format.fontSize || 22 }));
        }

        runs.push(
          new TextRun({
            text: item.text + (index < row.items.length - 1 ? ' ' : ''),
            size: format.fontSize || 22,
            bold: format.bold || false,
            italics: format.italics || false,
            color: format.color || undefined,
          })
        );

        lastX = item.x + (item.item.width || 0);
      });

      if (runs.length === 0) return;

      // Detect alignment from first item's X position
      const firstItem = row.items[0];
      const alignment = detectAlignment(firstItem.x, pageWidth);

      // Detect if this is a heading
      const firstFormat = firstItem.formatting || {};
      const rowText = row.items.map(item => item.text).join(' ').trim();
      const isHeadingRow = isHeading(firstFormat, rowText);

      // Detect bullet points (starts with bullet, dash, or number)
      const hasBullet = /^[•\-\*\d+\.]\s/.test(rowText);

      // Calculate spacing based on Y position difference with next row
      let spacingAfter = 120; // default spacing
      if (rowIndex < rows.length - 1) {
        const nextRow = rows[rowIndex + 1];
        const yDiff = Math.abs(row.y - nextRow.y);
        // If there's a large gap, add more spacing (likely a section break)
        if (yDiff > 30) {
          spacingAfter = 240; // Double spacing for section breaks
        } else if (yDiff > 15) {
          spacingAfter = 180; // Medium spacing
        }
      } else {
        spacingAfter = 0; // No spacing after last row
      }

      // Create paragraph with appropriate formatting
      const paragraphOptions = {
        children: runs,
        alignment: alignment,
        spacing: {
          after: spacingAfter,
          before: rowIndex === 0 ? 0 : (rowIndex > 0 && Math.abs(rows[rowIndex - 1].y - row.y) > 30 ? 120 : 0),
        },
      };

      // Add heading level if it's a heading
      if (isHeadingRow && firstFormat.fontSize > 32) {
        paragraphOptions.heading = firstFormat.fontSize > 40 ? HeadingLevel.HEADING_1 : HeadingLevel.HEADING_2;
        // Increase spacing after headings
        paragraphOptions.spacing.after = 180;
      }

      // Add bullet formatting (docx uses numbering)
      if (hasBullet) {
        // For bullet points, we'll use a simple approach with a dash
        // Note: Full bullet list support requires numbering definitions
        paragraphOptions.indent = {
          left: 360, // 0.5 inch indent
        };
      }

      elements.push(new Paragraph(paragraphOptions));
    });

    return elements;
  };

  // Extract text from PDF using pdfjs-dist
  const extractTextFromPDF = async (file, useOCRMode = false) => {
    try {
      const pdfjsLib = await import('pdfjs-dist');
      const version = pdfjsLib.version || '5.4.530';
      pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${version}/build/pdf.worker.min.mjs`;

      const arrayBuffer = await file.arrayBuffer();
      const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer, useSystemFonts: true });
      const pdf = await loadingTask.promise;
      const numPages = pdf.numPages;

      const paragraphs = [];
      let hasExtractedText = false;

      // Extract text from each page
      for (let i = 1; i <= numPages; i++) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 1.0 });
        const pageWidth = viewport.width;
        const textContent = await page.getTextContent();

        // Check if text content exists and has items
        if (textContent && textContent.items && Array.isArray(textContent.items) && textContent.items.length > 0) {
          // Process text items with position information to detect tables and preserve formatting
          const processedContent = processPageContent(textContent.items, pageWidth);

          if (processedContent.length > 0) {
            hasExtractedText = true;
            paragraphs.push(...processedContent);
          }

          // Add page break between pages (except last page)
          if (i < numPages) {
            paragraphs.push(
              new Paragraph({
                children: [
                  new TextRun({
                    text: '',
                    break: 1, // Page break
                  }),
                ],
              })
            );
          }
        }
        // Note: We don't add placeholder for empty pages - just skip them
      }

      // Only add the note if NO text was extracted at all from any page
      if (!hasExtractedText && !useOCRMode) {
        paragraphs.push(
          new Paragraph({
            children: [
              new TextRun({
                text: `Document converted from PDF (${numPages} page${numPages > 1 ? 's' : ''})`,
                bold: true,
                size: 24,
              }),
            ],
          })
        );

        paragraphs.push(
          new Paragraph({
            children: [
              new TextRun({
                text: '\nNote: This PDF appears to be a scanned document with no extractable text. For scanned PDFs, OCR (Optical Character Recognition) functionality would be needed to extract text. The current conversion preserves the document structure but cannot extract text from images.',
                size: 20,
                italics: true,
              }),
            ],
          })
        );
      }

      return paragraphs;
    } catch (error) {
      console.error('Error extracting text from PDF:', error);
      throw error;
    }
  };

  const convertPDFToWord = async () => {
    if (!pdfFile) return;

    setIsProcessing(true);
    setConvertedDocUrl(null);

    try {
      // Extract text content using pdfjs-dist
      const paragraphs = await extractTextFromPDF(pdfFile.file, useOCR);

      // Create Word document
      const doc = new Document({
        sections: [
          {
            properties: {},
            children: paragraphs,
          },
        ],
      });

      // Generate the document as a blob
      const blob = await Packer.toBlob(doc);
      const url = URL.createObjectURL(blob);
      setConvertedDocUrl(url);

    } catch (error) {
      console.error('Error converting PDF to Word:', error);
      alert('Error converting PDF to Word. Please make sure the file is a valid PDF document. ' +
        (useOCR ? 'Note: Full OCR functionality requires additional processing services. This tool works best with PDFs containing selectable text.' :
          'If this is a scanned PDF, you may need OCR functionality to extract text.'));
    } finally {
      setIsProcessing(false);
    }
  };

  const downloadWordDoc = () => {
    if (convertedDocUrl && pdfFile) {
      const a = document.createElement('a');
      a.href = convertedDocUrl;
      a.download = pdfFile.name.replace(/\.pdf$/i, '.docx');
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  const resetFile = () => {
    setPdfFile(null);
    setUseOCR(false);
    setHasScannedPages(false);
    if (convertedDocUrl) {
      URL.revokeObjectURL(convertedDocUrl);
      setConvertedDocUrl(null);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-6 text-white leading-tight">
          PDF to Word Converter – Free Online Tool to Convert PDF to Editable Word Document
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
              </div>

              {/* OCR Notice */}
              {hasScannedPages && (
                <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-xl">
                  <p className="text-sm text-yellow-800 dark:text-yellow-200 mb-2">
                    <strong>This PDF appears to be a scanned document.</strong> The PDF may not have extractable text content.
                  </p>
                  <p className="text-sm text-yellow-700 dark:text-yellow-300">
                    Scanned PDFs contain images of text rather than selectable text. To extract text from scanned documents, OCR (Optical Character Recognition) technology is required. This tool works best with PDFs that contain selectable text.
                  </p>
                </div>
              )}

              {/* Conversion Options */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-[var(--fg)]">Conversion Options</h3>

                <div className="space-y-3">
                  <label className="flex items-start p-4 border border-[var(--border)] rounded-xl cursor-pointer hover:bg-[var(--accent-soft)] transition-colors">
                    <input
                      type="radio"
                      name="conversion"
                      value="no-ocr"
                      checked={!useOCR}
                      onChange={() => setUseOCR(false)}
                      className="mt-1 mr-3"
                    />
                    <div className="flex-1">
                      <div className="font-medium text-[var(--fg)]">No OCR</div>
                      <div className="text-sm text-[var(--muted)]">
                        Convert PDFs with selectable text into editable Word files.
                      </div>
                    </div>
                  </label>

                  <label className="flex items-start p-4 border border-[var(--border)] rounded-xl cursor-pointer hover:bg-[var(--accent-soft)] transition-colors">
                    <input
                      type="radio"
                      name="conversion"
                      value="ocr"
                      checked={useOCR}
                      onChange={() => setUseOCR(true)}
                      className="mt-1 mr-3"
                    />
                    <div className="flex-1">
                      <div className="font-medium text-[var(--fg)]">OCR Premium</div>
                      <div className="text-sm text-[var(--muted)]">
                        Convert scanned PDFs with non-selectable text into editable Word files.
                      </div>
                    </div>
                  </label>
                </div>

                {/* OCR Info */}
                {useOCR && (
                  <div className="p-4 bg-[var(--bg)] border border-[var(--border)] rounded-xl">
                    <h4 className="text-sm font-semibold text-[var(--fg)] mb-2">OCR (Optical Character Recognition)</h4>
                    <p className="text-sm text-[var(--muted)] mb-2">
                      OCR converts non-selectable text from scanned documents into editable text. However, full OCR functionality requires additional processing services or libraries.
                    </p>
                    <p className="text-xs text-[var(--muted)]">
                      <strong>Note:</strong> This tool currently extracts text from PDFs with selectable text. For scanned PDFs, the conversion will create a Word document structure, but text extraction from images requires advanced OCR services (such as Tesseract.js or cloud-based OCR APIs).
                    </p>
                  </div>
                )}
              </div>

              {/* Convert Button */}
              <div className="flex justify-center">
                <button
                  onClick={convertPDFToWord}
                  disabled={isProcessing}
                  className="px-8 py-4 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-xl font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#667eea]/40 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
                >
                  {isProcessing ? 'Converting PDF to WORD...' : 'CONVERT'}
                </button>
              </div>

              {/* Results */}
              {convertedDocUrl && (
                <div className="p-6 bg-[var(--success)]/10 border border-[var(--success)] rounded-xl">
                  <div className="text-center mb-4">
                    <h3 className="text-lg font-semibold text-[var(--fg)] mb-2">
                      PDF Converted Successfully!
                    </h3>
                    <p className="text-sm text-[var(--muted)]">
                      Your PDF has been converted to Word format.
                    </p>
                  </div>
                  <div className="flex justify-center">
                    <button
                      onClick={downloadWordDoc}
                      className="px-6 py-3 bg-[var(--success)] text-white rounded-xl font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg"
                    >
                      Download Word Document
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
        <div className='mt-12'>
          {/* Related Tools */}
          <RelatedTools currentToolHref="/pdf-to-word" />
        </div>
        {/* Content Sections */}
        <div className="mt-16 space-y-12">
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <p className="text-[var(--fg)] text-lg sm:text-xl leading-relaxed mb-6">
              Editing a PDF file can be difficult when the content is locked or non editable. Our PDF to Word converter is a free online tool that allows you to convert PDF to Word documents quickly and accurately. Whether you want to change PDF to Word for editing, formatting updates, or content reuse, this tool makes the entire process simple and efficient.
            </p>
            <p className="text-[var(--fg)] text-lg sm:text-xl leading-relaxed">
              If you are searching for a reliable way to convert PDF to Word online, this free solution helps you transform files into fully editable formats within seconds.
            </p>
          </section>
          {/* What & Why */}
          <div className="space-y-8">
            <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
              <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">What is a PDF to Word Converter?</h2>
              <p className="text-[var(--fg)] text-base leading-relaxed mb-4 opacity-80">
                A PDF to Word converter is an online tool that transforms PDF files into editable Microsoft Word documents in .doc or .docx format. Whether you need to convert PDF to DOC or convert PDF to DOCX, this tool ensures smooth and accurate conversion.
              </p>
              <ul className="space-y-3">
                {[
                  'Convert PDF to editable Word',
                  'Convert PDF to DOC and PDF to DOCX formats',
                  'Edit text and formatting easily',
                  'Reuse content from PDF files',
                  'Update documents without recreating them'
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-[var(--fg)]">
                    <span className="flex items-center justify-center w-5 h-5 rounded-full bg-[#667eea] text-white text-[10px] shrink-0 mt-1">✓</span>
                    <span className="text-sm sm:text-base opacity-90">{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
              <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">Why Convert PDF to Word?</h2>
              <p className="text-[var(--fg)] text-base leading-relaxed mb-4 opacity-80">
                PDF files are excellent for sharing and printing, but they are not always easy to edit. Using a PDF to Word converter free online gives you flexibility and control over your documents.
              </p>
              <ul className="space-y-3">
                {[
                  'Modify text quickly',
                  'Add or remove content',
                  'Adjust formatting and layout',
                  'Extract tables and images',
                  'Correct mistakes easily'
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-[var(--fg)]">
                    <span className="flex items-center justify-center w-5 h-5 rounded-full bg-[#764ba2] text-white text-[10px] shrink-0 mt-1">✓</span>
                    <span className="text-sm sm:text-base opacity-90">{item}</span>
                  </li>
                ))}
              </ul>
              <p className="text-[var(--fg)] text-sm mt-4 opacity-70 italic">
                Changing PDF to Word format improves workflow efficiency and saves valuable time.
              </p>
            </section>
          </div>

          {/* How to Convert */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-8 text-center">How to Convert PDF to Word Online?</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {[
                { step: '1', title: 'Upload', desc: 'Upload your PDF file to the online tool.' },
                { step: '2', title: 'Convert', desc: 'Click the convert button.' },
                { step: '3', title: 'Process', desc: 'Wait for processing to complete.' },
                { step: '4', title: 'Download', desc: 'Download the editable Word document instantly.' }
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
              The tool maintains original formatting as much as possible while converting PDF to DOCX or DOC files.
            </p>
          </section>

          {/* Key Features */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-8">Key Features of PDF to Word Free Tool</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { title: 'Accurate Conversion', desc: 'Converts text, images, tables, and formatting properly.' },
                { title: 'Fully Editable Output', desc: 'Download Word files that you can edit freely after you convert PDF to Word.' },
                { title: 'Fast Processing', desc: 'Get your converted document within seconds using our PDF to Word free service.' },
                { title: 'Preserves Layout', desc: 'Maintains original structure, fonts, and alignment.' },
                { title: 'Easy to Use', desc: 'Simple interface designed for smooth user experience on all devices.' },
                { title: 'Browser-Based', desc: 'Everything is processed securely in your browser session for maximum privacy.' }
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
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-8">Who Can Benefit from Converting PDF to Word?</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                'Students editing assignments',
                'Professionals updating reports',
                'Businesses modifying contracts',
                'Teachers preparing notes',
                'Researchers editing academic documents',
                'Office staff handling documentation'
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 p-4 bg-[var(--bg)] border border-[var(--border)] rounded-xl text-[var(--fg)] hover:bg-[var(--accent-soft)] transition-colors">
                  <span className="text-[#667eea] font-bold">✓</span>
                  <span className="text-sm font-medium">{item}</span>
                </div>
              ))}
            </div>
            <p className="mt-8 text-[var(--muted)] text-sm text-center">
              Anyone who needs to convert PDF to Word format quickly can benefit from this tool.
            </p>
          </section>

          {/* PDF to Word vs Manual Typing */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg overflow-hidden">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-8 text-center">PDF to Word vs Manual Typing</h2>
            <div className="overflow-x-auto rounded-xl border border-[var(--border)]">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[var(--bg)]">
                    <th className="py-4 px-6 text-[var(--fg)] font-bold border-b border-[var(--border)]">Manual Typing</th>
                    <th className="py-4 px-6 text-[var(--fg)] font-bold border-b border-[var(--border)]">PDF to Word Online Tool</th>
                  </tr>
                </thead>
                <tbody className="text-[var(--fg)]">
                  <tr className="border-b border-[var(--border)] hover:bg-[var(--accent-soft)] transition-colors">
                    <td className="py-4 px-6 opacity-80 italic">Time consuming (Hours)</td>
                    <td className="py-4 px-6 font-bold text-green-500">Instant (Seconds)</td>
                  </tr>
                  <tr className="border-b border-[var(--border)] hover:bg-[var(--accent-soft)] transition-colors">
                    <td className="py-4 px-6 opacity-80 italic">Risks typing errors</td>
                    <td className="py-4 px-6 font-bold text-[#667eea]">Maintains original text</td>
                  </tr>
                  <tr className="border-b border-[var(--border)] hover:bg-[var(--accent-soft)] transition-colors">
                    <td className="py-4 px-6 opacity-80 italic">Loses document formatting</td>
                    <td className="py-4 px-6 font-bold text-green-500 text-lg">Preserves layout & formatting</td>
                  </tr>
                  <tr className="hover:bg-[var(--accent-soft)] transition-colors">
                    <td className="py-4 px-6 opacity-80 italic">High manual effort</td>
                    <td className="py-4 px-6 font-bold text-[#764ba2]">Requires just one click</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-center mt-6 text-[var(--fg)] font-medium opacity-90">
              Using a converter can save hours of work.
            </p>
          </section>

          {/* Common Use Cases */}
          <div className="space-y-8">
            <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
              <h2 className="text-2xl font-bold text-[var(--fg)] mb-6">Common Use Cases for PDF to Word</h2>
              <ul className="space-y-4">
                {[
                  'Editing contract documents',
                  'Updating resumes and cover letters',
                  'Extracting text from scanned PDFs',
                  'Modifying academic papers and theses',
                  'Converting company reports for revision'
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-3 p-3 bg-[var(--bg)] border border-[var(--border)] rounded-lg text-[var(--fg)] hover:translate-x-1 transition-transform">
                    <span className="w-2 h-2 rounded-full bg-[#667eea]"></span>
                    <span className="text-sm sm:text-base opacity-90">{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
              <h2 className="text-2xl font-bold text-[var(--fg)] mb-6">Benefits of Online Conversion</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  'Saves time',
                  'Reduces effort',
                  'Maintains formatting',
                  'No installation',
                  'All-device access',
                  'Accessible 24/7'
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-2 p-3 bg-[var(--bg)] border border-[var(--border)] rounded-lg text-[var(--fg)]">
                    <span className="text-green-500 font-bold shrink-0">✓</span>
                    <span className="text-sm font-medium">{item}</span>
                  </div>
                ))}
              </div>
              <p className="mt-6 text-sm text-[var(--muted)] leading-relaxed">
                With this PDF to Word free solution, you can convert documents instantly without technical knowledge.
              </p>
            </section>
          </div>

          {/* FAQs */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-8 text-center">Frequently Asked Questions</h2>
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

export default PDFToWord;
