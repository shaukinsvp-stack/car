import { Request, Response, NextFunction } from 'express';
import * as expenseService from '../services/expense.service.js';
import { z } from 'zod';

const categoryEnum = z.enum(['FUEL', 'SERVICE', 'REPAIR', 'INSURANCE', 'CLEANING', 'EMI', 'OTHER']);
const createExpenseSchema = z.object({ carId: z.string().min(1), category: categoryEnum.optional(), amount: z.number().positive(), expenseDate: z.string().datetime().optional(), notes: z.string().optional() });
const updateExpenseSchema = z.object({ category: categoryEnum.optional(), amount: z.number().positive().optional(), expenseDate: z.string().datetime().optional(), notes: z.string().optional() });
const listQuerySchema = z.object({ carId: z.string().optional(), category: categoryEnum.optional(), from: z.string().optional(), to: z.string().optional() });
const summaryQuerySchema = z.object({ from: z.string().optional(), to: z.string().optional() });

export const getExpenses = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const q = listQuerySchema.parse(req.query);
    res.json({ success: true, data: await expenseService.getAllExpenses({ carId: q.carId, category: q.category, from: q.from ? new Date(q.from) : undefined, to: q.to ? new Date(q.to) : undefined }) });
  } catch (e) { next(e); }
};
export const getSummary = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { from, to } = summaryQuerySchema.parse(req.query);
    res.json({ success: true, data: await expenseService.getExpenseSummary(from ? new Date(from) : undefined, to ? new Date(to) : undefined) });
  } catch (e) { next(e); }
};
export const createExpense = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = createExpenseSchema.parse(req.body);
    res.status(201).json({ success: true, data: await expenseService.createExpense({ ...parsed, expenseDate: parsed.expenseDate ? new Date(parsed.expenseDate) : undefined }) });
  } catch (e) { next(e); }
};
export const updateExpense = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = updateExpenseSchema.parse(req.body);
    res.json({ success: true, data: await expenseService.updateExpense(String(req.params['id']), { ...parsed, expenseDate: parsed.expenseDate ? new Date(parsed.expenseDate) : undefined }) });
  } catch (e) { next(e); }
};
export const deleteExpense = async (req: Request, res: Response, next: NextFunction) => {
  try { await expenseService.deleteExpense(String(req.params['id'])); res.json({ success: true, message: 'Expense deleted' }); } catch (e) { next(e); }
};
