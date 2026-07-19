import { Faculty } from '../models/Faculty.js';
import { Room } from '../models/Room.js';
import { Course } from '../models/Course.js';

export async function getOverviewStats(req, res, next) {
  try {
    const [facultyCount, roomCount, courseCount] = await Promise.all([
      Faculty.countDocuments(),
      Room.countDocuments(),
      Course.countDocuments(),
    ]);
    res.json({ facultyCount, roomCount, courseCount });
  } catch (e) {
    next(e);
  }
}
