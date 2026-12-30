import { Router } from 'express';
import { asyncHandler } from '../lib/async-handler';
import { rateLimit } from '../lib/rate-limit';
import { authController } from '../controllers/auth.controller';

const router = Router();

router.post('/send-otp', rateLimit(60, 3_600_000), asyncHandler(authController.sendOtp));
router.post('/verify-otp', rateLimit(100, 900_000), asyncHandler(authController.verifyOtp));

export default router;
