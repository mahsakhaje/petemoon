import { Router } from 'express';
import { asyncHandler } from '../lib/async-handler';
import { authController } from '../controllers/auth.controller';

const router = Router();

router.post('/send-otp', asyncHandler(authController.sendOtp));
router.post('/verify-otp', asyncHandler(authController.verifyOtp));

export default router;
