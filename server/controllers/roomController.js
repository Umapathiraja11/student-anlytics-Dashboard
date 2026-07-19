import { Room } from '../models/Room.js';
import { Schedule } from '../models/Schedule.js';
import { timesOverlap } from '../utils/time.js';

export async function getRoomAvailability(req, res, next) {
  try {
    const { dayOfWeek, startTime, endTime, excludeScheduleId } = req.query;
    if (!dayOfWeek || !startTime || !endTime) {
      return res.status(400).json({ message: 'Query dayOfWeek, startTime, and endTime are required' });
    }

    const allRooms = await Room.find().sort({ building: 1, roomNumber: 1 });
    const daySchedules = await Schedule.find({ dayOfWeek })
      .populate('course')
      .populate('faculty')
      .populate('room');

    const bookedRoomIds = new Set();
    const booked = [];

    for (const s of daySchedules) {
      if (!timesOverlap(String(startTime), String(endTime), s.startTime, s.endTime)) continue;
      if (excludeScheduleId && s._id.toString() === String(excludeScheduleId)) continue;
      const rid = s.room?._id?.toString() ?? s.room?.toString();
      if (!rid) continue;
      bookedRoomIds.add(rid);
      booked.push({
        room: s.room,
        startTime: s.startTime,
        endTime: s.endTime,
        courseCode: s.course?.courseCode,
        courseName: s.course?.courseName,
        facultyName: s.faculty?.name,
      });
    }

    const free = allRooms.filter((r) => !bookedRoomIds.has(r._id.toString()));

    res.json({
      free,
      booked,
      totalRooms: allRooms.length,
      dayOfWeek,
      window: { startTime, endTime },
    });
  } catch (e) {
    next(e);
  }
}

export async function listRooms(req, res, next) {
  try {
    const list = await Room.find().sort({ building: 1, roomNumber: 1 });
    res.json(list);
  } catch (e) {
    next(e);
  }
}

export async function createRoom(req, res, next) {
  try {
    const doc = await Room.create(req.body);
    res.status(201).json(doc);
  } catch (e) {
    if (e.code === 11000) {
      return res.status(400).json({ message: 'Room already exists in this building' });
    }
    next(e);
  }
}

export async function updateRoom(req, res, next) {
  try {
    const doc = await Room.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!doc) return res.status(404).json({ message: 'Not found' });
    res.json(doc);
  } catch (e) {
    next(e);
  }
}

export async function deleteRoom(req, res, next) {
  try {
    await Room.findByIdAndDelete(req.params.id);
    res.status(204).send();
  } catch (e) {
    next(e);
  }
}
