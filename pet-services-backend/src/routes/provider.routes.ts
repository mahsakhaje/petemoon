import express, { Router } from 'express';
import { asyncHandler } from '../lib/async-handler';
import { analyticsController } from '../controllers/analytics.controller';
import { providerController } from '../controllers/provider.controller';
import { clinicOnly, panelController } from '../controllers/panel.controller';
import { documentController } from '../controllers/document.controller';
import { photoController } from '../controllers/photo.controller';
import { forumController } from '../controllers/forum.controller';
import { recordController } from '../controllers/record.controller';
import { authenticate, requireRole } from '../middleware/auth.middleware';

const router = Router();

const own = [authenticate, requireRole('provider')];

router.get('/', asyncHandler(providerController.list));
router.get('/me', own, asyncHandler(providerController.getProfile));
router.patch('/me', own, asyncHandler(providerController.updateProfile));
router.get('/me/analytics', own, asyncHandler(analyticsController.provider));
router.get('/me/bookings', own, asyncHandler(providerController.getBookings));
router.get('/me/orders', own, asyncHandler(providerController.getOrders));
router.patch('/me/bookings/:id', own, asyncHandler(panelController.bookingStatus));
router.patch('/me/orders/:id', own, asyncHandler(panelController.orderStatus));
router.get('/me/calendar', own, asyncHandler(panelController.calendar));
router.get('/me/doctors', own, clinicOnly, asyncHandler(panelController.doctors));
router.post('/me/doctors', own, clinicOnly, asyncHandler(panelController.addDoctor));
router.patch('/me/doctors/:id', own, clinicOnly, asyncHandler(panelController.updateDoctor));
router.get('/me/conversations', own, clinicOnly, asyncHandler(panelController.conversations));
router.post('/me/conversations/:id/reply', own, clinicOnly, asyncHandler(panelController.reply));
router.get('/me/documents', own, asyncHandler(documentController.mine));
router.post('/me/documents', own, express.json({ limit: '5mb' }), asyncHandler(documentController.upload));
router.get('/me/documents/:id', own, asyncHandler(documentController.download));
router.delete('/me/documents/:id', own, asyncHandler(documentController.remove));
router.post('/me/photo', own, express.json({ limit: '2mb' }), asyncHandler(photoController.upload));
router.delete('/me/photo', own, asyncHandler(photoController.remove));
router.get('/me/bookings/:id/records', own, clinicOnly, asyncHandler(recordController.forBooking));
router.post('/me/bookings/:id/records', own, clinicOnly, asyncHandler(recordController.add));
router.post('/me/questions/:id/answers', own, clinicOnly, asyncHandler(forumController.answerAsVet));
// Must stay after the /me routes so that "me" is not read as an id.
router.get('/:id/photo', asyncHandler(photoController.show));
router.get('/:id/slots', asyncHandler(providerController.slots));
router.get('/:id', asyncHandler(providerController.getPublic));

export default router;
