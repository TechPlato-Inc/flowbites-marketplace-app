import express from 'express';
import { TicketController } from './ticket.controller.js';
import { authenticate, authorize, checkPermission } from '../../middleware/auth.js';
import { PERMISSIONS as P } from '../../config/permissions.js';
import { validate } from '../../middleware/validate.js';
import { createTicketSchema, ticketReplySchema, assignTicketSchema } from './ticket.validator.js';

const router = express.Router();
const ticketController = new TicketController();

// User routes (non-parameterized first)
router.post('/', authenticate, validate(createTicketSchema), ticketController.createTicket);
router.get('/my', authenticate, ticketController.getMyTickets);

// Admin routes (must be before /:id to avoid wildcard conflict)
router.get('/admin/all', authenticate, authorize('admin'), checkPermission(P.MANAGE_TICKETS), ticketController.getAllTickets);
router.get('/admin/stats', authenticate, authorize('admin'), checkPermission(P.MANAGE_TICKETS), ticketController.getTicketStats);
router.post('/admin/:id/assign', authenticate, authorize('admin'), checkPermission(P.MANAGE_TICKETS), validate(assignTicketSchema), ticketController.assignTicket);
router.post('/admin/:id/resolve', authenticate, authorize('admin'), checkPermission(P.MANAGE_TICKETS), ticketController.resolveTicket);

// Parameterized routes last
router.get('/:id', authenticate, ticketController.getTicket);
router.post('/:id/reply', authenticate, validate(ticketReplySchema), ticketController.addReply);
router.post('/:id/close', authenticate, ticketController.closeTicket);

export default router;
