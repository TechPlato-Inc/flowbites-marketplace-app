import express from 'express';
import { AuditController } from './audit.controller.js';
import { authenticate, authorize, checkPermission } from '../../middleware/auth.js';
import { PERMISSIONS as P } from '../../config/permissions.js';

const router = express.Router();
const auditController = new AuditController();

// All audit routes require admin
router.use(authenticate, authorize('admin'), checkPermission(P.MANAGE_USERS));

router.get('/', auditController.getLogs);
router.get('/stats', auditController.getStats);
router.get('/:targetType/:targetId', auditController.getLogsForTarget);

export default router;
