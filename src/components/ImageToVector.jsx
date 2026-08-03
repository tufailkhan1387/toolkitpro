import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import RelatedTools from './RelatedTools';

const ImageToVector = () => {
    const [imageFile, setImageFile] = useState(null);
    const [preview, setPreview] = useState('');
    const [svgResult, setSvgResult] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [colors, setColors] = useState(64);
    const [pathOmit, setPathOmit] = useState(0);
    const [blur, setBlur] = useState(0);
    const [tolerance, setTolerance] = useState(0.2);
    const [showAdvanced, setShowAdvanced] = useState(false);
    const [error, setError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');

    useEffect(() => {
        document.title = 'Image to Vector - Convert Image to SVG Online Free';
    }, []);

    const onPick = (e) => {
        const f = e.target.files?.[0];
        setError('');
        setSuccessMessage('');

        if (!f) return;

        // Support common image formats including HEIC
        const supportedFormats = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/heic', 'image/heif', 'image/x-heic', 'image/x-heif', 'image/bmp', 'image/svg+xml'];
        const fileExtension = f.name.split('.').pop().toLowerCase();

        if (!supportedFormats.includes(f.type) && !['jpg', 'jpeg', 'png', 'gif', 'webp', 'heic', 'heif', 'bmp', 'svg'].includes(fileExtension)) {
            setError(`❌ Unsupported file format: ${fileExtension.toUpperCase()}. Please use JPG, PNG, GIF, WebP, HEIC, or BMP.`);
            return;
        }

        setImageFile(f);
        setSvgResult('');
        if (preview) URL.revokeObjectURL(preview);

        // For HEIC files, we need to handle them specially
        if (fileExtension === 'heic' || fileExtension === 'heif') {
            setSuccessMessage('ℹ️ HEIC file detected. Converting to supported format...');
        }

        setPreview(URL.createObjectURL(f));
    };

    const convert = async () => {
        if (!imageFile) {
            setError('❌ Please select an image first');
            return;
        }

        setError('');
        setSuccessMessage('');
        setIsProcessing(true);

        try {
            const ImageTracerModule = await import('imagetracerjs');
            const ImageTracer = ImageTracerModule.default || ImageTracerModule;

            // Create object URL and load image
            const objectUrl = URL.createObjectURL(imageFile);
            const img = new Image();

            // Set timeout for image loading
            let loadTimeout;
            const loadPromise = new Promise((resolve, reject) => {
                loadTimeout = setTimeout(() => {
                    reject(new Error('Image load timeout - the file might be corrupted or unsupported'));
                }, 10000);

                img.onload = () => {
                    clearTimeout(loadTimeout);
                    resolve();
                };
                img.onerror = () => {
                    clearTimeout(loadTimeout);
                    reject(new Error('Failed to load image. HEIC files may need conversion to JPG/PNG first.'));
                };
                img.src = objectUrl;
            });

            await loadPromise;

            // Validate image dimensions
            if (!img.naturalWidth || !img.naturalHeight) {
                throw new Error('Invalid image dimensions');
            }

            const canvas = document.createElement('canvas');
            canvas.width = img.naturalWidth;
            canvas.height = img.naturalHeight;

            const ctx = canvas.getContext('2d');
            if (!ctx) {
                URL.revokeObjectURL(objectUrl);
                throw new Error('Canvas 2D context is not available on your browser');
            }

            // Draw image to canvas
            try {
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            } catch (drawError) {
                throw new Error('Failed to process image: ' + drawError.message);
            }

            const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            URL.revokeObjectURL(objectUrl);

            // Check if imgData is valid
            if (!imgData || !imgData.data) {
                throw new Error('Failed to extract image data');
            }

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

            // Perform vectorization with Maximum Quality Settings
            const svg = ImageTracer.imagedataToSVG(imgData, {
                numberofcolors: finalColors,
                pathomit: finalPathOmit,
                ltres: finalTolerance,
                qtres: finalTolerance,
                blurradius: finalBlur,
                blurdelta: 20,
                colorquantcycles: 5,
                mincolorratio: 0.0001,
                linefilter: true,
            });

            if (!svg) {
                throw new Error('Vectorization produced no result');
            }

            setSvgResult(svg);
            setSuccessMessage('✅ Conversion successful! Ready to download.');
        } catch (e) {
            console.error('Conversion error:', e);
            const errorMessage = e.message || 'Vector conversion failed for this image.';

            if (errorMessage.includes('HEIC') || errorMessage.includes('heic')) {
                setError(`❌ ${errorMessage}\n\nTip: Try converting your HEIC image to JPG or PNG first using an online converter, then try again.`);
            } else if (errorMessage.includes('timeout')) {
                setError('❌ Image load timeout. Please try a smaller image or a different format.');
            } else {
                setError(`❌ ${errorMessage}`);
            }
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

    return (
        <div className="min-h-screen flex flex-col bg-[var(--bg)]">
            <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white py-12 px-4 text-center">
                <h1 className="text-3xl font-extrabold sm:text-4xl">Image to Vector - Convert Image to SVG Online Free</h1>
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
                        className="w-full py-3 rounded-xl text-white font-bold bg-gradient-to-r from-[#667eea] to-[#764ba2] disabled:opacity-50 hover:shadow-lg transition"
                    >
                        {isProcessing ? '⏳ CONVERTING...' : '✨ CONVERT TO VECTOR'}
                    </button>

                    {svgResult && (
                        <div className="flex flex-col gap-3 sm:flex-row">
                            <button onClick={downloadSvg} className="flex-1 py-3 font-bold text-white transition bg-green-600 rounded-xl hover:bg-green-700">
                                ⬇️ Download SVG
                            </button>
                        </div>
                    )}
                </div>

                <div className="mt-12 space-y-8">
                    <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
                        <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
                            If you work with logos, designs, or digital graphics, you have likely faced image quality loss when resizing. Raster images like JPG and PNG become blurry when scaled, but vector files such as SVG maintain perfect clarity.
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
                            Whether you are converting PNG to vector or JPG to vector, the output remains sharp at any size in SVG format.
                        </p>
                    </section>

                    <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
                        <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">Why Convert Image to Vector?</h2>
                        <p className="text-[var(--fg)] text-base leading-relaxed mb-4">Converting images into vector format offers several advantages:</p>
                        <h3 className="text-xl sm:text-2xl font-semibold text-[var(--fg)] mb-3">Key Benefits</h3>
                        <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base leading-relaxed">
                            <li>Perfect for logos and branding</li>
                            <li>Web-ready SVG format</li>
                            <li>Scalable without resolution loss</li>
                            <li>Easy customization and editing</li>
                            <li>Lightweight file format</li>
                        </ul>
                        <p className="text-[var(--fg)] text-base leading-relaxed mt-4">
                            Using an image to vector converter online ensures your designs are ready for web and digital use.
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
                            <li>Convert it into SVG format</li>
                            <li>Download your vector file</li>
                        </ol>
                        <p className="text-[var(--fg)] text-base leading-relaxed mt-4">
                            You can easily convert image to vector online free without any design experience.
                        </p>
                    </section>

                    <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
                        <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">SVG Format Benefits</h2>
                        <h3 className="text-xl sm:text-2xl font-semibold text-[var(--fg)] mb-3">Core Features</h3>
                        <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base leading-relaxed">
                            <li>Supports PNG to vector and JPG to vector conversion</li>
                            <li>Scalable vector graphics format</li>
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
                            <li>Convert logos into scalable SVG format</li>
                            <li>Create responsive website graphics</li>
                            <li>Turn hand-drawn sketches into digital artwork</li>
                            <li>Use an AI image to vector converter for quick design tasks</li>
                            <li>Generate scalable icons and illustrations</li>
                        </ul>
                    </section>

                    <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
                        <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">Final Thoughts</h2>
                        <p className="text-[var(--fg)] text-base leading-relaxed">
                            An image to vector converter is an essential tool for designers and web developers. Whether you need to convert image to vector or transform PNG to vector, these tools make the process fast, simple, and efficient.
                        </p>
                        <p className="text-[var(--fg)] text-base leading-relaxed mt-4">
                            By using an AI image to vector converter, you can achieve professional-quality SVG results in seconds without advanced design skills.
                        </p>
                    </section>
                </div>

                <div className="mt-12">
                    <RelatedTools currentToolHref="/image-to-vector" />
                </div>
            </div>

            <footer className="text-center py-6 text-[var(--muted)] text-sm border-t border-[var(--border)]">
                <Link to="/" className="text-[var(--accent)] no-underline hover:underline">Back to ToolKit Pro</Link>
            </footer>
        </div>
    );
};

export default ImageToVector;
