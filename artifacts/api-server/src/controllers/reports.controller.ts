import { Request, Response, NextFunction } from 'express';
import * as reportsService from '../services/reports.service.js';
import { z } from 'zod';

const querySchema = z.object({ from: z.string().optional(), to: z.string().optional() });

export const getReport = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { from, to } = querySchema.parse(req.query);
    res.json({ success: true, data: await reportsService.getReport(from ? new Date(from) : undefined, to ? new Date(to) : undefined) });
  } catch (e) { next(e); }
};
export const getProfitPerCar = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { from, to } = querySchema.parse(req.query);
    res.json({ success: true, data: await reportsService.getProfitPerCar(from ? new Date(from) : undefined, to ? new Date(to) : undefined) });
  } catch (e) { next(e); }
};
export const getProfitPerCarPdf = async (_req: Request, res: Response, next: NextFunction) => {
  try { res.json({ success: true, message: 'PDF export requires PDFKit configuration' }); } catch (e) { next(e); }
};
