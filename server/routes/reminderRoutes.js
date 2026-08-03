import express from 'express';
import { sendReminder } from '../controllers/reminderController.js';

const router = express.Router();

router.post('/send', sendReminder);

export default router;
