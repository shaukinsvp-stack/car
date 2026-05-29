import { Router } from 'express';
import * as ctrl from '../../controllers/payment.controller.js';
import { authenticate } from '../../middleware/auth.middleware.js';

const router = Router();
router.use(authenticate);
router.get('/', ctrl.getPayments);
router.get('/summary', ctrl.getSummary);
router.post('/', ctrl.createPayment);
router.delete('/:id', ctrl.deletePayment);
export default router;
