import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, LineChart, Send, Sparkles } from 'lucide-react';
import { fetchSchedules } from '../api';
import type { Schedule } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { departmentCellClass } from '../utils/departmentColors';

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function FacultyHomePage() {
  const { user } = useAuth();
  const [today, setToday] = useState<Schedule[]>([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const list = await fetchSchedules();
        const d = DAY_NAMES[new Date().getDay()];
        const t = list.filter((s) => s.dayOfWeek === d).sort((a, b) => a.startTime.localeCompare(b.startTime));
        if (!cancelled) setToday(t);
      } catch {
        /* ignore */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const cards = [
    {
      to: '/faculty/timetable',
      title: 'Section timetable',
      desc: 'Full class grid, free periods, and slot booking requests.',
      icon: CalendarDays,
      gradient: 'from-indigo-500 to-violet-600',
    },
    {
      to: '/faculty/requests',
      title: 'Change requests',
      desc: 'Ask management to adjust slots or rooms.',
      icon: Send,
      gradient: 'from-fuchsia-500 to-pink-600',
    },
    {
      to: '/faculty/progress',
      title: 'Student progress',
      desc: 'Log scores and view growth charts.',
      icon: LineChart,
      gradient: 'from-cyan-500 to-teal-600',
    },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-10">
      <div className="overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-900 to-slate-900 p-8 text-white shadow-xl">
        <div className="flex flex-wrap items-center gap-3">
          <Sparkles className="h-8 w-8 text-amber-300" />
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-indigo-200">Faculty desk</p>
            <h1 className="text-3xl font-bold">Hello, {user?.name?.split(' ')[0] ?? 'Professor'}</h1>
            <p className="mt-1 text-sm text-indigo-100/90">
              Full-screen alerts fire automatically during your scheduled class times.
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {cards.map((c) => (
          <Link
            key={c.to}
            to={c.to}
            className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg"
          >
            <div
              className={`mb-4 inline-flex rounded-xl bg-gradient-to-br ${c.gradient} p-3 text-white shadow-md`}
            >
              <c.icon className="h-6 w-6" />
            </div>
            <h2 className="text-lg font-bold text-slate-900 group-hover:text-indigo-700">{c.title}</h2>
            <p className="mt-1 text-sm text-slate-600">{c.desc}</p>
          </Link>
        ))}
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900">Today&apos;s sessions</h2>
        <p className="text-sm text-slate-500">{DAY_NAMES[new Date().getDay()]}</p>
        {today.length === 0 ? (
          <p className="mt-4 text-slate-500">No classes scheduled today.</p>
        ) : (
          <ul className="mt-4 space-y-2">
            {today.map((s) => (
              <li
                key={s._id}
                className={`flex flex-wrap items-center justify-between gap-2 rounded-xl px-4 py-3 text-white ${departmentCellClass(
                  s.faculty?.department ?? 'General'
                )}`}
              >
                <span className="font-bold">{s.course?.courseCode}</span>
                <span className="text-sm opacity-95">
                  {s.startTime}–{s.endTime} · {s.room?.building} {s.room?.roomNumber}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
