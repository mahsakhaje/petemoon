import { Router } from 'express';
import { asyncHandler } from '../lib/async-handler';
import { forumController } from '../controllers/forum.controller';
import { authenticate, requireRole } from '../middleware/auth.middleware';

const router = Router();
const member = [authenticate, requireRole('user', 'admin')];

router.get('/', asyncHandler(forumController.list));
router.get('/mine', member, asyncHandler(forumController.mine));
router.get('/:id', asyncHandler(forumController.show));
router.post('/', member, asyncHandler(forumController.ask));
router.post('/:id/answers', member, asyncHandler(forumController.answer));
router.post('/reports/:targetId', member, asyncHandler(forumController.report));

export default router;
