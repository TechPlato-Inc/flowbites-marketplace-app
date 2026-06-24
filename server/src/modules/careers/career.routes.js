import express from 'express';
import { authenticate, authorize, checkPermission } from '../../middleware/auth.js';
import { PERMISSIONS as P } from '../../config/permissions.js';
import { upload } from '../../middleware/upload.js';
import * as ctrl from './career.controller.js';

const router = express.Router();

// ── Public ──
router.get('/jobs', ctrl.getOpenJobs);
router.get('/jobs/:id', ctrl.getJobDetail);
router.post('/jobs/:id/apply', upload.single('resume'), ctrl.applyToJob);

// ── Admin ──
router.get('/admin/jobs', authenticate, authorize('admin'), checkPermission(P.MANAGE_CAREERS), ctrl.adminListJobs);
router.post('/admin/jobs', authenticate, authorize('admin'), checkPermission(P.MANAGE_CAREERS), ctrl.adminCreateJob);
router.put('/admin/jobs/:id', authenticate, authorize('admin'), checkPermission(P.MANAGE_CAREERS), ctrl.adminUpdateJob);
router.delete('/admin/jobs/:id', authenticate, authorize('admin'), checkPermission(P.MANAGE_CAREERS), ctrl.adminDeleteJob);
router.get('/admin/applications', authenticate, authorize('admin'), checkPermission(P.MANAGE_CAREERS), ctrl.adminGetApplications);
router.get('/admin/applications/job/:jobId', authenticate, authorize('admin'), checkPermission(P.MANAGE_CAREERS), ctrl.adminGetApplications);
router.patch('/admin/applications/:id/status', authenticate, authorize('admin'), checkPermission(P.MANAGE_CAREERS), ctrl.adminUpdateApplicationStatus);

export default router;
