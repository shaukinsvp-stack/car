import { Request, Response, NextFunction } from 'express';
import * as userService from '../services/user.service.js';
import { z } from 'zod';

const createUserSchema = z.object({ name: z.string().min(1), email: z.string().email(), password: z.string().min(8), mobile: z.string().optional(), role: z.enum(['SUPER_ADMIN', 'STAFF', 'ACCOUNTANT']) });
const updateUserSchema = z.object({ name: z.string().min(1).optional(), mobile: z.string().optional(), role: z.enum(['SUPER_ADMIN', 'STAFF', 'ACCOUNTANT']).optional(), isActive: z.boolean().optional(), password: z.string().min(8).optional() });

export const getUsers = async (_req: Request, res: Response, next: NextFunction) => {
  try { res.json({ success: true, data: await userService.getAllUsers() }); } catch (e) { next(e); }
};
export const createUser = async (req: Request, res: Response, next: NextFunction) => {
  try { res.status(201).json({ success: true, data: await userService.createUser(createUserSchema.parse(req.body)) }); } catch (e) { next(e); }
};
export const updateUser = async (req: Request, res: Response, next: NextFunction) => {
  try { res.json({ success: true, data: await userService.updateUser(String(req.params['id']), updateUserSchema.parse(req.body)) }); } catch (e) { next(e); }
};
export const deleteUser = async (req: Request, res: Response, next: NextFunction) => {
  try { await userService.deleteUser(String(req.params['id']), req.user!.userId); res.json({ success: true, message: 'User deleted' }); } catch (e) { next(e); }
};
