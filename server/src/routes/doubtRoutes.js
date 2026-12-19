import { Router } from 'express';
import { acceptAnswer, createAnswer, createDoubt, doubtDetail, listDoubts, voteAnswer, voteDoubt } from '../controllers/doubtController.js';
import { requireAuth } from '../middleware/auth.js';
import { writeLimiter } from '../middleware/rateLimits.js';

const router = Router();
router.use(requireAuth);
router.get('/', listDoubts);
router.post('/', writeLimiter, createDoubt);
router.get('/:doubtId', doubtDetail);
router.post('/:doubtId/vote', writeLimiter, voteDoubt);
router.post('/:doubtId/answers', writeLimiter, createAnswer);
router.post('/:doubtId/answers/:answerId/vote', writeLimiter, voteAnswer);
router.patch('/:doubtId/answers/:answerId/accept', writeLimiter, acceptAnswer);
export default router;
