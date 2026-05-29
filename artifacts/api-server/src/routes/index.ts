import { Router } from 'express';
import healthRouter from './health.js';
import authRouter from './api/auth.routes.js';
import carRouter from './api/car.routes.js';
import customerRouter from './api/customer.routes.js';
import bookingRouter from './api/booking.routes.js';
import paymentRouter from './api/payment.routes.js';
import expenseRouter from './api/expense.routes.js';
import agreementRouter from './api/agreement.routes.js';
import documentRouter from './api/document.routes.js';
import maintenanceRouter from './api/maintenance.routes.js';
import userRouter from './api/user.routes.js';
import dashboardRouter from './api/dashboard.routes.js';
import reportsRouter from './api/reports.routes.js';
import notificationRouter from './api/notification.routes.js';
import portalRouter from './api/portal.routes.js';
import uploadRouter from './api/upload.routes.js';

const router = Router();

router.use(healthRouter);
router.use('/auth', authRouter);
router.use('/cars', carRouter);
router.use('/customers', customerRouter);
router.use('/bookings', bookingRouter);
router.use('/payments', paymentRouter);
router.use('/expenses', expenseRouter);
router.use('/agreements', agreementRouter);
router.use('/documents', documentRouter);
router.use('/maintenance', maintenanceRouter);
router.use('/users', userRouter);
router.use('/dashboard', dashboardRouter);
router.use('/reports', reportsRouter);
router.use('/notifications', notificationRouter);
router.use('/portal', portalRouter);
router.use('/uploads', uploadRouter);

export default router;
