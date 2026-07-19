import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import express from 'express';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '.env') });
import cors from 'cors';
import { connectDB } from './config/db.js';
import { facultyRouter } from './routes/facultyRoutes.js';
import { roomRouter } from './routes/roomRoutes.js';
import { courseRouter } from './routes/courseRoutes.js';
import { scheduleRouter } from './routes/scheduleRoutes.js';
import { statsRouter } from './routes/statsRoutes.js';
import { authRouter } from './routes/authRoutes.js';
import { scheduleRequestRouter } from './routes/scheduleRequestRoutes.js';
import { videoRouter } from './routes/videoRoutes.js';
import { studentProgressRouter } from './routes/studentProgressRoutes.js';
import { examResultRouter } from './routes/examResultRoutes.js';
import { seedIfEmpty } from './seed/bootstrap.js';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

/** Browser hits :5000/ by mistake — send them to the Vite admin app */
app.get('/', (_req, res) => {
  res.redirect(302, CLIENT_URL);
});

/** Machine-readable index for curl / API clients */
app.get('/api', (_req, res) => {
  res.json({
    service: 'smart-classroom-api',
    adminUi: CLIENT_URL,
    routes: [
      '/api/auth/login',
      '/api/auth/me',
      '/api/faculty',
      '/api/rooms',
      '/api/rooms/availability',
      '/api/courses',
      '/api/schedules',
      '/api/schedule-requests',
      '/api/videos',
      '/api/student-progress',
      '/api/stats/overview',
    ],
  });
});

app.use('/api/auth', authRouter);
app.use('/api/schedule-requests', scheduleRequestRouter);
app.use('/api/videos', videoRouter);
app.use('/api/student-progress', studentProgressRouter);
app.use('/api/exam-results', examResultRouter);
app.use('/api/faculty', facultyRouter);
app.use('/api/rooms', roomRouter);
app.use('/api/courses', courseRouter);
app.use('/api/schedules', scheduleRouter);
app.use('/api/stats', statsRouter);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: err.message || 'Server error' });
});

try {
  await connectDB();
  await seedIfEmpty();
  const server = app.listen(PORT, () => {
    console.log(`Server listening on http://localhost:${PORT} (GET / → ${CLIENT_URL})`);
  });
  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(
        `[smart-classroom] Port ${PORT} is already in use (another API instance?). Stop the other terminal, or run: netstat -ano | findstr :${PORT} then taskkill /PID <pid> /F`
      );
      process.exit(1);
    }
    throw err;
  });
} catch (err) {
  console.error('[smart-classroom] Could not connect to MongoDB:', err?.message || err);
  console.error(
    'Fix: run MongoDB on port 27017 (e.g. npm run db:up from repo root with Docker), set MONGODB_URI in server/.env (Atlas), or rely on in-memory fallback in dev (see server/config/db.js).'
  );
  process.exit(1);
}
