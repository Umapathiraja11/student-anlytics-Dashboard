import { Router } from 'express';
import {
  listRooms,
  createRoom,
  updateRoom,
  deleteRoom,
  getRoomAvailability,
} from '../controllers/roomController.js';
import { authenticate, requireRoles } from '../middleware/auth.js';

export const roomRouter = Router();
roomRouter.use(authenticate);
roomRouter.get('/', requireRoles('management'), listRooms);
roomRouter.get('/availability', requireRoles('management'), getRoomAvailability);
roomRouter.post('/', requireRoles('management'), createRoom);
roomRouter.put('/:id', requireRoles('management'), updateRoom);
roomRouter.delete('/:id', requireRoles('management'), deleteRoom);
