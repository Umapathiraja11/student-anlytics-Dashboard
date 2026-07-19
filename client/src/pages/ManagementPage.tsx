import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Plus, Pencil, Trash2, UserPlus, DoorOpen, BookMarked } from 'lucide-react';
import type { AvailableSlot, Course, Faculty, Room } from '../types';
import {
  fetchFaculty,
  createFaculty,
  updateFaculty,
  deleteFaculty,
  fetchRooms,
  createRoom,
  updateRoom,
  deleteRoom,
  fetchCourses,
  createCourse,
  updateCourse,
  deleteCourse,
} from '../api';

type Tab = 'faculty' | 'rooms' | 'courses';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const emptySlot = (): AvailableSlot => ({
  dayOfWeek: 'Monday',
  startTime: '09:00',
  endTime: '10:00',
});

export function ManagementPage() {
  const [tab, setTab] = useState<Tab>('faculty');
  const [loading, setLoading] = useState(true);
  const [faculty, setFaculty] = useState<Faculty[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);

  const [editingFaculty, setEditingFaculty] = useState<Faculty | null>(null);
  const [fName, setFName] = useState('');
  const [fEmp, setFEmp] = useState('');
  const [fDept, setFDept] = useState('');
  const [fExpertise, setFExpertise] = useState('');
  const [fSlots, setFSlots] = useState<AvailableSlot[]>([emptySlot()]);

  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [rNum, setRNum] = useState('');
  const [rCap, setRCap] = useState(30);
  const [rBuild, setRBuild] = useState('');

  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [cName, setCName] = useState('');
  const [cCode, setCCode] = useState('');
  const [cYear, setCYear] = useState('');
  const [cStudents, setCStudents] = useState(0);

  const load = async () => {
    const [f, r, c] = await Promise.all([fetchFaculty(), fetchRooms(), fetchCourses()]);
    setFaculty(f);
    setRooms(r);
    setCourses(c);
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const [f, r, c] = await Promise.all([fetchFaculty(), fetchRooms(), fetchCourses()]);
        if (!cancelled) {
          setFaculty(f);
          setRooms(r);
          setCourses(c);
        }
      } catch {
        if (!cancelled) toast.error('Failed to load data');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const resetFacultyForm = () => {
    setEditingFaculty(null);
    setFName('');
    setFEmp('');
    setFDept('');
    setFExpertise('');
    setFSlots([emptySlot()]);
  };

  const startEditFaculty = (f: Faculty) => {
    setEditingFaculty(f);
    setFName(f.name);
    setFEmp(f.employeeId);
    setFDept(f.department);
    setFExpertise((f.expertise ?? []).join(', '));
    setFSlots(f.availableSlots?.length ? [...f.availableSlots] : [emptySlot()]);
  };

  const submitFaculty = async (e: React.FormEvent) => {
    e.preventDefault();
    const expertise = fExpertise
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const body = {
      name: fName,
      employeeId: fEmp,
      department: fDept,
      expertise,
      availableSlots: fSlots.filter((s) => s.dayOfWeek && s.startTime && s.endTime),
    };
    try {
      if (editingFaculty) {
        await updateFaculty(editingFaculty._id, body);
        toast.success('Faculty updated');
      } else {
        await createFaculty(body);
        toast.success('Faculty added');
      }
      resetFacultyForm();
      await load();
    } catch (err: unknown) {
      const msg = err && typeof err === 'object' && 'response' in err
        ? String((err as { response?: { data?: { message?: string } } }).response?.data?.message)
        : 'Save failed';
      toast.error(msg || 'Save failed');
    }
  };

  const resetRoomForm = () => {
    setEditingRoom(null);
    setRNum('');
    setRCap(30);
    setRBuild('');
  };

  const startEditRoom = (r: Room) => {
    setEditingRoom(r);
    setRNum(r.roomNumber);
    setRCap(r.capacity);
    setRBuild(r.building);
  };

  const submitRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingRoom) {
        await updateRoom(editingRoom._id, {
          roomNumber: rNum,
          capacity: rCap,
          building: rBuild,
        });
        toast.success('Room updated');
      } else {
        await createRoom({ roomNumber: rNum, capacity: rCap, building: rBuild });
        toast.success('Room added');
      }
      resetRoomForm();
      await load();
    } catch (err: unknown) {
      const msg = err && typeof err === 'object' && 'response' in err
        ? String((err as { response?: { data?: { message?: string } } }).response?.data?.message)
        : 'Save failed';
      toast.error(msg || 'Save failed');
    }
  };

  const resetCourseForm = () => {
    setEditingCourse(null);
    setCName('');
    setCCode('');
    setCYear('');
    setCStudents(0);
  };

  const startEditCourse = (c: Course) => {
    setEditingCourse(c);
    setCName(c.courseName);
    setCCode(c.courseCode);
    setCYear(c.yearSemester);
    setCStudents(c.studentCount);
  };

  const submitCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingCourse) {
        await updateCourse(editingCourse._id, {
          courseName: cName,
          courseCode: cCode,
          yearSemester: cYear,
          studentCount: cStudents,
        });
        toast.success('Course updated');
      } else {
        await createCourse({
          courseName: cName,
          courseCode: cCode,
          yearSemester: cYear,
          studentCount: cStudents,
        });
        toast.success('Course added');
      }
      resetCourseForm();
      await load();
    } catch (err: unknown) {
      const msg = err && typeof err === 'object' && 'response' in err
        ? String((err as { response?: { data?: { message?: string } } }).response?.data?.message)
        : 'Save failed';
      toast.error(msg || 'Save failed');
    }
  };

  const tabs: { id: Tab; label: string; icon: typeof UserPlus }[] = [
    { id: 'faculty', label: 'Faculty', icon: UserPlus },
    { id: 'rooms', label: 'Rooms', icon: DoorOpen },
    { id: 'courses', label: 'Courses', icon: BookMarked },
  ];

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl py-24 text-center text-slate-500">
        Loading directory…
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Management
        </h1>
        <p className="mt-1 text-slate-600">
          Maintain faculty availability, rooms, and courses.
        </p>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
              tab === id
                ? 'bg-indigo-600 text-white shadow'
                : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'
            }`}
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </div>

      {tab === 'faculty' && (
        <div className="grid gap-8 lg:grid-cols-2">
          <form
            onSubmit={submitFaculty}
            className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <h2 className="text-lg font-semibold text-slate-900">
              {editingFaculty ? 'Edit faculty' : 'Add faculty'}
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-sm font-medium text-slate-700">
                Name
                <input
                  required
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  value={fName}
                  onChange={(e) => setFName(e.target.value)}
                />
              </label>
              <label className="text-sm font-medium text-slate-700">
                Employee ID
                <input
                  required
                  disabled={!!editingFaculty}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm disabled:bg-slate-100"
                  value={fEmp}
                  onChange={(e) => setFEmp(e.target.value)}
                />
              </label>
              <label className="text-sm font-medium text-slate-700 sm:col-span-2">
                Department
                <input
                  required
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  value={fDept}
                  onChange={(e) => setFDept(e.target.value)}
                />
              </label>
              <label className="text-sm font-medium text-slate-700 sm:col-span-2">
                Expertise (comma-separated)
                <input
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  placeholder="e.g. Algorithms, Databases"
                  value={fExpertise}
                  onChange={(e) => setFExpertise(e.target.value)}
                />
              </label>
            </div>
            <div>
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-700">Availability windows</p>
                <button
                  type="button"
                  className="inline-flex items-center gap-1 text-sm text-indigo-600 hover:text-indigo-800"
                  onClick={() => setFSlots([...fSlots, emptySlot()])}
                >
                  <Plus className="h-4 w-4" /> Add slot
                </button>
              </div>
              <p className="text-xs text-slate-500">
                Leave empty to allow any slot; otherwise classes must fall inside these windows.
              </p>
              <ul className="mt-2 space-y-2">
                {fSlots.map((s, i) => (
                  <li
                    key={i}
                    className="flex flex-wrap items-end gap-2 rounded-lg border border-slate-100 bg-slate-50 p-2"
                  >
                    <label className="text-xs text-slate-600">
                      Day
                      <select
                        className="mt-0.5 block rounded border border-slate-200 bg-white px-2 py-1 text-sm"
                        value={s.dayOfWeek}
                        onChange={(e) => {
                          const next = [...fSlots];
                          next[i] = { ...next[i], dayOfWeek: e.target.value };
                          setFSlots(next);
                        }}
                      >
                        {DAYS.map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="text-xs text-slate-600">
                      From
                      <input
                        type="time"
                        className="mt-0.5 block rounded border border-slate-200 bg-white px-2 py-1 text-sm"
                        value={s.startTime}
                        onChange={(e) => {
                          const next = [...fSlots];
                          next[i] = { ...next[i], startTime: e.target.value };
                          setFSlots(next);
                        }}
                      />
                    </label>
                    <label className="text-xs text-slate-600">
                      To
                      <input
                        type="time"
                        className="mt-0.5 block rounded border border-slate-200 bg-white px-2 py-1 text-sm"
                        value={s.endTime}
                        onChange={(e) => {
                          const next = [...fSlots];
                          next[i] = { ...next[i], endTime: e.target.value };
                          setFSlots(next);
                        }}
                      />
                    </label>
                    <button
                      type="button"
                      className="ml-auto text-slate-400 hover:text-red-600"
                      onClick={() => setFSlots(fSlots.filter((_, j) => j !== i))}
                      aria-label="Remove slot"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
              >
                {editingFaculty ? 'Save changes' : 'Add faculty'}
              </button>
              {editingFaculty && (
                <button
                  type="button"
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                  onClick={resetFacultyForm}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 px-4 py-3">
              <h3 className="font-semibold text-slate-900">Faculty directory</h3>
            </div>
            <ul className="max-h-[520px] divide-y divide-slate-100 overflow-y-auto">
              {faculty.map((f) => (
                <li
                  key={f._id}
                  className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 hover:bg-slate-50"
                >
                  <div>
                    <p className="font-medium text-slate-900">{f.name}</p>
                    <p className="text-xs text-slate-500">
                      {f.department} · {f.employeeId}
                    </p>
                    {(f.expertise?.length ?? 0) > 0 && (
                      <p className="mt-1 text-xs text-indigo-700">{f.expertise.join(', ')}</p>
                    )}
                  </div>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      className="rounded-lg p-2 text-slate-500 hover:bg-indigo-50 hover:text-indigo-700"
                      onClick={() => startEditFaculty(f)}
                      aria-label="Edit"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"
                      onClick={async () => {
                        if (!confirm('Delete this faculty member?')) return;
                        try {
                          await deleteFaculty(f._id);
                          toast.success('Deleted');
                          await load();
                        } catch {
                          toast.error('Delete failed');
                        }
                      }}
                      aria-label="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {tab === 'rooms' && (
        <div className="grid gap-8 lg:grid-cols-2">
          <form
            onSubmit={submitRoom}
            className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <h2 className="text-lg font-semibold text-slate-900">
              {editingRoom ? 'Edit room' : 'Add room'}
            </h2>
            <label className="block text-sm font-medium text-slate-700">
              Building
              <input
                required
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                value={rBuild}
                onChange={(e) => setRBuild(e.target.value)}
              />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Room number
              <input
                required
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                value={rNum}
                onChange={(e) => setRNum(e.target.value)}
              />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Seat capacity
              <input
                required
                type="number"
                min={1}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                value={rCap}
                onChange={(e) => setRCap(Number(e.target.value))}
              />
            </label>
            <div className="flex gap-2">
              <button
                type="submit"
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
              >
                {editingRoom ? 'Save room' : 'Add room'}
              </button>
              {editingRoom && (
                <button
                  type="button"
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm text-slate-700"
                  onClick={resetRoomForm}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
          <ul className="space-y-2 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            {rooms.map((r) => (
              <li
                key={r._id}
                className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2"
              >
                <span className="text-sm font-medium text-slate-900">
                  {r.building} {r.roomNumber}{' '}
                  <span className="font-normal text-slate-500">· {r.capacity} seats</span>
                </span>
                <div className="flex gap-1">
                  <button
                    type="button"
                    className="rounded p-2 text-slate-500 hover:bg-indigo-50 hover:text-indigo-700"
                    onClick={() => startEditRoom(r)}
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    className="rounded p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"
                    onClick={async () => {
                      if (!confirm('Delete this room?')) return;
                      try {
                        await deleteRoom(r._id);
                        toast.success('Deleted');
                        await load();
                      } catch {
                        toast.error('Delete failed');
                      }
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {tab === 'courses' && (
        <div className="grid gap-8 lg:grid-cols-2">
          <form
            onSubmit={submitCourse}
            className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <h2 className="text-lg font-semibold text-slate-900">
              {editingCourse ? 'Edit course' : 'Add course'}
            </h2>
            <label className="block text-sm font-medium text-slate-700">
              Course name
              <input
                required
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                value={cName}
                onChange={(e) => setCName(e.target.value)}
              />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Course code
              <input
                required
                disabled={!!editingCourse}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm disabled:bg-slate-100"
                value={cCode}
                onChange={(e) => setCCode(e.target.value)}
              />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Year / semester
              <input
                required
                placeholder="e.g. 2026-Spring"
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                value={cYear}
                onChange={(e) => setCYear(e.target.value)}
              />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Student count
              <input
                required
                type="number"
                min={0}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                value={cStudents}
                onChange={(e) => setCStudents(Number(e.target.value))}
              />
            </label>
            <div className="flex gap-2">
              <button
                type="submit"
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
              >
                {editingCourse ? 'Save course' : 'Add course'}
              </button>
              {editingCourse && (
                <button
                  type="button"
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm text-slate-700"
                  onClick={resetCourseForm}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
          <ul className="space-y-2 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            {courses.map((c) => (
              <li
                key={c._id}
                className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2"
              >
                <span className="text-sm">
                  <span className="font-semibold text-slate-900">{c.courseCode}</span>{' '}
                  <span className="text-slate-600">{c.courseName}</span>
                  <span className="block text-xs text-slate-500">
                    {c.yearSemester} · {c.studentCount} students
                  </span>
                </span>
                <div className="flex gap-1">
                  <button
                    type="button"
                    className="rounded p-2 text-slate-500 hover:bg-indigo-50 hover:text-indigo-700"
                    onClick={() => startEditCourse(c)}
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    className="rounded p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"
                    onClick={async () => {
                      if (!confirm('Delete this course?')) return;
                      try {
                        await deleteCourse(c._id);
                        toast.success('Deleted');
                        await load();
                      } catch {
                        toast.error('Delete failed');
                      }
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
