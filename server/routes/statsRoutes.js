import { Router } from 'express';
import { getOverviewStats } from '../controllers/statsController.js';
import { authenticate, requireRoles } from '../middleware/auth.js';

export const statsRouter = Router();
statsRouter.use(authenticate);
statsRouter.get('/overview', requireRoles('management', 'faculty'), getOverviewStats);
