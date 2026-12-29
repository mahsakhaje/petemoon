import { Router } from 'express';
import { asyncHandler } from '../lib/async-handler';
import { contentController } from '../controllers/content.controller';

const router = Router();

router.get('/', asyncHandler(contentController.articles));
router.get('/:id', asyncHandler(contentController.article));

export default router;
