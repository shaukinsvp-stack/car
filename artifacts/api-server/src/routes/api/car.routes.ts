import { Router } from 'express';
import * as ctrl from '../../controllers/car.controller.js';
import { authenticate } from '../../middleware/auth.middleware.js';

const router = Router();
router.use(authenticate);
router.get('/', ctrl.getCars);
router.post('/', ctrl.createCar);
router.post('/bulk-status', ctrl.bulkUpdateStatus);
router.post('/bulk-delete', ctrl.bulkDelete);
router.get('/:id', ctrl.getCar);
router.put('/:id', ctrl.updateCar);
router.delete('/:id', ctrl.deleteCar);
export default router;
