import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RelatedTools from './RelatedTools';

const BulkImageResizer = () => {
  const [images, setImages] = useState([]);
  const [width, setWidth] = useState(800);
  const [height, setHeight] = useState(600);
  const [maintainAspect, setMaintainAspect] = useState(true);
  const [quality, setQuality] = useState(0.9);
  const fileInputRef = useRef(null);

  useEffect(() => {
    // Set meta tags
    document.title = 'Bulk Image Resizer – Resize Images & Photos Online';
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 'Resize images quickly with our Bulk Image Resizer. Compress, scale, and batch resize photos easily online without losing quality.');
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = 'Resize images quickly with our Bulk Image Resizer. Compress, scale, and batch resize photos easily online without losing quality.';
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

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    const imageFiles = files.filter(file => file.type.startsWith('image/'));

    imageFiles.forEach(file => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          setImages(prev => [...prev, {
            id: Date.now() + Math.random(),
            file,
            originalUrl: event.target.result,
            originalWidth: img.width,
            originalHeight: img.height,
            resizedUrl: null
          }]);
        };
        img.src = event.target.result;
      };
      reader.readAsDataURL(file);
    });
  };

  const resizeImage = (image) => {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let newWidth = width;
        let newHeight = height;

        if (maintainAspect) {
          const aspectRatio = img.width / img.height;
          if (newWidth / newHeight > aspectRatio) {
            newWidth = newHeight * aspectRatio;
          } else {
            newHeight = newWidth / aspectRatio;
          }
        }

        canvas.width = newWidth;
        canvas.height = newHeight;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, newWidth, newHeight);

        canvas.toBlob((blob) => {
          const url = URL.createObjectURL(blob);
          resolve(url);
        }, 'image/jpeg', quality);
      };
      img.src = image.originalUrl;
    });
  };

  const handleResizeAll = async () => {
    for (let image of images) {
      if (!image.resizedUrl) {
        const resizedUrl = await resizeImage(image);
        setImages(prev => prev.map(img =>
          img.id === image.id ? { ...img, resizedUrl } : img
        ));
      }
    }
  };

  const handleDownload = (image) => {
    const link = document.createElement('a');
    link.href = image.resizedUrl;
    link.download = `resized_${image.file.name}`;
    link.click();
  };

  const handleDownloadAll = async () => {
    for (let image of images) {
      if (image.resizedUrl) {
        await new Promise(resolve => setTimeout(resolve, 100));
        handleDownload(image);
      }
    }
  };

  const handleRemove = (id) => {
    setImages(prev => prev.filter(img => {
      if (img.id === id) {
        if (img.resizedUrl) URL.revokeObjectURL(img.resizedUrl);
        URL.revokeObjectURL(img.originalUrl);
      }
      return img.id !== id;
    }));
  };

  const handleClear = () => {
    images.forEach(img => {
      if (img.resizedUrl) URL.revokeObjectURL(img.resizedUrl);
      URL.revokeObjectURL(img.originalUrl);
    });
    setImages([]);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <div className="text-5xl sm:text-6xl mb-4">🖼️</div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-3">
          Bulk Image Resizer
        </h1>

      </div>

      <div className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
          <h2 className="text-xl sm:text-2xl font-bold mb-6 text-[var(--fg)]">Resize Images</h2>

          <div className="space-y-6 mb-6">
            <div>
              <label htmlFor="files" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                Select Images:
              </label>
              <input
                ref={fileInputRef}
                type="file"
                id="files"
                multiple
                accept="image/*"
                onChange={handleFileSelect}
                className="w-full px-4 py-3 border-2 border-[var(--border)] rounded-xl bg-[var(--bg)] text-[var(--fg)] text-sm sm:text-base focus:outline-none focus:border-[#667eea] transition-colors"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="width" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                  Width: {width}px
                </label>
                <input
                  type="range"
                  id="width"
                  min="100"
                  max="2000"
                  step="50"
                  value={width}
                  onChange={(e) => setWidth(parseInt(e.target.value))}
                  className="w-full"
                />
              </div>

              <div>
                <label htmlFor="height" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                  Height: {height}px
                </label>
                <input
                  type="range"
                  id="height"
                  min="100"
                  max="2000"
                  step="50"
                  value={height}
                  onChange={(e) => setHeight(parseInt(e.target.value))}
                  className="w-full"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="flex items-center gap-2 text-sm text-[var(--fg)]">
                  <input
                    type="checkbox"
                    checked={maintainAspect}
                    onChange={(e) => setMaintainAspect(e.target.checked)}
                    className="w-4 h-4"
                  />
                  Maintain aspect ratio
                </label>
              </div>

              <div>
                <label htmlFor="quality" className="block font-semibold mb-2 text-sm sm:text-base text-[var(--fg)]">
                  Quality: {Math.round(quality * 100)}%
                </label>
                <input
                  type="range"
                  id="quality"
                  min="0.1"
                  max="1"
                  step="0.1"
                  value={quality}
                  onChange={(e) => setQuality(parseFloat(e.target.value))}
                  className="w-full"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 mb-6">
            <button
              onClick={handleResizeAll}
              disabled={images.length === 0}
              className="px-6 py-3 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-xl font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              🖼️ Resize All
            </button>
            {images.length > 0 && images.some(img => img.resizedUrl) && (
              <button
                onClick={handleDownloadAll}
                className="px-6 py-3 bg-[var(--accent)] text-white rounded-xl font-semibold cursor-pointer transition-all hover:opacity-90"
              >
                💾 Download All
              </button>
            )}
            {images.length > 0 && (
              <button
                onClick={handleClear}
                className="px-6 py-3 bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)] rounded-xl font-semibold cursor-pointer transition-all hover:bg-[var(--accent)] hover:text-white"
              >
                🗑️ Clear All
              </button>
            )}
          </div>

          {images.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {images.map(image => (
                <div key={image.id} className="border border-[var(--border)] rounded-xl p-4">
                  <div className="mb-2">
                    <img
                      src={image.originalUrl}
                      alt={image.file.name}
                      className="w-full h-32 object-cover rounded-lg mb-2"
                    />
                    <p className="text-xs text-[var(--muted)] truncate">{image.file.name}</p>
                    <p className="text-xs text-[var(--muted)]">
                      {image.originalWidth}x{image.originalHeight}px
                    </p>
                  </div>
                  {image.resizedUrl && (
                    <div className="mb-2">
                      <img
                        src={image.resizedUrl}
                        alt="Resized"
                        className="w-full h-32 object-cover rounded-lg mb-2"
                      />
                      <p className="text-xs text-[var(--muted)]">Resized</p>
                    </div>
                  )}
                  <div className="flex gap-2">
                    {image.resizedUrl && (
                      <button
                        onClick={() => handleDownload(image)}
                        className="flex-1 px-3 py-2 bg-[var(--accent)] text-white rounded-lg text-xs font-semibold cursor-pointer transition-all hover:opacity-90"
                      >
                        Download
                      </button>
                    )}
                    <button
                      onClick={() => handleRemove(image.id)}
                      className="px-3 py-2 bg-red-100 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-lg text-xs font-semibold cursor-pointer transition-all hover:opacity-90"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className='mt-12'>
          {/* Related Tools */}
          <RelatedTools currentToolHref="/bulk-image-resizer" />
        </div>
        {/* Content Sections */}
        <div className="mt-12 space-y-8">
          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Bulk Image Resizer: Resize Images Quickly and Easily
            </h2>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Looking for a fast and reliable way to resize images? Our Bulk Image Resizer allows you to resize photos and compress images in batches without losing quality. Whether you need to scale images for social media, websites, or personal projects, this online image resizer simplifies the process.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Why Use Our Bulk Image Resizer?
            </h2>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              <li><strong>Resize Images in Bulk:</strong> Save time by resizing multiple images at once.</li>
              <li><strong>Photo Resizer:</strong> Adjust dimensions while maintaining quality for all your photos.</li>
              <li><strong>Image Size Reducer:</strong> Compress images to reduce file size and improve website speed.</li>
              <li><strong>Image Scaling:</strong> Scale images proportionally or to specific dimensions.</li>
              <li><strong>Batch Image Resize:</strong> Perfect for professionals who need consistent image sizes.</li>
            </ul>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              How to Use Our Online Image Resizer
            </h2>
            <ol className="list-decimal list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              <li>Upload your images to the bulk image resizer</li>
              <li>Choose your desired dimensions or compression level.</li>
              <li>Click Resize to process all your images in one go.</li>
              <li>Download your resized photos instantly.</li>
            </ol>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Our photo resizer tool ensures your images remain crisp and clear, making it ideal for online image resizer tasks, website optimization, or personal projects.
            </p>
          </section>

          <section className="bg-[var(--card-bg)] border border-[var(--border)] rounded-xl p-6 sm:p-8 shadow-lg">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--fg)] mb-4">
              Benefits of Using a Bulk Image Resizer
            </h2>
            <ul className="list-disc list-inside space-y-2 text-[var(--fg)] text-base sm:text-lg leading-relaxed mb-4">
              <li>Saves time with batch image resize capability</li>
              <li>Reduces storage space with image size reducer</li>
              <li>Maintains image quality while compressing images</li>
              <li>Supports multiple formats for versatile image scaling</li>
            </ul>
            <p className="text-[var(--fg)] text-base sm:text-lg leading-relaxed">
              Try our Bulk Image Resizer today and experience hassle-free resize images functionality for all your needs.
            </p>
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

export default BulkImageResizer;

