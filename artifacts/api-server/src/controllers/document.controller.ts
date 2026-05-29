import { Request, Response, NextFunction } from 'express';
import * as documentService from '../services/document.service.js';
import { z } from 'zod';

const createDocumentSchema = z.object({
  type: z.enum(['LICENSE', 'AADHAAR', 'PASSPORT', 'RC', 'INSURANCE', 'POLLUTION', 'PHOTO', 'OTHER']),
  fileUrl: z.string().url(), customerId: z.string().optional(), carId: z.string().optional(), ocrText: z.string().optional(),
});
const listQuerySchema = z.object({ customerId: z.string().optional(), carId: z.string().optional() });

export const getDocuments = async (req: Request, res: Response, next: NextFunction) => {
  try { const q = listQuerySchema.parse(req.query); res.json({ success: true, data: await documentService.getAllDocuments(q) }); } catch (e) { next(e); }
};
export const createDocument = async (req: Request, res: Response, next: NextFunction) => {
  try { res.status(201).json({ success: true, data: await documentService.createDocument(createDocumentSchema.parse(req.body)) }); } catch (e) { next(e); }
};
export const deleteDocument = async (req: Request, res: Response, next: NextFunction) => {
  try { await documentService.deleteDocument(String(req.params['id'])); res.json({ success: true, message: 'Document deleted' }); } catch (e) { next(e); }
};
