import mongoose from 'mongoose';

const scheduleChangeRequestSchema = new mongoose.Schema(
  {
    requestedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    faculty: { type: mongoose.Schema.Types.ObjectId, ref: 'Faculty', required: true },
    title: { type: String, required: true, trim: true },
    details: { type: String, default: '' },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
    resolutionNote: { type: String, default: '' },
  },
  { timestamps: true }
);

export const ScheduleChangeRequest = mongoose.model(
  'ScheduleChangeRequest',
  scheduleChangeRequestSchema
);
