import { Request, Response, NextFunction } from 'express';
import { getDashboardStats } from '../services/dashboard.service.js';

export const getStats = async (_req: Request, res: Response, next: NextFunction) => {
  try { res.json({ success: true, data: await getDashboardStats() }); } catch (e) { next(e); }
};
