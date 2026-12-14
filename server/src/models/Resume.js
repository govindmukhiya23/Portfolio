import mongoose from 'mongoose';

const resumeSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: [
        'Full-Stack Developer',
        'Backend Developer',
        'Frontend Developer',
        'AI/ML Developer',
        'Software Developer',
        'Software Testing Engineer'
      ],
      default: 'Software Developer'
    },
    version: { type: String, default: 'v1.0' },
    fileUrl: { type: String, required: true },
    fileName: { type: String, required: true },
    fileSize: { type: Number, default: 0 },
    mimeType: { type: String, default: 'application/pdf' },
    isDefault: { type: Boolean, default: false, index: true },
    isPublic: { type: Boolean, default: true, index: true },
    downloadCount: { type: Number, default: 0 },
    summaryForSeo: { type: String, default: '' },
    notes: { type: String, default: '' }
  },
  { timestamps: true }
);

export const Resume = mongoose.model('Resume', resumeSchema);
