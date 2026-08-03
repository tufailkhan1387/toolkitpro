import { PDFDocument } from 'pdf-lib';
import * as pdfjs from 'pdfjs-dist';
import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiUrl } from '../lib/api';
import RelatedTools from './RelatedTools';

pdfjs.GlobalWorkerOptions.workerSrc =
  `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.mjs`;

/* ────────────────────────────────────────────────────────────────────────────
   AUTOMATIC WATERMARK REMOVAL ENGINE (No User Input Required)
───────────────────────────────────────────────────────────────────────────── */

// BFS Inpaint (For Image Backgrounds)
const runInpaint = (pix, mask, W, H) => {
  const ADJ = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
  const filled = new Uint8Array(W * H);
  const queue = [], inQ = new Uint8Array(W * H);

  // Initialize: mark non-watermark pixels as already filled
  for (let i = 0; i < W * H; i++) if (!mask[i]) filled[i] = 1;

  // Find boundary pixels (watermark adjacent to good pixels)
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      if (filled[i]) continue;
      for (const [dy, dx] of ADJ) {
        const ny = y + dy, nx = x + dx;
        if (ny >= 0 && ny < H && nx >= 0 && nx < W && filled[ny * W + nx]) {
          queue.push(i);
          inQ[i] = 1;
          break;
        }
      }
    }
  }

  // Fill from edges inward
  let head = 0;
  while (head < queue.length) {
    const i = queue[head++];
    if (filled[i]) continue;

    const x = i % W, y = Math.floor(i / W);
    let sr = 0, sg = 0, sb = 0, sw = 0;
    let minDist = Infinity;

    // Use very close pixels for better blending
    for (const [dy, dx] of ADJ) {
      const ny = y + dy, nx = x + dx;
      if (ny < 0 || ny >= H || nx < 0 || nx >= W) continue;
      const ni = ny * W + nx;
      if (!filled[ni]) continue;

      const dist = Math.sqrt(dx * dx + dy * dy);
      minDist = Math.min(minDist, dist);
    }

    // Weighted average from nearby filled pixels
    for (const [dy, dx] of ADJ) {
      const ny = y + dy, nx = x + dx;
      if (ny < 0 || ny >= H || nx < 0 || nx >= W) continue;
      const ni = ny * W + nx;
      if (!filled[ni]) continue;

      const dist = Math.sqrt(dx * dx + dy * dy);
      const w = 1 / (dist + 0.1); // Heavier weight from closer pixels
      sr += pix[ni * 4] * w;
      sg += pix[ni * 4 + 1] * w;
      sb += pix[ni * 4 + 2] * w;
      sw += w;
    }

    if (sw > 0) {
      pix[i * 4] = Math.round(sr / sw);
      pix[i * 4 + 1] = Math.round(sg / sw);
      pix[i * 4 + 2] = Math.round(sb / sw);
      pix[i * 4 + 3] = 255;
      filled[i] = 1;

      // Propagate to next layer
      for (const [dy, dx] of ADJ) {
        const ny = y + dy, nx = x + dx;
        if (ny < 0 || ny >= H || nx < 0 || nx >= W) continue;
        const ni = ny * W + nx;
        if (!filled[ni] && !inQ[ni]) {
          inQ[ni] = 1;
          queue.push(ni);
        }
      }
    }
  }

  // Additional smoothing pass for better blending
  for (let y = 1; y < H - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const i = y * W + x;
      if (!mask[i]) continue; // Was a watermark pixel

      let sr = 0, sg = 0, sb = 0, sc = 0;
      for (const [dy, dx] of ADJ) {
        const ni = (y + dy) * W + (x + dx);
        sr += pix[ni * 4]; sg += pix[ni * 4 + 1]; sb += pix[ni * 4 + 2];
        sc++;
      }

      // Smooth blend with neighbors
      pix[i * 4] = Math.round((pix[i * 4] + sr / sc) / 2);
      pix[i * 4 + 1] = Math.round((pix[i * 4 + 1] + sg / sc) / 2);
      pix[i * 4 + 2] = Math.round((pix[i * 4 + 2] + sb / sc) / 2);
    }
  }
};

// Deblend (For Text/Semi-transparent on documents)
const runDeblend = (pix, mask, W, H) => {
  const indices = [];
  for (let i = 0; i < W * H; i++) if (mask[i]) indices.push(i);
  if (!indices.length) return;

  // Method 1: Strong contrast stretching
  const hist = [new Int32Array(256), new Int32Array(256), new Int32Array(256)];
  indices.forEach(i => {
    hist[0][pix[i * 4]]++;
    hist[1][pix[i * 4 + 1]]++;
    hist[2][pix[i * 4 + 2]]++;
  });

  const pct = (h, n, p) => {
    let c = 0, t = n * p;
    for (let v = 0; v < 256; v++) {
      c += h[v];
      if (c >= t) return v;
    }
    return 255;
  };

  // More aggressive thresholds for watermark removal
  const lo = [0, 1, 2].map(c => pct(hist[c], indices.length, 0.05)); // 5% instead of 1%
  const hi = [0, 1, 2].map(c => pct(hist[c], indices.length, 0.95)); // 95% instead of 99%

  // Apply strong contrast stretch
  indices.forEach(i => {
    for (let c = 0; c < 3; c++) {
      const r = hi[c] - lo[c];
      if (r < 4) continue;
      pix[i * 4 + c] = Math.max(0, Math.min(255, Math.round((pix[i * 4 + c] - lo[c]) / r * 255)));
    }
  });

  // Method 2: Additional desaturation and local averaging
  // This helps remove semi-transparent watermarks by pushing them toward white
  for (let i = 0; i < indices.length; i++) {
    const idx = indices[i];
    if (idx < 0 || idx >= W * H) continue;

    const x = idx % W;
    const y = Math.floor(idx / W);

    // Get average of surrounding good pixels
    let sr = 0, sg = 0, sb = 0, count = 0;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || nx >= W || ny < 0 || ny >= H) continue;
        const ni = ny * W + nx;
        if (!mask[ni]) { // Only use non-watermark pixels
          sr += pix[ni * 4];
          sg += pix[ni * 4 + 1];
          sb += pix[ni * 4 + 2];
          count++;
        }
      }
    }

    // Blend toward surrounding pixels to further reduce watermark visibility
    if (count > 0) {
      sr /= count;
      sg /= count;
      sb /= count;
      // 30% blend toward surrounding pixels
      pix[idx * 4] = Math.round(pix[idx * 4] * 0.7 + sr * 0.3);
      pix[idx * 4 + 1] = Math.round(pix[idx * 4 + 1] * 0.7 + sg * 0.3);
      pix[idx * 4 + 2] = Math.round(pix[idx * 4 + 2] * 0.7 + sb * 0.3);
    }
  }
};

/* ───────────────────────────────────────────────────────────────────────────── */

const RemoveWatermark = () => {
  const [stage, setStage] = useState('upload'); // upload, scanning, ready, processing, done
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState('');
  const [pdfInfo, setPdfInfo] = useState({ pages: 0, autoMask: null, mode: 'inpaint' });
  const [result, setResult] = useState(null);

  const pdfRef = useRef(null);
  const ocgRef = useRef(null);
  const fileInputRef = useRef(null);

  const reset = () => {
    setStage('upload');
    setFile(null);
    setStatus('');
    setResult(null);
    pdfRef.current = null;
    ocgRef.current = null;
  };

  // 1. Automatic Analysis & Scan
  const analyzePDF = async (f) => {
    setStage('scanning');
    setStatus('Analyzing document structure...');
    try {
      const bytes = await f.arrayBuffer();
      const doc = await pdfjs.getDocument({ data: bytes, verbosity: 0 }).promise;
      pdfRef.current = doc;

      // A. Check for Layers (First Choice)
      setStatus('Scanning for watermark layers...');
      const cfg = await doc.getOptionalContentConfig();
      const rawGroups = cfg && cfg.getGroups ? cfg.getGroups() : null;
      const groups = rawGroups || {};
      if (Object.keys(groups).length > 0) {
        ocgRef.current = cfg;
        Object.keys(groups).forEach(id => cfg.setVisibility(id, false));
        setPdfInfo({ pages: doc.numPages, autoMask: 'LAYER', mode: 'auto' });
        setStatus('Automatic layer detected! Cleaning sequence ready.');
        setStage('ready');
        return;
      }

      // ── Special Shortcut for Single-Page PDFs ──────────────────────────
      if (doc.numPages === 1) {
        setPdfInfo({ pages: 1, autoMask: null, wmColor: null, mode: 'inpaint', isSingle: true });
        setStatus('Single page: Extreme sensitivity mode enabled.');
        setStage('ready');
        return;
      }

      // B. Visual Diff Analysis (Improved Multi-Page Sampling)
      setStatus('Deep scanning pages for patterns...');

      const numSamples = Math.min(doc.numPages, 10);
      const _spSet = new Set();
      for (let k = 0; k < numSamples; k++) {
        const pg = Math.max(1, Math.min(doc.numPages,
          Math.round(1 + k * (doc.numPages - 1) / Math.max(numSamples - 1, 1))));
        _spSet.add(pg);
      }
      const samplePages = [..._spSet];

      const pageData = [];
      let referenceViewport = null;

      for (const pageNum of samplePages) {
        setStatus(`Scanning page ${pageNum}...`);
        const page = await doc.getPage(pageNum);
        const rotation = page.rotate || 0;
        const vp = page.getViewport({ scale: 1.0, rotation });

        if (!referenceViewport) {
          referenceViewport = vp;
        } else if (Math.abs(vp.width - referenceViewport.width) > 5 || Math.abs(vp.height - referenceViewport.height) > 5) {
          continue;
        }
        const canv = document.createElement('canvas');
        canv.width = vp.width; canv.height = vp.height;
        const ctx = canv.getContext('2d', { willReadFrequently: true });
        await page.render({ canvasContext: ctx, viewport: vp }).promise;
        pageData.push(ctx.getImageData(0, 0, vp.width, vp.height).data);
      }

      const maskW = Math.floor(referenceViewport.width);
      const maskH = Math.floor(referenceViewport.height);
      let mask = new Uint8Array(maskW * maskH);
      let staticPixels = 0;

      if (pageData.length > 1) {
        // ═══ FREQUENCY-BASED STATIONARY LOCK ═══
        const totalPx = maskW * maskH;
        for (let i = 0; i < totalPx; i++) {
          const idx = i * 4;
          let countNonWhite = 0;
          for (let p = 0; p < pageData.length; p++) {
            const r = pageData[p][idx];
            const g = pageData[p][idx + 1];
            const b = pageData[p][idx + 2];
            if ((r < 252 || g < 252 || b < 252) && (r > 15 || g > 15 || b > 15)) {
              countNonWhite++;
            }
          }
          if (countNonWhite >= Math.ceil(pageData.length * 0.7)) {
            mask[i] = 1;
            staticPixels++;
          }
        }
        console.log(`Frequency lock found ${staticPixels} pixels.`);
      }

      let wmColor = null;
      if (staticPixels > 0) {
        let totR = 0, totG = 0, totB = 0;
        const ref0 = pageData[0];
        for (let i = 0; i < maskW * maskH; i++) {
          if (mask[i]) {
            totR += ref0[i * 4];
            totG += ref0[i * 4 + 1];
            totB += ref0[i * 4 + 2];
          }
        }
        wmColor = {
          r: Math.round(totR / staticPixels),
          g: Math.round(totG / staticPixels),
          b: Math.round(totB / staticPixels)
        };
      }

      // C. Mode Detection (Text vs Image)
      let variance = 0;
      const d1 = pageData[0];
      let brightness = 0, count = 0;
      for (let i = 0; i < d1.length; i += 20) { brightness += (d1[i] + d1[i + 1] + d1[i + 2]) / 3; count++; }
      brightness /= count;
      for (let i = 0; i < d1.length; i += 20) {
        const b = (d1[i] + d1[i + 1] + d1[i + 2]) / 3; variance += Math.pow(b - brightness, 2);
      }
      variance /= count;

      const finalMode = variance < 1500 ? 'deblend' : 'inpaint';
      setPdfInfo({ pages: doc.numPages, autoMask: mask, wmColor, mode: finalMode, width: maskW, height: maskH });

      if (staticPixels > 100) {
        const modeLabel = finalMode === 'deblend' ? 'Text/Overlay' : 'Photo/Stamp';
        setStatus(`Cross-page lock: ${staticPixels.toLocaleString()} watermark pixels · Mode: ${modeLabel}`);
      } else {
        setStatus('Ready for removal. (Refined detection enabled)');
      }
      setStage('ready');

    } catch (e) {
      console.error(e);
      setStatus('Analysis failed: ' + e.message);
      setStage('upload');
    }
  };

  // 2. Automatic Cleaning
  const processRemoval = async () => {
    setStage('processing');
    try {
      let currentDoc = pdfRef.current;
      let workingBytes = await file.arrayBuffer();

      // A. Backend Structural Cleanup
      setStatus('Performing structural deep-clean...');
      const formData = new FormData();
      formData.append('pdf', file);

      try {
        const response = await fetch(apiUrl('/watermark/clean'), {
          method: 'POST',
          body: formData
        });

        if (response.ok) {
          const structuralCleanedBlob = await response.blob();
          workingBytes = await structuralCleanedBlob.arrayBuffer();
          // Reload currentDoc with cleaned bytes to get accurate info
          currentDoc = await pdfjs.getDocument({ data: workingBytes.slice(0), verbosity: 0 }).promise;
          setStatus('Structural clean successful. Refining visuals...');
        } else {
          console.warn('Backend structural clean failed or skipped.');
        }
      } catch (backendErr) {
        console.error('Backend connection failed:', backendErr);
      }

      const totalPages = currentDoc.numPages;
      const CHUNK_SIZE = 3;
      const chunkResults = [];

      // Adaptive JPEG quality
      const jpegQuality = totalPages > 10 ? 0.80 : totalPages > 5 ? 0.85 : 0.90;

      for (let start = 1; start <= totalPages; start += CHUNK_SIZE) {
        const end = Math.min(start + CHUNK_SIZE - 1, totalPages);
        const chunkPdf = await PDFDocument.create();

        // ── Fresh Engine Load for every Chunk ──
        const cMapUrl = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/cmaps/';
        const cMapPacked = true;
        const loadingTask = pdfjs.getDocument({ data: workingBytes.slice(0), cMapUrl, cMapPacked });
        const chunkSourceDoc = await loadingTask.promise;

        // Fresh OCG config for this document instance
        let chunkOcg = null;
        try {
          if (pdfInfo.autoMask === 'LAYER') {
            chunkOcg = await chunkSourceDoc.getOptionalContentConfig();
            const groups = chunkOcg.getGroups();
            for (const id in groups) {
              const name = groups[id].name?.toLowerCase() || '';
              if (name.includes('watermark') || name.includes('stamp') || name.includes('draft')) {
                chunkOcg.setVisibility(id, false);
              }
            }
          }
        } catch (e) { console.error('Chunk OCG fail:', e); }

        setStatus(`Cleaning batch: ${start}-${end} of ${totalPages}...`);

        for (let p = start; p <= end; p++) {
          let pageCanv = null;
          let renderedImg = null;
          let vp = null;

          try {
            const realPage = await chunkSourceDoc.getPage(p);
            const rotation = realPage.rotate || 0;
            vp = realPage.getViewport({ scale: 1.0, rotation });

            pageCanv = document.createElement('canvas');
            pageCanv.width = Math.floor(vp.width);
            pageCanv.height = Math.floor(vp.height);
            const ctx = pageCanv.getContext('2d', { willReadFrequently: true });

            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(0, 0, pageCanv.width, pageCanv.height);

            await realPage.render({
              canvasContext: ctx,
              viewport: vp,
              optionalContentConfigPromise: chunkOcg ? Promise.resolve(chunkOcg) : undefined
            }).promise;

            await new Promise(r => setTimeout(r, 100));

            // Visual Refinement (Stronger)
            const pix = ctx.getImageData(0, 0, pageCanv.width, pageCanv.height);
            const bitMask = new Uint8Array(pageCanv.width * pageCanv.height);
            let maskPixelCount = 0;
            const data = pix.data;
            const { wmColor, autoMask, width: gW, height: gH } = pdfInfo;

            // 1. Global Pattern Check
            if (autoMask && typeof autoMask !== 'string') {
              for (let i = 0; i < bitMask.length; i++) {
                const x = i % pageCanv.width, y = Math.floor(i / pageCanv.width);
                const gx = Math.floor(x * (gW / pageCanv.width)), gy = Math.floor(y * (gH / pageCanv.height));
                const gIdx = gy * gW + gx;
                if (autoMask[gIdx]) { bitMask[i] = 1; maskPixelCount++; }
              }
            }

            // 2. Dynamic Signature Check (Enhanced - More Inclusive)
            let activeColor = wmColor;
            let sR = 0, sG = 0, sB = 0, sC = 0;
            const step = pdfInfo.isSingle ? 4 : 8;
            for (let i = 0; i < data.length; i += step * 4) {
              const r = data[i], g = data[i + 1], b = data[i + 2];
              // Detect light-colored pixels (typical of text watermarks: gray, light blue, etc)
              const isFaint = (r > 60 && g > 60 && b > 60 && (r < 253 || g < 253 || b < 253));
              const isGrayish = Math.abs(r - g) < 50 && Math.abs(g - b) < 50;
              if (isFaint && isGrayish) { sR += r; sG += g; sB += b; sC++; }
            }
            if (sC > 0) activeColor = { r: sR / sC, g: sG / sC, b: sB / sC };

            for (let i = 0; i < bitMask.length; i++) {
              if (bitMask[i]) continue;
              const idx = i * 4;
              const r = data[idx], g = data[idx + 1], b = data[idx + 2];
              let isW = false;
              if (activeColor) {
                // Universal color distance check
                const d = Math.max(Math.abs(r - activeColor.r), Math.abs(g - activeColor.g), Math.abs(b - activeColor.b));
                if (d < 125) isW = true;
              } else {
                // Fallback for non-detected colors: catch light-colored overlays
                const isFaint = (r > 60 && r < 253 && g > 60 && g < 253 && b > 60 && b < 253);
                const isNeutral = Math.abs(r - g) < 45 && Math.abs(g - b) < 45;
                if (isFaint && isNeutral) isW = true;
              }
              if (isW) { bitMask[i] = 1; maskPixelCount++; }
            }

            if (maskPixelCount >= 2 && maskPixelCount < (bitMask.length * 0.5)) {
              const dilated = new Uint8Array(bitMask.length);
              const W = pageCanv.width, H = pageCanv.height;
              const RAD = 8; // Larger radius covers text characters better
              for (let y = 0; y < H; y++) {
                for (let x = 0; x < W; x++) {
                  if (!bitMask[y * W + x]) continue;
                  for (let dy = -RAD; dy <= RAD; dy++) {
                    for (let dx = -RAD; dx <= RAD; dx++) {
                      const nx = x + dx, ny = y + dy;
                      if (nx >= 0 && nx < W && ny >= 0 && ny < H) dilated[ny * W + nx] = 1;
                    }
                  }
                }
              }
              if (pdfInfo.mode === 'inpaint') runInpaint(pix.data, dilated, W, H);
              else runDeblend(pix.data, dilated, W, H);
              ctx.putImageData(pix, 0, 0);
            }

            renderedImg = await new Promise(res => pageCanv.toBlob(b => b.arrayBuffer().then(res), 'image/jpeg', 0.9));

          } catch (err) {
            console.error(`Page ${p} failed:`, err);
          } finally {
            if (renderedImg && vp) {
              const img = await chunkPdf.embedJpg(renderedImg);
              const newPg = chunkPdf.addPage([vp.width, vp.height]);
              newPg.drawImage(img, { x: 0, y: 0, width: vp.width, height: vp.height });
            } else if (vp) { chunkPdf.addPage([vp.width, vp.height]); }
            if (pageCanv) { pageCanv.width = 0; pageCanv.height = 0; }
          }
        }
        await chunkSourceDoc.destroy();
        chunkResults.push(await chunkPdf.save());
      }

      setStatus('Finalizing document...');
      const finalPdf = await PDFDocument.create();
      for (const bytes of chunkResults) {
        const doc = await PDFDocument.load(bytes, { 
          ignoreEncryption: true,
          throwOnInvalidBytes: false,
          capNumbers: true
        });
        let pages = [];
        try {
          pages = await finalPdf.copyPages(doc, doc.getPageIndices());
          pages.forEach(p => finalPdf.addPage(p));
        } catch (copyError) {
          console.warn('Chunk merge failed, trying page by page:', copyError);
          const indices = doc.getPageIndices();
          for (const index of indices) {
            try {
              const [page] = await finalPdf.copyPages(doc, [index]);
              finalPdf.addPage(page);
            } catch (pageError) {
              console.error(`Skipping page ${index} of chunk due to error:`, pageError);
            }
          }
        }
      }

      const finalBytes = await finalPdf.save();
      const url = URL.createObjectURL(new Blob([finalBytes], { type: 'application/pdf' }));
      setResult({ url, name: file.name.replace('.pdf', '_cleaned.pdf') });
      setStage('done');
    } catch (e) {
      console.error(e);
      setStatus('Process error: ' + e.message);
      setStage('ready');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-6 text-white leading-tight">
          AI PDF Watermark Remover – Automatically Detect & Remove PDF Watermarks
        </h1>
      </div>

      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Main Content */}
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
          
          {/* 1. Upload Stage */}
          {stage === 'upload' && (
            <div
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('border-[var(--accent)]', 'bg-[var(--accent-soft)]'); }}
              onDragLeave={(e) => { e.preventDefault(); e.currentTarget.classList.remove('border-[var(--accent)]', 'bg-[var(--accent-soft)]'); }}
              onDrop={(e) => {
                e.preventDefault();
                e.currentTarget.classList.remove('border-[var(--accent)]', 'bg-[var(--accent-soft)]');
                const selectedFile = e.dataTransfer.files?.[0];
                if (selectedFile && selectedFile.type === 'application/pdf') {
                  setFile(selectedFile);
                  analyzePDF(selectedFile);
                }
              }}
              className="border-2 border-dashed border-[var(--border)] rounded-xl p-8 sm:p-12 text-center transition-all bg-[var(--bg)] cursor-pointer group"
            >
              <div className="mb-4">
                <svg
                  className="w-16 h-16 sm:w-20 sm:h-20 mx-auto text-[var(--muted)] group-hover:text-[#667eea] transition-colors"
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
                Select PDF to Clean
              </h3>
              <p className="text-sm sm:text-base text-[var(--muted)] mb-4">
                Our AI will automatically detect and remove patterns
              </p>
              <button className="px-6 py-3 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-xl font-semibold transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#667eea]/40">
                Select PDF file
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf"
                onChange={(e) => {
                  const selectedFile = e.target.files?.[0];
                  if (selectedFile) {
                    setFile(selectedFile);
                    analyzePDF(selectedFile);
                  }
                }}
                className="hidden"
              />
            </div>
          )}

          {/* 2. File Info + Other Stages */}
          {stage !== 'upload' && (
            <div className="space-y-6">
              {/* File Info Bar (Sticky style) */}
              <div className="p-4 bg-[var(--bg)] border border-[var(--border)] rounded-xl flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-red-500/10 text-red-500 rounded-lg">
                    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zm-1 1.5L18.5 9H13V3.5zM6 20V4h5v7h7v9H6z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[var(--fg)] mb-0.5 line-clamp-1">
                      {file?.name}
                    </p>
                    <div className="flex gap-4 text-xs text-[var(--muted)] font-medium">
                      <span>{pdfInfo.pages} page{pdfInfo.pages !== 1 ? 's' : ''}</span>
                    </div>
                  </div>
                </div>
                {stage === 'ready' && (
                  <button
                    onClick={reset}
                    className="p-2 text-[var(--error)] hover:bg-[var(--error)]/10 rounded-lg transition-colors"
                  >
                    ✕
                  </button>
                )}
              </div>

              {/* Status / Processing / Ready Area */}
              {(stage === 'scanning' || stage === 'processing') && (
                <div className="p-8 sm:p-12 text-center bg-[var(--bg)] border border-[var(--border)] rounded-xl border-dashed">
                  <div className="inline-block relative w-16 h-16 mb-6">
                    <div className="absolute inset-0 border-4 border-[#667eea]/20 rounded-full"></div>
                    <div className="absolute inset-0 border-4 border-[#667eea] border-t-transparent rounded-full animate-spin"></div>
                  </div>
                  <h3 className="text-xl font-bold mb-2 text-[var(--fg)]">
                    {stage === 'scanning' ? 'Analyzing PDF...' : 'AI Cleaning in Progress...'}
                  </h3>
                  <p className="text-sm font-mono text-[#764ba2] uppercase tracking-wider bg-[#764ba2]/5 inline-block px-3 py-1 rounded">
                    {status}
                  </p>
                </div>
              )}

              {stage === 'ready' && (
                <div className="p-8 sm:p-12 text-center bg-[var(--bg)] border border-[var(--border)] rounded-xl border-dashed">
                  <div className="text-5xl mb-4">✨</div>
                  <h3 className="text-xl font-bold mb-2 text-[var(--fg)]">
                    Patterns Identified
                  </h3>
                  <p className="text-[var(--muted)] mb-8">
                    {status}
                  </p>
                  <button
                    onClick={processRemoval}
                    className="px-12 py-5 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-2xl font-extrabold text-lg transition-all hover:-translate-y-1 hover:shadow-2xl hover:shadow-[#667eea]/40 active:scale-95"
                  >
                    🚀 START CLEANING
                  </button>
                </div>
              )}

              {stage === 'done' && (
                <div className="p-8 sm:p-12 text-center bg-green-500/5 border border-green-500/20 rounded-2xl">
                  <div className="text-6xl mb-6">🏆</div>
                  <h3 className="text-2xl font-black text-green-600 mb-2">
                    CLEANING SUCCESSFUL!
                  </h3>
                  <p className="text-[var(--muted)] mb-8">
                    Watermarks have been intelligently removed from all pages.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <button
                      onClick={() => { const a = document.createElement('a'); a.href = result.url; a.download = result.name; a.click(); }}
                      className="px-10 py-4 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl shadow-lg active:scale-95 transition-all"
                    >
                      📥 DOWNLOAD PDF
                    </button>
                    <button
                      onClick={reset}
                      className="px-10 py-4 bg-[var(--card-bg)] border border-[var(--border)] text-[var(--fg)] font-bold rounded-xl hover:bg-[var(--bg)] transition-all"
                    >
                      Start Over
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Related Tools Section */}
        <div className="mt-12">
          <RelatedTools currentToolHref="/remove-watermark" />
        </div>
      </div>

      <footer className="py-12 text-center border-t border-[var(--border)] mt-auto">
        <Link to="/" className="text-[#667eea] font-semibold hover:underline">
          ← Back to Dashboard
        </Link>
      </footer>
    </div>
  );
};

export default RemoveWatermark;
