import { Router } from 'express';
import { asyncHandler } from '../lib/async-handler';
import { analyticsController } from '../controllers/analytics.controller';
import { providerController } from '../controllers/provider.controller';
import { authenticate, requireRole } from '../middleware/auth.middleware';

const router = Router();

const own = [authenticate, requireRole('provider')];

router.get('/', asyncHandler(providerController.list));
router.get('/me', own, asyncHandler(providerController.getProfile));
router.patch('/me', own, asyncHandler(providerController.updateProfile));
router.get('/me/analytics', own, asyncHandler(analyticsController.provider));
router.get('/me/bookings', own, asyncHandler(providerController.getBookings));
router.get('/me/orders', own, asyncHandler(providerController.getOrders));
// Must stay after the /me routes so that "me" is not read as an id.
router.get('/:id', asyncHandler(providerController.getPublic));

export default router;
