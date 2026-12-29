import { Router } from 'express';
import { serviceController } from '../controllers/service.controller';
import { authenticate, requireRole } from '../middleware/auth.middleware';

const router = Router();

router.get('/', serviceController.list);

router.use(authenticate, requireRole('provider'));
router.post('/', serviceController.create);
router.patch('/:id', serviceController.update);
router.delete('/:id', serviceController.remove);

export default router;
