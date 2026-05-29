import { Request, Response, NextFunction } from 'express';
import { getNotifications } from '../services/notification.service.js';

export const getNotificationsHandler = async (_req: Request, res: Response, next: NextFunction) => {
  try { res.json({ success: true, data: await getNotifications() }); } catch (e) { next(e); }
};
