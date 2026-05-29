import { Router } from 'express';
import * as ctrl from '../../controllers/agreement.controller.js';
import { authenticate } from '../../middleware/auth.middleware.js';

const router = Router();
router.use(authenticate);
router.get('/', ctrl.getAgreements);
router.post('/', ctrl.createAgreement);
router.get('/:id', ctrl.getAgreement);
router.put('/:id', ctrl.updateAgreement);
router.delete('/:id', ctrl.deleteAgreement);
router.get('/:id/pdf', ctrl.getAgreementPdf);
router.post('/:id/sign', ctrl.signAgreement);
router.post('/:id/email', ctrl.emailAgreement);
router.post('/:id/store-pdf', ctrl.storeAgreementPdf);
export default router;
