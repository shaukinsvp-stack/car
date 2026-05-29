import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import multer from 'multer';
import * as portalAuth from '../services/portalAuth.service.js';
import * as catalog from '../services/portalCatalog.service.js';
import * as bookingService from '../services/booking.service.js';
import * as reviewService from '../services/review.service.js';
import * as documentService from '../services/document.service.js';
import { prisma } from '../lib/prisma.js';
import { AppError } from '../middleware/error.middleware.js';
import { FuelType, Transmission } from '@prisma/client';
import { cloudinaryConfigured, uploadBuffer } from '../lib/cloudinary.js';
import * as notify from '../services/notify.service.js';

const isDev = process.env['NODE_ENV'] !== 'production';

const cookieOpts = {
  httpOnly: true,
  secure: process.env['NODE_ENV'] === 'production',
  sameSite: 'lax' as const,
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });
export const portalUploadMiddleware = upload.single('file');

const registerSchema = z.object({ fullName: z.string().min(2), email: z.string().email(), mobile: z.string().min(7), password: z.string().min(6), licenseNumber: z.string().optional() });
export const register = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { token, customer } = await portalAuth.registerCustomer(registerSchema.parse(req.body));
    res.cookie('customer_token', token, cookieOpts);
    const secrets = await portalAuth.issueRegistrationSecrets({ id: customer.id, email: customer.email, mobile: customer.mobile });
    res.status(201).json({ success: true, data: { customer, token, ...(isDev ? { devSecret: secrets } : {}) } });
  } catch (e) { next(e); }
};

const loginSchema = z.object({ email: z.string().email(), password: z.string().min(6) });
export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = loginSchema.parse(req.body);
    const { token, customer } = await portalAuth.loginCustomer(email, password);
    res.cookie('customer_token', token, cookieOpts);
    res.json({ success: true, data: { customer, token } });
  } catch (e) { next(e); }
};

export const logout = (_req: Request, res: Response) => { res.clearCookie('customer_token'); res.json({ success: true, message: 'Logged out' }); };

export const me = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const c = await portalAuth.getCustomerById(req.customer!.customerId);
    res.json({ success: true, data: c ? { ...c, emailVerified: !!c.emailVerifiedAt, mobileVerified: !!c.mobileVerifiedAt } : null });
  } catch (e) { next(e); }
};

const updateProfileSchema = z.object({ fullName: z.string().min(2).optional(), mobile: z.string().min(7).optional(), whatsapp: z.string().nullable().optional(), address: z.string().nullable().optional(), licenseNumber: z.string().optional(), licenseExpiry: z.string().datetime().nullable().optional() });
export const updateProfile = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = updateProfileSchema.parse(req.body);
    const data = { ...parsed, licenseExpiry: parsed.licenseExpiry ? new Date(parsed.licenseExpiry) : parsed.licenseExpiry };
    res.json({ success: true, data: await portalAuth.updateProfile(req.customer!.customerId, data) });
  } catch (e) { next(e); }
};

export const verifyEmail = async (req: Request, res: Response, next: NextFunction) => {
  try { const token = z.object({ token: z.string() }).parse(req.body).token; await portalAuth.verifyEmail(token); res.json({ success: true, message: 'Email verified' }); } catch (e) { next(e); }
};
export const resendVerification = async (req: Request, res: Response, next: NextFunction) => {
  try { await portalAuth.resendVerification(req.customer!.customerId); res.json({ success: true, message: 'Verification email sent' }); } catch (e) { next(e); }
};
export const forgotPassword = async (req: Request, res: Response, next: NextFunction) => {
  try { const { email } = z.object({ email: z.string().email() }).parse(req.body); await portalAuth.forgotPassword(email); res.json({ success: true, message: 'If the account exists, a reset email was sent' }); } catch (e) { next(e); }
};
export const resetPassword = async (req: Request, res: Response, next: NextFunction) => {
  try { const { token, password } = z.object({ token: z.string(), password: z.string().min(6) }).parse(req.body); await portalAuth.resetPassword(token, password); res.json({ success: true, message: 'Password reset successfully' }); } catch (e) { next(e); }
};
export const sendMobileOtp = async (req: Request, res: Response, next: NextFunction) => {
  try { await portalAuth.requestMobileOtp(req.customer!.customerId); res.json({ success: true, message: 'OTP sent' }); } catch (e) { next(e); }
};
export const verifyMobileOtp = async (req: Request, res: Response, next: NextFunction) => {
  try { const { code } = z.object({ code: z.string() }).parse(req.body); await portalAuth.confirmMobileOtp(req.customer!.customerId, code); res.json({ success: true, message: 'Mobile verified' }); } catch (e) { next(e); }
};

const listQuery = z.object({ from: z.string().optional(), to: z.string().optional(), fuelType: z.nativeEnum(FuelType).optional(), transmission: z.nativeEnum(Transmission).optional(), seats: z.coerce.number().int().positive().optional(), q: z.string().optional(), sort: z.enum(['price_asc', 'price_desc', 'newest']).optional(), brand: z.string().optional(), minPrice: z.coerce.number().nonnegative().optional(), maxPrice: z.coerce.number().nonnegative().optional() });
export const listCars = async (req: Request, res: Response, next: NextFunction) => {
  try { const q = listQuery.parse(req.query); res.json({ success: true, data: await catalog.listCars({ ...q, from: q.from ? new Date(q.from) : undefined, to: q.to ? new Date(q.to) : undefined }) }); } catch (e) { next(e); }
};
export const getCar = async (req: Request, res: Response, next: NextFunction) => {
  try { res.json({ success: true, data: await catalog.getCar(String(req.params['id'])) }); } catch (e) { next(e); }
};
export const listBrands = async (_req: Request, res: Response, next: NextFunction) => {
  try { res.json({ success: true, data: await catalog.listBrands() }); } catch (e) { next(e); }
};
export const relatedCars = async (req: Request, res: Response, next: NextFunction) => {
  try { res.json({ success: true, data: await catalog.getRelatedCars(String(req.params['id'])) }); } catch (e) { next(e); }
};
export const availability = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { from, to } = z.object({ from: z.string(), to: z.string() }).parse(req.query);
    res.json({ success: true, data: await catalog.getAvailability(String(req.params['id']), new Date(from), new Date(to)) });
  } catch (e) { next(e); }
};
export const carReviews = async (req: Request, res: Response, next: NextFunction) => {
  try { res.json({ success: true, data: await reviewService.getCarReviews(String(req.params['id'])) }); } catch (e) { next(e); }
};

const createBookingSchema = z.object({ carId: z.string().min(1), pickupDate: z.string(), returnDate: z.string(), pickupLocation: z.string().optional(), dropLocation: z.string().optional() });
export const createBooking = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const b = createBookingSchema.parse(req.body);
    const booking = await bookingService.createBooking({ customerId: req.customer!.customerId, carId: b.carId, pickupDate: new Date(b.pickupDate), returnDate: new Date(b.returnDate), pickupLocation: b.pickupLocation, dropLocation: b.dropLocation, advancePayment: 0, approvalStatus: 'PENDING' });
    notify.sendBookingConfirmation({ fullName: booking.customer.fullName, email: booking.customer.email, mobile: booking.customer.mobile }, { id: booking.id, car: booking.car, pickupDate: booking.pickupDate, returnDate: booking.returnDate }).catch(() => {});
    res.status(201).json({ success: true, data: booking });
  } catch (e) { next(e); }
};

export const myBookings = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await prisma.booking.findMany({
      where: { customerId: req.customer!.customerId, deletedAt: null },
      include: { car: { select: { carName: true, brand: true, registrationNumber: true, images: true } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ success: true, data });
  } catch (e) { next(e); }
};

export const myBookingDetail = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const booking = await prisma.booking.findFirst({
      where: { id: String(req.params['id']), customerId: req.customer!.customerId, deletedAt: null },
      include: { car: { select: { carName: true, brand: true, registrationNumber: true, images: true, dailyRent: true } }, payments: { where: { deletedAt: null } }, agreement: true },
    });
    if (!booking) throw new AppError(404, 'Booking not found');
    res.json({ success: true, data: booking });
  } catch (e) { next(e); }
};

export const cancelMyBooking = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const booking = await prisma.booking.findFirst({ where: { id: String(req.params['id']), customerId: req.customer!.customerId, deletedAt: null } });
    if (!booking) throw new AppError(404, 'Booking not found');
    if (booking.bookingStatus !== 'RESERVED') throw new AppError(400, 'Only reserved bookings can be cancelled');
    const updated = await bookingService.updateBookingStatus(booking.id, 'CANCELLED');
    res.json({ success: true, data: updated });
  } catch (e) { next(e); }
};

export const extendMyBooking = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { newReturnDate } = z.object({ newReturnDate: z.string() }).parse(req.body);
    const booking = await prisma.booking.findFirst({ where: { id: String(req.params['id']), customerId: req.customer!.customerId, deletedAt: null } });
    if (!booking) throw new AppError(404, 'Booking not found');
    res.json({ success: true, data: await bookingService.extendBooking(booking.id, new Date(newReturnDate)) });
  } catch (e) { next(e); }
};

export const myPayments = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await prisma.payment.findMany({
      where: { deletedAt: null, booking: { customerId: req.customer!.customerId } },
      include: { booking: { select: { id: true, car: { select: { carName: true, brand: true } } } } },
      orderBy: { paymentDate: 'desc' },
    });
    res.json({ success: true, data });
  } catch (e) { next(e); }
};

export const payBooking = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { amount, paymentMethod } = z.object({ amount: z.number().positive(), paymentMethod: z.enum(['CASH', 'UPI', 'CARD', 'BANK_TRANSFER']).optional() }).parse(req.body);
    const booking = await prisma.booking.findFirst({ where: { id: String(req.params['id']), customerId: req.customer!.customerId, deletedAt: null } });
    if (!booking) throw new AppError(404, 'Booking not found');
    const payment = await prisma.payment.create({ data: { bookingId: booking.id, amount, paymentMethod: paymentMethod ?? 'CASH' } });
    res.status(201).json({ success: true, data: payment });
  } catch (e) { next(e); }
};

export const paymentsWebhook = (_req: Request, res: Response) => res.json({ received: true });

export const testimonials = async (_req: Request, res: Response, next: NextFunction) => {
  try { res.json({ success: true, data: await reviewService.getTestimonials() }); } catch (e) { next(e); }
};

export const createReview = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { bookingId, rating, comment } = z.object({ bookingId: z.string().min(1), rating: z.number().int().min(1).max(5), comment: z.string().optional() }).parse(req.body);
    res.status(201).json({ success: true, data: await reviewService.createReview({ customerId: req.customer!.customerId, bookingId, rating, comment }) });
  } catch (e) { next(e); }
};

export const portalUploadImage = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!cloudinaryConfigured) throw new AppError(503, 'Image upload not configured');
    if (!req.file) throw new AppError(400, 'No file provided');
    const url = await uploadBuffer(req.file.buffer);
    res.json({ success: true, data: { url } });
  } catch (e) { next(e); }
};

export const myDocuments = async (req: Request, res: Response, next: NextFunction) => {
  try { res.json({ success: true, data: await documentService.getAllDocuments({ customerId: req.customer!.customerId }) }); } catch (e) { next(e); }
};
export const createDocument = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { type, fileUrl, ocrText } = z.object({ type: z.enum(['LICENSE', 'AADHAAR', 'PASSPORT', 'RC', 'INSURANCE', 'POLLUTION', 'PHOTO', 'OTHER']), fileUrl: z.string().url(), ocrText: z.string().optional() }).parse(req.body);
    res.status(201).json({ success: true, data: await documentService.createDocument({ type, fileUrl, ocrText, customerId: req.customer!.customerId }) });
  } catch (e) { next(e); }
};
export const deleteDocument = async (req: Request, res: Response, next: NextFunction) => {
  try { await documentService.deleteDocument(String(req.params['id'])); res.json({ success: true, message: 'Document deleted' }); } catch (e) { next(e); }
};
export const invoicePdf = async (req: Request, res: Response, next: NextFunction) => {
  try { res.json({ success: true, message: 'PDF invoice requires PDFKit configuration' }); } catch (e) { next(e); }
};
export const agreementPdf = async (req: Request, res: Response, next: NextFunction) => {
  try { res.json({ success: true, message: 'Agreement PDF requires PDFKit configuration' }); } catch (e) { next(e); }
};
