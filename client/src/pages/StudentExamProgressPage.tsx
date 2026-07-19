import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAuth } from '../contexts/AuthContext';
import { fetchStudentProgress, type ProgressEntry } from '../api';

export function StudentExamProgressPage() {
  const { user } = useAuth();
  const [progress, setProgress] = useState<ProgressEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      if (!user?.email) return;

      try {
        setLoading(true);

        // Load student regular progress
        const progressData = await fetchStudentProgress({ studentEmail: user.email });
        setProgress(progressData);

        toast.success('Progress loaded');
      } catch (error) {
        toast.error('Failed to load progress');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [user]);

  const chartData = useMemo(() => {
    return progress
      .filter((p) => p.recordedAt)
      .sort((a, b) => new Date(a.recordedAt).getTime() - new Date(b.recordedAt).getTime())
      .map((p) => ({
        date: new Date(p.recordedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
        [p.metricLabel]: p.score,
      }))
      .reduce((acc, curr) => {
        const existing = acc.find((a) => a.date === curr.date);
        if (existing) {
          return acc.map((a) => (a.date === curr.date ? { ...a, ...curr } : a));
        }
        return [...acc, curr];
      }, [] as Record<string, string | number>[]);
  }, [progress]);

  const metricKeys = useMemo(() => [...new Set(progress.map((p) => p.metricLabel))], [progress]);

  const colors = ['#6366f1', '#a855f7', '#06b6d4', '#f97316', '#10b981', '#ec4899'];

  if (loading) {
    return <div className="p-6">Loading your progress...</div>;
  }

  return (
    <div className="flex flex-col gap-6 p-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">My Academic Progress</h1>
        <p className="text-gray-600">{user?.name} ({user?.email})</p>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
          <div className="text-sm text-blue-600 font-semibold">Total Assessments</div>
          <div className="text-2xl font-bold text-blue-900">{progress.length}</div>
        </div>
        <div className="bg-green-50 p-4 rounded-lg border border-green-200">
          <div className="text-sm text-green-600 font-semibold">Average Score</div>
          <div className="text-2xl font-bold text-green-900">
            {progress.length > 0 ? (progress.reduce((sum, p) => sum + p.score, 0) / progress.length).toFixed(1) : 0}
          </div>
        </div>
        <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
          <div className="text-sm text-purple-600 font-semibold">Best Score</div>
          <div className="text-2xl font-bold text-purple-900">
            {progress.length > 0 ? Math.max(...progress.map((p) => p.score)) : 0}
          </div>
        </div>
      </div>

      {/* Progress Chart */}
      {chartData.length > 0 && (
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <h2 className="text-lg font-semibold mb-4">Progress Over Time</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis domain={[0, 100]} />
              <Tooltip />
              {metricKeys.map((key, idx) => (
                <Line key={key} type="monotone" dataKey={key} stroke={colors[idx % colors.length]} strokeWidth={2} />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Scores by Assessment Type */}
      {metricKeys.length > 0 && (
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <h2 className="text-lg font-semibold mb-4">Scores by Assessment Type</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart
              data={metricKeys.map((key) => ({
                type: key,
                scores: progress.filter((p) => p.metricLabel === key).map((p) => p.score),
                avg: progress
                  .filter((p) => p.metricLabel === key)
                  .reduce((sum, p) => sum + p.score, 0) / progress.filter((p) => p.metricLabel === key).length,
              }))}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="type" />
              <YAxis domain={[0, 100]} />
              <Tooltip />
              <Bar dataKey="avg" fill="#3b82f6" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Detailed Progress Table */}
      <div className="bg-white p-4 rounded-lg border border-gray-200">
        <h2 className="text-lg font-semibold mb-4">Detailed Progress History</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-gray-100 border-b border-gray-300">
                <th className="p-2 text-left font-semibold">Course</th>
                <th className="p-2 text-left font-semibold">Assessment</th>
                <th className="p-2 text-center font-semibold">Score</th>
                <th className="p-2 text-center font-semibold">Date</th>
              </tr>
            </thead>
            <tbody>
              {progress
                .sort((a, b) => new Date(b.recordedAt).getTime() - new Date(a.recordedAt).getTime())
                .map((p) => (
                  <tr key={p._id} className="border-b border-gray-200 hover:bg-gray-50">
                    <td className="p-2">{p.courseName || 'General'}</td>
                    <td className="p-2">{p.metricLabel}</td>
                    <td className="p-2 text-center font-semibold text-lg">{p.score}</td>
                    <td className="p-2 text-center text-gray-600">
                      {new Date(p.recordedAt).toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      {progress.length === 0 && (
        <div className="bg-blue-50 p-6 rounded-lg border border-blue-200 text-center">
          <p className="text-gray-700">No progress data available yet. Check back later!</p>
        </div>
      )}
    </div>
  );
}
