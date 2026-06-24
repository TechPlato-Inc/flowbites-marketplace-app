import express from 'express';
import { UIShotController } from './uiShort.controller.js';
import { authenticate, authorize, checkPermission } from '../../middleware/auth.js';
import { PERMISSIONS as P } from '../../config/permissions.js';
import { uploadShot } from '../../middleware/upload.js';
import { cloudinaryUpload } from '../../middleware/cloudinaryUpload.js';

const router = express.Router();
const uiShotController = new UIShotController();

router.get('/', uiShotController.getAll);
router.post('/', authenticate, authorize('creator', 'admin'), uploadShot, cloudinaryUpload, uiShotController.create);
router.post('/:id/like', authenticate, uiShotController.toggleLike);
router.post('/:id/save', authenticate, uiShotController.toggleSave);

// Admin routes
router.get('/admin/all', authenticate, authorize('admin'), checkPermission(P.MANAGE_UI_SHOTS), uiShotController.adminGetAll);
router.delete('/admin/:id', authenticate, authorize('admin'), checkPermission(P.MANAGE_UI_SHOTS), uiShotController.adminDelete);
router.patch('/admin/:id/toggle-published', authenticate, authorize('admin'), checkPermission(P.MANAGE_UI_SHOTS), uiShotController.adminTogglePublished);

export default router;
