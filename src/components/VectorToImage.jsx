import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiUrl, assetUrl } from '../lib/api';
import RelatedTools from './RelatedTools';

const VectorToImage = () => {
  const [vectorFile, setVectorFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [format, setFormat] = useState('png');
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [result, setResult] = useState(null);

  useEffect(() => {
    document.title = 'Vector to Image - Convert SVG/EPS to PNG/JPG Online Free';
  }, []);

  const onPick = (e) => {
    const f = e.target.files?.[0];
    setError('');
    setSuccessMessage('');
    setResult(null);

    if (!f) return;

    const fileExtension = f.name.split('.').pop().toLowerCase();
    const mimeType = f.type;

    const allowedExtensions = ['svg', 'eps'];
    const allowedMimes = ['image/svg+xml', 'application/postscript', 'image/x-eps'];

    if (!allowedExtensions.includes(fileExtension) && !allowedMimes.includes(mimeType)) {
      setError(`❌ Unsupported file format: ${fileExtension.toUpperCase()}. Please use SVG or EPS files.`);
      return;
    }

    setVectorFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const convert = async () => {
    if (!vectorFile) {
      setError('❌ Please select a vector file (SVG or EPS) first');
      return;
    }

    setError('');
    setSuccessMessage('');
    setIsProcessing(true);

    try {
      const formData = new FormData();
      formData.append('file', vectorFile);
      formData.append('format', format);

      const response = await fetch(apiUrl('/vector/convert'), {
        method: 'POST',
        body: formData,
        timeout: 30000
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `Server error: ${response.status}`);
      }

      const data = await response.json();

      if (data.success) {
        setResult(data.data);
        setSuccessMessage(`✅ Conversion successful! File size: ${data.data.sizeKB} KB`);
      } else {
        throw new Error(data.error || 'Conversion failed');
      }
    } catch (e) {
      console.error('Conversion error:', e);
      const errorMsg = e.message || 'Conversion failed. Please try again.';
      if (errorMsg.includes('Ghostscript')) {
        setError(`❌ ${errorMsg}\n\n💡 Tip: EPS conversion requires Ghostscript to be installed on the server.`);
      } else {
        setError(`❌ ${errorMsg}`);
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const download = () => {
    if (!result) return;
    const link = document.createElement('a');
    link.href = assetUrl(result.path);
    link.download = result.filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white py-12 px-4 text-center">
        <h1 className="text-3xl sm:text-4xl font-extrabold">Vector to Image - Convert SVG/EPS to PNG/JPG Online Free</h1>
      </div>
      <div className="flex-1 max-w-[1000px] w-full mx-auto px-4 py-8">
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 space-y-6">
          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-300 dark:border-red-700 rounded-lg p-4 text-red-800 dark:text-red-200">
              <p className="font-semibold">{error}</p>
            </div>
          )}

          {successMessage && (
            <div className="bg-green-50 dark:bg-green-900/20 border border-green-300 dark:border-green-700 rounded-lg p-4 text-green-800 dark:text-green-200">
              <p className="font-semibold">{successMessage}</p>
            </div>
          )}

          <input type="file" accept=".svg,.eps,image/svg+xml,application/postscript" onChange={onPick} className="w-full" />

          {preview && (
            <div className="bg-gray-100 dark:bg-gray-800 rounded-lg p-4">
              <p className="text-sm font-semibold text-[var(--fg)] mb-2">📄 File Preview:</p>
              <p className="text-sm text-[var(--muted)]">{vectorFile.name}</p>
              <p className="text-xs text-[var(--muted)]">Size: {(vectorFile.size / 1024).toFixed(2)} KB</p>
            </div>
          )}

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-[var(--fg)] mb-2">Output Format:</label>
              <select value={format} onChange={(e) => setFormat(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[var(--fg)]">
                <option value="png">PNG (Lossless)</option>
                <option value="jpg">JPG (Compressed)</option>
                <option value="webp">WebP (Modern)</option>
              </select>
            </div>
            <div className="flex flex-col justify-end">
              <p className="text-xs text-[var(--muted)] mb-2">💡 PNG for quality, JPG for smaller size</p>
            </div>
          </div>

          <button
            onClick={convert}
            disabled={!vectorFile || isProcessing}
            className="w-full py-3 rounded-xl text-white font-bold bg-gradient-to-r from-[#667eea] to-[#764ba2] disabled:opacity-50 hover:shadow-lg transition"
          >
            {isProcessing ? '⏳ CONVERTING...' : '✨ CONVERT TO IMAGE'}
          </button>

          {result && (
            <div className="flex flex-col sm:flex-row gap-3 bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
              <button onClick={download} className="flex-1 py-3 rounded-xl bg-green-600 text-white font-bold hover:bg-green-700 transition">
                ⬇️ Download {result.format.toUpperCase()}
              </button>
              <button onClick={() => setVectorFile(null)} className="flex-1 py-3 rounded-xl bg-gray-600 text-white font-bold hover:bg-gray-700 transition">
                🔄 Convert Another
              </button>
            </div>
          )}
        </div>

        <div className="mt-12 space-y-8">
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">What is Vector to Image Conversion?</h2>
            <p className="text-[var(--fg)] text-base leading-relaxed">
              Converting vector files (**SVG** and **EPS**) to raster images (PNG, JPG, WebP) is essential when you need to use scalable graphics in formats compatible with all devices and applications.
            </p>
            <p className="text-[var(--fg)] text-base leading-relaxed mt-4">
              SVG and EPS files are resolution-independent and perfect for professional design, but sometimes you need a rasterized version for sharing or printing.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">Why Convert SVG to Image?</h2>
            <h3 className="text-xl sm:text-2xl font-semibold text-[var(--fg)] mb-3">Key Reasons:</h3>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base leading-relaxed">
              <li>Universal compatibility across all platforms</li>
              <li>Perfect for email and messaging apps</li>
              <li>Reduced file size with JPG compression</li>
              <li>Modern format support with WebP</li>
              <li>Easy sharing and embedding</li>
              <li>Mobile-friendly image format</li>
            </ul>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">Output Format Comparison</h2>
            <div className="space-y-4">
              <div className="border-l-4 border-blue-500 pl-4">
                <h3 className="font-semibold text-[var(--fg)]">PNG</h3>
                <p className="text-[var(--fg)] text-sm">Lossless compression, larger file size, best for graphics with transparency</p>
              </div>
              <div className="border-l-4 border-green-500 pl-4">
                <h3 className="font-semibold text-[var(--fg)]">JPG</h3>
                <p className="text-[var(--fg)] text-sm">Lossy compression, smaller file size, ideal for photos and web</p>
              </div>
              <div className="border-l-4 border-purple-500 pl-4">
                <h3 className="font-semibold text-[var(--fg)]">WebP</h3>
                <p className="text-[var(--fg)] text-sm">Modern format, superior compression, excellent for web performance</p>
              </div>
            </div>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">How to Use</h2>
            <ol className="list-decimal list-inside space-y-3 text-[var(--fg)] text-base leading-relaxed">
              <li>Upload your SVG file</li>
              <li>Choose your preferred output format (PNG, JPG, or WebP)</li>
              <li>Click "Convert to Image"</li>
              <li>Download your converted image instantly</li>
              <li>High resolution (300 DPI) for professional use</li>
            </ol>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">Common Use Cases</h2>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base leading-relaxed">
              <li>Convert logos to PNG for email signatures</li>
              <li>Create social media images from vectors</li>
              <li>Generate thumbnails for websites</li>
              <li>Prepare graphics for print production</li>
              <li>Share designs as standard image files</li>
              <li>Create avatars and profile pictures</li>
            </ul>
          </section>
        </div>

        <div className="mt-12">
          <RelatedTools currentToolHref="/vector-to-image" />
        </div>
      </div>

      <footer className="text-center py-6 text-[var(--muted)] text-sm border-t border-[var(--border)]">
        <Link to="/" className="text-[var(--accent)] no-underline hover:underline">Back to ToolKit Pro</Link>
      </footer>
    </div>
  );
};

export default VectorToImage;
