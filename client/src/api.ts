import axios from 'axios';
import type {
  ConflictResponse,
  Course,
  Faculty,
  Room,
  RoomUtilRow,
  Schedule,
  SlotSuggestion,
} from './types';

const trimmedApiUrl = import.meta.env.VITE_API_URL?.replace(/\/$/, '').trim() ?? '';

/** For login error hints — must match server `PORT`. */
export const devApiPortHint =
  import.meta.env.VITE_API_PORT?.trim() || '5000';

/**
 * In dev, call the API directly on 127.0.0.1 (CORS is enabled on the server). That avoids 404s when
 * the Vite proxy or Next.js on :3000 mishandles /api. Override with VITE_API_URL if needed.
 * Production / `vite preview` use same-origin /api (see vite.config preview.proxy).
 */
const base =
  trimmedApiUrl ||
  (import.meta.env.DEV ? `http://127.0.0.1:${devApiPortHint}` : '');

export const TOKEN_KEY = 'dtii_token';

export const api = axios.create({
  baseURL: base || undefined,
  headers: { 'Content-Type': 'application/json' },
});

export function getAuthToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setAuthToken(token: string | null) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

api.interceptors.request.use((config) => {
  const t = getAuthToken();
  if (t) config.headers.Authorization = `Bearer ${t}`;
  return config;
});

export async function fetchFaculty(): Promise<Faculty[]> {
  const { data } = await api.get<Faculty[]>('/api/faculty');
  return data;
}

export async function createFaculty(body: Partial<Faculty>): Promise<Faculty> {
  const { data } = await api.post<Faculty>('/api/faculty', body);
  return data;
}

export async function updateFaculty(id: string, body: Partial<Faculty>): Promise<Faculty> {
  const { data } = await api.put<Faculty>(`/api/faculty/${id}`, body);
  return data;
}

export async function deleteFaculty(id: string): Promise<void> {
  await api.delete(`/api/faculty/${id}`);
}

export async function fetchRooms(): Promise<Room[]> {
  const { data } = await api.get<Room[]>('/api/rooms');
  return data;
}

export type BookedRoomSlot = {
  room: Room;
  startTime: string;
  endTime: string;
  courseCode?: string;
  courseName?: string;
  facultyName?: string;
};

export async function fetchRoomAvailability(params: {
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  excludeScheduleId?: string;
}): Promise<{ free: Room[]; booked: BookedRoomSlot[]; totalRooms: number }> {
  const { data } = await api.get('/api/rooms/availability', { params });
  return data;
}

export async function createRoom(body: Partial<Room>): Promise<Room> {
  const { data } = await api.post<Room>('/api/rooms', body);
  return data;
}

export async function updateRoom(id: string, body: Partial<Room>): Promise<Room> {
  const { data } = await api.put<Room>(`/api/rooms/${id}`, body);
  return data;
}

export async function deleteRoom(id: string): Promise<void> {
  await api.delete(`/api/rooms/${id}`);
}

export async function fetchCourses(): Promise<Course[]> {
  const { data } = await api.get<Course[]>('/api/courses');
  return data;
}

export async function createCourse(body: Partial<Course>): Promise<Course> {
  const { data } = await api.post<Course>('/api/courses', body);
  return data;
}

export async function updateCourse(id: string, body: Partial<Course>): Promise<Course> {
  const { data } = await api.put<Course>(`/api/courses/${id}`, body);
  return data;
}

export async function deleteCourse(id: string): Promise<void> {
  await api.delete(`/api/courses/${id}`);
}

export async function fetchSchedules(params?: {
  faculty?: string;
  room?: string;
  /** Faculty: set to load full section grid (same as student/management). */
  section?: string;
}): Promise<Schedule[]> {
  const { data } = await api.get<Schedule[]>('/api/schedules', { params });
  return data;
}

export async function checkConflicts(body: {
  faculty: string;
  room: string;
  course: string;
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  excludeScheduleId?: string;
}): Promise<ConflictResponse> {
  const { data } = await api.post<ConflictResponse>('/api/schedules/check-conflicts', body);
  return data;
}

export async function createSchedule(body: {
  faculty: string;
  room: string;
  course: string;
  dayOfWeek: string;
  startTime: string;
  endTime: string;
}): Promise<Schedule> {
  const { data } = await api.post<Schedule>('/api/schedules', body);
  return data;
}

export async function deleteSchedule(id: string): Promise<void> {
  await api.delete(`/api/schedules/${id}`);
}

export async function suggestSlots(body: {
  faculty: string;
  course: string;
  preferredDay?: string;
  preferredStartTime?: string;
  excludeScheduleId?: string;
}): Promise<{ suggestions: SlotSuggestion[]; message?: string }> {
  const { data } = await api.post('/api/schedules/suggest-slots', body);
  return data;
}

export async function fetchOverviewStats(): Promise<{
  facultyCount: number;
  roomCount: number;
  courseCount: number;
}> {
  const { data } = await api.get('/api/stats/overview');
  return data;
}

export async function fetchRoomUtilization(): Promise<RoomUtilRow[]> {
  const { data } = await api.get<RoomUtilRow[]>('/api/schedules/analytics/room-utilization');
  return data;
}

export type AuthUser = {
  id: string;
  email: string;
  name: string;
  role: 'management' | 'faculty' | 'student';
  facultyId: string | null;
};

export async function loginApi(email: string, password: string): Promise<{ token: string; user: AuthUser }> {
  const { data } = await api.post<{ token: string; user: AuthUser }>('/api/auth/login', {
    email,
    password,
  });
  return data;
}

export async function fetchMe(): Promise<AuthUser> {
  const { data } = await api.get<AuthUser>('/api/auth/me');
  return data;
}

export type VideoItem = {
  _id: string;
  title: string;
  description: string;
  category: string;
  videoUrl: string;
  thumbnailUrl?: string;
  durationLabel?: string;
};

export async function fetchVideos(): Promise<{ categories: Record<string, VideoItem[]>; flat: VideoItem[] }> {
  const { data } = await api.get('/api/videos');
  return data;
}

export type ScheduleRequest = {
  _id: string;
  title: string;
  details: string;
  status: 'pending' | 'approved' | 'rejected';
  resolutionNote?: string;
  createdAt: string;
  faculty?: Faculty;
  requestedBy?: { name: string; email: string };
};

export async function fetchScheduleRequests(): Promise<ScheduleRequest[]> {
  const { data } = await api.get<ScheduleRequest[]>('/api/schedule-requests');
  return data;
}

export async function createScheduleRequest(body: { title: string; details?: string }): Promise<ScheduleRequest> {
  const { data } = await api.post<ScheduleRequest>('/api/schedule-requests', body);
  return data;
}

export async function updateScheduleRequestStatus(
  id: string,
  body: { status: 'approved' | 'rejected'; resolutionNote?: string }
): Promise<ScheduleRequest> {
  const { data } = await api.patch<ScheduleRequest>(`/api/schedule-requests/${id}`, body);
  return data;
}

export type ProgressEntry = {
  _id: string;
  studentEmail: string;
  studentName?: string;
  courseName?: string;
  metricLabel: string;
  score: number;
  recordedAt: string;
  faculty?: Faculty;
};

export async function fetchStudentProgress(params?: { studentEmail?: string }): Promise<ProgressEntry[]> {
  const { data } = await api.get<ProgressEntry[]>('/api/student-progress', { params });
  return data;
}

export async function createStudentProgress(body: {
  studentEmail: string;
  studentName?: string;
  courseName?: string;
  metricLabel: string;
  score: number;
  recordedAt?: string;
  faculty?: string;
}): Promise<ProgressEntry> {
  const { data } = await api.post<ProgressEntry>('/api/student-progress', body);
  return data;
}

// Exam Results API
export type ExamQuestion = {
  questionId: string;
  co: string; // CO1, CO2, CO3
  taxonomyLevel: string; // Remember, Understand, Apply
  maxMarks: number;
  marksObtained: number;
};

export type ExamResult = {
  _id: string;
  hallTicketNo: string;
  studentName?: string;
  studentEmail?: string;
  courseCode: string;
  courseName: string;
  examType: string;
  section: string;
  year: number;
  semester: number;
  questions: ExamQuestion[];
  totalMarks: number;
  partAMarks: number;
  partBMarks: number;
  percentage: number;
  meritCategory: 'Excellent' | 'Good' | 'Average' | 'Below Average' | 'Fail' | 'Absent';
  examDate: string;
};

export type ExamAnalytics = {
  totalStudents: number;
  passCount: number;
  failCount: number;
  absentCount: number;
  below75Count: number;
  average: number;
  highest: number;
  lowest: number;
  meritDistribution: Record<string, number>;
  coAnalysis: Record<string, { total: number; obtained: number; count: number; percentage: string }>;
  distribution: {
    labels: string[];
    data: number[];
  };
};

export async function fetchExamResults(params?: {
  courseCode?: string;
  examType?: string;
  section?: string;
  hallTicketNo?: string;
  meritCategory?: string;
  below75?: boolean;
}): Promise<ExamResult[]> {
  const { data } = await api.get<ExamResult[]>('/api/exam-results', { params });
  return data;
}

export async function fetchExamAnalytics(examType: string, params?: {
  courseCode?: string;
  section?: string;
}): Promise<ExamAnalytics> {
  const { data } = await api.get<ExamAnalytics>(`/api/exam-results/analytics/${examType}`, { params });
  return data;
}

export async function fetchStudentExamProgress(hallTicketNo: string): Promise<{
  hallTicketNo: string;
  exams: ExamResult[];
  totalExams: number;
  trend: Array<{ examType: string; score: number; percentage: number; date: string }>;
}> {
  const { data } = await api.get(`/api/exam-results/student/${hallTicketNo}`);
  return data;
}
