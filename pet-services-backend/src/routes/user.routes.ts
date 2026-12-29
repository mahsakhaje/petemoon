import { Router } from 'express';
import { asyncHandler } from '../lib/async-handler';
import { userController } from '../controllers/user.controller';
import { authenticate, requireRole } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate, requireRole('user'));

router.get('/me', asyncHandler(userController.getMe));
router.patch('/me', asyncHandler(userController.updateMe));

export default router;
