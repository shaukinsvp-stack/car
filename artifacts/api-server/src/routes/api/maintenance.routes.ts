import { Router } from 'express';
import * as ctrl from '../../controllers/maintenance.controller.js';
import { authenticate } from '../../middleware/auth.middleware.js';

const router = Router();
router.use(authenticate);
router.get('/', ctrl.getMaintenance);
router.get('/summary', ctrl.getSummary);
router.post('/', ctrl.createMaintenance);
router.put('/:id', ctrl.updateMaintenance);
router.delete('/:id', ctrl.deleteMaintenance);
router.post('/:id/complete', ctrl.completeMaintenance);
export default router;
