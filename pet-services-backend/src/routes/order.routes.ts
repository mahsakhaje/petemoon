import { Router } from 'express';
import { asyncHandler } from '../lib/async-handler';
import { orderController } from '../controllers/order.controller';
import { authenticate, requireRole } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate, requireRole('user', 'admin'));

router.post('/', asyncHandler(orderController.create));
router.get('/me', asyncHandler(orderController.myOrders));
router.get('/:id', asyncHandler(orderController.getOne));
router.patch('/:id/cancel', asyncHandler(orderController.cancel));

export default router;
