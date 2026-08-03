import express from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import { convertSvgToImage, convertEpsToImage, convertVectorToImage } from '../controllers/vectorConversionController.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../uploads'));
  },
  filename: (req, file, cb) => {
    cb(null, `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}${path.extname(file.originalname)}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB limit
  fileFilter: (req, file, cb) => {
    const allowedMimes = ['image/svg+xml', 'application/postscript', 'image/x-eps', 'text/plain'];
    const fileExtension = path.extname(file.originalname).toLowerCase();
    
    if (allowedMimes.includes(file.mimetype) || ['.svg', '.eps'].includes(fileExtension)) {
      cb(null, true);
    } else {
      cb(new Error(`Unsupported file type: ${fileExtension}. Only SVG and EPS files are allowed.`));
    }
  }
});

/**
 * POST /api/vector/convert
 * Convert SVG or EPS to Image
 * Body: file, format (png, jpg, webp)
 */
router.post('/convert', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No file uploaded. Please select a file.'
      });
    }

    const format = req.body.format || 'png';
    
    if (!['png', 'jpg', 'jpeg', 'webp'].includes(format.toLowerCase())) {
      return res.status(400).json({
        success: false,
        error: `Unsupported format: ${format}. Supported formats: png, jpg, webp`
      });
    }

    const result = await convertVectorToImage(req.file, format.toLowerCase());

    return res.json({
      success: true,
      message: 'Conversion successful',
      data: result,
      downloadUrl: `${process.env.API_BASE_URL || 'http://localhost:5001'}${result.path}`
    });
  } catch (error) {
    console.error('Conversion error:', error);
    res.status(400).json({
      success: false,
      error: error.message || 'Conversion failed. Please try again.'
    });
  }
});

/**
 * POST /api/vector/svg-to-image
 * Convert SVG to Image
 */
router.post('/svg-to-image', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No SVG file uploaded'
      });
    }

    const format = req.body.format || 'png';
    const result = await convertSvgToImage(req.file, format.toLowerCase());

    return res.json({
      success: true,
      message: 'SVG conversion successful',
      data: result,
      downloadUrl: `${process.env.API_BASE_URL || 'http://localhost:5001'}${result.path}`
    });
  } catch (error) {
    console.error('SVG conversion error:', error);
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * POST /api/vector/eps-to-image
 * Convert EPS to Image
 */
router.post('/eps-to-image', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No EPS file uploaded'
      });
    }

    const format = req.body.format || 'png';
    const result = await convertEpsToImage(req.file, format.toLowerCase());

    return res.json({
      success: true,
      message: 'EPS conversion successful',
      data: result,
      downloadUrl: `${process.env.API_BASE_URL || 'http://localhost:5001'}${result.path}`
    });
  } catch (error) {
    console.error('EPS conversion error:', error);
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

export default router;
