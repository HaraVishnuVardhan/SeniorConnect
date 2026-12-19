import { Router } from 'express';
import { createResource, listResources, saveResource } from '../controllers/resourceController.js';
import { requireAuth } from '../middleware/auth.js';
import { writeLimiter } from '../middleware/rateLimits.js';
import { resourceUpload } from '../middleware/upload.js';

const router = Router();
router.use(requireAuth);
router.get('/', listResources);
router.post('/', writeLimiter, resourceUpload.single('file'), createResource);
router.post('/:resourceId/save', writeLimiter, saveResource);
export default router;
