import { Router } from 'express';
import * as ctrl from '../../controllers/document.controller.js';
import { authenticate } from '../../middleware/auth.middleware.js';

const router = Router();
router.use(authenticate);
router.get('/', ctrl.getDocuments);
router.post('/', ctrl.createDocument);
router.delete('/:id', ctrl.deleteDocument);
export default router;
