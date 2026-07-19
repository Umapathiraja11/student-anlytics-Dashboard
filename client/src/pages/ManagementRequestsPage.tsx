import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Check, X, Inbox } from 'lucide-react';
import {
  fetchScheduleRequests,
  updateScheduleRequestStatus,
  type ScheduleRequest,
} from '../api';

export function ManagementRequestsPage() {
  const [list, setList] = useState<ScheduleRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [note, setNote] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);

  const reload = useCallback(async () => {
    try {
      const data = await fetchScheduleRequests();
      setList(data);
    } catch {
      toast.error('Could not load requests');
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    (async () => {
      try {
        const data = await fetchScheduleRequests();
        if (!cancelled) setList(data);
      } catch {
        if (!cancelled) toast.error('Could not load requests');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const act = async (id: string, status: 'approved' | 'rejected') => {
    setBusyId(id);
    try {
      await updateScheduleRequestStatus(id, { status, resolutionNote: note });
      toast.success(status === 'approved' ? 'Marked approved' : 'Marked rejected');
      setNote('');
      await reload();
    } catch {
      toast.error('Update failed');
    } finally {
      setBusyId(null);
    }
  };

  if (loading) {
    return <div className="py-20 text-center text-slate-500">Loading requests…</div>;
  }

  const pending = list.filter((r) => r.status === 'pending');

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Timetable change requests</h1>
        <p className="mt-1 text-slate-600">
          Faculty cannot edit the master timetable. Review and resolve their requests here.
        </p>
      </div>

      <label className="block text-sm font-medium text-slate-700">
        Resolution note (optional, applies to next action)
        <textarea
          className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          rows={2}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Message back to faculty…"
        />
      </label>

      {pending.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white py-16 text-slate-500">
          <Inbox className="mb-3 h-10 w-10 opacity-40" />
          <p>No pending requests</p>
        </div>
      ) : (
        <ul className="space-y-4">
          {pending.map((r) => (
            <li
              key={r._id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm ring-1 ring-slate-100"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase text-indigo-600">Pending</p>
                  <h2 className="text-lg font-bold text-slate-900">{r.title}</h2>
                  <p className="mt-1 text-sm text-slate-600 whitespace-pre-wrap">{r.details}</p>
                  <p className="mt-2 text-xs text-slate-500">
                    From {r.requestedBy?.name ?? 'Faculty'} ·{' '}
                    {r.faculty?.name ?? r.faculty?.department ?? '—'}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={busyId === r._id}
                    onClick={() => act(r._id, 'approved')}
                    className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-emerald-700 disabled:opacity-50"
                  >
                    <Check className="h-4 w-4" /> Approve
                  </button>
                  <button
                    type="button"
                    disabled={busyId === r._id}
                    onClick={() => act(r._id, 'rejected')}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50"
                  >
                    <X className="h-4 w-4" /> Reject
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {list.some((r) => r.status !== 'pending') && (
        <div>
          <h3 className="mb-2 text-sm font-semibold text-slate-800">History</h3>
          <ul className="space-y-2 text-sm text-slate-600">
            {list
              .filter((r) => r.status !== 'pending')
              .map((r) => (
                <li key={r._id} className="rounded-lg bg-slate-100/80 px-3 py-2">
                  <span className="font-medium text-slate-800">{r.title}</span> —{' '}
                  <span className="uppercase">{r.status}</span>
                  {r.resolutionNote ? ` · ${r.resolutionNote}` : ''}
                </li>
              ))}
          </ul>
        </div>
      )}
    </div>
  );
}
