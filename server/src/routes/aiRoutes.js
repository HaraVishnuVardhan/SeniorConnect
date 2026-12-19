import { Router } from 'express';
import { assistContext } from '../controllers/aiController.js';
import { requireAuth } from '../middleware/auth.js';
import { writeLimiter } from '../middleware/rateLimits.js';

const router = Router();
router.post('/assist-context', requireAuth, writeLimiter, assistContext);
export default router;
