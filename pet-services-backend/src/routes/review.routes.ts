import { Router } from 'express';
import { asyncHandler } from '../lib/async-handler';
import { reviewController } from '../controllers/review.controller';
import { authenticate, requireRole } from '../middleware/auth.middleware';

const router = Router();
const user = [authenticate, requireRole('user', 'admin')];

router.get('/', asyncHandler(reviewController.list));
router.get('/mine', user, asyncHandler(reviewController.mine));
router.put('/', user, asyncHandler(reviewController.save));
router.delete('/:id', user, asyncHandler(reviewController.remove));

export default router;
