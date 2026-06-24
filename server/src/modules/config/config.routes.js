import express from 'express';
import { ConfigController } from './config.controller.js';
import { authenticate, authorize, checkPermission } from '../../middleware/auth.js';
import { PERMISSIONS as P } from '../../config/permissions.js';

const router = express.Router();
const controller = new ConfigController();

// Public
router.get('/social-links', controller.socialLinks);

// Admin-only
router.use(authenticate, authorize('admin'), checkPermission(P.MANAGE_APP_CONFIG));

router.get('/', controller.getAll);
router.patch('/', controller.update);

export default router;
