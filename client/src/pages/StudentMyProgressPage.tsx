import { useEffect, useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { fetchStudentProgress } from '../api';

export function StudentMyProgressPage() {
  const [rows, setRows] = useState<Awaited<ReturnType<typeof fetchStudentProgress>>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await fetchStudentProgress();
        if (!cancelled) setRows(data);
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

  const { chartData, metrics } = useMemo(() => {
    const mets = [...new Set(rows.map((r) => r.metricLabel))];
    const dayKeys = [...new Set(rows.map((r) => r.recordedAt.slice(0, 10)))].sort();
    const data = dayKeys.map((day) => {
      const point: Record<string, string | number | undefined> = {
        date: new Date(day + 'T12:00:00').toLocaleDateString(undefined, {
          month: 'short',
          day: 'numeric',
        }),
      };
      for (const met of mets) {
        const hit = rows.find((r) => r.recordedAt.startsWith(day) && r.metricLabel === met);
        if (hit) point[met] = hit.score;
      }
      return point;
    });
    return { chartData: data, metrics: mets };
  }, [rows]);

  const colors = ['#6366f1', '#a855f7', '#06b6d4', '#f97316'];

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div className="rounded-3xl border border-slate-200 bg-gradient-to-br from-white to-indigo-50/50 p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">My progress</h1>
        <p className="mt-1 text-slate-600">
          Faculty log scores here — your trajectory updates as new grades are recorded.
        </p>
      </div>
      <div className="h-80 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        {loading ? (
          <p className="py-24 text-center text-slate-500">Loading…</p>
        ) : rows.length === 0 ? (
          <p className="py-24 text-center text-slate-500">No progress entries yet.</p>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                {metrics.map((m, i) => (
                  <linearGradient key={m} id={`sg-${i}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={colors[i % colors.length]} stopOpacity={0.35} />
                    <stop offset="100%" stopColor={colors[i % colors.length]} stopOpacity={0} />
                  </linearGradient>
                ))}
              </defs>
              <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend />
              {metrics.map((m, i) => (
                <Area
                  key={m}
                  type="monotone"
                  dataKey={m}
                  stroke={colors[i % colors.length]}
                  fill={`url(#sg-${i})`}
                  strokeWidth={2}
                  connectNulls
                />
              ))}
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
