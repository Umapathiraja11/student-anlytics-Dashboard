import { Router } from 'express';
import { createProgress, listProgress } from '../controllers/studentProgressController.js';
import { authenticate, requireRoles } from '../middleware/auth.js';

export const studentProgressRouter = Router();
studentProgressRouter.use(authenticate);
studentProgressRouter.get('/', listProgress);
studentProgressRouter.post(
  '/',
  requireRoles('faculty', 'management'),
  createProgress
);
