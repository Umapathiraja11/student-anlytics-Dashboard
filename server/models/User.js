import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    name: { type: String, required: true, trim: true },
    role: {
      type: String,
      enum: ['management', 'faculty', 'student'],
      required: true,
    },
    facultyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Faculty', default: null },
  },
  { timestamps: true }
);

export const User = mongoose.model('User', userSchema);
