import express from 'express';
import { AdminController } from './admin.controller.js';
import { authenticate, authorize, checkPermission } from '../../middleware/auth.js';
import { PERMISSIONS as P } from '../../config/permissions.js';

const router = express.Router();
const adminController = new AdminController();

router.use(authenticate, authorize('admin'));

// Dashboard overview stats
router.get('/dashboard-stats', checkPermission(P.VIEW_DASHBOARD), adminController.getDashboardStats);

// Template moderation
router.get('/templates/pending', checkPermission(P.MODERATE_TEMPLATES), adminController.getPendingTemplates);
router.post('/templates/:id/approve', checkPermission(P.MODERATE_TEMPLATES), adminController.approveTemplate);
router.post('/templates/:id/reject', checkPermission(P.MODERATE_TEMPLATES), adminController.rejectTemplate);

// Template management
router.get('/templates/stats', checkPermission(P.MANAGE_TEMPLATES), adminController.getStats);
router.get('/templates/export', checkPermission(P.MANAGE_TEMPLATES), adminController.exportTemplates);
router.post('/templates/bulk', checkPermission(P.MANAGE_TEMPLATES), adminController.bulkAction);
router.get('/templates', checkPermission(P.MANAGE_TEMPLATES, P.MODERATE_TEMPLATES), adminController.getAllTemplates);
router.get('/templates/:id', checkPermission(P.MANAGE_TEMPLATES, P.MODERATE_TEMPLATES), adminController.getTemplateById);
router.patch('/templates/:id', checkPermission(P.MANAGE_TEMPLATES), adminController.updateTemplate);
router.delete('/templates/:id', checkPermission(P.MANAGE_TEMPLATES), adminController.deleteTemplate);

// Creator management
router.get('/creators/pending', checkPermission(P.MANAGE_CREATORS), adminController.getPendingCreators);
router.get('/creators', checkPermission(P.MANAGE_CREATORS), adminController.getAllCreators);
router.get('/creators/:id', checkPermission(P.MANAGE_CREATORS), adminController.getCreatorById);
router.post('/creators/:id/approve', checkPermission(P.MANAGE_CREATORS), adminController.approveCreator);
router.post('/creators/:id/reject', checkPermission(P.MANAGE_CREATORS), adminController.rejectCreator);

// Category management
router.patch('/categories/:id', checkPermission(P.MANAGE_TEMPLATES), adminController.updateCategory);
router.delete('/categories/:id', checkPermission(P.MANAGE_TEMPLATES), adminController.deleteCategory);
router.post('/categories/reorder', checkPermission(P.MANAGE_TEMPLATES), adminController.reorderCategories);

export default router;
