import { Router } from 'express';
import * as ctrl from '../../controllers/portal.controller.js';
import { authenticateCustomer } from '../../middleware/customerAuth.middleware.js';
import { authLimiter } from '../../middleware/rateLimit.middleware.js';

const router = Router();

// Public auth
router.post('/auth/register', authLimiter, ctrl.register);
router.post('/auth/login', authLimiter, ctrl.login);
router.post('/auth/logout', ctrl.logout);
router.post('/auth/forgot-password', ctrl.forgotPassword);
router.post('/auth/reset-password', ctrl.resetPassword);
router.post('/auth/verify-email', ctrl.verifyEmail);

// Authenticated portal - /auth/me aliases (frontend uses these)
router.get('/auth/me', authenticateCustomer, ctrl.me);
router.patch('/auth/me', authenticateCustomer, ctrl.updateProfile);
router.post('/auth/resend-verification', authenticateCustomer, ctrl.resendVerification);
router.post('/auth/send-mobile-otp', authenticateCustomer, ctrl.sendMobileOtp);
router.post('/auth/verify-mobile-otp', authenticateCustomer, ctrl.verifyMobileOtp);

// Authenticated portal - /me canonical routes
router.get('/me', authenticateCustomer, ctrl.me);
router.put('/me', authenticateCustomer, ctrl.updateProfile);
router.patch('/me', authenticateCustomer, ctrl.updateProfile);
router.post('/me/verify-email/resend', authenticateCustomer, ctrl.resendVerification);
router.post('/me/mobile-otp/send', authenticateCustomer, ctrl.sendMobileOtp);
router.post('/me/mobile-otp/verify', authenticateCustomer, ctrl.verifyMobileOtp);

// Car catalog (public)
router.get('/cars', ctrl.listCars);
router.get('/cars/brands', ctrl.listBrands);
router.get('/cars/:id', ctrl.getCar);
router.get('/cars/:id/related', ctrl.relatedCars);
router.get('/cars/:id/availability', ctrl.availability);
router.get('/cars/:id/reviews', ctrl.carReviews);

// Customer bookings
router.get('/bookings', authenticateCustomer, ctrl.myBookings);
router.post('/bookings', authenticateCustomer, ctrl.createBooking);
router.get('/bookings/:id', authenticateCustomer, ctrl.myBookingDetail);
router.post('/bookings/:id/cancel', authenticateCustomer, ctrl.cancelMyBooking);
router.post('/bookings/:id/extend', authenticateCustomer, ctrl.extendMyBooking);
router.patch('/bookings/:id/extend', authenticateCustomer, ctrl.extendMyBooking);
router.get('/bookings/:id/invoice', authenticateCustomer, ctrl.invoicePdf);
router.get('/bookings/:id/agreement', authenticateCustomer, ctrl.agreementPdf);

// Payments
router.get('/payments', authenticateCustomer, ctrl.myPayments);
router.post('/bookings/:id/pay', authenticateCustomer, ctrl.payBooking);
router.post('/payments/webhook', ctrl.paymentsWebhook);

// Reviews
router.get('/testimonials', ctrl.testimonials);
router.post('/reviews', authenticateCustomer, ctrl.createReview);

// Uploads - /uploads/image alias (frontend uses this)
router.post('/uploads/image', authenticateCustomer, ctrl.portalUploadMiddleware, ctrl.portalUploadImage);
router.post('/uploads', authenticateCustomer, ctrl.portalUploadMiddleware, ctrl.portalUploadImage);

// Documents
router.get('/documents', authenticateCustomer, ctrl.myDocuments);
router.post('/documents', authenticateCustomer, ctrl.createDocument);
router.delete('/documents/:id', authenticateCustomer, ctrl.deleteDocument);

export default router;
