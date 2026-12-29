import { Router } from 'express';
import { asyncHandler } from '../lib/async-handler';
import { analyticsController } from '../controllers/analytics.controller';
import { adminController } from '../controllers/admin.controller';
import { authenticate, requireRole } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate, requireRole('admin'));

router.get('/analytics', asyncHandler(analyticsController.admin));
router.get('/stats', asyncHandler(adminController.getStats));
router.get('/providers', asyncHandler(adminController.getProviders));
router.patch('/providers/:id/approve', asyncHandler(adminController.approveProvider));
router.patch('/providers/:id/toggle', asyncHandler(adminController.toggleProvider));
router.get('/bookings', asyncHandler(adminController.getBookings));
router.get('/orders', asyncHandler(adminController.getOrders));

export default router;
