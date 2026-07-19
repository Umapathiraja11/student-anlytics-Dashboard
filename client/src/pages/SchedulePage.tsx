import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import { CalendarClock, DoorOpen, Sparkles, Trash2 } from 'lucide-react';
import {
  fetchCourses,
  fetchFaculty,
  fetchRooms,
  fetchSchedules,
  fetchRoomAvailability,
  checkConflicts,
  createSchedule,
  deleteSchedule,
  suggestSlots,
  type BookedRoomSlot,
} from '../api';
import type { Course, Faculty, Room, Schedule, SlotSuggestion } from '../types';
import { departmentCellClass } from '../utils/departmentColors';
import { CALENDAR_DAYS, TEACHING_PERIODS, formatTime12 } from '../utils/periods';

export function SchedulePage() {
  const [faculty, setFaculty] = useState<Faculty[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);

  const [courseId, setCourseId] = useState('');
  const [facultyId, setFacultyId] = useState('');
  const [roomId, setRoomId] = useState('');
  const [dayOfWeek, setDayOfWeek] = useState<string>('Monday');
  const [startTime, setStartTime] = useState('08:45');
  const [endTime, setEndTime] = useState('09:35');

  const [lastConflict, setLastConflict] = useState(false);
  const [suggestions, setSuggestions] = useState<SlotSuggestion[]>([]);
  const [suggestLoading, setSuggestLoading] = useState(false);
  const lastToastSig = useRef('');
  const [availLoading, setAvailLoading] = useState(false);
  const [freeRooms, setFreeRooms] = useState<Room[]>([]);
  const [bookedSlots, setBookedSlots] = useState<BookedRoomSlot[]>([]);

  const loadAll = useCallback(async () => {
    const [f, r, c, s] = await Promise.all([
      fetchFaculty(),
      fetchRooms(),
      fetchCourses(),
      fetchSchedules(),
    ]);
    setFaculty(f);
    setRooms(r);
    setCourses(c);
    setSchedules(s);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [f, r, c, s] = await Promise.all([
          fetchFaculty(),
          fetchRooms(),
          fetchCourses(),
          fetchSchedules(),
        ]);
        if (!cancelled) {
          setFaculty(f);
          setRooms(r);
          setCourses(c);
          setSchedules(s);
        }
      } catch {
        if (!cancelled) toast.error('Failed to load scheduling data');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!dayOfWeek || !startTime || !endTime) return;
      setAvailLoading(true);
      try {
        const a = await fetchRoomAvailability({ dayOfWeek, startTime, endTime });
        if (!cancelled) {
          setFreeRooms(a.free);
          setBookedSlots(a.booked);
        }
      } catch {
        if (!cancelled) {
          setFreeRooms([]);
          setBookedSlots([]);
        }
      } finally {
        if (!cancelled) setAvailLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [dayOfWeek, startTime, endTime, schedules.length]);

  const runConflictCheck = useCallback(async () => {
    if (!courseId || !facultyId || !roomId || !dayOfWeek || !startTime || !endTime) {
      setLastConflict(false);
      return;
    }
    try {
      const res = await checkConflicts({
        faculty: facultyId,
        room: roomId,
        course: courseId,
        dayOfWeek,
        startTime,
        endTime,
      });
      if (res.conflict && res.message) {
        setLastConflict(true);
        const sig = `${res.rule ?? ''}|${res.message}`;
        if (sig !== lastToastSig.current) {
          lastToastSig.current = sig;
          toast.error(res.message, { duration: 6000 });
        }
      } else {
        setLastConflict(false);
        lastToastSig.current = '';
      }
    } catch {
      toast.error('Could not verify conflicts');
    }
  }, [courseId, facultyId, roomId, dayOfWeek, startTime, endTime]);

  useEffect(() => {
    const t = window.setTimeout(() => {
      runConflictCheck();
    }, 400);
    return () => window.clearTimeout(t);
  }, [runConflictCheck]);

  const gridMap = useMemo(() => {
    const m = new Map<string, Schedule[]>();
    for (const sch of schedules) {
      const key = `${sch.dayOfWeek}|${sch.startTime}`;
      const prev = m.get(key) ?? [];
      prev.push(sch);
      m.set(key, prev);
    }
    return m;
  }, [schedules]);

  const applySuggestion = (s: SlotSuggestion) => {
    setDayOfWeek(s.dayOfWeek);
    setStartTime(s.startTime);
    setEndTime(s.endTime);
    setRoomId(s.room);
    setSuggestions([]);
    setLastConflict(false);
    toast.success('Suggestion applied to the form');
  };

  const handleFindSlots = async () => {
    if (!courseId || !facultyId) {
      toast.message('Select a course and faculty first');
      return;
    }
    setSuggestLoading(true);
    setSuggestions([]);
    try {
      const { suggestions: list, message } = await suggestSlots({
        faculty: facultyId,
        course: courseId,
        preferredDay: dayOfWeek,
        preferredStartTime: startTime,
      });
      if (message) toast.message(message);
      setSuggestions(list);
      if (!list.length && !message) toast.message('No open slots found with current rules.');
      else if (list.length) toast.success(`${list.length} suggestion(s) ready`);
    } catch {
      toast.error('Suggestion request failed');
    } finally {
      setSuggestLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseId || !facultyId || !roomId) {
      toast.error('Fill all dropdowns');
      return;
    }
    const verify = await checkConflicts({
      faculty: facultyId,
      room: roomId,
      course: courseId,
      dayOfWeek,
      startTime,
      endTime,
    });
    if (verify.conflict) {
      toast.error(verify.message ?? 'Conflict');
      return;
    }
    try {
      await createSchedule({
        faculty: facultyId,
        room: roomId,
        course: courseId,
        dayOfWeek,
        startTime,
        endTime,
      });
      toast.success('Schedule created');
      await loadAll();
      setSuggestions([]);
    } catch (err: unknown) {
      const msg =
        err && typeof err === 'object' && 'response' in err
          ? String(
              (err as { response?: { data?: { message?: string } } }).response?.data?.message ??
                ''
            )
          : '';
      toast.error(msg || 'Could not create schedule');
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          <CalendarClock className="h-8 w-8 text-indigo-600" />
          Timetable generation
        </h1>
        <p className="mt-1 text-slate-600">
          Create sessions; conflicts are checked as you set day and time. Use suggestions if a slot
          is taken.
        </p>
      </div>

      <form
        onSubmit={handleCreate}
        className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <label className="text-sm font-medium text-slate-700">
            Course
            <select
              required
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
              value={courseId}
              onChange={(e) => setCourseId(e.target.value)}
            >
              <option value="">Select course</option>
              {courses.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.courseCode} — {c.courseName}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-medium text-slate-700">
            Faculty
            <select
              required
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
              value={facultyId}
              onChange={(e) => setFacultyId(e.target.value)}
            >
              <option value="">Select faculty</option>
              {faculty.map((f) => (
                <option key={f._id} value={f._id}>
                  {f.name} ({f.department})
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-medium text-slate-700">
            Room
            <select
              required
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
              value={roomId}
              onChange={(e) => setRoomId(e.target.value)}
            >
              <option value="">Select room</option>
              {rooms.map((r) => (
                <option key={r._id} value={r._id}>
                  {r.building} {r.roomNumber} ({r.capacity} seats)
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-medium text-slate-700">
            Day
            <select
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
              value={dayOfWeek}
              onChange={(e) => setDayOfWeek(e.target.value)}
            >
              {CALENDAR_DAYS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-medium text-slate-700">
            Start
            <input
              type="time"
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
            />
          </label>
          <label className="text-sm font-medium text-slate-700">
            End
            <input
              type="time"
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
            />
          </label>
        </div>

        <div className="col-span-full mt-6 space-y-3 rounded-xl border border-slate-200 bg-slate-50/80 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-900">Room availability for this slot</h3>
            <span className="text-xs text-slate-500">
              {availLoading ? 'Checking…' : `${freeRooms.length} free · ${bookedSlots.length} booked · ${freeRooms.length + bookedSlots.length} total rooms`}
            </span>
          </div>
          <p className="text-xs text-slate-600">
            Pick a <span className="font-medium text-emerald-800">free</span> room below or from the
            dropdown. Booked rooms already have a class overlapping{' '}
            <span className="font-mono">
              {formatTime12(startTime)}–{formatTime12(endTime)}
            </span>{' '}
            on {dayOfWeek}.
          </p>
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-lg border border-emerald-200 bg-white p-3 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-wide text-emerald-800">
                Free classrooms
              </p>
              <ul className="mt-2 flex max-h-40 flex-wrap gap-2 overflow-y-auto">
                {freeRooms.map((r) => (
                  <li key={r._id}>
                    <button
                      type="button"
                      onClick={() => setRoomId(r._id)}
                      className={`rounded-lg border px-2.5 py-1.5 text-left text-xs font-medium transition ${
                        roomId === r._id
                          ? 'border-indigo-600 bg-indigo-600 text-white'
                          : 'border-emerald-200 bg-emerald-50 text-emerald-900 hover:border-emerald-400'
                      }`}
                    >
                      <DoorOpen className="mb-0.5 inline h-3.5 w-3.5" /> {r.building} {r.roomNumber}
                      <span className="block font-normal opacity-80">{r.capacity} seats</span>
                    </button>
                  </li>
                ))}
              </ul>
              {!availLoading && freeRooms.length === 0 && (
                <p className="mt-2 text-xs text-rose-600">No free rooms — choose another time or day.</p>
              )}
            </div>
            <div className="rounded-lg border border-rose-200 bg-white p-3 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-wide text-rose-800">
                Booked classrooms
              </p>
              <ul className="mt-2 max-h-40 space-y-2 overflow-y-auto text-xs text-slate-700">
                {bookedSlots.map((b, i) => (
                  <li
                    key={`${b.room?._id}-${i}`}
                    className="rounded-md border border-rose-100 bg-rose-50/80 px-2 py-1.5"
                  >
                    <span className="font-semibold text-slate-900">
                      {b.room?.building} {b.room?.roomNumber}
                    </span>
                    <span className="block text-[11px] text-slate-600">
                      {b.courseCode ?? '—'} · {b.facultyName ?? '—'} · {b.startTime}–{b.endTime}
                    </span>
                  </li>
                ))}
              </ul>
              {!availLoading && bookedSlots.length === 0 && (
                <p className="mt-2 text-xs text-slate-500">Nothing booked in this window.</p>
              )}
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="submit"
            className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
          >
            Save schedule
          </button>
          {(lastConflict || suggestLoading) && (
            <button
              type="button"
              disabled={suggestLoading}
              onClick={handleFindSlots}
              className="inline-flex items-center gap-2 rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-sm font-medium text-indigo-800 hover:bg-indigo-100 disabled:opacity-50"
            >
              <Sparkles className="h-4 w-4" />
              {suggestLoading ? 'Searching…' : 'Find available slot'}
            </button>
          )}
        </div>

        {suggestions.length > 0 && (
          <div className="mt-4 rounded-lg border border-indigo-100 bg-indigo-50/80 p-4">
            <p className="text-sm font-medium text-indigo-900">Nearest open slots</p>
            <ul className="mt-2 flex flex-wrap gap-2">
              {suggestions.map((s, i) => (
                <li key={i}>
                  <button
                    type="button"
                    onClick={() => applySuggestion(s)}
                    className="rounded-lg bg-white px-3 py-2 text-left text-xs font-medium text-slate-800 shadow-sm ring-1 ring-slate-200 hover:ring-indigo-300"
                  >
                    {s.dayOfWeek} {s.startTime}–{s.endTime}
                    <span className="block text-[10px] font-normal text-slate-500">
                      {s.roomLabel}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </form>

      <div>
        <h2 className="text-lg font-semibold text-slate-900">Weekly calendar</h2>
        <p className="text-sm text-slate-500">
          Cell colors follow faculty department. Hover a block for details.
        </p>
        <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full min-w-[720px] border-collapse text-left text-xs">
            <thead>
              <tr>
                <th className="sticky left-0 z-10 border border-slate-200 bg-slate-100 px-2 py-2 font-semibold text-slate-700">
                  Time
                </th>
                {CALENDAR_DAYS.map((d) => (
                  <th
                    key={d}
                    className="border border-slate-200 bg-slate-100 px-2 py-2 font-semibold text-slate-700"
                  >
                    {d}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {TEACHING_PERIODS.map((slot) => (
                <tr key={slot.startTime}>
                  <td className="sticky left-0 z-10 border border-slate-200 bg-slate-50 px-2 py-1.5 text-[11px] font-medium text-slate-600">
                    {formatTime12(slot.startTime)} – {formatTime12(slot.endTime)}
                  </td>
                  {CALENDAR_DAYS.map((day) => {
                    const items = gridMap.get(`${day}|${slot.startTime}`) ?? [];
                    return (
                      <td
                        key={`${day}-${slot.startTime}`}
                        className="border border-slate-200 align-top p-1 min-h-[3.5rem] bg-white"
                      >
                        <div className="flex flex-col gap-1">
                          {items.map((sch) => (
                            <div
                              key={sch._id}
                              className={`group relative rounded px-2 py-1.5 text-[11px] font-medium leading-tight text-white shadow ${departmentCellClass(
                                sch.faculty?.department ?? 'General'
                              )}`}
                              title={`${sch.course?.courseName} · ${sch.faculty?.name}`}
                            >
                              <div className="flex items-start justify-between gap-1">
                                <span>
                                  <span className="font-bold">{sch.course?.courseCode}</span>
                                  <span className="block opacity-90">
                                    {sch.faculty?.name?.split(' ')[0]} · {sch.room?.roomNumber}
                                  </span>
                                </span>
                                <button
                                  type="button"
                                  className="shrink-0 rounded p-0.5 opacity-0 transition group-hover:opacity-100 hover:bg-white/20"
                                  title="Remove"
                                  onClick={async () => {
                                    if (!confirm('Remove this session?')) return;
                                    try {
                                      await deleteSchedule(sch._id);
                                      toast.success('Removed');
                                      await loadAll();
                                    } catch {
                                      toast.error('Could not remove');
                                    }
                                  }}
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
