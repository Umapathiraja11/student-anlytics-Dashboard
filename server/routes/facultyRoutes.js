import { Router } from 'express';
import {
  listFaculty,
  getFaculty,
  createFaculty,
  updateFaculty,
  deleteFaculty,
} from '../controllers/facultyController.js';
import { authenticate, requireRoles } from '../middleware/auth.js';

export const facultyRouter = Router();
facultyRouter.use(authenticate);
facultyRouter.get('/', requireRoles('management'), listFaculty);
facultyRouter.get('/:id', requireRoles('management'), getFaculty);
facultyRouter.post('/', requireRoles('management'), createFaculty);
facultyRouter.put('/:id', requireRoles('management'), updateFaculty);
facultyRouter.delete('/:id', requireRoles('management'), deleteFaculty);
