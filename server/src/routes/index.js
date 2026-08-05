const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { upload } = require('../middleware/upload');

// Auth routes
const authController = require('../controllers/authController');
router.post('/auth/register/customer', authController.registerCustomer);
router.post('/auth/register/provider', upload.array('documents', 5), authController.registerProvider);
router.post('/auth/login', authController.login);
router.get('/auth/me', protect, authController.getMe);

// Category routes (public)
const adminController = require('../controllers/adminController');
router.get('/categories', adminController.manageCategories);

// Customer & General Booking routes
const customerController = require('../controllers/customerController');
router.get('/providers/search', customerController.searchProviders);
router.get('/providers/:id', customerController.getProviderProfile);
router.post('/bookings', protect, authorize('customer'), customerController.createBooking);
router.get('/my-bookings', protect, authorize('customer'), customerController.getMyBookings);
router.post('/bookings/:id/review', protect, authorize('customer'), customerController.addReview);
router.post('/bookings/:id/pay', protect, customerController.processPayment);
router.get('/bookings/:id/messages', protect, customerController.getBookingMessages);
router.post('/bookings/:id/messages', protect, customerController.addBookingMessage);
router.put('/bookings/:id/cancel', protect, customerController.cancelBooking);
router.put('/bookings/:id/reschedule', protect, authorize('customer'), customerController.rescheduleBooking);

// Notification routes
const notificationController = require('../controllers/notificationController');
router.get('/notifications', protect, notificationController.getUserNotifications);
router.put('/notifications/:id/read', protect, notificationController.markAsRead);
router.put('/notifications/read-all', protect, notificationController.markAllAsRead);

// Provider routes
const providerController = require('../controllers/providerController');
router.get('/provider/dashboard', protect, authorize('provider'), providerController.getDashboardStats);
router.get('/provider/bookings', protect, authorize('provider'), providerController.getBookings);
router.put('/provider/bookings/:id/status', protect, authorize('provider'), providerController.updateBookingStatus);
router.put('/provider/profile', protect, authorize('provider'), providerController.updateProfile);
router.get('/provider/service-charges', protect, authorize('provider'), providerController.getServiceCharges);
router.post('/provider/service-charges', protect, authorize('provider'), providerController.manageServiceCharges);
router.delete('/provider/service-charges/:id', protect, authorize('provider'), providerController.deleteServiceCharge);

// Admin routes
router.get('/admin/analytics', protect, authorize('admin'), adminController.getAnalytics);
router.get('/admin/verifications', protect, authorize('admin'), adminController.getVerificationRequests);
router.put('/admin/verifications/:id', protect, authorize('admin'), adminController.updateVerificationStatus);
router.post('/admin/categories', protect, authorize('admin'), adminController.manageCategories);
router.put('/admin/disputes/:id', protect, authorize('admin'), adminController.resolveDispute);
router.get('/admin/users', protect, authorize('admin'), adminController.getAllUsers);
router.put('/admin/users/:id/toggle', protect, authorize('admin'), adminController.toggleAccountStatus);
router.get('/admin/bookings', protect, authorize('admin'), adminController.getAllBookings);
router.get('/admin/flagged-reviews', protect, authorize('admin'), adminController.getFlaggedReviews);

// AI routes
const aiController = require('../controllers/aiController');
router.post('/ai/categorize', aiController.categorizeRequest);
router.get('/ai/ranked-providers', aiController.getRankedProviders);
router.post('/ai/diagnose-image', aiController.diagnoseImage);
router.post('/ai/estimate-price', aiController.estimatePrice);

module.exports = router;