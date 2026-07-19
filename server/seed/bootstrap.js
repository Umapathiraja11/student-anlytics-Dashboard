import bcrypt from 'bcryptjs';
import { Faculty } from '../models/Faculty.js';
import { User } from '../models/User.js';
import { VideoResource } from '../models/VideoResource.js';
import { StudentProgress } from '../models/StudentProgress.js';
import { seedTimetableIfNoSchedules } from './timetableSeed.js';
import { ensureEighteenRooms } from './roomsFixtures.js';
import { seedExamResults } from './examResultsSeed.js';

const DEMO_PASSWORD = 'demo123';

/** Curated placeholder / educational-style links (YouTube) by branch */
const SEED_VIDEOS = [
  {
    category: 'Computer Science',
    title: 'Introduction to Algorithms',
    description: 'Big-O and problem-solving patterns.',
    videoUrl: 'https://www.youtube.com/watch?v=8hly31xKli0',
    durationLabel: '~1h',
  },
  {
    category: 'Computer Science',
    title: 'Data Structures Explained',
    description: 'Arrays, lists, trees — intuitive overview.',
    videoUrl: 'https://www.youtube.com/watch?v=RBSGKlAvoiM',
    durationLabel: '~2h',
  },
  {
    category: 'Mathematics',
    title: 'Calculus: Limits',
    description: 'Foundation for differential calculus.',
    videoUrl: 'https://www.youtube.com/watch?v=YNJwADy1xwU',
    durationLabel: '~12m',
  },
  {
    category: 'Mathematics',
    title: 'Linear Algebra — Vectors',
    description: 'Vector spaces and intuition.',
    videoUrl: 'https://www.youtube.com/watch?v=fNk_zzaMoSs',
    durationLabel: '~10m',
  },
  {
    category: 'Physics',
    title: 'Classical Mechanics overview',
    description: "Newton's laws and motion.",
    videoUrl: 'https://www.youtube.com/watch?v=xyhZcEUYaa0',
    durationLabel: '~15m',
  },
  {
    category: 'Physics',
    title: 'Electromagnetic waves',
    description: 'Light and fields — conceptual intro.',
    videoUrl: 'https://www.youtube.com/watch?v=0X0QwkQzcGg',
    durationLabel: '~9m',
  },
  {
    category: 'Business & Economics',
    title: 'Supply and demand basics',
    description: 'Microeconomics introduction.',
    videoUrl: 'https://www.youtube.com/watch?v=ONfALmoAhzw',
    durationLabel: '~8m',
  },
  {
    category: 'Language & Arts',
    title: 'Effective writing for students',
    description: 'Structure and clarity in essays.',
    videoUrl: 'https://www.youtube.com/watch?v=GgkRoPRj6b4',
    durationLabel: '~11m',
  },
];

export async function seedIfEmpty() {
  await ensureEighteenRooms();

  const hash = await bcrypt.hash(DEMO_PASSWORD, 10);

  const coreUsers = [
    { email: 'management@dtii.edu', name: 'Registrar Admin', role: 'management' },
    { email: 'student@dtii.edu', name: 'Alex Student', role: 'student' },
    { email: 'jenny@gmail.com', name: 'Jenny Kumar', role: 'student' },
    { email: 'manasa@gmail.com', name: 'Manasa Sharma', role: 'student' },
  ];
  for (const u of coreUsers) {
    const exists = await User.findOne({ email: u.email });
    if (!exists) {
      await User.create({ ...u, passwordHash: hash });
    }
  }

  if ((await VideoResource.countDocuments()) === 0) {
    await VideoResource.insertMany(SEED_VIDEOS);
  }

  await seedTimetableIfNoSchedules();

  // Seed exam results
  try {
    await seedExamResults();
  } catch (error) {
    console.error('Error seeding exam results:', error.message);
  }

  if ((await StudentProgress.countDocuments()) === 0) {
    const fac = await Faculty.findOne({ employeeId: 'INS-OS' });
    const psFac = await Faculty.findOne({ employeeId: 'INS-PS' });
    if (fac) {
      const ago = (d) => new Date(Date.now() - d * 86400000);
      await StudentProgress.insertMany([
        {
          faculty: fac._id,
          studentEmail: 'student@dtii.edu',
          studentName: 'Alex Student',
          courseName: 'OS',
          metricLabel: 'Quiz 1',
          score: 68,
          recordedAt: ago(14),
        },
        {
          faculty: fac._id,
          studentEmail: 'student@dtii.edu',
          studentName: 'Alex Student',
          courseName: 'OS',
          metricLabel: 'Quiz 1',
          score: 74,
          recordedAt: ago(7),
        },
        {
          faculty: fac._id,
          studentEmail: 'student@dtii.edu',
          studentName: 'Alex Student',
          courseName: 'OS',
          metricLabel: 'Quiz 1',
          score: 82,
          recordedAt: ago(1),
        },
        {
          faculty: fac._id,
          studentEmail: 'student@dtii.edu',
          studentName: 'Alex Student',
          courseName: 'OS',
          metricLabel: 'Lab',
          score: 90,
          recordedAt: ago(3),
        },
        // Jenny's progress
        {
          faculty: psFac?._id || fac._id,
          studentEmail: 'jenny@gmail.com',
          studentName: 'Jenny Kumar',
          courseName: 'P&S',
          metricLabel: 'CIE-1',
          score: 72,
          recordedAt: ago(20),
        },
        {
          faculty: psFac?._id || fac._id,
          studentEmail: 'jenny@gmail.com',
          studentName: 'Jenny Kumar',
          courseName: 'P&S',
          metricLabel: 'CIE-2',
          score: 68,
          recordedAt: ago(10),
        },
        {
          faculty: psFac?._id || fac._id,
          studentEmail: 'jenny@gmail.com',
          studentName: 'Jenny Kumar',
          courseName: 'P&S',
          metricLabel: 'MID-I',
          score: 65,
          recordedAt: ago(2),
        },
        // Manasa's progress
        {
          faculty: psFac?._id || fac._id,
          studentEmail: 'manasa@gmail.com',
          studentName: 'Manasa Sharma',
          courseName: 'P&S',
          metricLabel: 'CIE-1',
          score: 85,
          recordedAt: ago(20),
        },
        {
          faculty: psFac?._id || fac._id,
          studentEmail: 'manasa@gmail.com',
          studentName: 'Manasa Sharma',
          courseName: 'P&S',
          metricLabel: 'CIE-2',
          score: 88,
          recordedAt: ago(10),
        },
        {
          faculty: psFac?._id || fac._id,
          studentEmail: 'manasa@gmail.com',
          studentName: 'Manasa Sharma',
          courseName: 'P&S',
          metricLabel: 'MID-I',
          score: 92,
          recordedAt: ago(2),
        },
      ]);
    }
  }

  console.log(
    '[smart-classroom] Core logins (password demo123): management@dtii.edu, student@dtii.edu — faculty use seeded @gmail.com accounts (see server start log).'
  );
}
