import { Router } from 'express';
import { conversations, sendMessage, thread } from '../controllers/messageController.js';
import { requireAuth } from '../middleware/auth.js';
import { writeLimiter } from '../middleware/rateLimits.js';

const router = Router();
router.use(requireAuth);
router.get('/', conversations);
router.get('/:userId', thread);
router.post('/:userId', writeLimiter, sendMessage);
export default router;
