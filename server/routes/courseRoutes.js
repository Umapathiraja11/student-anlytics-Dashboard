import { Router } from 'express';
import {
  listCourses,
  createCourse,
  updateCourse,
  deleteCourse,
} from '../controllers/courseController.js';
import { authenticate, requireRoles } from '../middleware/auth.js';

export const courseRouter = Router();
courseRouter.use(authenticate);
courseRouter.get('/', requireRoles('management'), listCourses);
courseRouter.post('/', requireRoles('management'), createCourse);
courseRouter.put('/:id', requireRoles('management'), updateCourse);
courseRouter.delete('/:id', requireRoles('management'), deleteCourse);
