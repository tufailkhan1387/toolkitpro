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
  openaiKeyStatus,
  updateReferral,
} from '../controllers/adminController.js';
import {
  createPost,
  deletePost,
  getAdminPost,
  listAdminPosts,
  reorderPosts,
  updatePost,
} from '../controllers/blogController.js';
import { listAdminFaqs, resetFaqs, saveFaqs } from '../controllers/faqController.js';
import { listAdminRelatedTools, saveRelatedTools } from '../controllers/relatedToolsController.js';
import {
  getAdminCatalog,
  reorderCategories,
  reorderTools,
  updateCategory,
  updateTool,
} from '../controllers/catalogController.js';
import {
  createRedirect,
  deleteRedirect,
  getAdminSeo,
  saveSeoPage,
  updateRedirect,
} from '../controllers/seoController.js';
import {
  createAdminUser,
  deleteAdminUser,
  listAdminUsers,
  listAuditLogs,
  updateAdminUser,
} from '../controllers/adminUserController.js';
import { requireAdmin, requireAdminRole } from '../middleware/referralAuth.js';
import { CATALOG_MANAGER_ROLES, CONTENT_MANAGER_ROLES, LEAD_MANAGER_ROLES, SEO_MANAGER_ROLES } from '../utils/adminRoles.js';

const router = express.Router();

router.post('/login', adminLogin);

router.use(requireAdmin);
router.get('/me', adminMe);

const leadManagers = requireAdminRole(...LEAD_MANAGER_ROLES);
router.get('/dashboard', leadManagers, adminDashboard);
router.get('/referrals', leadManagers, listReferrals);
router.post('/referrals', leadManagers, createReferral);
router.get('/referrals/:id', leadManagers, getReferral);
router.put('/referrals/:id', leadManagers, updateReferral);
router.delete('/referrals/:id', leadManagers, deleteReferral);
router.get('/leads', leadManagers, listAdminLeads);

const catalogManagers = requireAdminRole(...CATALOG_MANAGER_ROLES);
router.get('/catalog', catalogManagers, getAdminCatalog);
router.put('/catalog/categories/order', catalogManagers, reorderCategories);
router.put('/catalog/categories/:id', catalogManagers, updateCategory);
router.put('/catalog/categories/:id/tools/order', catalogManagers, reorderTools);
router.put('/catalog/tools/:id', catalogManagers, updateTool);
router.get('/related-tools', catalogManagers, listAdminRelatedTools);
router.put('/related-tools', catalogManagers, saveRelatedTools);

const contentManagers = requireAdminRole(...CONTENT_MANAGER_ROLES);
router.get('/blog', contentManagers, listAdminPosts);
router.post('/blog', contentManagers, createPost);
router.put('/blog/order', contentManagers, reorderPosts);
router.get('/blog/:id', contentManagers, getAdminPost);
router.put('/blog/:id', contentManagers, updatePost);
router.delete('/blog/:id', contentManagers, deletePost);
router.get('/faqs', contentManagers, listAdminFaqs);
router.put('/faqs', contentManagers, saveFaqs);
router.delete('/faqs', contentManagers, resetFaqs);

const seoManagers = requireAdminRole(...SEO_MANAGER_ROLES);
router.get('/seo', seoManagers, getAdminSeo);
router.put('/seo/pages', seoManagers, saveSeoPage);
router.post('/seo/redirects', seoManagers, createRedirect);
router.put('/seo/redirects/:id', seoManagers, updateRedirect);
router.delete('/seo/redirects/:id', seoManagers, deleteRedirect);

const superAdmin = requireAdminRole('super_admin');
router.get('/openai-key-status', superAdmin, openaiKeyStatus);
router.get('/users', superAdmin, listAdminUsers);
router.post('/users', superAdmin, createAdminUser);
router.put('/users/:id', superAdmin, updateAdminUser);
router.delete('/users/:id', superAdmin, deleteAdminUser);
router.get('/audit-logs', superAdmin, listAuditLogs);

export default router;
