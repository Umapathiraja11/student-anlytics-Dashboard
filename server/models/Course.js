import mongoose from 'mongoose';

const courseSchema = new mongoose.Schema({
  courseName: { type: String, required: true, trim: true },
  courseCode: { type: String, required: true, unique: true, trim: true },
  yearSemester: { type: String, required: true, trim: true },
  studentCount: { type: Number, required: true, min: 0 },
});

export const Course = mongoose.model('Course', courseSchema);
