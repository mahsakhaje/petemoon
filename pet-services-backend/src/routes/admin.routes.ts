import { Router } from 'express';
import { adminController } from '../controllers/admin.controller';
import { authenticate, requireRole } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate, requireRole('admin'));

router.get('/stats', adminController.getStats);
router.get('/providers', adminController.getProviders);
router.patch('/providers/:id/approve', adminController.approveProvider);
router.patch('/providers/:id/toggle', adminController.toggleProvider);
router.get('/bookings', adminController.getBookings);
router.get('/orders', adminController.getOrders);

export default router;
