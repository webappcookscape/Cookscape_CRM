import express from 'express';
import { getLeads, updateLead, assignLead, createLead, getContactableCounts, getLead, addActivity, bulkAssignLeads, bulkUploadLeads, getAllActivities, deleteLead, bulkDeleteLeads } from '../controllers/leads.controller.js';
import { requireRole } from '../middleware/auth.middleware.js';

const router = express.Router();

router.post('/list', getLeads);
router.post('/', requireRole('ADMIN', 'BUSINESS_HEAD'), createLead);
router.get('/contactable-counts', getContactableCounts);
router.get('/:id', getLead);
router.put('/:id', updateLead);
router.put('/:id/assign', requireRole('ADMIN', 'BUSINESS_HEAD'), assignLead);
router.post('/bulk-assign', requireRole('ADMIN', 'BUSINESS_HEAD'), bulkAssignLeads);
router.post('/bulk-upload', requireRole('ADMIN', 'BUSINESS_HEAD'), bulkUploadLeads);
router.post('/bulk-delete', requireRole('ADMIN'), bulkDeleteLeads);
router.delete('/:id', requireRole('ADMIN'), deleteLead);
router.post('/:id/activities', addActivity);
router.post('/activities', getAllActivities);

export default router;
