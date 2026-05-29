import { Request, Response, NextFunction } from 'express';
import * as agreementService from '../services/agreement.service.js';
import { AppError } from '../middleware/error.middleware.js';
import { z } from 'zod';

const createAgreementSchema = z.object({ bookingId: z.string().min(1), agreementNumber: z.string().min(1).optional() });
const updateAgreementSchema = z.object({ pdfUrl: z.string().url().optional(), signed: z.boolean().optional(), signedAt: z.string().datetime().optional() });
const signSchema = z.object({ signatureData: z.string().min(1), signatoryName: z.string().optional() });

export const getAgreements = async (_req: Request, res: Response, next: NextFunction) => {
  try { res.json({ success: true, data: await agreementService.getAllAgreements() }); } catch (e) { next(e); }
};
export const getAgreement = async (req: Request, res: Response, next: NextFunction) => {
  try { res.json({ success: true, data: await agreementService.getAgreementById(String(req.params['id'])) }); } catch (e) { next(e); }
};
export const getAgreementPdf = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const agreement = await agreementService.getAgreementById(String(req.params['id']));
    if (agreement.pdfUrl) return res.redirect(agreement.pdfUrl);
    throw new AppError(404, 'PDF not yet generated');
  } catch (e) { next(e); }
};
export const createAgreement = async (req: Request, res: Response, next: NextFunction) => {
  try { res.status(201).json({ success: true, data: await agreementService.createAgreement(createAgreementSchema.parse(req.body)) }); } catch (e) { next(e); }
};
export const signAgreement = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { signatureData, signatoryName } = signSchema.parse(req.body);
    res.json({ success: true, data: await agreementService.signAgreement(String(req.params['id']), signatureData, signatoryName) });
  } catch (e) { next(e); }
};
export const updateAgreement = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = updateAgreementSchema.parse(req.body);
    res.json({ success: true, data: await agreementService.updateAgreement(String(req.params['id']), { ...parsed, signedAt: parsed.signedAt ? new Date(parsed.signedAt) : undefined }) });
  } catch (e) { next(e); }
};
export const deleteAgreement = async (req: Request, res: Response, next: NextFunction) => {
  try { await agreementService.deleteAgreement(String(req.params['id'])); res.json({ success: true, message: 'Agreement deleted' }); } catch (e) { next(e); }
};
export const emailAgreement = async (_req: Request, res: Response, next: NextFunction) => {
  try { res.json({ success: true, message: 'Email feature requires SMTP configuration' }); } catch (e) { next(e); }
};
export const storeAgreementPdf = async (_req: Request, res: Response, next: NextFunction) => {
  try { res.json({ success: true, message: 'PDF storage requires Cloudinary configuration' }); } catch (e) { next(e); }
};
