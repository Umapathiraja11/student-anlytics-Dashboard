import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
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
import { createStudentProgress, fetchStudentProgress, type ProgressEntry } from '../api';

export function FacultyProgressPage() {
  const [rows, setRows] = useState<ProgressEntry[]>([]);
  const [studentEmail, setStudentEmail] = useState('');
  const [studentName, setStudentName] = useState('');
  const [courseName, setCourseName] = useState('');
  const [metricLabel, setMetricLabel] = useState('Quiz');
  const [score, setScore] = useState(75);
  const [filterEmail, setFilterEmail] = useState('');
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    try {
      const data = await fetchStudentProgress(
        filterEmail.trim() ? { studentEmail: filterEmail.trim() } : undefined
      );
      setRows(data);
    } catch {
      toast.error('Could not load progress');
    }
  }, [filterEmail]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    (async () => {
      try {
        const data = await fetchStudentProgress(
          filterEmail.trim() ? { studentEmail: filterEmail.trim() } : undefined
        );
        if (!cancelled) setRows(data);
      } catch {
        if (!cancelled) toast.error('Could not load progress');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [filterEmail]);

  const { chartData, metricKeys } = useMemo(() => {
    const seriesKeys = [
      ...new Set(rows.map((r) => `${r.studentEmail.split('@')[0]} · ${r.metricLabel}`)),
    ];
    const dayKeys = [...new Set(rows.map((r) => r.recordedAt.slice(0, 10)))].sort();
    const data = dayKeys.map((day) => {
      const point: Record<string, string | number | undefined> = {
        date: new Date(day + 'T12:00:00').toLocaleDateString(undefined, {
          month: 'short',
          day: 'numeric',
        }),
      };
      for (const r of rows) {
        if (!r.recordedAt.startsWith(day)) continue;
        const k = `${r.studentEmail.split('@')[0]} · ${r.metricLabel}`;
        point[k] = r.score;
      }
      return point;
    });
    return { chartData: data, metricKeys: seriesKeys };
  }, [rows]);

  const colors = ['#6366f1', '#a855f7', '#06b6d4', '#f97316', '#10b981', '#ec4899'];

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentEmail.trim()) {
      toast.error('Student email required');
      return;
    }
    try {
      await createStudentProgress({
        studentEmail: studentEmail.trim(),
        studentName: studentName.trim(),
        courseName: courseName.trim(),
        metricLabel: metricLabel.trim(),
        score,
      });
      toast.success('Progress recorded');
      setStudentName('');
      setCourseName('');
      await reload();
    } catch {
      toast.error('Save failed');
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-10">
      <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 p-[1px] shadow-xl">
        <div className="rounded-[23px] bg-white p-8">
          <h1 className="text-2xl font-bold text-slate-900">Student progress</h1>
          <p className="mt-1 text-slate-600">
            Log scores over time — charts update automatically for a polished review with students
            and leadership.
          </p>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <form
          onSubmit={submit}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <h2 className="text-lg font-bold text-slate-900">Add data point</h2>
          <label className="block text-sm font-medium text-slate-700">
            Student email
            <input
              required
              type="email"
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              value={studentEmail}
              onChange={(e) => setStudentEmail(e.target.value)}
            />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Student name (optional)
            <input
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
            />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Course (optional)
            <input
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              value={courseName}
              onChange={(e) => setCourseName(e.target.value)}
            />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Metric
            <input
              required
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              value={metricLabel}
              onChange={(e) => setMetricLabel(e.target.value)}
              placeholder="Quiz, Lab, Attendance…"
            />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Score (0–100)
            <input
              required
              type="number"
              min={0}
              max={100}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              value={score}
              onChange={(e) => setScore(Number(e.target.value))}
            />
          </label>
          <button
            type="submit"
            className="w-full rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 py-3 text-sm font-bold text-white shadow-lg"
          >
            Save &amp; refresh chart
          </button>
        </form>

        <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-6 shadow-inner">
          <h2 className="text-lg font-bold text-slate-900">Filter chart</h2>
          <label className="mt-3 block text-sm text-slate-600">
            Student email contains
            <input
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
              value={filterEmail}
              onChange={(e) => setFilterEmail(e.target.value)}
              placeholder="Leave empty for all your students"
            />
          </label>
          <button
            type="button"
            onClick={() => reload()}
            className="mt-3 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white"
          >
            Apply filter
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900">Growth curves</h2>
        <p className="text-sm text-slate-500">Multi-series area chart — one line per metric cohort.</p>
        <div className="mt-6 h-80 w-full min-w-0">
          {loading ? (
            <p className="py-16 text-center text-slate-500">Loading…</p>
          ) : chartData.length === 0 ? (
            <p className="py-16 text-center text-slate-500">Add scores to see the graph.</p>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  {metricKeys.map((k, i) => (
                    <linearGradient key={k} id={`g-${i}`} x1="0" y1="0" x2="0" y2="1">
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
                {metricKeys.map((k, i) => (
                  <Area
                    key={k}
                    type="monotone"
                    dataKey={k}
                    stroke={colors[i % colors.length]}
                    fill={`url(#g-${i})`}
                    strokeWidth={2}
                  />
                ))}
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
