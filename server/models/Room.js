import mongoose from 'mongoose';

const roomSchema = new mongoose.Schema({
  roomNumber: { type: String, required: true, trim: true },
  capacity: { type: Number, required: true, min: 1 },
  building: { type: String, required: true, trim: true },
});

roomSchema.index({ building: 1, roomNumber: 1 }, { unique: true });

export const Room = mongoose.model('Room', roomSchema);
