import mongoose from 'mongoose';

const examResultSchema = new mongoose.Schema(
  {
    hallTicketNo: { type: String, required: true, unique: true, trim: true },
    studentName: { type: String, default: '', trim: true },
    studentEmail: { type: String, lowercase: true, trim: true },
    courseCode: { type: String, required: true, trim: true }, // e.g., "PS" for Probability & Statistics
    courseName: { type: String, required: true, trim: true },
    examType: { type: String, required: true, trim: true }, // e.g., "MID-I"
    section: { type: String, required: true, trim: true }, // e.g., "CSE-5"
    year: { type: Number, required: true }, // B.Tech year
    semester: { type: Number, required: true }, // Semester number
    
    // CO and Taxonomy mapping
    questions: {
      type: [
        {
          questionId: String,
          co: String, // CO1, CO2, CO3
          taxonomyLevel: String, // Remember, Understand, Apply
          maxMarks: Number,
          marksObtained: Number,
        },
      ],
      default: [],
    },

    // Summary scores
    totalMarks: { type: Number, required: true, default: 0 },
    partAMarks: { type: Number, default: 0 },
    partBMarks: { type: Number, default: 0 },
    percentage: { type: Number, default: 0 },
    
    // Performance categorization
    meritCategory: {
      type: String,
      enum: ['Excellent', 'Good', 'Average', 'Below Average', 'Fail', 'Absent'],
      default: 'Average',
    },
    
    examDate: { type: Date, default: Date.now },
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// Index for efficient queries
examResultSchema.index({ courseCode: 1, examType: 1, section: 1 });
examResultSchema.index({ hallTicketNo: 1 });
examResultSchema.index({ studentEmail: 1 });
examResultSchema.index({ percentage: 1 });
examResultSchema.index({ meritCategory: 1 });

export const ExamResult = mongoose.model('ExamResult', examResultSchema);
