import { Request, Response, NextFunction } from 'express';
import * as maintenanceService from '../services/maintenance.service.js';
import { z } from 'zod';

const createSchema = z.object({
  carId: z.string().min(1), type: z.enum(['SERVICE', 'OIL_CHANGE', 'TYRE', 'BRAKES', 'BATTERY', 'REPAIR', 'INSPECTION', 'CLEANING', 'OTHER']).optional(),
  status: z.enum(['SCHEDULED', 'COMPLETED']).optional(), serviceDate: z.string().datetime().optional(),
  dueDate: z.string().datetime().optional(), odometer: z.number().int().nonnegative().optional(),
  cost: z.number().nonnegative().optional(), serviceCenter: z.string().optional(), notes: z.string().optional(),
});
const updateSchema = createSchema.omit({ carId: true }).partial();
const listQuerySchema = z.object({
  carId: z.string().optional(), type: z.enum(['SERVICE', 'OIL_CHANGE', 'TYRE', 'BRAKES', 'BATTERY', 'REPAIR', 'INSPECTION', 'CLEANING', 'OTHER']).optional(),
  status: z.enum(['SCHEDULED', 'COMPLETED']).optional(), from: z.string().optional(), to: z.string().optional(),
});

export const getMaintenance = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const q = listQuerySchema.parse(req.query);
    res.json({ success: true, data: await maintenanceService.getAllMaintenance({ carId: q.carId, type: q.type, status: q.status, from: q.from ? new Date(q.from) : undefined, to: q.to ? new Date(q.to) : undefined }) });
  } catch (e) { next(e); }
};
export const getSummary = async (_req: Request, res: Response, next: NextFunction) => {
  try { res.json({ success: true, data: await maintenanceService.getMaintenanceSummary() }); } catch (e) { next(e); }
};
export const createMaintenance = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = createSchema.parse(req.body);
    res.status(201).json({ success: true, data: await maintenanceService.createMaintenance({ ...parsed, serviceDate: parsed.serviceDate ? new Date(parsed.serviceDate) : undefined, dueDate: parsed.dueDate ? new Date(parsed.dueDate) : undefined }) });
  } catch (e) { next(e); }
};
export const updateMaintenance = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = updateSchema.parse(req.body);
    res.json({ success: true, data: await maintenanceService.updateMaintenance(String(req.params['id']), { ...parsed, serviceDate: parsed.serviceDate ? new Date(parsed.serviceDate) : undefined, dueDate: parsed.dueDate ? new Date(parsed.dueDate) : undefined }) });
  } catch (e) { next(e); }
};
export const completeMaintenance = async (req: Request, res: Response, next: NextFunction) => {
  try { res.json({ success: true, data: await maintenanceService.completeMaintenance(String(req.params['id'])) }); } catch (e) { next(e); }
};
export const deleteMaintenance = async (req: Request, res: Response, next: NextFunction) => {
  try { await maintenanceService.deleteMaintenance(String(req.params['id'])); res.json({ success: true, message: 'Record deleted' }); } catch (e) { next(e); }
};
