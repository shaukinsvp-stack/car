import { Router } from 'express';
import * as ctrl from '../../controllers/booking.controller.js';
import { authenticate } from '../../middleware/auth.middleware.js';

const router = Router();
router.use(authenticate);
router.get('/', ctrl.getBookings);
router.post('/', ctrl.createBooking);
router.get('/:id', ctrl.getBooking);
router.put('/:id', ctrl.updateBooking);
router.delete('/:id', ctrl.deleteBooking);
router.patch('/:id/status', ctrl.updateStatus);
router.post('/:id/complete', ctrl.completeBooking);
router.post('/:id/cancel', ctrl.cancelBooking);
router.post('/:id/approve', ctrl.approveBooking);
router.post('/:id/reject', ctrl.rejectBooking);
router.get('/:id/invoice', ctrl.getInvoice);
export default router;
