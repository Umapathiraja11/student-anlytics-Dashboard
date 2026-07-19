import mongoose from 'mongoose';

const availableSlotSchema = new mongoose.Schema(
  {
    dayOfWeek: { type: String, required: true },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
  },
  { _id: false }
);

const facultySchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  employeeId: { type: String, required: true, unique: true, trim: true },
  department: { type: String, required: true, trim: true },
  expertise: [{ type: String, trim: true }],
  availableSlots: [availableSlotSchema],
});

export const Faculty = mongoose.model('Faculty', facultySchema);
