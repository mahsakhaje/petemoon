import { Router } from 'express';
import { asyncHandler } from '../lib/async-handler';
import { contentController } from '../controllers/content.controller';

const router = Router();

router.get('/', asyncHandler(contentController.doctors));
router.get('/:id', asyncHandler(contentController.doctor));

export default router;
