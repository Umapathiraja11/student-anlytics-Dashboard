import mongoose from 'mongoose';

const scheduleSchema = new mongoose.Schema({
  faculty: { type: mongoose.Schema.Types.ObjectId, ref: 'Faculty', required: true },
  room: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  dayOfWeek: { type: String, required: true },
  startTime: { type: String, required: true },
  endTime: { type: String, required: true },
});

export const Schedule = mongoose.model('Schedule', scheduleSchema);
