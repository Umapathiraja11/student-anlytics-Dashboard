import mongoose from 'mongoose';

const studentProgressSchema = new mongoose.Schema(
  {
    faculty: { type: mongoose.Schema.Types.ObjectId, ref: 'Faculty', required: true },
    studentEmail: { type: String, required: true, lowercase: true, trim: true },
    studentName: { type: String, default: '', trim: true },
    courseName: { type: String, default: '', trim: true },
    metricLabel: { type: String, required: true, trim: true },
    score: { type: Number, required: true, min: 0, max: 100 },
    recordedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

studentProgressSchema.index({ faculty: 1, studentEmail: 1, recordedAt: -1 });

export const StudentProgress = mongoose.model('StudentProgress', studentProgressSchema);
