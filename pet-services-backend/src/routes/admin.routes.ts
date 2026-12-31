import { Router } from 'express';
import { asyncHandler } from '../lib/async-handler';
import { analyticsController } from '../controllers/analytics.controller';
import { contentController } from '../controllers/content.controller';
import { reviewController } from '../controllers/review.controller';
import { manageController } from '../controllers/manage.controller';
import { adminController } from '../controllers/admin.controller';
import { forumController } from '../controllers/forum.controller';
import { documentController } from '../controllers/document.controller';
import { authenticate, requireRole } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate, requireRole('admin'));

router.get('/analytics', asyncHandler(analyticsController.admin));
router.get('/articles', asyncHandler(contentController.allArticles));
router.post('/articles', asyncHandler(contentController.createArticle));
router.patch('/articles/:id', asyncHandler(contentController.updateArticle));
router.delete('/articles/:id', asyncHandler(contentController.deleteArticle));
router.post('/parks', asyncHandler(contentController.createPark));
router.patch('/parks/:id', asyncHandler(contentController.updatePark));
router.delete('/parks/:id', asyncHandler(contentController.deletePark));
router.post('/doctors', asyncHandler(contentController.createDoctor));
router.patch('/doctors/:id', asyncHandler(contentController.updateDoctor));
router.delete('/doctors/:id', asyncHandler(contentController.deleteDoctor));
router.get('/reviews', asyncHandler(reviewController.adminList));
router.patch('/reviews/:id', asyncHandler(reviewController.moderate));
router.get('/providers/:id/documents', asyncHandler(documentController.adminList));
router.get('/documents/:id', asyncHandler(documentController.adminDownload));
router.get('/providers/:id', asyncHandler(manageController.provider));
router.patch('/providers/:id', asyncHandler(manageController.updateProvider));
router.post('/providers/:id/services', asyncHandler(manageController.addService));
router.patch('/services/:id', asyncHandler(manageController.updateService));
router.patch('/bookings/:id', asyncHandler(manageController.bookingStatus));
router.get('/questions', asyncHandler(forumController.adminList));
router.patch('/questions/:targetId', asyncHandler(forumController.moderate));
router.get('/conversations', asyncHandler(manageController.conversations));
router.post('/conversations/:id/reply', asyncHandler(manageController.reply));
router.get('/stats', asyncHandler(adminController.getStats));
router.get('/providers', asyncHandler(adminController.getProviders));
router.patch('/providers/:id/approve', asyncHandler(adminController.approveProvider));
router.patch('/providers/:id/toggle', asyncHandler(adminController.toggleProvider));
router.get('/bookings', asyncHandler(adminController.getBookings));
router.get('/orders', asyncHandler(adminController.getOrders));

export default router;
