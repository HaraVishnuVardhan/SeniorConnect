import { Router } from 'express';
import { listConnections, requestConnection, respondToConnection } from '../controllers/connectionController.js';
import { requireAuth } from '../middleware/auth.js';
import { writeLimiter } from '../middleware/rateLimits.js';

const router = Router();
router.use(requireAuth);
router.get('/', listConnections);
router.post('/:userId/request', writeLimiter, requestConnection);
router.patch('/:connectionId', writeLimiter, respondToConnection);
export default router;
