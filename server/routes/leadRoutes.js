import express from 'express';
import { submitLead, validateReferralForm } from '../controllers/leadController.js';

const router = express.Router();

router.get('/referral/:code', validateReferralForm);
router.post('/', submitLead);

export default router;
