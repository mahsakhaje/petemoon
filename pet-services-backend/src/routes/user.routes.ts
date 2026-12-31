import { Router } from 'express';
import { asyncHandler } from '../lib/async-handler';
import { meController } from '../controllers/me.controller';
import { userController } from '../controllers/user.controller';
import { recordController } from '../controllers/record.controller';
import { authenticate, requireRole } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate, requireRole('user', 'admin'));

router.get('/me', asyncHandler(userController.getMe));
router.patch('/me', asyncHandler(userController.updateMe));
router.delete('/me', asyncHandler(userController.deleteMe));
router.get('/me/overview', asyncHandler(meController.overview));
router.post('/me/pets', asyncHandler(meController.addPet));
router.patch('/me/pets/:id', asyncHandler(meController.updatePet));
router.get('/me/health', asyncHandler(meController.entries));
router.post('/me/health', asyncHandler(meController.addEntry));
router.delete('/me/health/:id', asyncHandler(meController.removeEntry));
router.delete('/me/pets/:id', asyncHandler(meController.removePet));
router.post('/me/reminders', asyncHandler(meController.addReminder));
router.patch('/me/reminders/:id/done', asyncHandler(meController.finishReminder));
router.get('/me/records', asyncHandler(recordController.mine));
router.get('/me/weights', asyncHandler(meController.weights));
router.post('/me/weights', asyncHandler(meController.addWeight));
router.get('/me/reviews', asyncHandler(meController.reviews));
router.get('/me/conversations', asyncHandler(meController.conversations));
router.get('/me/conversations/:doctorId', asyncHandler(meController.messages));
router.post('/me/conversations/:doctorId', asyncHandler(meController.send));

export default router;
