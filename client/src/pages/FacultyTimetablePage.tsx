import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Send, CalendarClock } from 'lucide-react';
import { createScheduleRequest, fetchSchedules } from '../api';
import type { Schedule } from '../types';
import { SectionTimetableGrid } from '../components/SectionTimetableGrid';
import { formatTime12 } from '../utils/periods';
import { computeFreeSlots, type FreeSlot } from '../utils/timetableFree';

export function FacultyTimetablePage() {
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [modal, setModal] = useState(false);
  const [title, setTitle] = useState('');
  const [details, setDetails] = useState('');
  const [saving, setSaving] = useState(false);
  const [prefillSlot, setPrefillSlot] = useState<FreeSlot | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const list = await fetchSchedules({ section: 'true' });
        if (!cancelled) setSchedules(list);
      } catch {
        if (!cancelled) toast.error('Could not load section timetable');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const freeSlots = useMemo(() => computeFreeSlots(schedules), [schedules]);

  const openBookModal = (slot: FreeSlot) => {
    setPrefillSlot(slot);
    setTitle(
      `Book free slot: ${slot.dayOfWeek} ${formatTime12(slot.startTime)}–${formatTime12(slot.endTime)}`
    );
    setDetails(
      `I would like to use this free period (${slot.periodLabel}) for:\n\n`
    );
    setModal(true);
  };

  const submitRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error('Add a short title');
      return;
    }
    setSaving(true);
    try {
      await createScheduleRequest({ title: title.trim(), details: details.trim() });
      toast.success('Request sent to management');
      setModal(false);
      setTitle('');
      setDetails('');
      setPrefillSlot(null);
    } catch {
      toast.error('Could not submit');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Section timetable</h1>
          <p className="mt-1 text-slate-600">
            Full class grid (read-only). <strong>Free periods</strong> are open slots you can request to
            use — use the panel or &quot;Request slot&quot; in the grid.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setPrefillSlot(null);
            setTitle('');
            setDetails('');
            setModal(true);
          }}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25"
        >
          <Send className="h-4 w-4" />
          General request
        </button>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        <SectionTimetableGrid
          schedules={schedules}
          variant="faculty"
          onBookFree={openBookModal}
        />

        <aside className="space-y-3 lg:sticky lg:top-4 lg:self-start">
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4 shadow-sm ring-1 ring-emerald-100">
            <div className="flex items-center gap-2 text-emerald-900">
              <CalendarClock className="h-5 w-5 shrink-0" />
              <h2 className="text-sm font-bold">Free periods (book separately)</h2>
            </div>
            <p className="mt-2 text-xs text-emerald-800/90">
              These slots have no class scheduled. Send a request so management can assign a room or
              activity.
            </p>
            <ul className="mt-3 max-h-[min(420px,60vh)] space-y-2 overflow-y-auto pr-1 text-xs">
              {freeSlots.length === 0 ? (
                <li className="rounded-lg bg-white/80 px-2 py-2 text-emerald-800/80">
                  No free slots in the grid (or timetable still loading).
                </li>
              ) : (
                freeSlots.map((s) => (
                  <li
                    key={`${s.dayOfWeek}-${s.startTime}`}
                    className="flex flex-col gap-1 rounded-xl border border-emerald-200/80 bg-white px-3 py-2 shadow-sm"
                  >
                    <span className="font-semibold text-slate-900">{s.dayOfWeek}</span>
                    <span className="text-slate-600">
                      {s.periodLabel} · {formatTime12(s.startTime)}–{formatTime12(s.endTime)}
                    </span>
                    <button
                      type="button"
                      onClick={() => openBookModal(s)}
                      className="mt-1 w-full rounded-lg bg-indigo-600 py-1.5 text-[11px] font-semibold text-white hover:bg-indigo-700"
                    >
                      Request this slot
                    </button>
                  </li>
                ))
              )}
            </ul>
          </div>
        </aside>
      </div>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <form
            onSubmit={submitRequest}
            className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
          >
            <h2 className="text-lg font-bold text-slate-900">Timetable request</h2>
            <p className="mt-1 text-sm text-slate-500">
              {prefillSlot
                ? `Asking to use a free period: ${prefillSlot.dayOfWeek} ${formatTime12(prefillSlot.startTime)}–${formatTime12(prefillSlot.endTime)}.`
                : 'Management is the only role that can edit the master schedule.'}
            </p>
            <label className="mt-4 block text-sm font-medium text-slate-700">
              Title
              <input
                required
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Book Wednesday P3 for extra lab"
              />
            </label>
            <label className="mt-3 block text-sm font-medium text-slate-700">
              Details
              <textarea
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                rows={4}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Course, students, room needs…"
              />
            </label>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700"
                onClick={() => {
                  setModal(false);
                  setPrefillSlot(null);
                }}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
              >
                {saving ? 'Sending…' : 'Submit request'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
