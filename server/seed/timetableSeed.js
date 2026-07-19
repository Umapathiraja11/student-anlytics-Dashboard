import { Faculty } from '../models/Faculty.js';
import { User } from '../models/User.js';
import { Room } from '../models/Room.js';
import { Course } from '../models/Course.js';
import { Schedule } from '../models/Schedule.js';
import {
  TEACHING_PERIODS,
  GRID_COL_TO_PERIOD_INDEX,
  OFFICIAL_GRID,
} from '../utils/periods.js';
import { EIGHTEEN_ROOMS, roomKey } from './roomsFixtures.js';

const DEMO_PASSWORD = 'demo123';

/** Login email by subject (per your pattern: os@gmail.com, dbms@gmail.com, …) */
export function instructorEmailForSubject(subjectCode) {
  const s = subjectCode.trim();
  if (['OS', 'OS LAB', 'LCS', 'US', 'OTHERS', 'WT', 'Crt'].includes(s)) return 'os@gmail.com';
  if (['DBMS', 'DBMS LAB'].includes(s)) return 'dbms@gmail.com';
  if (s === 'MEFA') return 'mefa@gmail.com';
  if (s === 'P&S') return 'ps@gmail.com';
  if (s === 'FLAT') return 'flat@gmail.com';
  if (s === 'PP') return 'pp@gmail.com';
  if (s === 'D T& I') return 'dtandi@gmail.com';
  const slug = s.toLowerCase().replace(/[^a-z0-9]+/g, '') || 'course';
  return `${slug}@gmail.com`;
}

const INSTRUCTOR_PROFILES = [
  {
    email: 'mefa@gmail.com',
    name: 'Dr. K. G. K. Patnaik',
    employeeId: 'INS-MEFA',
    department: 'Economics & Finance',
  },
  {
    email: 'ps@gmail.com',
    name: 'Yadla Lavanya Lahari',
    employeeId: 'INS-PS',
    department: 'Mathematics',
  },
  {
    email: 'os@gmail.com',
    name: 'Mrs. S. Anuradha',
    employeeId: 'INS-OS',
    department: 'Computer Science',
  },
  {
    email: 'dbms@gmail.com',
    name: 'Chakradhara Sridevi',
    employeeId: 'INS-DBMS',
    department: 'Computer Science',
  },
  {
    email: 'flat@gmail.com',
    name: 'Dr. Mahanty Mohan',
    employeeId: 'INS-FLAT',
    department: 'Computer Science',
  },
  {
    email: 'pp@gmail.com',
    name: 'Jerripotula Priyanka',
    employeeId: 'INS-PP',
    department: 'Computer Science',
  },
  {
    email: 'dtandi@gmail.com',
    name: 'Rakesh Kumar Pattanaik',
    employeeId: 'INS-DTI',
    department: 'Innovation',
  },
];

const COURSE_DEFS = [
  { courseCode: 'MEFA', courseName: 'Managerial Economics And Financial Analysis', studentCount: 60 },
  { courseCode: 'P&S', courseName: 'Probability & Statistics', studentCount: 60 },
  { courseCode: 'OS', courseName: 'Operating Systems', studentCount: 60 },
  { courseCode: 'DBMS', courseName: 'Database Management Systems', studentCount: 60 },
  { courseCode: 'FLAT', courseName: 'Formal Languages And Automata Theory', studentCount: 60 },
  { courseCode: 'OS LAB', courseName: 'Operating Systems Lab', studentCount: 40 },
  { courseCode: 'DBMS LAB', courseName: 'Database Management Systems Lab', studentCount: 40 },
  { courseCode: 'PP', courseName: 'Python Programming', studentCount: 60 },
  { courseCode: 'D T& I', courseName: 'Design Thinking & Innovation', studentCount: 60 },
  { courseCode: 'LCS', courseName: 'LCS', studentCount: 60 },
  { courseCode: 'US', courseName: 'Upskilling', studentCount: 60 },
  { courseCode: 'OTHERS', courseName: 'Others', studentCount: 60 },
  { courseCode: 'WT', courseName: 'Weekly Test', studentCount: 60 },
  { courseCode: 'Crt', courseName: 'CRT', studentCount: 60 },
];

/** Three period indices (0..6) left empty per day for faculty booking requests */
const FREE_PERIOD_INDICES_BY_DAY = {
  Monday: new Set([2, 4, 6]),
  Tuesday: new Set([1, 3, 5]),
  Wednesday: new Set([0, 3, 6]),
  Thursday: new Set([1, 4, 6]),
  Friday: new Set([2, 4, 5]),
  Saturday: new Set([0, 2, 5]),
};

function pickRoomKey(subjectCode, dayOfWeek, periodIndex) {
  const s = subjectCode.trim();
  if (s === 'OS LAB' || s.includes('OS LAB')) return roomKey('Tech Block', 'OS-LAB');
  if (s === 'DBMS LAB' || s.includes('DBMS LAB')) return roomKey('Tech Block', 'DBMS-LAB');
  const hash = (dayOfWeek.charCodeAt(0) + periodIndex * 7 + s.length) % 16;
  const roomNum = `R-${101 + hash}`;
  return roomKey('Academic Block', roomNum);
}

/**
 * Seeds official Mon–Sat timetable when there are no schedules.
 * Faculty logins: mefa@gmail.com, ps@gmail.com, os@gmail.com, dbms@gmail.com, flat@gmail.com, pp@gmail.com, dtandi@gmail.com — password demo123
 */
export async function seedTimetableIfNoSchedules() {
  if (process.env.FORCE_OFFICIAL_TIMETABLE === '1') {
    await Schedule.deleteMany({});
    console.warn('[smart-classroom] FORCE_OFFICIAL_TIMETABLE=1 — cleared all schedules for reseed');
  }
  const existing = await Schedule.countDocuments();
  if (existing > 0) {
    return;
  }

  const bcrypt = (await import('bcryptjs')).default;
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  const roomByKey = new Map();
  for (const r of EIGHTEEN_ROOMS) {
    const doc = await Room.findOne({ building: r.building, roomNumber: r.roomNumber });
    if (!doc) continue;
    roomByKey.set(roomKey(r.building, r.roomNumber), doc);
  }

  const facultyByEmail = new Map();
  for (const p of INSTRUCTOR_PROFILES) {
    let f = await Faculty.findOne({ employeeId: p.employeeId });
    if (!f) {
      f = await Faculty.create({
        name: p.name,
        employeeId: p.employeeId,
        department: p.department,
        expertise: [],
        availableSlots: [],
      });
    }
    facultyByEmail.set(p.email, f);

    await User.updateOne(
      { email: p.email },
      {
        $setOnInsert: {
          email: p.email,
          passwordHash,
          name: p.name,
          role: 'faculty',
          facultyId: f._id,
        },
      },
      { upsert: true }
    );
  }

  const courseByCode = new Map();
  for (const c of COURSE_DEFS) {
    let doc = await Course.findOne({ courseCode: c.courseCode });
    if (!doc) {
      doc = await Course.create({
        ...c,
        yearSemester: '2026-Spring',
      });
    }
    courseByCode.set(c.courseCode, doc);
  }

  const schedules = [];
  for (const row of OFFICIAL_GRID) {
    row.cells.forEach((cell, colIdx) => {
      const pIdx = GRID_COL_TO_PERIOD_INDEX[colIdx];
      if (pIdx === null || pIdx === undefined) return;
      if (!cell || !String(cell).trim()) return;
      const code = String(cell).trim();
      const course = courseByCode.get(code);
      if (!course) {
        console.warn('[timetable-seed] Unknown subject in grid:', code);
        return;
      }
      const email = instructorEmailForSubject(code);
      const faculty = facultyByEmail.get(email);
      if (!faculty) {
        console.warn('[timetable-seed] No faculty profile for', email, code);
        return;
      }
      if (FREE_PERIOD_INDICES_BY_DAY[row.dayOfWeek]?.has(pIdx)) {
        return;
      }
      const period = TEACHING_PERIODS[pIdx];
      const rk = pickRoomKey(code, row.dayOfWeek, pIdx);
      const room = roomByKey.get(rk);
      if (!room) return;

      schedules.push({
        faculty: faculty._id,
        room: room._id,
        course: course._id,
        dayOfWeek: row.dayOfWeek,
        startTime: period.startTime,
        endTime: period.endTime,
      });
    });
  }

  if (schedules.length) {
    await Schedule.insertMany(schedules);
  }

  console.log(
    `[smart-classroom] Seeded official section timetable (${schedules.length} sessions; three free periods per day reserved for faculty requests). Faculty logins (password demo123): ${[...facultyByEmail.keys()].join(', ')}`
  );
}
