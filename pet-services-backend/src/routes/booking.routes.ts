import { Router } from 'express';
import { asyncHandler } from '../lib/async-handler';
import { bookingController } from '../controllers/booking.controller';
import { authenticate, requireRole } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate, requireRole('user', 'admin'));

router.post('/', asyncHandler(bookingController.create));
router.get('/me', asyncHandler(bookingController.myBookings));
router.patch('/:id/cancel', asyncHandler(bookingController.cancel));

export default router;
