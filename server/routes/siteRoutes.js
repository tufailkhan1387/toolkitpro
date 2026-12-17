import express from 'express';
import { getPublicPost, listPublicPosts } from '../controllers/blogController.js';
import { getSiteNavigation } from '../controllers/catalogController.js';
import { getSiteFaqs } from '../controllers/faqController.js';
import { getSiteRelatedTools } from '../controllers/relatedToolsController.js';
import { getRobotsTxt, getSiteSeo, getSitemap } from '../controllers/seoController.js';

const router = express.Router();

router.get('/navigation', getSiteNavigation);
router.get('/seo', getSiteSeo);
router.get('/blog', listPublicPosts);
router.get('/blog/:slug', getPublicPost);
router.get('/faqs', getSiteFaqs);
router.get('/related-tools', getSiteRelatedTools);
// Also served at /sitemap.xml and /robots.txt (see index.js).
router.get('/sitemap.xml', getSitemap);
router.get('/robots.txt', getRobotsTxt);

export default router;
