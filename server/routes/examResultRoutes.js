import { Router } from 'express';
import {
  getExamResults,
  getExamAnalytics,
  getStudentExamProgress,
  createExamResult,
  deleteExamResult,
} from '../controllers/examResultController.js';
import { authenticate, requireRoles } from '../middleware/auth.js';

export const examResultRouter = Router();

examResultRouter.use(authenticate);

// Get exam results with optional filters
examResultRouter.get('/', getExamResults);

// Get exam analytics and statistics
examResultRouter.get('/analytics/:examType', getExamAnalytics);

// Get individual student progress
examResultRouter.get('/student/:hallTicketNo', getStudentExamProgress);

// Create/update exam result (faculty and management only)
examResultRouter.post(
  '/',
  requireRoles('faculty', 'management'),
  createExamResult
);

// Delete exam result (management only)
examResultRouter.delete(
  '/:id',
  requireRoles('management'),
  deleteExamResult
);
