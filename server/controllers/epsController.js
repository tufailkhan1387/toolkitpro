import epsService from '../services/epsService.js';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const convertEPS = async (req, res) => {
  try {
    const file = req.file;
    if (!file) {
      return res.status(400).json({ error: 'No EPS file uploaded' });
    }

    const { format = 'png', dpi = 300 } = req.body;
    const inputPath = file.path;
    const outputFileName = `${path.parse(file.filename).name}.${format}`;
    const outputPath = path.join(path.dirname(inputPath), outputFileName);

    console.log(`Converting EPS: ${inputPath} to ${format} at ${dpi} DPI`);

    await epsService.convert(inputPath, outputPath, format, parseInt(dpi));

    // Send success response
    res.json({
      success: true,
      message: 'Conversion successful',
      outputPath: outputPath,
      downloadUrl: `/uploads/${outputFileName}` // Assuming static hosting for uploads
    });

  } catch (error) {
    console.error('EPS Controller Error:', error);
    res.status(500).json({ 
      error: 'Conversion failed', 
      details: error.message 
    });
  }
};
