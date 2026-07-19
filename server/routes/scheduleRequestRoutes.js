import { Router } from 'express';
import {
  createRequest,
  listRequests,
  updateRequestStatus,
} from '../controllers/scheduleRequestController.js';
import { authenticate, requireRoles } from '../middleware/auth.js';

export const scheduleRequestRouter = Router();
scheduleRequestRouter.use(authenticate);
scheduleRequestRouter.get('/', listRequests);
scheduleRequestRouter.post('/', requireRoles('faculty'), createRequest);
scheduleRequestRouter.patch(
  '/:id',
  requireRoles('management'),
  updateRequestStatus
);
