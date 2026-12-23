import { Router } from 'express';
import { getMasters, getMasterByType, createMaster, updateMaster, deleteMaster } from '../controllers/masters.controller.js';
import { requireRole } from '../middleware/auth.middleware.js';

const router = Router();

router.get('/', getMasters);
router.get('/:type', getMasterByType as any);
router.post('/', requireRole('ADMIN'), createMaster);
router.put('/:type/:id', requireRole('ADMIN'), updateMaster);
router.delete('/:type/:id', requireRole('ADMIN'), deleteMaster);

export default router;
