import express from 'express';
import {
  referralDashboard,
  referralLeads,
  referralLogin,
  referralMe,
} from '../controllers/referralController.js';
import { requireReferral } from '../middleware/referralAuth.js';

const router = express.Router();

router.post('/login', referralLogin);

router.use(requireReferral);
router.get('/me', referralMe);
router.get('/dashboard', referralDashboard);
router.get('/leads', referralLeads);

export default router;
