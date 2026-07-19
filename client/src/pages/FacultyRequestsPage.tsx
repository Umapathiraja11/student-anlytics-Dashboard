import { useEffect, useState } from 'react';
import { fetchScheduleRequests, type ScheduleRequest } from '../api';

const statusStyle: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-900 ring-amber-200',
  approved: 'bg-emerald-100 text-emerald-900 ring-emerald-200',
  rejected: 'bg-rose-100 text-rose-900 ring-rose-200',
};

export function FacultyRequestsPage() {
  const [list, setList] = useState<ScheduleRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await fetchScheduleRequests();
        if (!cancelled) setList(data);
      } catch {
        /* ignore */
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return <div className="py-20 text-center text-slate-500">Loading…</div>;
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Your requests</h1>
        <p className="mt-1 text-slate-600">
          Track what you&apos;ve asked management to change on the timetable.
        </p>
      </div>
      <ul className="space-y-3">
        {list.map((r) => (
          <li
            key={r._id}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm ring-1 ring-slate-50"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-bold text-slate-900">{r.title}</h2>
              <span
                className={`rounded-full px-3 py-0.5 text-xs font-bold uppercase tracking-wide ring-1 ${statusStyle[r.status] ?? 'bg-slate-100 text-slate-800'}`}
              >
                {r.status}
              </span>
            </div>
            <p className="mt-2 whitespace-pre-wrap text-sm text-slate-600">{r.details}</p>
            {r.resolutionNote ? (
              <p className="mt-3 rounded-lg bg-indigo-50 px-3 py-2 text-sm text-indigo-900">
                <span className="font-semibold">Management: </span>
                {r.resolutionNote}
              </p>
            ) : null}
            <p className="mt-2 text-xs text-slate-400">
              {new Date(r.createdAt).toLocaleString()}
            </p>
          </li>
        ))}
      </ul>
      {list.length === 0 && (
        <p className="text-center text-slate-500">No requests yet. Open Timetable to create one.</p>
      )}
    </div>
  );
}
