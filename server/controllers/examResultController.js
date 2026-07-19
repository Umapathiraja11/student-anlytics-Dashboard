import { ExamResult } from '../models/ExamResult.js';

/**
 * Get exam results with optional filters
 * Query params: courseCode, examType, section, hallTicketNo, meritCategory, below75
 */
export async function getExamResults(req, res) {
  try {
    const { courseCode, examType, section, hallTicketNo, meritCategory, below75 } = req.query;

    let query = {};

    if (courseCode) query.courseCode = courseCode;
    if (examType) query.examType = examType;
    if (section) query.section = section;
    if (hallTicketNo) query.hallTicketNo = { $regex: hallTicketNo, $options: 'i' };
    if (meritCategory) query.meritCategory = meritCategory;

    // Filter for students below 75% (excluding Absent)
    if (below75 === 'true') {
      query.percentage = { $lt: 75, $gt: 0 };
    }

    const results = await ExamResult.find(query).sort({ percentage: -1, hallTicketNo: 1 });

    res.json(results);
  } catch (error) {
    console.error('Error fetching exam results:', error);
    res.status(500).json({ error: 'Failed to fetch exam results' });
  }
}

/**
 * Get exam analytics
 */
export async function getExamAnalytics(req, res) {
  try {
    const { courseCode, examType, section } = req.query;

    let query = {};
    if (courseCode) query.courseCode = courseCode;
    if (examType) query.examType = examType;
    if (section) query.section = section;

    const results = await ExamResult.find(query);

    // Calculate statistics
    const passCount = results.filter((r) => r.percentage >= 40 && r.percentage > 0).length;
    const failCount = results.filter((r) => r.percentage < 40 && r.percentage > 0).length;
    const absentCount = results.filter((r) => r.percentage === 0 && r.meritCategory === 'Absent').length;
    const below75Count = results.filter((r) => r.percentage < 75 && r.percentage > 0).length;

    const scores = results.filter((r) => r.percentage > 0).map((r) => r.percentage);
    const average = scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;
    const highest = scores.length > 0 ? Math.max(...scores) : 0;
    const lowest = scores.length > 0 ? Math.min(...scores) : 0;

    const meritDistribution = {
      Excellent: results.filter((r) => r.meritCategory === 'Excellent').length,
      Good: results.filter((r) => r.meritCategory === 'Good').length,
      Average: results.filter((r) => r.meritCategory === 'Average').length,
      'Below Average': results.filter((r) => r.meritCategory === 'Below Average').length,
      Fail: results.filter((r) => r.meritCategory === 'Fail').length,
      Absent: absentCount,
    };

    // CO-wise analysis
    const coAnalysis = {};
    for (const result of results) {
      for (const q of result.questions) {
        if (!coAnalysis[q.co]) {
          coAnalysis[q.co] = { total: 0, obtained: 0, count: 0 };
        }
        coAnalysis[q.co].total += q.maxMarks;
        coAnalysis[q.co].obtained += q.marksObtained || 0;
        coAnalysis[q.co].count++;
      }
    }

    // Convert to percentage
    for (const co of Object.keys(coAnalysis)) {
      const pct = (coAnalysis[co].obtained / coAnalysis[co].total) * 100;
      coAnalysis[co].percentage = isNaN(pct) ? 0 : pct.toFixed(2);
    }

    res.json({
      totalStudents: results.length,
      passCount,
      failCount,
      absentCount,
      below75Count,
      average: average.toFixed(2),
      highest,
      lowest,
      meritDistribution,
      coAnalysis,
      distribution: {
        labels: ['0-20', '20-40', '40-60', '60-80', '80-100'],
        data: [
          results.filter((r) => r.percentage > 0 && r.percentage <= 20).length,
          results.filter((r) => r.percentage > 20 && r.percentage <= 40).length,
          results.filter((r) => r.percentage > 40 && r.percentage <= 60).length,
          results.filter((r) => r.percentage > 60 && r.percentage <= 80).length,
          results.filter((r) => r.percentage > 80 && r.percentage <= 100).length,
        ],
      },
    });
  } catch (error) {
    console.error('Error fetching exam analytics:', error);
    res.status(500).json({ error: 'Failed to fetch analytics' });
  }
}

/**
 * Get student progress tracking
 */
export async function getStudentExamProgress(req, res) {
  try {
    const { hallTicketNo } = req.query;

    if (!hallTicketNo) {
      return res.status(400).json({ error: 'hallTicketNo is required' });
    }

    const results = await ExamResult.find({ hallTicketNo }).sort({ examDate: 1 });

    if (!results.length) {
      return res.status(404).json({ error: 'No exam results found' });
    }

    res.json({
      hallTicketNo,
      exams: results,
      totalExams: results.length,
      trend: results.map((r) => ({
        examType: r.examType,
        score: r.totalMarks,
        percentage: r.percentage,
        date: r.examDate,
      })),
    });
  } catch (error) {
    console.error('Error fetching student exam progress:', error);
    res.status(500).json({ error: 'Failed to fetch student progress' });
  }
}

/**
 * Create/update exam result
 */
export async function createExamResult(req, res) {
  try {
    const {
      hallTicketNo,
      courseCode,
      courseName,
      examType,
      section,
      year,
      semester,
      questions,
      totalMarks,
      partAMarks,
      partBMarks,
    } = req.body;

    if (!hallTicketNo || !courseCode || !examType) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const percentage = (totalMarks / 100) * 100;

    function getMeritCategory(pct) {
      if (pct >= 85) return 'Excellent';
      if (pct >= 75) return 'Good';
      if (pct >= 60) return 'Average';
      if (pct >= 40) return 'Below Average';
      if (pct > 0) return 'Fail';
      return 'Absent';
    }

    const result = await ExamResult.findOneAndUpdate(
      { hallTicketNo, courseCode, examType },
      {
        courseName,
        section,
        year,
        semester,
        questions,
        totalMarks,
        partAMarks,
        partBMarks,
        percentage,
        meritCategory: getMeritCategory(percentage),
      },
      { upsert: true, new: true }
    );

    res.json(result);
  } catch (error) {
    console.error('Error creating exam result:', error);
    res.status(500).json({ error: 'Failed to create exam result' });
  }
}

/**
 * Delete exam result
 */
export async function deleteExamResult(req, res) {
  try {
    const { id } = req.params;

    const result = await ExamResult.findByIdAndDelete(id);

    if (!result) {
      return res.status(404).json({ error: 'Exam result not found' });
    }

    res.json({ message: 'Exam result deleted' });
  } catch (error) {
    console.error('Error deleting exam result:', error);
    res.status(500).json({ error: 'Failed to delete exam result' });
  }
}
