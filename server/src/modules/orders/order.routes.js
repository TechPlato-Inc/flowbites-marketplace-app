import express from 'express';
import { OrderController } from './order.controller.js';
import { authenticate, authorize, checkPermission } from '../../middleware/auth.js';
import { PERMISSIONS as P } from '../../config/permissions.js';

const router = express.Router();
const orderController = new OrderController();

// Admin routes (must come before :id param route)
router.get('/admin/all', authenticate, authorize('admin'), checkPermission(P.MANAGE_TEMPLATE_ORDERS), orderController.adminGetAll);
router.post('/admin/:id/fulfill', authenticate, authorize('admin'), checkPermission(P.MANAGE_TEMPLATE_ORDERS), orderController.adminFulfill);

router.post('/', authenticate, orderController.create);
router.post('/mock-checkout', authenticate, orderController.mockCheckout);
router.get('/my-orders', authenticate, orderController.getMyOrders);
router.get('/creator/my-sales', authenticate, orderController.getCreatorSales);
router.get('/:id', authenticate, orderController.getById);

export default router;
