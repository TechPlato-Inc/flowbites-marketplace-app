import express from 'express';
import { BlogController } from './blog.controller.js';
import { authenticate, authorize, checkPermission } from '../../middleware/auth.js';
import { PERMISSIONS as P } from '../../config/permissions.js';
import { upload } from '../../middleware/upload.js';
import { cloudinaryUpload } from '../../middleware/cloudinaryUpload.js';
import { validate } from '../../middleware/validate.js';
import { createBlogSchema, updateBlogSchema } from './blog.validator.js';

const router = express.Router();
const blogController = new BlogController();

// Static public routes (must be before /:slug wildcard)
router.get('/', blogController.getAll);
router.get('/categories', blogController.getCategories);
router.get('/tags', blogController.getTags);
router.get('/featured', blogController.getFeatured);

// Admin routes (must be before /:slug to avoid wildcard conflict)
router.get('/admin/all', authenticate, authorize('admin'), checkPermission(P.MANAGE_BLOG), blogController.adminGetAll);
router.get('/admin/:id', authenticate, authorize('admin'), checkPermission(P.MANAGE_BLOG), blogController.adminGetById);

// Parameterized public route
router.get('/:slug', blogController.getBySlug);

// Authenticated routes (admin/creator)
router.post('/', authenticate, authorize('admin', 'creator', 'staff'), checkPermission(P.MANAGE_BLOG), upload.single('coverImage'), cloudinaryUpload, validate(createBlogSchema), blogController.create);
router.patch('/:id', authenticate, authorize('admin', 'creator', 'staff'), checkPermission(P.MANAGE_BLOG), upload.single('coverImage'), cloudinaryUpload, validate(updateBlogSchema), blogController.update);
router.delete('/:id', authenticate, authorize('admin', 'creator', 'staff'), checkPermission(P.MANAGE_BLOG), blogController.delete);

export default router;
