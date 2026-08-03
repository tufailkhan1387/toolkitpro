import { useState, useRef, useEffect, useCallback } from 'react';
import RelatedTools from './RelatedTools';
import { Link } from 'react-router-dom';


const STORAGE_KEY = 'tt_sticker_saves';
const CANVAS_SIZES = [
  { w: 512, h: 512, label: '512×512' },
  { w: 1024, h: 1024, label: '1024×1024' },
  { w: 512, h: 768, label: '512×768' },
  { w: 768, h: 512, label: '768×512' },
];

const FONTS = ['Arial', 'Comic Sans MS', 'Georgia', 'Impact', 'Times New Roman', 'Verdana', 'Courier New', 'Pacifico', 'Lobster'];
const FILTERS = [
  { id: 'none', label: 'None' },
  { id: 'grayscale', label: 'Grayscale' },
  { id: 'sepia', label: 'Sepia' },
  { id: 'brightness', label: 'Bright' },
  { id: 'contrast', label: 'Contrast' },
];

const createLayerId = () => `layer_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;

function sampleImageBackgroundColor(img) {
  try {
    const c = document.createElement('canvas');
    c.width = img.naturalWidth || img.width;
    c.height = img.naturalHeight || img.height;
    if (c.width === 0 || c.height === 0) return null;
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0);
    const w = c.width;
    const h = c.height;
    const pad = Math.max(1, Math.min(10, Math.floor(Math.min(w, h) * 0.05)));
    const samples = [];
    [[pad, pad], [w - 1 - pad, pad], [pad, h - 1 - pad], [w - 1 - pad, h - 1 - pad]].forEach(([x, y]) => {
      const d = ctx.getImageData(Math.max(0, x), Math.max(0, y), 1, 1);
      if (d && d.data[3] > 10) samples.push([d.data[0], d.data[1], d.data[2]]);
    });
    if (samples.length === 0) return null;
    const r = Math.round(samples.reduce((a, s) => a + s[0], 0) / samples.length);
    const g = Math.round(samples.reduce((a, s) => a + s[1], 0) / samples.length);
    const b = Math.round(samples.reduce((a, s) => a + s[2], 0) / samples.length);
    return `rgb(${r},${g},${b})`;
  } catch (_) {
    return null;
  }
}

function sampleImageBackgroundRgb(img) {
  try {
    const c = document.createElement('canvas');
    c.width = img.naturalWidth || img.width;
    c.height = img.naturalHeight || img.height;
    if (c.width === 0 || c.height === 0) return null;
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0);
    const w = c.width;
    const h = c.height;
    const pad = Math.max(1, Math.min(10, Math.floor(Math.min(w, h) * 0.05)));
    const samples = [];
    [[pad, pad], [w - 1 - pad, pad], [pad, h - 1 - pad], [w - 1 - pad, h - 1 - pad]].forEach(([x, y]) => {
      const d = ctx.getImageData(Math.max(0, x), Math.max(0, y), 1, 1);
      if (d && d.data[3] > 10) samples.push([d.data[0], d.data[1], d.data[2]]);
    });
    if (samples.length === 0) return null;
    const r = Math.round(samples.reduce((a, s) => a + s[0], 0) / samples.length);
    const g = Math.round(samples.reduce((a, s) => a + s[1], 0) / samples.length);
    const b = Math.round(samples.reduce((a, s) => a + s[2], 0) / samples.length);
    return { r, g, b };
  } catch (_) {
    return null;
  }
}

function analyzeContentBounds(img, bgRgb, colorTolerance = 35, alphaThreshold = 25) {
  try {
    const c = document.createElement('canvas');
    c.width = img.naturalWidth || img.width;
    c.height = img.naturalHeight || img.height;
    const w = c.width;
    const h = c.height;
    if (w === 0 || h === 0) return null;
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0);
    const data = ctx.getImageData(0, 0, w, h);
    const d = data.data;
    const br = bgRgb ? bgRgb.r : 255;
    const bg = bgRgb ? bgRgb.g : 255;
    const bb = bgRgb ? bgRgb.b : 255;
    let minX = w;
    let minY = h;
    let maxX = 0;
    let maxY = 0;
    const step = Math.max(1, Math.floor(Math.min(w, h) / 200));
    for (let y = 0; y < h; y += step) {
      for (let x = 0; x < w; x += step) {
        const i = (y * w + x) * 4;
        const a = d[i + 3];
        if (a < alphaThreshold) continue;
        const r = d[i];
        const g = d[i + 1];
        const b = d[i + 2];
        const diff = Math.abs(r - br) + Math.abs(g - bg) + Math.abs(b - bb);
        if (diff <= colorTolerance) continue;
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
    if (minX > maxX || minY > maxY) return null;
    const padding = Math.max(0, Math.min(20, Math.floor(Math.min(w, h) * 0.02)));
    const x = Math.max(0, minX - padding);
    const y = Math.max(0, minY - padding);
    const cw = Math.min(w - x, maxX - minX + 1 + padding * 2);
    const ch = Math.min(h - y, maxY - minY + 1 + padding * 2);
    if (cw < 10 || ch < 10) return null;
    return { x, y, w: cw, h: ch };
  } catch (_) {
    return null;
  }
}

const getFilterCss = (filterId) => {
  switch (filterId) {
    case 'grayscale': return 'grayscale(1)';
    case 'sepia': return 'sepia(1)';
    case 'brightness': return 'brightness(1.2)';
    case 'contrast': return 'contrast(1.2)';
    default: return 'none';
  }
};

const STICKER_SHAPES = [
  { id: 'square', label: 'Square', icon: '⬜' },
  { id: 'circle', label: 'Circle', icon: '⭕' },
  { id: 'rounded', label: 'Rounded', icon: '▢' },
  { id: 'star', label: 'Star', icon: '⭐' },
  { id: 'heart', label: 'Heart', icon: '❤️' },
  { id: 'hexagon', label: 'Hexagon', icon: '⬡' },
];

function drawStickerShapePath(ctx, w, h, shapeId) {
  const cx = w / 2;
  const cy = h / 2;
  const r = Math.min(w, h) / 2;
  ctx.beginPath();
  switch (shapeId) {
    case 'circle':
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      break;
    case 'rounded': {
      const rad = Math.min(w, h) * 0.15;
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(0, 0, w, h, rad);
      } else {
        const r = rad;
        ctx.moveTo(r, 0);
        ctx.lineTo(w - r, 0);
        ctx.quadraticCurveTo(w, 0, w, r);
        ctx.lineTo(w, h - r);
        ctx.quadraticCurveTo(w, h, w - r, h);
        ctx.lineTo(r, h);
        ctx.quadraticCurveTo(0, h, 0, h - r);
        ctx.lineTo(0, r);
        ctx.quadraticCurveTo(0, 0, r, 0);
        ctx.closePath();
      }
      break;
    }
    case 'star': {
      const points = 5;
      const outer = r;
      const inner = r * 0.4;
      for (let i = 0; i < points * 2; i++) {
        const radius = i % 2 === 0 ? outer : inner;
        const angle = (Math.PI * 2 * i) / (points * 2) - Math.PI / 2;
        const x = cx + radius * Math.cos(angle);
        const y = cy + radius * Math.sin(angle);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      break;
    }
    case 'heart': {
      const s = Math.min(w, h) / 4;
      const x0 = cx - s;
      const y0 = cy - s * 0.5;
      ctx.moveTo(x0 + s, y0 + s * 0.5);
      ctx.bezierCurveTo(x0 + s * 2, y0 - s * 0.8, x0 + s * 3.2, y0 + s * 1.2, x0 + s, y0 + s * 2.2);
      ctx.bezierCurveTo(x0, y0 + s * 1.2, x0 - s * 1.2, y0 - s * 0.8, x0 + s, y0 + s * 0.5);
      ctx.closePath();
      break;
    }
    case 'hexagon': {
      for (let i = 0; i < 6; i++) {
        const angle = (Math.PI / 3) * i - Math.PI / 6;
        const x = cx + r * Math.cos(angle);
        const y = cy + r * Math.sin(angle);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      break;
    }
    default:
      ctx.rect(0, 0, w, h);
  }
}

export default function StickerMaker() {
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);
  const containerRef = useRef(null);
  const imageCacheRef = useRef({});
  const drawCanvasRef = useRef(null);
  const [redrawTick, setRedrawTick] = useState(0);

  const [canvasSize, setCanvasSize] = useState({ w: 512, h: 512 });
  const [canvasBgColor, setCanvasBgColor] = useState(null);
  const [layers, setLayers] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [history, setHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [zoom, setZoom] = useState(1);
  const [tool, setTool] = useState('select');
  const [outline, setOutline] = useState({ enabled: true, width: 2, color: '#ffffff' });
  const [shadow, setShadow] = useState({ enabled: false, blur: 8, color: 'rgba(0,0,0,0.3)' });
  const [smoothEdges, setSmoothEdges] = useState(true);
  const [stickerShape, setStickerShape] = useState('circle');
  const [exportFormat, setExportFormat] = useState('png');
  const [exportScale, setExportScale] = useState(1);
  const [savedStickers, setSavedStickers] = useState([]);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [showLoadModal, setShowLoadModal] = useState(false);
  const [stickerName, setStickerName] = useState('');
  const [stickerCreatedMessage, setStickerCreatedMessage] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [eraserSize, setEraserSize] = useState(20);
  const [textConfig, setTextConfig] = useState({
    font: 'Comic Sans MS',
    size: 32,
    color: '#000000',
    strokeColor: '#ffffff',
    strokeWidth: 2,
    shadowBlur: 0,
    shadowColor: 'rgba(0,0,0,0.5)',
  });

  const pushHistory = useCallback((newLayers) => {
    setHistory((prev) => {
      const trimmed = prev.slice(0, historyIndex + 1);
      return [...trimmed, JSON.stringify(newLayers)].slice(-50);
    });
    setHistoryIndex((prev) => prev + 1);
  }, [historyIndex]);

  const undo = useCallback(() => {
    if (historyIndex <= 0) return;
    const next = historyIndex - 1;
    setHistoryIndex(next);
    try {
      setLayers(JSON.parse(history[next]));
    } catch (_) { }
  }, [history, historyIndex]);

  const redo = useCallback(() => {
    if (historyIndex >= history.length - 1) return;
    const next = historyIndex + 1;
    setHistoryIndex(next);
    try {
      setLayers(JSON.parse(history[next]));
    } catch (_) { }
  }, [history, historyIndex]);

  const drawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const { w, h } = canvasSize;
    canvas.width = w;
    canvas.height = h;
    ctx.clearRect(0, 0, w, h);

    const sorted = [...layers]
      .filter((l) => l.visible !== false)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

    sorted.forEach((layer) => {
      if (layer.type === 'image' && layer.src) {
        const cached = imageCacheRef.current[layer.id];
        if (cached && cached.complete && cached.naturalWidth) {
          const x = layer.x ?? 0;
          const y = layer.y ?? 0;
          const width = layer.width ?? cached.naturalWidth;
          const height = layer.height ?? cached.naturalHeight;
          const rotation = (layer.rotation ?? 0) * Math.PI / 180;
          const flipH = layer.flipH ? -1 : 1;
          const flipV = layer.flipV ? -1 : 1;
          const opacity = Math.min(1, Math.max(0, layer.opacity ?? 1));
          ctx.save();
          ctx.globalAlpha = opacity;
          ctx.filter = getFilterCss(layer.filter || 'none');
          ctx.translate(x + width / 2, y + height / 2);
          ctx.rotate(rotation);
          ctx.scale(flipH, flipV);
          ctx.translate(-width / 2, -height / 2);
          const crop = layer.cropRect;
          if (crop && crop.w > 0 && crop.h > 0) {
            ctx.drawImage(cached, crop.x, crop.y, crop.w, crop.h, 0, 0, width, height);
          } else {
            ctx.drawImage(cached, 0, 0, width, height);
          }
          ctx.restore();
        } else {
          if (!imageCacheRef.current[layer.id]) {
            const img = new Image();
            if (!layer.src.startsWith('data:')) img.crossOrigin = 'anonymous';
            img.onload = () => {
              setRedrawTick((r) => r + 1);
              drawCanvasRef.current?.();
            };
            img.src = layer.src;
            imageCacheRef.current[layer.id] = img;
          }
        }
        return;
      }
      if (layer.type === 'text' && layer.text) {
        ctx.save();
        ctx.font = `${layer.fontWeight || 'normal'} ${layer.size ?? 24}px ${layer.font ?? 'Arial'}`;
        ctx.fillStyle = layer.color ?? '#000000';
        ctx.textBaseline = 'top';
        const x = layer.x ?? 0;
        const y = layer.y ?? 0;
        if (layer.strokeWidth) {
          ctx.strokeStyle = layer.strokeColor ?? '#ffffff';
          ctx.lineWidth = layer.strokeWidth;
          ctx.strokeText(layer.text, x, y);
        }
        if (layer.shadowBlur) {
          ctx.shadowBlur = layer.shadowBlur;
          ctx.shadowColor = layer.shadowColor ?? 'rgba(0,0,0,0.5)';
        }
        ctx.fillText(layer.text, x, y);
        ctx.restore();
      }
    });
  }, [canvasSize, layers]);

  useEffect(() => {
    const ids = new Set(layers.map((l) => l.id));
    Object.keys(imageCacheRef.current).forEach((id) => {
      if (!ids.has(id)) delete imageCacheRef.current[id];
    });
  }, [layers]);

  useEffect(() => {
    if (!layers.some((l) => l.type === 'image')) setCanvasBgColor(null);
  }, [layers]);

  useEffect(() => {
    if (!stickerCreatedMessage) return;
    const t = setTimeout(() => setStickerCreatedMessage(false), 6000);
    return () => clearTimeout(t);
  }, [stickerCreatedMessage]);

  drawCanvasRef.current = drawCanvas;
  useEffect(() => {
    drawCanvas();
  }, [drawCanvas, redrawTick]);

  const handleFile = (files) => {
    const file = (files && files[0]) || (fileInputRef.current && fileInputRef.current.files && fileInputRef.current.files[0]);
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const src = e.target.result;
      const img = new Image();
      img.onload = () => {
        const sampledBg = sampleImageBackgroundColor(img);
        const bgRgb = sampleImageBackgroundRgb(img);
        if (sampledBg) setCanvasBgColor(sampledBg);
        if (layers.length === 0) setOutline((o) => ({ ...o, enabled: true }));
        const maxW = canvasSize.w;
        const maxH = canvasSize.h;
        let w = img.width;
        let h = img.height;
        if (w > maxW || h > maxH) {
          const r = Math.min(maxW / w, maxH / h);
          w = Math.round(w * r);
          h = Math.round(h * r);
        }
        const newLayer = {
          id: createLayerId(),
          type: 'image',
          src,
          originalWidth: img.width,
          originalHeight: img.height,
          x: Math.max(0, (canvasSize.w - w) / 2),
          y: Math.max(0, (canvasSize.h - h) / 2),
          width: w,
          height: h,
          rotation: 0,
          flipH: false,
          flipV: false,
          opacity: 1,
          filter: 'none',
          visible: true,
          locked: false,
          order: layers.length,
        };
        pushHistory(layers);
        setLayers((prev) => [...prev, newLayer]);
        setSelectedId(newLayer.id);
        setStickerCreatedMessage(true);
        if (fileInputRef.current) fileInputRef.current.value = '';

        requestAnimationFrame(() => {
          const bounds = analyzeContentBounds(img, bgRgb);
          if (bounds && bounds.w >= 20 && bounds.h >= 20) {
            const scale = Math.min(maxW / bounds.w, maxH / bounds.h, 1);
            const displayW = Math.round(bounds.w * scale);
            const displayH = Math.round(bounds.h * scale);
            const cx = Math.max(0, (canvasSize.w - displayW) / 2);
            const cy = Math.max(0, (canvasSize.h - displayH) / 2);
            setLayers((prev) =>
              prev.map((l) =>
                l.id === newLayer.id
                  ? {
                    ...l,
                    cropRect: { x: bounds.x, y: bounds.y, w: bounds.w, h: bounds.h },
                    width: displayW,
                    height: displayH,
                    x: cx,
                    y: cy,
                  }
                  : l
              )
            );
          }
        });
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    handleFile(e.dataTransfer.files);
  };

  const handleDragOver = (e) => e.preventDefault();

  const getSelectedLayer = () => layers.find((l) => l.id === selectedId);

  const updateLayer = (id, updates) => {
    setLayers((prev) => prev.map((l) => (l.id === id ? { ...l, ...updates } : l)));
  };

  const moveLayer = (id, direction) => {
    const idx = layers.findIndex((l) => l.id === id);
    if (idx === -1) return;
    const newLayers = [...layers];
    const swap = direction === 'up' ? idx - 1 : idx + 1;
    if (swap < 0 || swap >= newLayers.length) return;
    [newLayers[idx], newLayers[swap]] = [newLayers[swap], newLayers[idx]];
    newLayers.forEach((l, i) => (l.order = i));
    pushHistory(layers);
    setLayers(newLayers);
  };

  const deleteLayer = (id) => {
    pushHistory(layers);
    setLayers((prev) => prev.filter((l) => l.id !== id));
    if (selectedId === id) setSelectedId(null);
  };

  const addTextLayer = () => {
    const newLayer = {
      id: createLayerId(),
      type: 'text',
      text: 'Text',
      x: 50,
      y: 50,
      font: textConfig.font,
      size: textConfig.size,
      color: textConfig.color,
      strokeColor: textConfig.strokeColor,
      strokeWidth: textConfig.strokeWidth,
      shadowBlur: textConfig.shadowBlur,
      shadowColor: textConfig.shadowColor,
      visible: true,
      locked: false,
      order: layers.length,
    };
    pushHistory(layers);
    setLayers((prev) => [...prev, newLayer]);
    setSelectedId(newLayer.id);
  };

  const handleCanvasMouseDown = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;
    const sorted = [...layers].filter((l) => l.visible !== false).sort((a, b) => (b.order ?? 0) - (a.order ?? 0));
    for (const layer of sorted) {
      if (layer.type === 'image' && layer.src) {
        const lx = layer.x ?? 0;
        const ly = layer.y ?? 0;
        const lw = layer.width ?? 0;
        const lh = layer.height ?? 0;
        if (x >= lx && x <= lx + lw && y >= ly && y <= ly + lh) {
          setSelectedId(layer.id);
          setIsDragging(true);
          setDragStart({ x: x - lx, y: y - ly });
          return;
        }
      }
      if (layer.type === 'text') {
        const ctx = canvas.getContext('2d');
        ctx.font = `${layer.size ?? 24}px ${layer.font ?? 'Arial'}`;
        const metrics = ctx.measureText(layer.text);
        const lx = layer.x ?? 0;
        const ly = layer.y ?? 0;
        const lw = metrics.width;
        const lh = (layer.size ?? 24) * 1.2;
        if (x >= lx && x <= lx + lw && y >= ly && y <= ly + lh) {
          setSelectedId(layer.id);
          setIsDragging(true);
          setDragStart({ x: x - lx, y: y - ly });
          return;
        }
      }
    }
    setSelectedId(null);
  };

  const handleCanvasMouseMove = (e) => {
    if (!isDragging || !selectedId) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (e.clientX - rect.left) * scaleX - dragStart.x;
    const y = (e.clientY - rect.top) * scaleY - dragStart.y;
    updateLayer(selectedId, { x: Math.round(x), y: Math.round(y) });
  };

  const handleCanvasMouseUp = () => {
    if (isDragging) {
      pushHistory(layers);
      setIsDragging(false);
    }
  };

  const exportSticker = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const w = Math.round(canvasSize.w * exportScale);
    const h = Math.round(canvasSize.h * exportScale);
    const out = document.createElement('canvas');
    out.width = w;
    out.height = h;
    const ctx = out.getContext('2d');
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(canvas, 0, 0, canvasSize.w, canvasSize.h, 0, 0, w, h);

    if (stickerShape !== 'square') {
      ctx.save();
      drawStickerShapePath(ctx, w, h, stickerShape);
      ctx.globalCompositeOperation = 'destination-in';
      ctx.fillStyle = 'white';
      ctx.fill();
      ctx.restore();
    }

    if (outline.enabled && outline.width > 0) {
      ctx.save();
      drawStickerShapePath(ctx, w, h, stickerShape);
      ctx.strokeStyle = outline.color;
      ctx.lineWidth = outline.width * exportScale;
      ctx.stroke();
      ctx.restore();
    }

    const mime = exportFormat === 'webp' ? 'image/webp' : 'image/png';
    const ext = exportFormat === 'webp' ? 'webp' : 'png';
    out.toBlob(
      (blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `sticker_${Date.now()}.${ext}`;
        a.click();
        URL.revokeObjectURL(url);
      },
      mime,
      exportFormat === 'webp' ? 0.92 : undefined
    );
  };

  const loadSavedStickers = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      setSavedStickers(raw ? JSON.parse(raw) : []);
    } catch (_) {
      setSavedStickers([]);
    }
  };

  useEffect(() => {
    loadSavedStickers();
  }, [showLoadModal]);

  const saveSticker = () => {
    const name = (stickerName || `Sticker ${new Date().toLocaleString()}`).trim();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    const payload = {
      id: `sticker_${Date.now()}`,
      name,
      createdAt: new Date().toISOString(),
      canvasSize: { w: canvasSize.w, h: canvasSize.h },
      layers: layers.map((l) => ({ ...l })),
      thumbnail: dataUrl,
    };
    const list = [...savedStickers, payload];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    setSavedStickers(list);
    setShowSaveModal(false);
    setStickerName('');
  };

  const loadSticker = (saved) => {
    setCanvasSize(saved.canvasSize || { w: 512, h: 512 });
    setLayers(saved.layers || []);
    setHistory([]);
    setHistoryIndex(-1);
    setShowLoadModal(false);
  };

  const deleteSaved = (id) => {
    const next = savedStickers.filter((s) => s.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setSavedStickers(next);
  };

  useEffect(() => {
    document.title = 'Free Sticker Maker Online – Create Custom Stickers Easily';
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 'Use a free sticker maker online to design and generate unique stickers quickly. Upload images, add text, and create custom stickers for any project.');
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = 'Use a free sticker maker online to design and generate unique stickers quickly. Upload images, add text, and create custom stickers for any project.';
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

  const selected = getSelectedLayer();
  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < history.length - 1 && history.length > 0;

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      <div className="bg-gradient-to-r from-[#a855f7] to-[#ec4899] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <div className="text-5xl sm:text-6xl mb-4">🏷️</div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-3">
          Sticker Maker
        </h1>

      </div>

      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
          <h2 className="text-xl sm:text-2xl font-bold mb-6 text-[var(--fg)]">Create your sticker</h2>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left toolbar */}
            <div className="lg:col-span-3 space-y-4">
              <div className="border border-[var(--border)] rounded-xl p-4 bg-[var(--bg)]">
                <h3 className="font-semibold text-[var(--fg)] mb-3 text-sm">Canvas</h3>
                <div className="grid grid-cols-2 gap-2 mb-3">
                  {CANVAS_SIZES.map((s) => (
                    <button
                      key={`${s.w}x${s.h}`}
                      type="button"
                      onClick={() => {
                        pushHistory(layers);
                        setCanvasSize({ w: s.w, h: s.h });
                      }}
                      className={`px-3 py-2 rounded-lg text-xs font-medium border transition-colors ${canvasSize.w === s.w && canvasSize.h === s.h
                        ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                        : 'bg-[var(--bg)] border-[var(--border)] text-[var(--fg)] hover:bg-[var(--accent-soft)]'
                        }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/jpg,image/webp"
                  className="hidden"
                  onChange={(e) => handleFile(e.target.files)}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full py-2.5 rounded-lg border-2 border-dashed border-[var(--border)] bg-[var(--bg)] text-[var(--fg)] text-sm font-medium hover:border-[var(--accent)] hover:bg-[var(--accent-soft)] transition-colors"
                >
                  📤 Upload image
                </button>
                <p className="text-xs text-[var(--muted)] mt-2">or drag & drop onto the edit box</p>
                {(() => {
                  const firstImage = layers.find((l) => l.type === 'image' && l.src);
                  if (!firstImage) return null;
                  return (
                    <div className="mt-3 pt-3 border-t border-[var(--border)]">
                      <p className="text-xs font-medium text-[var(--fg)] mb-1">Your image (editing in box →)</p>
                      <img src={firstImage.src} alt="Your sticker" className="w-full max-h-24 object-contain rounded-lg border border-[var(--border)] bg-[var(--card-bg)]" />
                    </div>
                  );
                })()}
              </div>

              <div className="border border-[var(--border)] rounded-xl p-4 bg-[var(--bg)]">
                <h3 className="font-semibold text-[var(--fg)] mb-3 text-sm">Edit</h3>
                <div className="flex flex-wrap gap-2 mb-2">
                  <button
                    type="button"
                    onClick={() => setTool(tool === 'select' ? 'eraser' : 'select')}
                    className={`px-3 py-2 rounded-lg text-xs font-medium border ${tool === 'select' ? 'bg-[var(--accent)] text-white' : 'bg-[var(--bg)] border-[var(--border)]'}`}
                  >
                    Select
                  </button>
                  <button type="button" onClick={addTextLayer} className="px-3 py-2 rounded-lg text-xs font-medium border border-[var(--border)] bg-[var(--bg)] hover:bg-[var(--accent-soft)]">
                    Add text
                  </button>
                </div>
                {selected && (
                  <div className="space-y-2 pt-2 border-t border-[var(--border)]">
                    {selected.type === 'image' && (
                      <>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              pushHistory(layers);
                              updateLayer(selected.id, { rotation: ((selected.rotation ?? 0) + 90) % 360 });
                            }}
                            className="flex-1 py-1.5 rounded text-xs border border-[var(--border)] bg-[var(--bg)]"
                          >
                            Rotate 90°
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              pushHistory(layers);
                              updateLayer(selected.id, { flipH: !selected.flipH });
                            }}
                            className="flex-1 py-1.5 rounded text-xs border border-[var(--border)] bg-[var(--bg)]"
                          >
                            Flip H
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              pushHistory(layers);
                              updateLayer(selected.id, { flipV: !selected.flipV });
                            }}
                            className="flex-1 py-1.5 rounded text-xs border border-[var(--border)] bg-[var(--bg)]"
                          >
                            Flip V
                          </button>
                        </div>
                        <label className="block text-xs text-[var(--muted)]">Size (px)</label>
                        <div className="flex gap-1 mb-2">
                          <input
                            type="number"
                            min="1"
                            max="2048"
                            value={selected.width ?? 0}
                            onChange={(e) => updateLayer(selected.id, { width: Number(e.target.value) })}
                            className="flex-1 px-2 py-1 rounded border border-[var(--border)] bg-[var(--bg)] text-sm"
                          />
                          <span className="self-center text-[var(--muted)]">×</span>
                          <input
                            type="number"
                            min="1"
                            max="2048"
                            value={selected.height ?? 0}
                            onChange={(e) => updateLayer(selected.id, { height: Number(e.target.value) })}
                            className="flex-1 px-2 py-1 rounded border border-[var(--border)] bg-[var(--bg)] text-sm"
                          />
                        </div>
                        <label className="block text-xs text-[var(--muted)]">Opacity</label>
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={(selected.opacity ?? 1) * 100}
                          onChange={(e) => updateLayer(selected.id, { opacity: Number(e.target.value) / 100 })}
                          className="w-full"
                        />
                        <label className="block text-xs text-[var(--muted)]">Filter</label>
                        <select
                          value={selected.filter || 'none'}
                          onChange={(e) => updateLayer(selected.id, { filter: e.target.value })}
                          className="w-full px-2 py-1.5 rounded border border-[var(--border)] bg-[var(--bg)] text-sm"
                        >
                          {FILTERS.map((f) => (
                            <option key={f.id} value={f.id}>{f.label}</option>
                          ))}
                        </select>
                        {(selected.originalWidth != null || selected.width != null) && (
                          <>
                            <label className="block text-xs text-[var(--muted)] mt-2">Crop (source px)</label>
                            <div className="grid grid-cols-2 gap-1 text-xs">
                              <input
                                type="number"
                                min="0"
                                max={selected.originalWidth ?? selected.width}
                                value={selected.cropRect?.x ?? 0}
                                onChange={(e) => updateLayer(selected.id, { cropRect: { ...(selected.cropRect || { x: 0, y: 0, w: selected.originalWidth ?? selected.width, h: selected.originalHeight ?? selected.height }), x: Number(e.target.value) } })}
                                placeholder="X"
                                className="px-2 py-1 rounded border border-[var(--border)] bg-[var(--bg)]"
                              />
                              <input
                                type="number"
                                min="0"
                                max={selected.originalHeight ?? selected.height}
                                value={selected.cropRect?.y ?? 0}
                                onChange={(e) => updateLayer(selected.id, { cropRect: { ...(selected.cropRect || { x: 0, y: 0, w: selected.originalWidth ?? selected.width, h: selected.originalHeight ?? selected.height }), y: Number(e.target.value) } })}
                                placeholder="Y"
                                className="px-2 py-1 rounded border border-[var(--border)] bg-[var(--bg)]"
                              />
                              <input
                                type="number"
                                min="1"
                                max={selected.originalWidth ?? selected.width}
                                value={selected.cropRect?.w ?? (selected.originalWidth ?? selected.width)}
                                onChange={(e) => updateLayer(selected.id, { cropRect: { ...(selected.cropRect || { x: 0, y: 0, w: selected.originalWidth ?? selected.width, h: selected.originalHeight ?? selected.height }), w: Number(e.target.value) } })}
                                placeholder="W"
                                className="px-2 py-1 rounded border border-[var(--border)] bg-[var(--bg)]"
                              />
                              <input
                                type="number"
                                min="1"
                                max={selected.originalHeight ?? selected.height}
                                value={selected.cropRect?.h ?? (selected.originalHeight ?? selected.height)}
                                onChange={(e) => updateLayer(selected.id, { cropRect: { ...(selected.cropRect || { x: 0, y: 0, w: selected.originalWidth ?? selected.width, h: selected.originalHeight ?? selected.height }), h: Number(e.target.value) } })}
                                placeholder="H"
                                className="px-2 py-1 rounded border border-[var(--border)] bg-[var(--bg)]"
                              />
                            </div>
                          </>
                        )}
                      </>
                    )}
                    {selected.type === 'text' && (
                      <>
                        <input
                          type="text"
                          value={selected.text}
                          onChange={(e) => updateLayer(selected.id, { text: e.target.value })}
                          className="w-full px-2 py-1.5 rounded border border-[var(--border)] bg-[var(--bg)] text-sm"
                        />
                        <select
                          value={selected.font}
                          onChange={(e) => updateLayer(selected.id, { font: e.target.value })}
                          className="w-full px-2 py-1.5 rounded border border-[var(--border)] bg-[var(--bg)] text-sm"
                        >
                          {FONTS.map((f) => (
                            <option key={f} value={f}>{f}</option>
                          ))}
                        </select>
                        <div className="flex gap-2">
                          <input
                            type="color"
                            value={selected.color ?? '#000000'}
                            onChange={(e) => updateLayer(selected.id, { color: e.target.value })}
                            className="w-8 h-8 rounded border border-[var(--border)] cursor-pointer"
                          />
                          <input
                            type="number"
                            min="8"
                            max="120"
                            value={selected.size ?? 24}
                            onChange={(e) => updateLayer(selected.id, { size: Number(e.target.value) })}
                            className="flex-1 px-2 py-1 rounded border border-[var(--border)] bg-[var(--bg)] text-sm"
                          />
                        </div>
                        <label className="flex items-center gap-2 text-xs">
                          <input
                            type="checkbox"
                            checked={(selected.strokeWidth ?? 0) > 0}
                            onChange={(e) => updateLayer(selected.id, { strokeWidth: e.target.checked ? 2 : 0 })}
                          />
                          Stroke
                        </label>
                        {((selected.strokeWidth ?? 0) > 0) && (
                          <input
                            type="color"
                            value={selected.strokeColor ?? '#ffffff'}
                            onChange={(e) => updateLayer(selected.id, { strokeColor: e.target.value })}
                            className="w-full h-8 rounded border border-[var(--border)]"
                          />
                        )}
                      </>
                    )}
                  </div>
                )}
              </div>

              <div className="border border-[var(--border)] rounded-xl p-4 bg-[var(--bg)]">
                <h3 className="font-semibold text-[var(--fg)] mb-3 text-sm">Sticker shape</h3>
                <p className="text-xs text-[var(--muted)] mb-2">Shape of your sticker when you download</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {STICKER_SHAPES.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setStickerShape(s.id)}
                      className={`flex flex-col items-center justify-center py-2 px-2 rounded-lg border text-xs font-medium transition-colors ${stickerShape === s.id
                        ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                        : 'border-[var(--border)] bg-[var(--card-bg)] text-[var(--fg)] hover:bg-[var(--accent-soft)]'
                        }`}
                      title={s.label}
                    >
                      <span className="text-base mb-0.5">{s.icon}</span>
                      <span>{s.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="border border-[var(--border)] rounded-xl p-4 bg-[var(--bg)]">
                <h3 className="font-semibold text-[var(--fg)] mb-3 text-sm">Styling (export)</h3>
                <label className="flex items-center gap-2 text-xs mb-2">
                  <input type="checkbox" checked={outline.enabled} onChange={(e) => setOutline((o) => ({ ...o, enabled: e.target.checked }))} />
                  Outline
                </label>
                {outline.enabled && (
                  <div className="flex gap-2 mb-2">
                    <input
                      type="number"
                      min="0"
                      max="20"
                      value={outline.width}
                      onChange={(e) => setOutline((o) => ({ ...o, width: Number(e.target.value) }))}
                      className="w-16 px-2 py-1 rounded border border-[var(--border)] bg-[var(--bg)] text-sm"
                    />
                    <input
                      type="color"
                      value={outline.color}
                      onChange={(e) => setOutline((o) => ({ ...o, color: e.target.value }))}
                      className="flex-1 h-8 rounded border border-[var(--border)]"
                    />
                  </div>
                )}
                <label className="flex items-center gap-2 text-xs mb-2">
                  <input type="checkbox" checked={shadow.enabled} onChange={(e) => setShadow((s) => ({ ...s, enabled: e.target.checked }))} />
                  Shadow
                </label>
                <label className="flex items-center gap-2 text-xs">
                  <input type="checkbox" checked={smoothEdges} onChange={(e) => setSmoothEdges(e.target.checked)} />
                  Smooth edges
                </label>
              </div>

              <div className="border border-[var(--border)] rounded-xl p-4 bg-[var(--bg)]">
                <h3 className="font-semibold text-[var(--fg)] mb-3 text-sm">Export</h3>
                <div className="flex gap-2 mb-2">
                  <button
                    type="button"
                    onClick={() => setExportFormat('png')}
                    className={`flex-1 py-2 rounded text-xs font-medium border ${exportFormat === 'png' ? 'bg-[var(--accent)] text-white' : 'border-[var(--border)]'}`}
                  >
                    PNG
                  </button>
                  <button
                    type="button"
                    onClick={() => setExportFormat('webp')}
                    className={`flex-1 py-2 rounded text-xs font-medium border ${exportFormat === 'webp' ? 'bg-[var(--accent)] text-white' : 'border-[var(--border)]'}`}
                  >
                    WebP
                  </button>
                </div>
                <label className="block text-xs text-[var(--muted)] mb-1">Scale (resolution)</label>
                <select
                  value={exportScale}
                  onChange={(e) => setExportScale(Number(e.target.value))}
                  className="w-full px-2 py-1.5 rounded border border-[var(--border)] bg-[var(--bg)] text-sm mb-3"
                >
                  <option value={0.5}>0.5×</option>
                  <option value={1}>1×</option>
                  <option value={2}>2×</option>
                  <option value={3}>3×</option>
                </select>
                <button
                  type="button"
                  onClick={exportSticker}
                  className="w-full py-2.5 rounded-lg bg-[var(--accent)] text-white font-medium text-sm hover:opacity-90 transition-opacity"
                >
                  Download sticker
                </button>
              </div>

              <div className="border border-[var(--border)] rounded-xl p-4 bg-[var(--bg)]">
                <h3 className="font-semibold text-[var(--fg)] mb-3 text-sm">Save / Load</h3>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowSaveModal(true)}
                    className="flex-1 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-sm hover:bg-[var(--accent-soft)]"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowLoadModal(true)}
                    className="flex-1 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-sm hover:bg-[var(--accent-soft)]"
                  >
                    My stickers
                  </button>
                </div>
              </div>
            </div>

            {/* Right: Image preview & edit area */}
            <div className="lg:col-span-9 flex flex-col gap-4">
              {stickerCreatedMessage && layers.some((l) => l.type === 'image') && (
                <div className="rounded-xl p-4 bg-[var(--accent-soft)] border border-[var(--accent)] text-[var(--fg)] flex items-center justify-between gap-3">
                  <p className="text-sm font-medium m-0">
                    Sticker created from your image. It’s in the edit box below — add text, resize, change shape, or download.
                  </p>
                  <button
                    type="button"
                    onClick={() => setStickerCreatedMessage(false)}
                    className="shrink-0 px-2 py-1 rounded text-xs border border-[var(--border)] hover:bg-[var(--bg)]"
                  >
                    Dismiss
                  </button>
                </div>
              )}
              <div className="border border-[var(--border)] rounded-xl p-4 bg-[var(--bg)]">
                <h3 className="font-semibold text-[var(--fg)] mb-1">Image preview &amp; edit (right side)</h3>
                <p className="text-sm text-[var(--muted)] mb-0">
                  {layers.length === 0
                    ? 'Upload an image — a sticker is created automatically and shown in the edit box below. Use the left panel to add text, resize, rotate, change shape, and more.'
                    : 'Your sticker (from your uploaded image) is in the edit box below. Add text, drag to move, resize, rotate, flip, change shape, or download.'}
                </p>
              </div>
              <div className="border border-[var(--border)] rounded-xl p-4 bg-[var(--bg)] flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={undo}
                  disabled={!canUndo}
                  className="px-3 py-2 rounded-lg text-sm border border-[var(--border)] bg-[var(--bg)] disabled:opacity-50"
                >
                  Undo
                </button>
                <button
                  type="button"
                  onClick={redo}
                  disabled={!canRedo}
                  className="px-3 py-2 rounded-lg text-sm border border-[var(--border)] bg-[var(--bg)] disabled:opacity-50"
                >
                  Redo
                </button>
                <div className="flex items-center gap-2 ml-2">
                  <button type="button" onClick={() => setZoom((z) => Math.max(0.25, z - 0.25))} className="w-8 h-8 rounded border border-[var(--border)] text-lg leading-none">−</button>
                  <span className="text-sm text-[var(--muted)] min-w-[3rem] text-center">{Math.round(zoom * 100)}%</span>
                  <button type="button" onClick={() => setZoom((z) => Math.min(2, z + 0.25))} className="w-8 h-8 rounded border border-[var(--border)] text-lg leading-none">+</button>
                </div>
              </div>

              <div
                ref={containerRef}
                className="flex-1 min-h-[320px] rounded-xl border-2 border-dashed border-[var(--accent)] bg-[var(--bg)] overflow-auto flex flex-col items-center justify-start p-4 relative"
                onDrop={handleDrop}
                onDragOver={handleDragOver}
              >
                {layers.length === 0 && (
                  <p className="absolute top-4 left-1/2 -translate-x-1/2 text-sm text-[var(--muted)] bg-[var(--card-bg)] px-4 py-2 rounded-lg border border-[var(--border)] z-10 pointer-events-none">
                    Drop image here or click &quot;Upload image&quot; on the left
                  </p>
                )}
                <div style={{ transform: `scale(${zoom})`, transformOrigin: 'top center' }} className="mt-2">
                  <canvas
                    ref={canvasRef}
                    width={canvasSize.w}
                    height={canvasSize.h}
                    className="max-w-full border border-[var(--border)] shadow-lg cursor-crosshair"
                    style={
                      canvasBgColor
                        ? { backgroundColor: canvasBgColor }
                        : {
                          backgroundImage: 'linear-gradient(45deg, #ccc 25%, transparent 25%), linear-gradient(-45deg, #ccc 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #ccc 75%), linear-gradient(-45deg, transparent 75%, #ccc 75%)',
                          backgroundSize: '16px 16px',
                          backgroundPosition: '0 0, 0 8px, 8px -8px, -8px 0px',
                          backgroundColor: '#f0f0f0',
                        }
                    }
                    onMouseDown={handleCanvasMouseDown}
                    onMouseMove={handleCanvasMouseMove}
                    onMouseUp={handleCanvasMouseUp}
                    onMouseLeave={handleCanvasMouseUp}
                  />
                </div>
              </div>

              <div className="border border-[var(--border)] rounded-xl p-4 bg-[var(--bg)]">
                <h3 className="font-semibold text-[var(--fg)] mb-3 text-sm">Layers</h3>
                {layers.length === 0 ? (
                  <p className="text-sm text-[var(--muted)]">No layers. Upload an image or add text.</p>
                ) : (
                  <ul className="space-y-1 max-h-48 overflow-y-auto">
                    {[...layers].sort((a, b) => (b.order ?? 0) - (a.order ?? 0)).map((layer) => (
                      <li
                        key={layer.id}
                        className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm ${selectedId === layer.id ? 'border-[var(--accent)] bg-[var(--accent-soft)]' : 'border-[var(--border)] bg-[var(--bg)]'
                          }`}
                      >
                        <button type="button" onClick={() => setSelectedId(layer.id)} className="flex-1 text-left truncate">
                          {layer.type === 'image' ? '🖼️ Image' : '📝 ' + (layer.text || 'Text')}
                        </button>
                        <button
                          type="button"
                          onClick={() => moveLayer(layer.id, 'up')}
                          className="p-1 rounded hover:bg-[var(--accent-soft)]"
                          title="Bring forward"
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          onClick={() => moveLayer(layer.id, 'down')}
                          className="p-1 rounded hover:bg-[var(--accent-soft)]"
                          title="Send backward"
                        >
                          ↓
                        </button>
                        <button
                          type="button"
                          onClick={() => updateLayer(layer.id, { visible: !layer.visible })}
                          className="p-1 rounded hover:bg-[var(--accent-soft)]"
                          title={layer.visible !== false ? 'Hide' : 'Show'}
                        >
                          {layer.visible !== false ? '👁' : '👁‍🗨'}
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteLayer(layer.id)}
                          className="p-1 rounded hover:bg-[var(--error)] hover:text-white"
                          title="Delete"
                        >
                          🗑
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </div>


        <div className="mt-12">
          <RelatedTools currentToolHref="/sticker-maker" />
        </div>

        {/* Content Sections */}
        <div className="mt-16 space-y-12">
          {/* H1 / Intro */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h1 className="text-2xl sm:text-3xl font-bold mb-4 text-[var(--fg)]">
              Free Sticker Maker Online – Create Custom Stickers Easily
            </h1>
            <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed mb-4">
              Custom stickers have become a fun and creative way to express ideas, promote brands, and personalize messages. A free sticker maker online allows users to design and generate unique stickers quickly without using complicated software.
            </p>
            <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed mb-4">
              A sticker maker is an easy-to-use tool that lets you upload images, add text, and design creative stickers in just a few steps. Whether you want to build stickers for messaging apps, social media, branding, or personal use, an online sticker maker provides a fast and user-friendly solution.
            </p>
            <p className="text-[var(--muted)] text-base sm:text-lg leading-relaxed">
              If you are looking for a simple way to create stickers online, this sticker design tool helps you design and export custom stickers quickly and efficiently.
            </p>
          </section>

          {/* What is a Sticker Maker? */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4 text-[var(--fg)]">
              What is a Sticker Maker?
            </h2>
            <p className="text-base text-[var(--muted)] mb-4 leading-relaxed">
              A sticker maker or sticker creator is an online tool that allows users to design customized digital stickers using images, text, shapes, and graphic elements. With a sticker creator online, you can easily turn photos or designs into unique stickers for different platforms.
            </p>
            <h3 className="text-xl font-bold mb-3 text-[var(--fg)] mt-6">You can use it to:</h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              {[
                'Create personalized stickers',
                'Convert images into stickers',
                'Design stickers for messaging apps',
                'Generate fun stickers for social media',
                'Create branding or promotional stickers'
              ].map((item, index) => (
                <li key={index} className="flex items-start gap-3 text-[var(--muted)] p-4 bg-[var(--bg)] border border-[var(--border)] rounded-xl">
                  <span className="text-[var(--accent)] text-xl leading-none mt-1">•</span>
                  {item}
                </li>
              ))}
            </ul>
            <p className="text-base text-[var(--muted)] leading-relaxed">
              A sticker generator or custom sticker maker makes it easy to transform any image or idea into a creative digital sticker.
            </p>
          </section>

          {/* Why Use an Online Sticker Maker? */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-6 text-[var(--fg)]">
              Why Use an Online Sticker Maker?
            </h2>
            <p className="text-base text-[var(--muted)] mb-6">
              Creating stickers using traditional graphic software can be difficult and time-consuming. An online sticker maker simplifies the process and allows anyone to design stickers quickly. It helps you:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
              {[
                'Design stickers quickly',
                'Customize images easily',
                'Add text, shapes, and effects',
                'Create unique sticker designs',
                'Save time compared to complex editing software'
              ].map((useCase, index) => (
                <div key={index} className="bg-[var(--bg)] p-4 rounded-xl border border-[var(--border)] hover:border-[var(--accent)] transition-colors">
                  <p className="text-sm font-medium text-[var(--muted)]">{useCase}</p>
                </div>
              ))}
            </div>
            <p className="text-base text-[var(--muted)] mt-6 italic">
              Using a sticker design generator or sticker builder makes sticker creation simple for both beginners and professionals.
            </p>
          </section>

          {/* How to Use the Sticker Maker */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-6 text-[var(--fg)] text-center">
              How to Use the Sticker Maker
            </h2>
            <p className="text-base text-[var(--muted)] mb-6 text-center">
              Using a sticker creator online is simple and requires only a few steps:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              {[
                { step: '1', title: 'Upload', desc: 'Upload the image you want to convert into a sticker' },
                { step: '2', title: 'Edit', desc: 'Crop or edit the image if needed' },
                { step: '3', title: 'Design', desc: 'Add text, shapes, or design elements' },
                { step: '4', title: 'Preview', desc: 'Preview your sticker design' },
                { step: '5', title: 'Download', desc: 'Download or export the finished sticker' }
              ].map((item, index) => (
                <div key={index} className="flex flex-col items-center text-center p-4 bg-[var(--bg)] rounded-xl border border-[var(--border)] shadow-sm">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#a855f7] to-[#ec4899] text-white flex items-center justify-center font-bold text-lg mb-4 shadow-md">
                    {item.step}
                  </div>
                  <h4 className="font-semibold text-[var(--fg)] mb-2 text-sm">{item.title}</h4>
                  <p className="text-xs text-[var(--muted)]">{item.desc}</p>
                </div>
              ))}
            </div>
            <p className="text-base text-[var(--muted)] mt-6 text-center italic">
              Within minutes, your custom sticker creator will generate a sticker ready for use.
            </p>
          </section>

          {/* Key Features */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-6 text-[var(--fg)]">
              Key Features of Sticker Maker
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              {[
                { title: 'Easy Image Upload', desc: 'Upload photos and instantly convert them into stickers using a photo sticker maker.' },
                { title: 'Custom Sticker Design', desc: 'Add text, shapes, and design elements to personalize your sticker.' },
                { title: 'Image Cropping and Editing', desc: 'Adjust images to create the perfect sticker layout.' },
                { title: 'Quick Sticker Generation', desc: 'Instantly generate stickers using the sticker generator.' },
                { title: 'Free Online Tool', desc: 'Access the free sticker maker online from any device without installation.' }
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
          </section>

          {/* Who Should Use This Tool? */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4 text-[var(--fg)]">
              Who Should Use This Tool?
            </h2>
            <p className="text-base text-[var(--muted)] mb-4">
              A custom sticker maker is useful for many users who want to design creative stickers quickly:
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[var(--muted)] mb-6">
              {[
                'Social media users',
                'Content creators',
                'Graphic designers',
                'Marketing professionals',
                'Students and educators',
                'Anyone who enjoys creating custom stickers'
              ].map((user, index) => (
                <li key={index} className="flex items-center gap-3 bg-[var(--bg)] border border-[var(--border)] p-3 rounded-xl">
                  <span className="text-[var(--accent)] font-bold">»</span>
                  {user}
                </li>
              ))}
            </ul>
            <p className="text-base text-[var(--muted)] leading-relaxed">
              For example, many people use a WhatsApp sticker maker to create personalized stickers for chats and conversations.
            </p>
          </section>

          {/* Common Use Cases */}
          <section className="bg-[var(--card-bg)] text-[var(--fg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-6">
              Common Use Cases
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              {[
                'Creating stickers for messaging apps',
                'Designing social media stickers',
                'Personalizing photos and images',
                'Creating promotional brand stickers',
                'Designing creative digital artwork'
              ].map((useCase, index) => (
                <div key={index} className="bg-[var(--bg)] p-4 rounded-xl border border-[var(--border)] hover:border-[var(--accent)] transition-colors">
                  <p className="text-sm font-medium flex items-center gap-2">
                    <span className="text-[var(--accent)]">•</span> {useCase}
                  </p>
                </div>
              ))}
            </div>
            <p className="text-base text-[var(--muted)]">
              These stickers can be used for both personal and professional projects.
            </p>
          </section>

          {/* Sticker Maker vs Traditional Design Tools */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-6 text-[var(--fg)] text-center">
              Sticker Maker vs Traditional Design Tools
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-[var(--bg)] border border-[var(--error)] rounded-xl p-6">
                <h3 className="text-xl font-bold text-[var(--error)] mb-4 flex items-center gap-2">
                  <span>✕</span> Traditional Design Tools
                </h3>
                <ul className="space-y-3">
                  {['Require design skills', 'Complex software interface', 'Time-consuming editing process', 'Requires installation'].map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-[var(--muted)] text-sm">
                      <span className="text-[var(--error)] mt-0.5">•</span> {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="bg-[var(--success-soft)] border border-[var(--success)] rounded-xl p-6">
                <h3 className="text-xl font-bold text-[var(--success)] mb-4 flex items-center gap-2">
                  <span>✓</span> Sticker Maker Tool
                </h3>
                <ul className="space-y-3">
                  {['Beginner-friendly interface', 'Quick sticker creation', 'Simple online workflow', 'Works directly in the browser'].map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-[var(--success)] text-sm font-medium">
                      <span className="text-[var(--success)] mt-0.5">•</span> {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <p className="text-base text-[var(--muted)] mt-6 text-center">
              Using a sticker creator online makes sticker design faster and more accessible.
            </p>
          </section>

          {/* Benefits of Using an Online Sticker Maker */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-6 text-[var(--fg)]">
              Benefits of Using an Online Sticker Maker
            </h2>
            <div className="flex flex-wrap gap-3 mb-6">
              {[
                'Easy sticker creation process',
                'No design experience required',
                'Quick customization options',
                'Saves time compared to complex software',
                'Accessible from any device'
              ].map((benefit, index) => (
                <span key={index} className="inline-block px-4 py-2 bg-[var(--accent-soft)] text-[var(--accent)] rounded-full text-sm font-medium border border-[var(--accent)]/20">
                  {benefit}
                </span>
              ))}
            </div>
            <p className="text-base text-[var(--muted)]">
              A photo sticker maker allows users to transform images into creative stickers within seconds.
            </p>
          </section>

          {/* FAQ Section */}
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-6 text-[var(--fg)]">
              Frequently Asked Questions (FAQs)
            </h2>
            <div className="space-y-6">
              {[
                {
                  q: 'Is the sticker maker free to use?',
                  a: 'Yes, a free sticker maker online allows users to create and download stickers without paying.'
                },
                {
                  q: 'Can I create stickers from my photos?',
                  a: 'Yes, you can upload photos and convert them using a photo sticker maker or sticker generator.'
                },
                {
                  q: 'Do I need design skills to use this tool?',
                  a: 'No, the sticker creator online interface is simple and beginner-friendly.'
                },
                {
                  q: 'Can I download the stickers?',
                  a: 'Yes, once your design is ready, you can download the sticker instantly.'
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
          </section>

          {/* Conclusion / CTA */}
          <section className="bg-gradient-to-br from-[var(--card-bg)] to-[var(--accent-soft)] border border-[var(--border)] rounded-xl p-8 sm:p-10 shadow-xl text-center">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4 text-[var(--fg)]">
              Conclusion
            </h2>
            <p className="text-base sm:text-lg text-[var(--muted)] max-w-3xl mx-auto mb-8 leading-relaxed">
              A free sticker maker online is a powerful and easy tool for anyone who wants to create stickers online without using complex graphic software. Whether you want to design stickers for messaging apps, social media, or branding, a sticker creator, sticker generator, or sticker builder helps you create professional and creative stickers quickly.
            </p>
          </section>
        </div>


      </div>

      {/* Save modal */}
      {showSaveModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/50" onClick={() => setShowSaveModal(false)}>
          <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 max-w-sm w-full shadow-xl" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-semibold text-lg mb-3 text-[var(--fg)]">Save sticker</h3>
            <input
              type="text"
              value={stickerName}
              onChange={(e) => setStickerName(e.target.value)}
              placeholder="Sticker name"
              className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[var(--fg)] mb-4"
            />
            <div className="flex gap-2">
              <button type="button" onClick={saveSticker} className="flex-1 py-2 rounded-lg bg-[var(--accent)] text-white font-medium">Save</button>
              <button type="button" onClick={() => setShowSaveModal(false)} className="flex-1 py-2 rounded-lg border border-[var(--border)]">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Load modal */}
      {showLoadModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/50" onClick={() => setShowLoadModal(false)}>
          <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 max-w-md w-full max-h-[80vh] overflow-hidden flex flex-col shadow-xl" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-semibold text-lg mb-3 text-[var(--fg)]">My stickers</h3>
            <div className="overflow-y-auto flex-1 space-y-2">
              {savedStickers.length === 0 ? (
                <p className="text-sm text-[var(--muted)]">No saved stickers yet.</p>
              ) : (
                savedStickers.map((s) => (
                  <div key={s.id} className="flex items-center gap-3 p-3 rounded-lg border border-[var(--border)] bg-[var(--bg)]">
                    {s.thumbnail && <img src={s.thumbnail} alt="" className="w-12 h-12 object-contain rounded border border-[var(--border)]" />}
                    <div className="flex-1 min-w-0">
                      <div className="font-medium truncate text-[var(--fg)]">{s.name}</div>
                      <div className="text-xs text-[var(--muted)]">{s.createdAt ? new Date(s.createdAt).toLocaleDateString() : ''}</div>
                    </div>
                    <div className="flex gap-1">
                      <button type="button" onClick={() => loadSticker(s)} className="px-3 py-1.5 rounded bg-[var(--accent)] text-white text-sm">Open</button>
                      <button type="button" onClick={() => deleteSaved(s.id)} className="px-3 py-1.5 rounded border border-[var(--error)] text-[var(--error)] text-sm">Delete</button>
                    </div>
                  </div>
                ))
              )}
            </div>
            <button type="button" onClick={() => setShowLoadModal(false)} className="mt-4 w-full py-2 rounded-lg border border-[var(--border)]">Close</button>
          </div>
        </div>
      )}
      <footer className="text-center py-6 sm:py-8 text-[var(--muted)] text-xs sm:text-sm border-t border-[var(--border)] mt-8">
        <p>
          <Link to="/" className="text-[var(--accent)] no-underline hover:underline">
            Back to ToolKit Pro
          </Link>
        </p>
      </footer>
    </div>
  );
}
