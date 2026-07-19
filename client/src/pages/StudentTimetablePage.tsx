import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { SectionTimetableGrid } from '../components/SectionTimetableGrid';
import { fetchSchedules } from '../api';
import type { Schedule } from '../types';

export function StudentTimetablePage() {
  const [schedules, setSchedules] = useState<Schedule[]>([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const list = await fetchSchedules();
        if (!cancelled) setSchedules(list);
      } catch {
        if (!cancelled) toast.error('Could not load timetable');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Section timetable</h1>
        <p className="mt-1 text-slate-600">
          Official week grid for your section. <strong>Free period</strong> cells have no class
          scheduled.
        </p>
      </div>
      <SectionTimetableGrid schedules={schedules} variant="student" />
    </div>
  );
}
