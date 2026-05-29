import { Router } from 'express';
import * as ctrl from '../../controllers/user.controller.js';
import { authenticate } from '../../middleware/auth.middleware.js';
import { authorize } from '../../middleware/authorize.middleware.js';

const router = Router();
router.use(authenticate, authorize('SUPER_ADMIN'));
router.get('/', ctrl.getUsers);
router.post('/', ctrl.createUser);
router.put('/:id', ctrl.updateUser);
router.delete('/:id', ctrl.deleteUser);
export default router;
