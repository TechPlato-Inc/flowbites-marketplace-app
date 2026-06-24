import express from 'express';
import { RefundController } from './refund.controller.js';
import { validate } from '../../middleware/validate.js';
import { requestRefundSchema, rejectRefundSchema } from './refund.validator.js';
import { authenticate, requireAdmin, checkPermission } from '../../middleware/auth.js';
import { PERMISSIONS as P } from '../../config/permissions.js';

const router = express.Router();
const refundController = new RefundController();

// Buyer: request a refund
router.post(
  '/request',
  authenticate,
  validate(requestRefundSchema),
  refundController.requestRefund
);

// Buyer: check refund status for an order
router.get(
  '/order/:orderId',
  authenticate,
  refundController.getRefundByOrder
);

// Creator: view refunds on their templates
router.get(
  '/my-templates',
  authenticate,
  refundController.getCreatorRefunds
);

// Admin: list all refund requests
router.get(
  '/admin',
  authenticate,
  requireAdmin,
  checkPermission(P.MANAGE_REFUNDS),
  refundController.getRefunds
);

// Admin: approve refund
router.post(
  '/admin/:refundId/approve',
  authenticate,
  requireAdmin,
  checkPermission(P.MANAGE_REFUNDS),
  refundController.approveRefund
);

// Admin: reject refund
router.post(
  '/admin/:refundId/reject',
  authenticate,
  requireAdmin,
  checkPermission(P.MANAGE_REFUNDS),
  validate(rejectRefundSchema),
  refundController.rejectRefund
);

export default router;
