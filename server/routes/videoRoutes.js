import { Router } from 'express';
import { listVideos, createVideo } from '../controllers/videoController.js';
import { authenticate, requireRoles } from '../middleware/auth.js';

export const videoRouter = Router();
videoRouter.get('/', authenticate, listVideos);
videoRouter.post('/', authenticate, requireRoles('management'), createVideo);
