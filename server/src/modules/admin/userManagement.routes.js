import express from 'express';
import { UserManagementController } from './userManagement.controller.js';
import { authenticate, authorize, checkPermission } from '../../middleware/auth.js';
import { PERMISSIONS as P } from '../../config/permissions.js';

const router = express.Router();
const userManagementController = new UserManagementController();

// All routes require admin authentication
router.use(authenticate, authorize('admin'));

router.get('/permissions', userManagementController.getPermissions);
router.get('/stats', checkPermission(P.MANAGE_USERS), userManagementController.getUserStats);
router.post('/create', checkPermission(P.MANAGE_USERS), userManagementController.createUser);
router.get('/', checkPermission(P.MANAGE_USERS), userManagementController.getUsers);
router.get('/:id', checkPermission(P.MANAGE_USERS), userManagementController.getUserById);
router.post('/:id/ban', checkPermission(P.MANAGE_USERS), userManagementController.banUser);
router.post('/:id/unban', checkPermission(P.MANAGE_USERS), userManagementController.unbanUser);
router.patch('/:id/role', checkPermission(P.MANAGE_USERS), userManagementController.changeRole);
router.patch('/:id/permissions', checkPermission(P.MANAGE_USERS), userManagementController.updatePermissions);

export default router;
