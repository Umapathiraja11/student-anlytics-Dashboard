import mongoose from 'mongoose';
import { Schedule } from '../models/Schedule.js';
import { Room } from '../models/Room.js';
import { Course } from '../models/Course.js';
import { Faculty } from '../models/Faculty.js';
import {
  DAYS_ORDER,
  slotWithinFacultyAvailability,
  timesOverlap,
  toMinutes,
} from '../utils/time.js';
import { teachingPeriodSlotList, SUGGEST_DAYS } from '../utils/periods.js';

function buildConflictError(rule, message, details = {}) {
  return { conflict: true, rule, message, details };
}

/**
 * Validates a proposed schedule. excludeScheduleId skips that document (updates).
 */
export async function checkConflicts({
  facultyId,
  roomId,
  courseId,
  dayOfWeek,
  startTime,
  endTime,
  excludeScheduleId,
}) {
  if (!facultyId || !roomId || !courseId || !dayOfWeek || !startTime || !endTime) {
    return buildConflictError(
      'VALIDATION',
      'Missing required fields: faculty, room, course, dayOfWeek, startTime, endTime.'
    );
  }

  const [room, course, faculty] = await Promise.all([
    Room.findById(roomId),
    Course.findById(courseId),
    Faculty.findById(facultyId),
  ]);

  if (!room) return buildConflictError('VALIDATION', 'Room not found.');
  if (!course) return buildConflictError('VALIDATION', 'Course not found.');
  if (!faculty) return buildConflictError('VALIDATION', 'Faculty not found.');

  if (
    faculty.availableSlots?.length &&
    !slotWithinFacultyAvailability(dayOfWeek, startTime, endTime, faculty.availableSlots)
  ) {
    return buildConflictError(
      'FACULTY_AVAILABILITY',
      `Faculty availability: ${faculty.name} has no approved window on ${dayOfWeek} that fully contains ${startTime}–${endTime}. Update availability or pick another slot.`
    );
  }

  if (course.studentCount > room.capacity) {
    return buildConflictError(
      'CAPACITY',
      `Capacity check failed: the course has ${course.studentCount} students but room ${room.building} ${room.roomNumber} only seats ${room.capacity}.`,
      { studentCount: course.studentCount, roomCapacity: room.capacity }
    );
  }

  const query = { dayOfWeek };
  if (excludeScheduleId && mongoose.Types.ObjectId.isValid(excludeScheduleId)) {
    query._id = { $ne: excludeScheduleId };
  }

  const existing = await Schedule.find(query)
    .populate('course')
    .populate('room')
    .populate('faculty');

  for (const s of existing) {
    if (!timesOverlap(startTime, endTime, s.startTime, s.endTime)) continue;

    const sRoomId = s.room?._id?.toString() ?? s.room?.toString();
    if (sRoomId === roomId.toString()) {
      return buildConflictError(
        'ROOM_CLASH',
        `Room clash: ${room.building} ${room.roomNumber} is already booked on ${dayOfWeek} from ${s.startTime} to ${s.endTime} (${s.course?.courseCode ?? 'another course'}).`,
        { conflictingScheduleId: s._id }
      );
    }

    const sFacultyId = s.faculty?._id?.toString() ?? s.faculty?.toString();
    if (sFacultyId === facultyId.toString()) {
      return buildConflictError(
        'FACULTY_CLASH',
        `Faculty clash: ${faculty.name} is already teaching on ${dayOfWeek} from ${s.startTime} to ${s.endTime} (${s.course?.courseCode ?? 'another course'}).`,
        { conflictingScheduleId: s._id }
      );
    }

    const otherYearSem = s.course?.yearSemester;
    if (otherYearSem && course.yearSemester === otherYearSem) {
      return buildConflictError(
        'SECTION_CLASH',
        `Section clash: the ${course.yearSemester} cohort already has a class on ${dayOfWeek} overlapping ${s.startTime}–${s.endTime} (${s.course?.courseCode ?? 'another section'}).`,
        { conflictingScheduleId: s._id, yearSemester: course.yearSemester }
      );
    }
  }

  return { conflict: false };
}

export async function validateScheduleBody(req, res, next) {
  try {
    const excludeScheduleId = req.body.excludeScheduleId;
    const result = await checkConflicts({
      facultyId: req.body.faculty,
      roomId: req.body.room,
      courseId: req.body.course,
      dayOfWeek: req.body.dayOfWeek,
      startTime: req.body.startTime,
      endTime: req.body.endTime,
      excludeScheduleId,
    });
    if (result.conflict) {
      const status = result.rule === 'VALIDATION' ? 400 : 409;
      return res.status(status).json(result);
    }
    next();
  } catch (e) {
    next(e);
  }
}

function assertFacultySelf(req) {
  if (
    req.user?.role === 'faculty' &&
    req.user.facultyId &&
    req.body.faculty &&
    req.body.faculty !== req.user.facultyId
  ) {
    return false;
  }
  return true;
}

export async function postCheckConflicts(req, res, next) {
  try {
    if (!assertFacultySelf(req)) {
      return res.status(403).json({ message: 'You can only validate slots for your own faculty profile' });
    }
    const result = await checkConflicts({
      facultyId: req.body.faculty,
      roomId: req.body.room,
      courseId: req.body.course,
      dayOfWeek: req.body.dayOfWeek,
      startTime: req.body.startTime,
      endTime: req.body.endTime,
      excludeScheduleId: req.body.excludeScheduleId,
    });
    res.json(result);
  } catch (e) {
    next(e);
  }
}

export async function createSchedule(req, res, next) {
  try {
    const doc = await Schedule.create(req.body);
    const populated = await Schedule.findById(doc._id)
      .populate('faculty')
      .populate('room')
      .populate('course');
    res.status(201).json(populated);
  } catch (e) {
    next(e);
  }
}

export async function listSchedules(req, res, next) {
  try {
    const { faculty, room, section } = req.query;
    const filter = {};
    const sectionWide =
      req.user?.role === 'student' ||
      req.user?.role === 'management' ||
      (req.user?.role === 'faculty' &&
        (section === 'true' || section === '1'));

    if (req.user?.role === 'faculty' && !sectionWide) {
      if (!req.user.facultyId) {
        return res.status(403).json({ message: 'Faculty profile not linked to this account' });
      }
      filter.faculty = req.user.facultyId;
    } else {
      if (faculty) filter.faculty = faculty;
      if (room) filter.room = room;
    }
    const list = await Schedule.find(filter)
      .populate('faculty')
      .populate('room')
      .populate('course')
      .sort({ dayOfWeek: 1, startTime: 1 });
    res.json(list);
  } catch (e) {
    next(e);
  }
}

export async function deleteSchedule(req, res, next) {
  try {
    await Schedule.findByIdAndDelete(req.params.id);
    res.status(204).send();
  } catch (e) {
    next(e);
  }
}

/** Distance in "slots" for ordering suggestions: day distance + time distance */
function slotDistance(preferredDay, preferredStart, day, start) {
  const d0 = DAYS_ORDER.indexOf(preferredDay);
  const d1 = DAYS_ORDER.indexOf(day);
  const dayDist = d0 >= 0 && d1 >= 0 ? Math.abs(d1 - d0) : 0;
  const t0 = toMinutes(preferredStart);
  const t1 = toMinutes(start);
  const timeDist = Number.isNaN(t0) || Number.isNaN(t1) ? 0 : Math.abs(t1 - t0);
  return dayDist * 1000 + timeDist;
}

export async function suggestAvailableSlots(req, res, next) {
  try {
    if (
      req.user?.role === 'faculty' &&
      req.user.facultyId &&
      req.body.faculty &&
      req.body.faculty !== req.user.facultyId
    ) {
      return res.status(403).json({ message: 'Suggestions are limited to your own faculty profile' });
    }
    const {
      faculty,
      course,
      preferredDay = 'Monday',
      preferredStartTime = '09:00',
      excludeScheduleId,
    } = req.body;

    if (!faculty || !course) {
      return res.status(400).json({ message: 'faculty and course are required' });
    }

    const [facultyDoc, courseDoc, rooms] = await Promise.all([
      Faculty.findById(faculty),
      Course.findById(course),
      Room.find({ capacity: { $gte: 0 } }),
    ]);

    if (!facultyDoc || !courseDoc) {
      return res.status(404).json({ message: 'Faculty or course not found' });
    }

    const viableRooms = rooms.filter((r) => r.capacity >= courseDoc.studentCount);
    if (!viableRooms.length) {
      return res.json({
        suggestions: [],
        message: 'No room has enough capacity for this course.',
      });
    }

    const periodSlots = teachingPeriodSlotList();
    const candidates = [];

    for (const day of SUGGEST_DAYS) {
      for (const { startTime, endTime } of periodSlots) {
        if (
          !slotWithinFacultyAvailability(day, startTime, endTime, facultyDoc.availableSlots)
        ) {
          continue;
        }
        for (const roomDoc of viableRooms) {
          const conflict = await checkConflicts({
            facultyId: faculty,
            roomId: roomDoc._id,
            courseId: course,
            dayOfWeek: day,
            startTime,
            endTime,
            excludeScheduleId,
          });
          if (!conflict.conflict) {
            candidates.push({
              dayOfWeek: day,
              startTime,
              endTime,
              roomId: roomDoc._id.toString(),
              roomLabel: `${roomDoc.building} ${roomDoc.roomNumber}`,
              distance: slotDistance(preferredDay, preferredStartTime, day, startTime),
            });
          }
        }
      }
    }

    candidates.sort((a, b) => a.distance - b.distance || a.startTime.localeCompare(b.startTime));
    const unique = [];
    const seen = new Set();
    for (const c of candidates) {
      const key = `${c.dayOfWeek}|${c.startTime}|${c.endTime}|${c.roomId}`;
      if (seen.has(key)) continue;
      seen.add(key);
      unique.push({
        dayOfWeek: c.dayOfWeek,
        startTime: c.startTime,
        endTime: c.endTime,
        room: c.roomId,
        roomLabel: c.roomLabel,
      });
      if (unique.length >= 3) break;
    }

    res.json({ suggestions: unique });
  } catch (e) {
    next(e);
  }
}

/** Room utilization: count of schedule entries per room */
export async function getRoomUtilization(req, res, next) {
  try {
    const stats = await Schedule.aggregate([
      { $group: { _id: '$room', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);
    const roomIds = stats.map((s) => s._id);
    const roomDocs = await Room.find({ _id: { $in: roomIds } });
    const byId = Object.fromEntries(roomDocs.map((r) => [r._id.toString(), r]));
    const data = stats.map((s) => {
      const r = byId[s._id.toString()];
      return {
        name: r ? `${r.building} ${r.roomNumber}` : 'Unknown',
        sessions: s.count,
        capacity: r?.capacity ?? 0,
      };
    });
    res.json(data);
  } catch (e) {
    next(e);
  }
}
