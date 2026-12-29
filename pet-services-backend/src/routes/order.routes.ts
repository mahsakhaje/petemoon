import { Router } from 'express';
import { orderController } from '../controllers/order.controller';
import { authenticate, requireRole } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate, requireRole('user'));

router.post('/', orderController.create);
router.get('/me', orderController.myOrders);
router.get('/:id', orderController.getOne);

export default router;
