import express from 'express';
import { getUserPerformance, getLeadsMasterReport } from '../controllers/report.controller.js';
import { requireRole } from '../middleware/auth.middleware.js';

const router = express.Router();

router.use(requireRole('ADMIN'));

router.get('/user-performance', getUserPerformance);
router.get('/leads-master', getLeadsMasterReport);

export default router;
