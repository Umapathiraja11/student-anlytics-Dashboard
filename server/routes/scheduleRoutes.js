import { Router } from 'express';
import {
  listSchedules,
  createSchedule,
  deleteSchedule,
  postCheckConflicts,
  validateScheduleBody,
  suggestAvailableSlots,
  getRoomUtilization,
} from '../controllers/scheduleController.js';
import { authenticate, requireRoles } from '../middleware/auth.js';

export const scheduleRouter = Router();
scheduleRouter.use(authenticate);
scheduleRouter.get('/', listSchedules);
scheduleRouter.get('/analytics/room-utilization', requireRoles('management'), getRoomUtilization);
scheduleRouter.post(
  '/check-conflicts',
  requireRoles('management', 'faculty'),
  postCheckConflicts
);
scheduleRouter.post(
  '/suggest-slots',
  requireRoles('management', 'faculty'),
  suggestAvailableSlots
);
scheduleRouter.post('/', requireRoles('management'), validateScheduleBody, createSchedule);
scheduleRouter.delete('/:id', requireRoles('management'), deleteSchedule);
