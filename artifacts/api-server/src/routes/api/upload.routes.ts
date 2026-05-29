import { Router } from 'express';
import { uploadImage, uploadMiddleware } from '../../controllers/upload.controller.js';
import { authenticate } from '../../middleware/auth.middleware.js';

const router = Router();
router.use(authenticate);
router.post('/', uploadMiddleware, uploadImage);
export default router;
