import { Router } from 'express';
import { dashboard, directory, updateMe, userProfile } from '../controllers/userController.js';
import { requireAuth } from '../middleware/auth.js';
import { writeLimiter } from '../middleware/rateLimits.js';

const router = Router();
router.use(requireAuth);
router.get('/dashboard', dashboard);
router.get('/directory', directory);
router.patch('/me', writeLimiter, updateMe);
router.get('/:userId', userProfile);
export default router;
