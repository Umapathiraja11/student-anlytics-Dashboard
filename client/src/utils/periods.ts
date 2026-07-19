/** Mirrors server official section timetable (Mon–Sat, 7 periods). */
export const TEACHING_PERIODS = [
  { period: 1, startTime: '08:45', endTime: '09:35', label: 'P1' },
  { period: 2, startTime: '09:35', endTime: '10:25', label: 'P2' },
  { period: 3, startTime: '10:50', endTime: '11:40', label: 'P3' },
  { period: 4, startTime: '11:40', endTime: '12:30', label: 'P4' },
  { period: 5, startTime: '12:30', endTime: '13:20', label: 'P5' },
  { period: 6, startTime: '14:20', endTime: '15:10', label: 'P6' },
  { period: 7, startTime: '15:10', endTime: '16:00', label: 'P7' },
] as const;

export const CALENDAR_DAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const;

export function formatTime12(isoHm: string) {
  const [h, m] = isoHm.split(':').map((x) => parseInt(x, 10));
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}
