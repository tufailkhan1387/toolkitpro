import express from 'express';
import { forgotPassword } from '../controllers/authController.js';
import { login } from '../middleware/auth.js';

const router = express.Router();

router.post('/forgot-password', forgotPassword);
router.post('/login', login);

export default router;
