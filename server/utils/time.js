/** @param {string} t "HH:mm" or "H:mm" */
export function toMinutes(t) {
  const [h, m] = t.split(':').map((x) => parseInt(x, 10));
  if (Number.isNaN(h) || Number.isNaN(m)) return NaN;
  return h * 60 + m;
}

export function timesOverlap(startA, endA, startB, endB) {
  const a1 = toMinutes(startA);
  const a2 = toMinutes(endA);
  const b1 = toMinutes(startB);
  const b2 = toMinutes(endB);
  if ([a1, a2, b1, b2].some(Number.isNaN)) return false;
  return a1 < b2 && b1 < a2;
}

/** Candidate slot [start,end] fully inside at least one faculty availability window */
export function slotWithinFacultyAvailability(dayOfWeek, startTime, endTime, availableSlots) {
  if (!availableSlots?.length) return true;
  return availableSlots.some(
    (s) =>
      s.dayOfWeek === dayOfWeek &&
      timesOverlap(startTime, endTime, s.startTime, s.endTime) &&
      toMinutes(startTime) >= toMinutes(s.startTime) &&
      toMinutes(endTime) <= toMinutes(s.endTime)
  );
}

export const DAYS_ORDER = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

/** Standard 1-hour blocks Mon–Fri */
export function defaultHourlySlots() {
  const blocks = [];
  for (let h = 8; h < 17; h++) {
    const start = `${String(h).padStart(2, '0')}:00`;
    const end = `${String(h + 1).padStart(2, '0')}:00`;
    blocks.push({ startTime: start, endTime: end });
  }
  return blocks;
}
