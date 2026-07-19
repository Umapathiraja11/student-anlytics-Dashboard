import { useEffect, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Building2, BookOpen, Users, Filter } from 'lucide-react';
import {
  fetchOverviewStats,
  fetchRoomUtilization,
  fetchSchedules,
  fetchFaculty,
  fetchRooms,
} from '../api';
import type { Faculty, Room, RoomUtilRow, Schedule } from '../types';
import { departmentCellClass } from '../utils/departmentColors';
import { CALENDAR_DAYS, TEACHING_PERIODS, formatTime12 } from '../utils/periods';

export function DashboardPage() {
  const [stats, setStats] = useState({ facultyCount: 0, roomCount: 0, courseCount: 0 });
  const [util, setUtil] = useState<RoomUtilRow[]>([]);
  const [faculty, setFaculty] = useState<Faculty[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [filterFaculty, setFilterFaculty] = useState('');
  const [filterRoom, setFilterRoom] = useState('');
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [s, u, f, r] = await Promise.all([
          fetchOverviewStats(),
          fetchRoomUtilization(),
          fetchFaculty(),
          fetchRooms(),
        ]);
        if (!cancelled) {
          setStats(s);
          setUtil(u);
          setFaculty(f);
          setRooms(r);
        }
      } catch {
        if (!cancelled) setLoading(false);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const list = await fetchSchedules({
          faculty: filterFaculty || undefined,
          room: filterRoom || undefined,
        });
        if (!cancelled) setSchedules(list);
      } catch {
        /* toast elsewhere */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [filterFaculty, filterRoom]);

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

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 text-slate-500">
        Loading dashboard…
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Overview
        </h1>
        <p className="mt-1 text-slate-600">
          Totals, room utilization, and filtered timetable views.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-100 text-indigo-700">
              <Building2 className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm text-slate-500">Rooms</p>
              <p className="text-2xl font-bold text-slate-900">{stats.roomCount}</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-100 text-indigo-700">
              <Users className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm text-slate-500">Faculty</p>
              <p className="text-2xl font-bold text-slate-900">{stats.facultyCount}</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-100 text-indigo-700">
              <BookOpen className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm text-slate-500">Courses</p>
              <p className="text-2xl font-bold text-slate-900">{stats.courseCount}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Room utilization</h2>
        <p className="text-sm text-slate-500">Sessions scheduled per room (most to least).</p>
        <div className="mt-4 h-72 w-full min-w-0">
          {util.length === 0 ? (
            <p className="py-12 text-center text-slate-500">No schedule data yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={util} layout="vertical" margin={{ left: 8, right: 16 }}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200" />
                <XAxis type="number" allowDecimals={false} />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={100}
                  tick={{ fontSize: 11 }}
                  className="fill-slate-600"
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #e2e8f0',
                  }}
                  formatter={(value: number, _n, p) => [
                    `${value} sessions (cap ${(p?.payload as RoomUtilRow)?.capacity ?? '—'})`,
                    'Usage',
                  ]}
                />
                <Bar dataKey="sessions" fill="#4f46e5" radius={[0, 4, 4, 0]} name="Sessions" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
              <Filter className="h-5 w-5 text-indigo-600" />
              Timetable filter
            </h2>
            <p className="text-sm text-slate-500">
              Show sessions for one faculty member or one room.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <label className="flex flex-col text-xs font-medium text-slate-600">
              Faculty
              <select
                className="mt-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
                value={filterFaculty}
                onChange={(e) => setFilterFaculty(e.target.value)}
              >
                <option value="">All faculty</option>
                {faculty.map((f) => (
                  <option key={f._id} value={f._id}>
                    {f.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col text-xs font-medium text-slate-600">
              Room
              <select
                className="mt-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
                value={filterRoom}
                onChange={(e) => setFilterRoom(e.target.value)}
              >
                <option value="">All rooms</option>
                {rooms.map((r) => (
                  <option key={r._id} value={r._id}>
                    {r.building} {r.roomNumber}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-xs">
            <thead>
              <tr>
                <th className="border border-slate-200 bg-slate-100 px-2 py-2 font-semibold text-slate-700">
                  Time
                </th>
                {CALENDAR_DAYS.map((d) => (
                  <th
                    key={d}
                    className="border border-slate-200 bg-slate-100 px-2 py-2 font-semibold text-slate-700"
                  >
                    {d.slice(0, 3)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {TEACHING_PERIODS.map((slot) => (
                <tr key={slot.startTime}>
                  <td className="border border-slate-200 bg-slate-50 px-2 py-1.5 font-medium text-slate-600 whitespace-nowrap text-[11px]">
                    {formatTime12(slot.startTime)}–{formatTime12(slot.endTime)}
                  </td>
                  {CALENDAR_DAYS.map((day) => {
                    const items = gridMap.get(`${day}|${slot.startTime}`) ?? [];
                    return (
                      <td
                        key={`${day}-${slot.startTime}`}
                        className="border border-slate-200 align-top p-1 min-h-[3rem]"
                      >
                        <div className="flex flex-col gap-1">
                          {items.map((sch) => (
                            <div
                              key={sch._id}
                              className={`rounded px-1.5 py-1 text-[10px] font-medium leading-tight text-white shadow-sm ${departmentCellClass(
                                sch.faculty?.department ?? 'General'
                              )}`}
                              title={`${sch.course?.courseCode} · ${sch.faculty?.name}`}
                            >
                              <span className="block truncate">{sch.course?.courseCode}</span>
                              <span className="block truncate opacity-90">
                                {sch.room?.building} {sch.room?.roomNumber}
                              </span>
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
