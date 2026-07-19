import { useCallback, useEffect, useMemo, useState } from 'react';
import { X, MapPin, Clock, Sparkles } from 'lucide-react';
import { fetchSchedules } from '../api';
import type { Schedule } from '../types';

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function toMinutes(t: string) {
  const [h, m] = t.split(':').map((x) => parseInt(x, 10));
  return h * 60 + m;
}

function sessionDismissKey(s: Schedule) {
  const d = new Date().toDateString();
  return `dismiss-class-${s._id}-${d}`;
}

export function FacultyClassAlert() {
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [dismissed, setDismissed] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const list = await fetchSchedules();
      setSchedules(list);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    load();
    const id = window.setInterval(load, 45_000);
    return () => window.clearInterval(id);
  }, [load]);

  const active = useMemo(() => {
    const now = new Date();
    const today = DAY_NAMES[now.getDay()];
    const n = now.getHours() * 60 + now.getMinutes();
    return schedules.find((s) => {
      if (s.dayOfWeek !== today) return false;
      const a = toMinutes(s.startTime);
      const b = toMinutes(s.endTime);
      return n >= a && n < b;
    });
  }, [schedules]);

  useEffect(() => {
    if (!active) {
      setDismissed(null);
      return;
    }
    const key = sessionDismissKey(active);
    if (sessionStorage.getItem(key)) {
      setDismissed(key);
    } else {
      setDismissed(null);
    }
  }, [active]);

  if (!active || dismissed === sessionDismissKey(active)) return null;

  const room = active.room;
  const course = active.course;
  const key = sessionDismissKey(active);

  const dismiss = () => {
    sessionStorage.setItem(key, '1');
    setDismissed(key);
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-md"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="class-alert-title"
    >
      <div className="relative w-full max-w-2xl" style={{ perspective: '1200px' }}>
        <div
          className="relative overflow-hidden rounded-3xl border border-indigo-400/40 bg-gradient-to-br from-indigo-600 via-violet-700 to-fuchsia-800 p-1 shadow-[0_0_80px_rgba(99,102,241,0.45)]"
          style={{
            transform: 'rotateX(4deg) scale(1)',
            boxShadow: '0 25px 80px rgba(79, 70, 229, 0.5), inset 0 1px 0 rgba(255,255,255,0.15)',
          }}
        >
          <div className="rounded-[22px] bg-slate-950/30 px-8 py-10 text-center text-white backdrop-blur-sm sm:px-12 sm:py-12">
            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15 shadow-inner ring-2 ring-white/20">
              <Sparkles className="h-9 w-9 text-amber-200" />
            </div>
            <p className="text-sm font-semibold uppercase tracking-[0.35em] text-indigo-200/90">
              Class in session
            </p>
            <h2
              id="class-alert-title"
              className="mt-3 text-4xl font-black tracking-tight sm:text-5xl md:text-6xl drop-shadow-lg"
            >
              {course?.courseCode ?? 'Class'}
            </h2>
            <p className="mt-2 text-xl font-medium text-white/90 sm:text-2xl">
              {course?.courseName ?? 'Scheduled session'}
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-8">
              <div className="flex items-center gap-3 rounded-2xl bg-black/25 px-6 py-4 ring-1 ring-white/10">
                <Clock className="h-8 w-8 shrink-0 text-cyan-200" />
                <div className="text-left">
                  <p className="text-xs uppercase tracking-wide text-white/60">Time</p>
                  <p className="text-2xl font-bold tabular-nums">
                    {active.startTime} – {active.endTime}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-2xl bg-black/25 px-6 py-4 ring-1 ring-white/10">
                <MapPin className="h-8 w-8 shrink-0 text-fuchsia-200" />
                <div className="text-left">
                  <p className="text-xs uppercase tracking-wide text-white/60">Room</p>
                  <p className="text-2xl font-bold">
                    {room ? `${room.building} ${room.roomNumber}` : '—'}
                  </p>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={dismiss}
              className="mt-10 inline-flex items-center gap-2 rounded-full bg-white/15 px-6 py-3 text-sm font-semibold text-white ring-1 ring-white/25 transition hover:bg-white/25"
            >
              <X className="h-4 w-4" />
              Dismiss for today
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
