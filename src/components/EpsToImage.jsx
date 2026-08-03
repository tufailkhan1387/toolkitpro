import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiUrl, assetUrl } from '../lib/api';
import RelatedTools from './RelatedTools';

const EpsToImage = () => {
  const [vectorFile, setVectorFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [format, setFormat] = useState('png');
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [result, setResult] = useState(null);

  useEffect(() => {
    document.title = 'EPS to Image - Convert EPS to PNG/JPG Online Free';
  }, []);

  const onPick = (e) => {
    const f = e.target.files?.[0];
    setError('');
    setSuccessMessage('');
    setResult(null);

    if (!f) return;

    const fileExtension = f.name.split('.').pop().toLowerCase();
    const mimeType = f.type;

    if (fileExtension !== 'eps' && mimeType !== 'application/postscript' && mimeType !== 'image/x-eps') {
      setError(`❌ Unsupported file format: ${fileExtension.toUpperCase()}. Please use EPS files.`);
      return;
    }

    setVectorFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const convert = async () => {
    if (!vectorFile) {
      setError('❌ Please select an EPS file first');
      return;
    }

    setError('');
    setSuccessMessage('');
    setIsProcessing(true);

    try {
      const formData = new FormData();
      formData.append('file', vectorFile);
      formData.append('format', format);

      const response = await fetch(apiUrl('/vector/eps-to-image'), {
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
        setError(`❌ ${errorMsg}\n\n💡 Tip: Make sure Ghostscript is installed on the server. Contact your administrator.`);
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
        <h1 className="text-3xl font-extrabold sm:text-4xl">EPS to Image - Convert EPS to PNG/JPG Online Free</h1>
      </div>
      <div className="flex-1 max-w-[1000px] w-full mx-auto px-4 py-8">
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 space-y-6">
          {error && (
            <div className="p-4 text-red-800 border border-red-300 rounded-lg bg-red-50 dark:bg-red-900/20 dark:border-red-700 dark:text-red-200">
              <p className="font-semibold whitespace-pre-wrap">{error}</p>
            </div>
          )}

          {successMessage && (
            <div className="p-4 text-green-800 border border-green-300 rounded-lg bg-green-50 dark:bg-green-900/20 dark:border-green-700 dark:text-green-200">
              <p className="font-semibold">{successMessage}</p>
            </div>
          )}

          <input type="file" accept=".eps" onChange={onPick} className="w-full" />

          {preview && (
            <div className="p-4 bg-gray-100 rounded-lg dark:bg-gray-800">
              <p className="text-sm font-semibold text-[var(--fg)] mb-2">📄 File Selected:</p>
              <p className="text-sm text-[var(--muted)]">{vectorFile.name}</p>
              <p className="text-xs text-[var(--muted)]">Size: {(vectorFile.size / 1024).toFixed(2)} KB</p>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-semibold text-[var(--fg)] mb-2">Output Format:</label>
              <select value={format} onChange={(e) => setFormat(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[var(--fg)]">
                <option value="png">PNG (Lossless)</option>
                <option value="jpg">JPG (Compressed)</option>
                <option value="webp">WebP (Modern)</option>
              </select>
            </div>
            <div className="flex flex-col justify-end">
              <p className="text-xs text-[var(--muted)] mb-2">💡 300 DPI for professional print quality</p>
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
            <div className="flex flex-col gap-3 p-4 rounded-lg sm:flex-row bg-gray-50 dark:bg-gray-800">
              <button onClick={download} className="flex-1 py-3 font-bold text-white transition bg-green-600 rounded-xl hover:bg-green-700">
                ⬇️ Download {result.format.toUpperCase()}
              </button>
              <button onClick={() => setVectorFile(null)} className="flex-1 py-3 font-bold text-white transition bg-gray-600 rounded-xl hover:bg-gray-700">
                🔄 Convert Another
              </button>
            </div>
          )}
        </div>

        <div className="mt-12 space-y-8">
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">What is EPS to Image Conversion?</h2>
            <p className="text-[var(--fg)] text-base leading-relaxed">
              EPS (Encapsulated PostScript) is a professional vector format used in design and printing. Converting EPS to raster images (PNG, JPG) makes them compatible with all digital platforms and web applications.
            </p>
            <p className="text-[var(--fg)] text-base leading-relaxed mt-4">
              This conversion maintains professional quality at 300 DPI, perfect for print and digital distribution.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">Why Convert EPS to Image?</h2>
            <h3 className="text-xl sm:text-2xl font-semibold text-[var(--fg)] mb-3">Key Reasons:</h3>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base leading-relaxed">
              <li>Use designs across all platforms</li>
              <li>Share files without design software needed</li>
              <li>Perfect for web and social media</li>
              <li>Print-ready quality at 300 DPI</li>
              <li>Compatible with all image viewers</li>
              <li>Easy integration into documents</li>
            </ul>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">Output Formats Explained</h2>
            <div className="space-y-4">
              <div className="pl-4 border-l-4 border-blue-500">
                <h3 className="font-semibold text-[var(--fg)]">PNG (Lossless)</h3>
                <p className="text-[var(--fg)] text-sm">Best quality, supports transparency, ideal for graphics and web</p>
              </div>
              <div className="pl-4 border-l-4 border-green-500">
                <h3 className="font-semibold text-[var(--fg)]">JPG (Lossy)</h3>
                <p className="text-[var(--fg)] text-sm">Smaller file size, no transparency, perfect for photos and web sharing</p>
              </div>
              <div className="pl-4 border-l-4 border-purple-500">
                <h3 className="font-semibold text-[var(--fg)]">WebP (Modern)</h3>
                <p className="text-[var(--fg)] text-sm">Best compression, modern browsers, excellent for web optimization</p>
              </div>
            </div>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">How to Use</h2>
            <ol className="list-decimal list-inside space-y-3 text-[var(--fg)] text-base leading-relaxed">
              <li>Upload your EPS file (up to 50 MB)</li>
              <li>Select your preferred output format</li>
              <li>Click "Convert to Image"</li>
              <li>Wait for processing (usually a few seconds)</li>
              <li>Download your high-quality image at 300 DPI</li>
            </ol>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">Use Cases</h2>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base leading-relaxed">
              <li>Convert Adobe Illustrator designs to web-ready images</li>
              <li>Create PNG versions of professional logos</li>
              <li>Prepare graphics for email marketing</li>
              <li>Generate thumbnail previews</li>
              <li>Share designs without proprietary software</li>
              <li>Preserve artwork in standard image formats</li>
            </ul>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">Technical Details</h2>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base leading-relaxed">
              <li>300 DPI resolution for professional quality</li>
              <li>Supports up to 50 MB file size</li>
              <li>Automatic transparency preservation</li>
              <li>Color profile maintained</li>
              <li>Optimized compression without quality loss</li>
              <li>Free and unlimited conversions</li>
            </ul>
          </section>
        </div>

        <div className="mt-12">
          <RelatedTools currentToolHref="/eps-to-image" />
        </div>
      </div>

      <footer className="text-center py-6 text-[var(--muted)] text-sm border-t border-[var(--border)]">
        <Link to="/" className="text-[var(--accent)] no-underline hover:underline">Back to ToolKit Pro</Link>
      </footer>
    </div>
  );
};

export default EpsToImage;
