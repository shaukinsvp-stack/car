import { Router } from 'express';
import * as ctrl from '../../controllers/reports.controller.js';
import { authenticate } from '../../middleware/auth.middleware.js';

const router = Router();
router.use(authenticate);
router.get('/', ctrl.getReport);
router.get('/profit-per-car', ctrl.getProfitPerCar);
router.get('/profit-per-car/pdf', ctrl.getProfitPerCarPdf);
export default router;
