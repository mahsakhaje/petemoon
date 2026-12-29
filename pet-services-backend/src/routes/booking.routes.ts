import { Router } from 'express';
import { bookingController } from '../controllers/booking.controller';
import { authenticate, requireRole } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate, requireRole('user'));

router.post('/', bookingController.create);
router.get('/me', bookingController.myBookings);
router.patch('/:id/cancel', bookingController.cancel);

export default router;
