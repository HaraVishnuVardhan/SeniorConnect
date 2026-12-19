import { Router } from 'express';
import { importRoster, makeAdmin, moderationQueue, roster, setResourceModeration } from '../controllers/adminController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { writeLimiter } from '../middleware/rateLimits.js';

const router = Router();
router.use(requireAuth, requireRole('admin'));
router.get('/roster', roster);
router.post('/roster/import', writeLimiter, importRoster);
router.patch('/users/:userId/admin', writeLimiter, makeAdmin);
router.get('/resources', moderationQueue);
router.patch('/resources/:resourceId/moderation', writeLimiter, setResourceModeration);
export default router;
