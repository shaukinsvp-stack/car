import { Router } from 'express';
import { getNotificationsHandler } from '../../controllers/notification.controller.js';
import { authenticate } from '../../middleware/auth.middleware.js';

const router = Router();
router.use(authenticate);
router.get('/', getNotificationsHandler);
export default router;
