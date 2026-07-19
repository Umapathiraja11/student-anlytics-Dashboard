import mongoose from 'mongoose';

const videoResourceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    category: { type: String, required: true, trim: true },
    videoUrl: { type: String, required: true },
    thumbnailUrl: { type: String, default: '' },
    durationLabel: { type: String, default: '' },
  },
  { timestamps: true }
);

videoResourceSchema.index({ category: 1 });

export const VideoResource = mongoose.model('VideoResource', videoResourceSchema);
