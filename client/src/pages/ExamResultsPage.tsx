import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { fetchExamResults, fetchExamAnalytics, type ExamResult, type ExamAnalytics } from '../api';

export function ExamResultsPage() {
  const [examResults, setExamResults] = useState<ExamResult[]>([]);
  const [analytics, setAnalytics] = useState<ExamAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [showBelowOnly, setShowBelowOnly] = useState(false);
  const [selectedMerit, setSelectedMerit] = useState<string | null>(null);
  
  const MERIT_COLORS = {
    'Excellent': '#10b981',
    'Good': '#3b82f6',
    'Average': '#f59e0b',
    'Below Average': '#ef4444',
    'Fail': '#dc2626',
    'Absent': '#9ca3af',
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const results = await fetchExamResults({
          courseCode: 'P&S',
          examType: 'MID-I',
          section: 'CSE-5',
          below75: showBelowOnly,
        });
        setExamResults(results);

        const analyticsData = await fetchExamAnalytics('MID-I', {
          courseCode: 'P&S',
          section: 'CSE-5',
        });
        setAnalytics(analyticsData);
      } catch (error) {
        toast.error('Failed to load exam results');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [showBelowOnly]);

  const filteredResults = useMemo(() => {
    let filtered = examResults;
    if (selectedMerit) {
      filtered = filtered.filter((r) => r.meritCategory === selectedMerit);
    }
    return filtered;
  }, [examResults, selectedMerit]);

  const meritBarsData = analytics
    ? Object.entries(analytics.meritDistribution).map(([category, count]) => ({
        category,
        count,
        color: MERIT_COLORS[category as keyof typeof MERIT_COLORS],
      }))
    : [];

  const scoreDistribution = analytics?.distribution || { labels: [], data: [] };
  const scoreData = scoreDistribution.labels.map((label, idx) => ({
    range: label,
    count: scoreDistribution.data[idx],
  }));

  if (loading) {
    return <div className="p-6">Loading exam results...</div>;
  }

  return (
    <div className="flex flex-col gap-6 p-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Probability & Statistics MID-I Results</h1>
        <p className="text-gray-600">CSE Section 5 - B.Tech II Year, II Semester</p>
      </div>

      {/* Summary Cards */}
      {analytics && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
            <div className="text-sm text-blue-600 font-semibold">Total Students</div>
            <div className="text-2xl font-bold text-blue-900">{analytics.totalStudents}</div>
          </div>
          <div className="bg-green-50 p-4 rounded-lg border border-green-200">
            <div className="text-sm text-green-600 font-semibold">Average Score</div>
            <div className="text-2xl font-bold text-green-900">{(parseFloat(analytics.average as any)).toFixed(1)}%</div>
          </div>
          <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
            <div className="text-sm text-purple-600 font-semibold">Highest Score</div>
            <div className="text-2xl font-bold text-purple-900">{analytics.highest}</div>
          </div>
          <div className="bg-red-50 p-4 rounded-lg border border-red-200">
            <div className="text-sm text-red-600 font-semibold">Below 75%</div>
            <div className="text-2xl font-bold text-red-900">{analytics.below75Count}</div>
          </div>
        </div>
      )}

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Merit Distribution */}
        {meritBarsData.length > 0 && (
          <div className="bg-white p-4 rounded-lg border border-gray-200">
            <h2 className="text-lg font-semibold mb-4">Merit Category Distribution</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={meritBarsData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="category" angle={-45} textAnchor="end" height={100} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Score Distribution */}
        {scoreData.length > 0 && (
          <div className="bg-white p-4 rounded-lg border border-gray-200">
            <h2 className="text-lg font-semibold mb-4">Score Distribution</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={scoreData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="range" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#10b981" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Pass/Fail Pie */}
        {analytics && (
          <div className="bg-white p-4 rounded-lg border border-gray-200">
            <h2 className="text-lg font-semibold mb-4">Pass/Fail Analysis</h2>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={[
                    { name: 'Pass (≥40%)', value: analytics.passCount },
                    { name: 'Fail (<40%)', value: analytics.failCount },
                    { name: 'Absent', value: analytics.absentCount },
                  ]}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  <Cell fill="#10b981" />
                  <Cell fill="#ef4444" />
                  <Cell fill="#9ca3af" />
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* CO-wise Analysis */}
        {analytics && Object.keys(analytics.coAnalysis).length > 0 && (
          <div className="bg-white p-4 rounded-lg border border-gray-200">
            <h2 className="text-lg font-semibold mb-4">Course Outcomes Analysis</h2>
            <div className="space-y-2">
              {Object.entries(analytics.coAnalysis).map(([co, data]) => (
                <div key={co} className="flex items-center gap-3">
                  <div className="w-16 font-semibold text-sm">{co}</div>
                  <div className="flex-1 bg-gray-200 rounded-full h-6 relative">
                    <div
                      className="bg-blue-500 h-6 rounded-full flex items-center justify-center text-white text-sm font-semibold"
                      style={{ width: `${data.percentage}%` }}
                    >
                      {typeof data.percentage === 'string' ? data.percentage : '0'}%
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Filter & Results Table */}
      <div className="bg-white p-4 rounded-lg border border-gray-200">
        <div className="flex flex-wrap gap-4 mb-4">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={showBelowOnly}
              onChange={(e) => setShowBelowOnly(e.target.checked)}
              className="w-4 h-4"
            />
            <span className="text-sm">Show Below 75% Only</span>
          </label>

          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => setSelectedMerit(null)}
              className={`px-3 py-1 rounded text-sm ${
                selectedMerit === null ? 'bg-gray-800 text-white' : 'bg-gray-200 text-gray-800'
              }`}
            >
              All
            </button>
            {['Excellent', 'Good', 'Average', 'Below Average', 'Fail', 'Absent'].map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedMerit(cat)}
                className={`px-3 py-1 rounded text-sm ${
                  selectedMerit === cat ? 'bg-gray-800 text-white' : 'bg-gray-200'
                }`}
                style={
                  selectedMerit === cat
                    ? {
                        backgroundColor: MERIT_COLORS[cat as keyof typeof MERIT_COLORS],
                        color: 'white',
                      }
                    : {}
                }
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <h2 className="text-lg font-semibold mb-4">
          Results ({filteredResults.length} of {examResults.length})
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-gray-100 border-b border-gray-300">
                <th className="p-2 text-left font-semibold">Hall Ticket</th>
                <th className="p-2 text-center font-semibold">Part A</th>
                <th className="p-2 text-center font-semibold">Part B</th>
                <th className="p-2 text-center font-semibold">Total</th>
                <th className="p-2 text-center font-semibold">%</th>
                <th className="p-2 text-center font-semibold">Merit</th>
              </tr>
            </thead>
            <tbody>
              {filteredResults.map((result) => (
                <tr
                  key={result._id}
                  className="border-b border-gray-200 hover:bg-gray-50"
                  style={{
                    backgroundColor: result.meritCategory === 'Absent' ? '#f3f4f6' : 'transparent',
                  }}
                >
                  <td className="p-2 font-mono text-xs">{result.hallTicketNo}</td>
                  <td className="p-2 text-center">{result.partAMarks}</td>
                  <td className="p-2 text-center">{result.partBMarks}</td>
                  <td className="p-2 text-center font-semibold">{result.totalMarks}</td>
                  <td className="p-2 text-center font-semibold">{result.percentage.toFixed(1)}%</td>
                  <td className="p-2 text-center">
                    <span
                      className="px-2 py-1 rounded text-xs font-semibold text-white"
                      style={{
                        backgroundColor:
                          MERIT_COLORS[result.meritCategory as keyof typeof MERIT_COLORS],
                      }}
                    >
                      {result.meritCategory}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
