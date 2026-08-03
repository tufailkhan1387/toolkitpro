import express from 'express';
import multer from 'multer';
import { removeWatermark } from '../controllers/watermarkController.js';

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.post('/clean', upload.single('pdf'), removeWatermark);

export default router;
