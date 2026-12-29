import { Router } from 'express';
import { providerController } from '../controllers/provider.controller';
import { authenticate, requireRole } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate, requireRole('provider'));

router.get('/me', providerController.getProfile);
router.patch('/me', providerController.updateProfile);
router.get('/me/bookings', providerController.getBookings);
router.get('/me/orders', providerController.getOrders);

export default router;
