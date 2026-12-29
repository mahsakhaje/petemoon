import { Router } from 'express';
import { asyncHandler } from '../lib/async-handler';
import { analyticsController } from '../controllers/analytics.controller';

const router = Router();

router.post('/', asyncHandler(analyticsController.track));

export default router;
