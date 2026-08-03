import express from 'express';
import {
  adminDashboard,
  adminLogin,
  adminMe,
  createReferral,
  deleteReferral,
  getReferral,
  listAdminLeads,
  listReferrals,
  updateReferral,
} from '../controllers/adminController.js';
import { requireAdmin } from '../middleware/referralAuth.js';

const router = express.Router();

router.post('/login', adminLogin);

router.use(requireAdmin);
router.get('/me', adminMe);
router.get('/dashboard', adminDashboard);
router.get('/referrals', listReferrals);
router.post('/referrals', createReferral);
router.get('/referrals/:id', getReferral);
router.put('/referrals/:id', updateReferral);
router.delete('/referrals/:id', deleteReferral);
router.get('/leads', listAdminLeads);

export default router;
