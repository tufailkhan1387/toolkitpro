import express from 'express';
import multer from 'multer';
import { join } from 'path';
import { mkdirSync, existsSync } from 'fs';
import { uploadSubmission, listAssignments } from '../controllers/submissionController.js';

const uploadDir = process.env.UPLOAD_DIR || join(process.cwd(), 'server', 'uploads');
if (!existsSync(uploadDir)) mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => cb(null, `${Date.now()}-${(file.originalname || 'file').replace(/[^a-zA-Z0-9.-]/g, '_')}`),
});
const upload = multer({
  storage,
  limits: { fileSize: 15 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ext = (file.originalname || '').toLowerCase();
    if (ext.endsWith('.pdf') || ext.endsWith('.docx') || ext.endsWith('.zip')) return cb(null, true);
    cb(new Error('Only PDF, DOCX, ZIP allowed'));
  },
});

const router = express.Router();

router.get('/assignments', listAssignments);
router.post('/upload', (req, res, next) => {
  upload.single('file')(req, res, (err) => {
    if (err) {
      if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ success: false, error: 'File too large (max 15 MB)' });
      }
      return res.status(400).json({ success: false, error: err.message || 'Upload failed' });
    }
    next();
  });
}, uploadSubmission);

export default router;
