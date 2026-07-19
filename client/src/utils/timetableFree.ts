import { CALENDAR_DAYS, TEACHING_PERIODS } from './periods';
import type { Schedule } from '../types';

export type FreeSlot = {
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  periodLabel: string;
};

/** Section slots with no class — shown as free periods in the grid and booking panel. */
export function computeFreeSlots(schedules: Schedule[]): FreeSlot[] {
  const occupied = new Set(schedules.map((s) => `${s.dayOfWeek}|${s.startTime}`));
  const out: FreeSlot[] = [];
  for (const day of CALENDAR_DAYS) {
    for (const slot of TEACHING_PERIODS) {
      const key = `${day}|${slot.startTime}`;
      if (!occupied.has(key)) {
        out.push({
          dayOfWeek: day,
          startTime: slot.startTime,
          endTime: slot.endTime,
          periodLabel: slot.label,
        });
      }
    }
  }
  return out;
}
