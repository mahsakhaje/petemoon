import { Router } from 'express';
import { asyncHandler } from '../lib/async-handler';
import { serviceController } from '../controllers/service.controller';
import { authenticate, requireRole } from '../middleware/auth.middleware';

const router = Router();

router.get('/', asyncHandler(serviceController.list));
router.get('/:id', asyncHandler(serviceController.getOne));

router.use(authenticate, requireRole('provider'));
router.post('/', asyncHandler(serviceController.create));
router.patch('/:id', asyncHandler(serviceController.update));
router.delete('/:id', asyncHandler(serviceController.remove));

export default router;
