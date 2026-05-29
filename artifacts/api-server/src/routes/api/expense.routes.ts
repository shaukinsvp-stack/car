import { Router } from 'express';
import * as ctrl from '../../controllers/expense.controller.js';
import { authenticate } from '../../middleware/auth.middleware.js';

const router = Router();
router.use(authenticate);
router.get('/', ctrl.getExpenses);
router.get('/summary', ctrl.getSummary);
router.post('/', ctrl.createExpense);
router.put('/:id', ctrl.updateExpense);
router.delete('/:id', ctrl.deleteExpense);
export default router;
