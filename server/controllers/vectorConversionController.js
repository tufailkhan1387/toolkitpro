import { exec } from 'child_process';
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
import { fileURLToPath } from 'url';
import { promisify } from 'util';

const execPromise = promisify(exec);
const writeFile = promisify(fs.writeFile);
const readFile = promisify(fs.readFile);
const unlink = promisify(fs.unlink);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.join(__dirname, '../uploads');

// Ensure uploads directory exists
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Common conversion options for high quality
const QUALITY_SETTINGS = {
  density: 600, // Extreme high quality DPI
  quality: 100,  // Maximum quality
  formats: ['png', 'jpg', 'webp']
};

/**
 * Convert SVG to Image (PNG/JPG/WebP)
 * @param {File} file - Uploaded SVG file
 * @param {string} format - Output format (png, jpg, webp)
 * @returns {Object} - { success, filename, path, format, size }
 */
export const convertSvgToImage = async (file, format = 'png') => {
  try {
    if (!QUALITY_SETTINGS.formats.includes(format)) {
      throw new Error(`Unsupported format: ${format}. Supported: ${QUALITY_SETTINGS.formats.join(', ')}`);
    }

    const inputPath = file.path;
    const filename = `${Date.now()}_${Math.random().toString(36).substr(2, 9)}.${format}`;
    const outputPath = path.join(uploadsDir, filename);

    // Read the SVG buffer
    const svgBuffer = await readFile(inputPath);

    // Convert SVG to image using sharp
    // Sharp handles SVG natively but needs proper configuration
    let pipeline = sharp(svgBuffer, {
      density: QUALITY_SETTINGS.density // Add density to constructor for SVG
    });

    // Apply format-specific settings
    if (format === 'png') {
      pipeline = pipeline.png({ quality: QUALITY_SETTINGS.quality, compressionLevel: 9 });
    } else if (format === 'jpg' || format === 'jpeg') {
      pipeline = pipeline.jpeg({ quality: QUALITY_SETTINGS.quality, progressive: true });
    } else if (format === 'webp') {
      pipeline = pipeline.webp({ quality: QUALITY_SETTINGS.quality });
    }

    const convertedBuffer = await pipeline.toBuffer();
    await writeFile(outputPath, convertedBuffer);

    // Clean up input file
    await unlink(inputPath).catch(() => { });

    // Get file size
    const stats = fs.statSync(outputPath);

    return {
      success: true,
      filename,
      path: `/uploads/${filename}`,
      format,
      size: stats.size,
      sizeKB: (stats.size / 1024).toFixed(2)
    };
  } catch (error) {
    throw new Error(`SVG conversion failed: ${error.message}`);
  }
};

/**
 * Convert EPS to Image (PNG/JPG/WebP) using Ghostscript
 * @param {File} file - Uploaded EPS file
 * @param {string} format - Output format (png, jpg, webp)
 * @returns {Object} - { success, filename, path, format, size }
 */
export const convertEpsToImage = async (file, format = 'png') => {
  try {
    if (!QUALITY_SETTINGS.formats.includes(format)) {
      throw new Error(`Unsupported format: ${format}. Supported: ${QUALITY_SETTINGS.formats.join(', ')}`);
    }

    const inputPath = file.path;
    const tempPngPath = path.join(uploadsDir, `temp_${Date.now()}.png`);
    const filename = `${Date.now()}_${Math.random().toString(36).substr(2, 9)}.${format}`;
    const outputPath = path.join(uploadsDir, filename);

    // Determine device based on desired density
    const device = 'pngalpha'; // Use pngalpha for transparency support

    // Helper to find Ghostscript command
    const findGsCommand = async () => {
      // 0. Try explicitly defined path from environment
      if (process.env.GHOSTSCRIPT_PATH) {
        try {
          await execPromise(`"${process.env.GHOSTSCRIPT_PATH}" --version`);
          return `"${process.env.GHOSTSCRIPT_PATH}"`;
        } catch (e) {
          console.warn('Defined GHOSTSCRIPT_PATH failed validation.');
        }
      }

      // 1. Try common commands in PATH
      const commands = ['gs', 'gswin64c', 'gswin32c', 'gs.exe'];
      for (const cmd of commands) {
        try {
          await execPromise(`${cmd} --version`);
          return cmd;
        } catch (e) {
          continue;
        }
      }

      // 2. Try common Windows installation paths
      if (process.platform === 'win32') {
        const programDirs = [
          'C:\\Program Files\\gs',
          'C:\\Program Files (x86)\\gs'
        ];

        for (const baseDir of programDirs) {
          if (fs.existsSync(baseDir)) {
            try {
              const versions = fs.readdirSync(baseDir).sort().reverse();
              for (const v of versions) {
                const binPath = path.join(baseDir, v, 'bin');
                if (fs.existsSync(binPath)) {
                  const executables = ['gswin64c.exe', 'gswin32c.exe', 'gs.exe'];
                  for (const exe of executables) {
                    const fullPath = path.join(binPath, exe);
                    if (fs.existsSync(fullPath)) {
                      try {
                        await execPromise(`"${fullPath}" --version`);
                        return `"${fullPath}"`;
                      } catch (e) {
                        continue;
                      }
                    }
                  }
                }
              }
            } catch (e) { }
          }
        }
      }

      throw new Error('Ghostscript is not installed. This is required for EPS processing. Please install it from https://ghostscript.com/ (e.g., Postscript and PDF interpreter).');
    };

    const gsCmd = await findGsCommand();

    // Ghostscript command for EPS to PNG conversion with full bounding box crop
    const gsCommand = `${gsCmd} -q -dNOPAUSE -dBATCH -dEPSCrop -r${QUALITY_SETTINGS.density}x${QUALITY_SETTINGS.density} -sDEVICE=${device} -sOutputFile="${tempPngPath}" "${inputPath}"`;

    // Execute Ghostscript command
    try {
      await execPromise(gsCommand);
    } catch (gsError) {
      throw new Error(`Ghostscript conversion failed: ${gsError.message}`);
    }

    // Verify temp PNG was created
    if (!fs.existsSync(tempPngPath)) {
      throw new Error('Ghostscript failed to generate output file');
    }

    // If format is PNG, use it directly; otherwise convert to target format
    if (format === 'png') {
      fs.renameSync(tempPngPath, outputPath);
    } else {
      // Use sharp to convert PNG to target format
      const pngBuffer = await readFile(tempPngPath);
      let pipeline = sharp(pngBuffer);

      if (format === 'jpg' || format === 'jpeg') {
        pipeline = pipeline.jpeg({ quality: QUALITY_SETTINGS.quality, progressive: true });
      } else if (format === 'webp') {
        pipeline = pipeline.webp({ quality: QUALITY_SETTINGS.quality });
      }

      const convertedBuffer = await pipeline.toBuffer();
      await writeFile(outputPath, convertedBuffer);

      // Clean up temp PNG
      await unlink(tempPngPath).catch(() => { });
    }

    // Clean up input EPS file
    await unlink(inputPath).catch(() => { });

    // Get file size
    const stats = fs.statSync(outputPath);

    return {
      success: true,
      filename,
      path: `/uploads/${filename}`,
      format,
      size: stats.size,
      sizeKB: (stats.size / 1024).toFixed(2)
    };
  } catch (error) {
    // Clean up temp files
    const tempPngPath = path.join(uploadsDir, `temp_${Date.now()}.png`);
    await unlink(tempPngPath).catch(() => { });

    throw new Error(`EPS conversion failed: ${error.message}`);
  }
};

/**
 * Detect file type and convert accordingly
 * @param {File} file - Uploaded file
 * @param {string} format - Output format
 * @returns {Object} - Conversion result
 */
export const convertVectorToImage = async (file, format = 'png') => {
  try {
    const fileExtension = file.originalname.split('.').pop().toLowerCase();
    const mimeType = file.mimetype;

    if (fileExtension === 'svg' || mimeType === 'image/svg+xml') {
      return await convertSvgToImage(file, format);
    } else if (fileExtension === 'eps' || mimeType === 'application/postscript' || mimeType === 'image/x-eps') {
      return await convertEpsToImage(file, format);
    } else {
      throw new Error(`Unsupported file type: ${fileExtension}. Please upload SVG or EPS files.`);
    }
  } catch (error) {
    throw new Error(error.message);
  }
};

/**
 * Clean up old uploaded files (older than 24 hours)
 */
export const cleanupOldFiles = async () => {
  try {
    const files = fs.readdirSync(uploadsDir);
    const now = Date.now();
    const maxAge = 24 * 60 * 60 * 1000; // 24 hours

    files.forEach(file => {
      const filePath = path.join(uploadsDir, file);
      const stats = fs.statSync(filePath);
      const age = now - stats.mtimeMs;

      if (age > maxAge) {
        unlink(filePath).catch(err => console.error(`Failed to delete old file ${file}:`, err));
      }
    });
  } catch (error) {
    console.error('Cleanup error:', error);
  }
};

// Run cleanup every 6 hours
setInterval(cleanupOldFiles, 6 * 60 * 60 * 1000);
