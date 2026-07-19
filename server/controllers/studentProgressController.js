import mongoose from 'mongoose';
import { StudentProgress } from '../models/StudentProgress.js';

export async function createProgress(req, res, next) {
  try {
    if (req.user.role === 'faculty') {
      if (!req.user.facultyId) {
        return res.status(403).json({ message: 'Faculty profile not linked' });
      }
    } else if (req.user.role !== 'management') {
      return res.status(403).json({ message: 'Not allowed' });
    }

    const { studentEmail, studentName, courseName, metricLabel, score, recordedAt } = req.body;
    if (!studentEmail?.trim() || !metricLabel?.trim() || score === undefined) {
      return res.status(400).json({ message: 'studentEmail, metricLabel, and score are required' });
    }
    const num = Number(score);
    if (Number.isNaN(num) || num < 0 || num > 100) {
      return res.status(400).json({ message: 'score must be 0–100' });
    }

    const facultyField =
      req.user.role === 'management' && req.body.faculty
        ? req.body.faculty
        : req.user.facultyId;

    if (!facultyField) {
      return res.status(400).json({ message: 'faculty is required for management entries' });
    }

    const doc = await StudentProgress.create({
      faculty: facultyField,
      studentEmail: String(studentEmail).toLowerCase().trim(),
      studentName: studentName?.trim() ?? '',
      courseName: courseName?.trim() ?? '',
      metricLabel: metricLabel.trim(),
      score: num,
      recordedAt: recordedAt ? new Date(recordedAt) : new Date(),
    });
    const populated = await StudentProgress.findById(doc._id).populate('faculty');
    res.status(201).json(populated);
  } catch (e) {
    next(e);
  }
}

export async function listProgress(req, res, next) {
  try {
    const filter = {};
    if (req.user.role === 'student') {
      filter.studentEmail = req.user.email.toLowerCase();
    } else if (req.user.role === 'faculty' && req.user.facultyId) {
      filter.faculty = new mongoose.Types.ObjectId(req.user.facultyId);
    } else if (req.user.role !== 'management') {
      return res.status(403).json({ message: 'Not allowed' });
    }

    const { studentEmail } = req.query;
    if (req.user.role === 'management' && studentEmail) {
      filter.studentEmail = String(studentEmail).toLowerCase();
    }

    const list = await StudentProgress.find(filter)
      .populate('faculty')
      .sort({ recordedAt: 1 });
    res.json(list);
  } catch (e) {
    next(e);
  }
}
