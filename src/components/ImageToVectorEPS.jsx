import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import RelatedTools from './RelatedTools';

const parseColor = (fill) => {
  if (!fill || fill === 'none') return null;
  fill = fill.trim();
  
  // Hex 6-digit: #RRGGBB
  let m = fill.match(/^#([a-fA-F0-9]{6})$/);
  if (m) {
    return {
      r: parseInt(m[1].slice(0, 2), 16) / 255,
      g: parseInt(m[1].slice(2, 4), 16) / 255,
      b: parseInt(m[1].slice(4, 6), 16) / 255,
    };
  }
  
  // Hex 3-digit: #RGB
  m = fill.match(/^#([a-fA-F0-9]{3})$/);
  if (m) {
    return {
      r: parseInt(m[1][0] + m[1][0], 16) / 255,
      g: parseInt(m[1][1] + m[1][1], 16) / 255,
      b: parseInt(m[1][2] + m[1][2], 16) / 255,
    };
  }
  
  // RGB: rgb(255, 0, 0)
  m = fill.match(/rgb\s*\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)/i);
  if (m) {
    return {
      r: parseInt(m[1]) / 255,
      g: parseInt(m[2]) / 255,
      b: parseInt(m[3]) / 255,
    };
  }
  
  // RGBA: rgba(255, 0, 0, 1.0)
  m = fill.match(/rgba\s*\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*([\d.]+)\s*\)/i);
  if (m) {
    return {
      r: parseInt(m[1]) / 255,
      g: parseInt(m[2]) / 255,
      b: parseInt(m[3]) / 255,
    };
  }
  
  return null;
};

const svgPathToEps = (d, h, minX = 0, minY = 0) => {
  const tokens = (d.match(/[a-zA-Z]|-?\d*\.?\d+/g) || []).map((t) => (/[a-zA-Z]/.test(t) ? t : Number(t)));
  let i = 0;
  let cmd = '';
  let cx = 0;
  let cy = 0;
  let sx = 0;
  let sy = 0;
  const out = [];

  const next = () => tokens[i++];
  while (i < tokens.length) {
    if (typeof tokens[i] === 'string') cmd = next();
    if (!cmd) break;

    if (cmd === 'M' || cmd === 'm') {
      const rel = cmd === 'm';
      const x = Number(next());
      const y = Number(next());
      cx = rel ? cx + x : x;
      cy = rel ? cy + y : y;
      sx = cx;
      sy = cy;
      out.push(`${(cx - minX).toFixed(2)} ${(h - (cy - minY)).toFixed(2)} moveto`);
      cmd = rel ? 'l' : 'L';
    } else if (cmd === 'L' || cmd === 'l') {
      const rel = cmd === 'l';
      const x = Number(next());
      const y = Number(next());
      cx = rel ? cx + x : x;
      cy = rel ? cy + y : y;
      out.push(`${(cx - minX).toFixed(2)} ${(h - (cy - minY)).toFixed(2)} lineto`);
    } else if (cmd === 'H' || cmd === 'h') {
      const rel = cmd === 'h';
      const x = Number(next());
      cx = rel ? cx + x : x;
      out.push(`${(cx - minX).toFixed(2)} ${(h - (cy - minY)).toFixed(2)} lineto`);
    } else if (cmd === 'V' || cmd === 'v') {
      const rel = cmd === 'v';
      const y = Number(next());
      cy = rel ? cy + y : y;
      out.push(`${(cx - minX).toFixed(2)} ${(h - (cy - minY)).toFixed(2)} lineto`);
    } else if (cmd === 'C' || cmd === 'c') {
      const rel = cmd === 'c';
      const x1 = Number(next());
      const y1 = Number(next());
      const x2 = Number(next());
      const y2 = Number(next());
      const x = Number(next());
      const y = Number(next());
      const ax1 = rel ? cx + x1 : x1;
      const ay1 = rel ? cy + y1 : y1;
      const ax2 = rel ? cx + x2 : x2;
      const ay2 = rel ? cy + y2 : y2;
      cx = rel ? cx + x : x;
      cy = rel ? cy + y : y;
      out.push(
        `${(ax1 - minX).toFixed(2)} ${(h - (ay1 - minY)).toFixed(2)} ${(ax2 - minX).toFixed(2)} ${(h - (ay2 - minY)).toFixed(2)} ${(cx - minX).toFixed(2)} ${(h - (cy - minY)).toFixed(2)} curveto`
      );
    } else if (cmd === 'Z' || cmd === 'z') {
      cx = sx;
      cy = sy;
      out.push('closepath');
    } else {
      i++;
    }
  }
  return out.join('\n');
};

const buildEpsFromSvg = (svgString) => {
  const parser = new DOMParser();
  const doc = parser.parseFromString(svgString, 'image/svg+xml');
  const svg = doc.querySelector('svg');
  if (!svg) return '';

  const wAttr = svg.getAttribute('width');
  const hAttr = svg.getAttribute('height');
  const vbAttr = svg.getAttribute('viewBox');
  
  let w = 1024, h = 1024, minX = 0, minY = 0;
  
  if (vbAttr) {
    const parts = vbAttr.split(/[\s,]+/).map(Number);
    if (parts.length === 4) {
      minX = parts[0];
      minY = parts[1];
      w = parts[2];
      h = parts[3];
    } else if (parts.length === 2) {
      w = parts[0];
      h = parts[1];
    }
  } else if (wAttr && hAttr) {
    w = parseFloat(wAttr) || 1024;
    h = parseFloat(hAttr) || 1024;
  }

  const paths = Array.from(doc.querySelectorAll('path'));

  const chunks = [
    '%!PS-Adobe-3.0 EPSF-3.0',
    `%%BoundingBox: 0 0 ${Math.round(w)} ${Math.round(h)}`,
    '%%LanguageLevel: 2',
    '%%EndComments',
  ];

  for (const path of paths) {
    const d = path.getAttribute('d');
    if (!d) continue;
    
    // Get color (handle both attributes and style)
    let fillColor = path.getAttribute('fill');
    if (!fillColor || fillColor === 'none') {
      const style = path.getAttribute('style');
      if (style) {
        const fillMatch = style.match(/fill:\s*([^;]+)/);
        if (fillMatch) fillColor = fillMatch[1];
      }
    }
    
    // Inherit from parent groups if missing
    if (!fillColor || fillColor === 'none') {
      let parent = path.parentElement;
      while (parent && parent.tagName !== 'svg') {
        const pFill = parent.getAttribute('fill');
        if (pFill && pFill !== 'none') {
          fillColor = pFill;
          break;
        }
        parent = parent.parentElement;
      }
    }

    const rgb = parseColor(fillColor) || { r: 0, g: 0, b: 0 };
    chunks.push('newpath');
    chunks.push('1 setlinejoin');
    chunks.push(svgPathToEps(d, h, minX, minY));
    chunks.push(`${rgb.r.toFixed(4)} ${rgb.g.toFixed(4)} ${rgb.b.toFixed(4)} setrgbcolor`);
    chunks.push('gsave fill grestore');
    chunks.push('0.3 setlinewidth stroke');
  }

  chunks.push('showpage');
  chunks.push('%%EOF');
  return chunks.join('\n');
};

const ImageToVectorEPS = () => {
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [svgResult, setSvgResult] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [colors, setColors] = useState(64);
  const [pathOmit, setPathOmit] = useState(0);
  const [blur, setBlur] = useState(0);
  const [tolerance, setTolerance] = useState(0.2);
  const [showAdvanced, setShowAdvanced] = useState(false);

  useEffect(() => {
    document.title = 'Image to Vector Converter - Convert Image to Vector Online Free';
  }, []);

  const onPick = (e) => {
    const f = e.target.files?.[0];
    if (!f || !f.type.startsWith('image/')) return;
    setImageFile(f);
    setSvgResult('');
    if (preview) URL.revokeObjectURL(preview);
    setPreview(URL.createObjectURL(f));
  };

  const convert = async () => {
    if (!imageFile) return;
    setIsProcessing(true);
    try {
      const ImageTracerModule = await import('imagetracerjs');
      const ImageTracer = ImageTracerModule.default || ImageTracerModule;

      // imagetracerjs expects ImageData for imagedataToSVG in browser runtime.
      const objectUrl = URL.createObjectURL(imageFile);
      const img = new Image();
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
        img.src = objectUrl;
      });

      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth || img.width;
      canvas.height = img.naturalHeight || img.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        URL.revokeObjectURL(objectUrl);
        throw new Error('Canvas 2D context is not available');
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(objectUrl);

      // --- SMART AUTO-DETECTION ---
      let finalColors = colors;
      let finalPathOmit = pathOmit;
      let finalTolerance = tolerance;
      let finalBlur = blur;

      if (!showAdvanced) {
        const totalPixels = img.naturalWidth * img.naturalHeight;
        if (totalPixels < 400000) {
          finalColors = 32; finalPathOmit = 0; finalTolerance = 0.1; finalBlur = 0;
        } else if (totalPixels < 1500000) {
          finalColors = 64; finalPathOmit = 0; finalTolerance = 0.2; finalBlur = 0.3;
        } else {
          finalColors = 80; finalPathOmit = 0; finalTolerance = 0.3; finalBlur = 0.5;
        }
      }

      const svg = ImageTracer.imagedataToSVG(imgData, {
        numberofcolors: finalColors,
        pathomit: finalPathOmit,
        ltres: finalTolerance,
        qtres: finalTolerance,
        blurradius: finalBlur,
        blurdelta: 20,
        colorquantcycles: 5,        // More cycles = more accurate color detection
        mincolorratio: 0.0001,      // Detect even tiny color details
        linefilter: true,           // Noise Reduction
      });
      setSvgResult(svg);
    } catch (e) {
      console.error(e);
      alert('Vector conversion failed for this image.');
    } finally {
      setIsProcessing(false);
    }
  };

  const download = (content, filename, type) => {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const downloadSvg = () => {
    if (!svgResult) return;
    download(svgResult, `${imageFile.name.replace(/\.[^.]+$/, '')}.svg`, 'image/svg+xml');
  };

  const downloadEps = () => {
    if (!svgResult) return;
    const eps = buildEpsFromSvg(svgResult);
    download(eps, `${imageFile.name.replace(/\.[^.]+$/, '')}.eps`, 'application/postscript');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white py-12 px-4 text-center">
        <h1 className="text-3xl sm:text-4xl font-extrabold">Image to Vector Converter - Convert Image to Vector Online Free</h1>
      </div>
      <div className="flex-1 max-w-[1000px] w-full mx-auto px-4 py-8">
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 space-y-6">
          <input type="file" accept="image/*" onChange={onPick} className="w-full" />
          {preview && (
            <img src={preview} alt="Preview" className="max-h-64 object-contain mx-auto border border-[var(--border)] rounded-lg" />
          )}

          <div className="flex justify-center">
            <button 
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="text-xs font-bold text-[var(--muted)] hover:text-[var(--accent)] transition uppercase tracking-wider flex items-center gap-2"
            >
              {showAdvanced ? 'Hide Advanced Settings ▾' : 'Adjust Quality Manually (Optional) ▸'}
            </button>
          </div>

          {showAdvanced && (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 bg-[var(--bg)] p-4 rounded-xl border border-[var(--border)] animate-in fade-in slide-in-from-top-2 duration-300">
              <div>
                <label className="block text-xs font-bold text-[var(--muted)] uppercase mb-2">Colors: {colors}</label>
                <input type="range" min="2" max="64" value={colors} onChange={(e) => setColors(Number(e.target.value))} className="w-full accent-[#667eea]" />
              </div>
              <div>
                <label className="block text-xs font-bold text-[var(--muted)] uppercase mb-2">Simplify: {pathOmit}</label>
                <input type="range" min="0" max="20" value={pathOmit} onChange={(e) => setPathOmit(Number(e.target.value))} className="w-full accent-[#667eea]" />
              </div>
              <div>
                <label className="block text-xs font-bold text-[var(--muted)] uppercase mb-2">Blur: {blur}</label>
                <input type="range" min="0" max="5" step="0.5" value={blur} onChange={(e) => setBlur(Number(e.target.value))} className="w-full accent-[#667eea]" />
              </div>
              <div>
                <label className="block text-xs font-bold text-[var(--muted)] uppercase mb-2">Detail: {tolerance}</label>
                <input type="range" min="0.1" max="5" step="0.1" value={tolerance} onChange={(e) => setTolerance(Number(e.target.value))} className="w-full accent-[#667eea]" />
              </div>
            </div>
          )}

          <button
            onClick={convert}
            disabled={!imageFile || isProcessing}
            className="w-full py-3 rounded-xl text-white font-bold bg-gradient-to-r from-[#667eea] to-[#764ba2] disabled:opacity-50"
          >
            {isProcessing ? 'CONVERTING...' : 'CONVERT TO VECTOR'}
          </button>

          {svgResult && (
            <div className="flex flex-col sm:flex-row gap-3">
              <button onClick={downloadSvg} className="flex-1 py-3 rounded-xl bg-green-600 text-white font-bold">Download SVG</button>
              <button onClick={downloadEps} className="flex-1 py-3 rounded-xl bg-[#2563eb] text-white font-bold">Download EPS</button>
            </div>
          )}
        </div>

        <div className="mt-12 space-y-8">
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              If you work with logos, designs, or digital graphics, you have likely faced image quality loss when resizing. Raster images like JPG and PNG become blurry when scaled, but vector files such as SVG and EPS maintain perfect clarity.
            </p>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed mt-4">
              An image to vector converter helps you easily convert image to vector online free, turning low-resolution images into scalable, high-quality graphics.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">What is Image to Vector Conversion?</h2>
            <p className="text-[var(--fg)] text-base leading-relaxed">
              Image to vector conversion, also known as raster to vector, is the process of converting pixel-based images into paths and shapes. This allows you to convert image to vector formats that can be resized without losing quality.
            </p>
            <p className="text-[var(--fg)] text-base leading-relaxed mt-4">
              Whether you are converting PNG to vector or JPG to vector, the output remains sharp at any size.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">Why Convert Image to Vector?</h2>
            <p className="text-[var(--fg)] text-base leading-relaxed mb-4">Converting images into vector format offers several advantages:</p>
            <h3 className="text-xl sm:text-2xl font-semibold text-[var(--fg)] mb-3">Key Benefits</h3>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base leading-relaxed">
              <li>Perfect for logos and branding</li>
              <li>High-quality printing results</li>
              <li>Scalable without resolution loss</li>
              <li>Easy customization and editing</li>
              <li>Professional design output</li>
            </ul>
            <p className="text-[var(--fg)] text-base leading-relaxed mt-4">
              Using a PNG to EPS converter online ensures your designs are ready for both digital and print use.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">How the Image to Vector Converter Works</h2>
            <p className="text-[var(--fg)] text-base leading-relaxed mb-4">
              Modern tools use smart tracing and AI image to vector converter technology to simplify the process.
            </p>
            <h3 className="text-xl sm:text-2xl font-semibold text-[var(--fg)] mb-3">Simple Steps</h3>
            <ol className="list-decimal list-inside space-y-2 text-[var(--fg)] text-base leading-relaxed">
              <li>Upload your image (JPG, PNG, etc.)</li>
              <li>The tool automatically traces the image</li>
              <li>Convert it into SVG or EPS format</li>
              <li>Download your vector file</li>
            </ol>
            <p className="text-[var(--fg)] text-base leading-relaxed mt-4">
              You can easily convert image to vector online free without any design experience.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">Key Features of Image to Vector Tools</h2>
            <h3 className="text-xl sm:text-2xl font-semibold text-[var(--fg)] mb-3">Core Features</h3>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base leading-relaxed">
              <li>Supports PNG to vector and JPG to vector conversion</li>
              <li>Convert files using a PNG to EPS converter online</li>
              <li>High-quality vector output</li>
              <li>Fast and automatic processing</li>
              <li>No installation required</li>
              <li>Beginner-friendly interface</li>
            </ul>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">Common Use Cases</h2>
            <h3 className="text-xl sm:text-2xl font-semibold text-[var(--fg)] mb-3">Where You Can Use It</h3>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base leading-relaxed">
              <li>Convert logos into scalable vector format</li>
              <li>Create responsive website graphics</li>
              <li>Prepare designs for professional printing</li>
              <li>Turn hand-drawn sketches into digital artwork</li>
              <li>Use an AI image to vector converter for quick design tasks</li>
            </ul>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">Final Thoughts</h2>
            <p className="text-[var(--fg)] text-base leading-relaxed">
              An image to vector converter is an essential tool for designers, marketers, and businesses. Whether you need to convert image to vector, transform PNG to vector, or use a PNG to EPS converter online, these tools make the process fast, simple, and efficient.
            </p>
            <p className="text-[var(--fg)] text-base leading-relaxed mt-4">
              By using an AI image to vector converter, you can achieve professional-quality results in seconds without advanced design skills.
            </p>
          </section>
        </div>

        <div className="mt-12">
          <RelatedTools currentToolHref="/image-to-vector-eps" />
        </div>
      </div>

      <footer className="text-center py-6 text-[var(--muted)] text-sm border-t border-[var(--border)]">
        <Link to="/" className="text-[var(--accent)] no-underline hover:underline">Back to ToolKit Pro</Link>
      </footer>
    </div>
  );
};

export default ImageToVectorEPS;
