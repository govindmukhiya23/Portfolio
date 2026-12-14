import mongoose from 'mongoose';
import { syncMetaFields, addSyncIndex } from './syncMeta.js';

const experienceSchema = new mongoose.Schema(
  {
    organization: { type: String, required: true, trim: true },
    role: { type: String, required: true, trim: true },
    employmentType: {
      type: String,
      enum: ['External Beta Tester', 'Virtual Internship', 'Internship', 'Freelance', 'Full-Time', 'Part-Time'],
      default: 'Internship'
    },
    startDate: { type: String, required: true },
    endDate: { type: String, default: 'Present' },
    location: { type: String, default: '' },
    workMode: { type: String, enum: ['Remote', 'On-site', 'Hybrid'], default: 'On-site' },
    description: { type: String, default: '' },
    responsibilities: { type: [String], default: [] },
    highlights: { type: [String], default: [] },
    technologies: { type: [String], default: [] },
    certificateUrl: { type: String, default: '' },
    verificationUrl: { type: String, default: '' },
    order: { type: Number, default: 0 },
    ...syncMetaFields
  },
  { timestamps: true }
);

addSyncIndex(experienceSchema);
export const Experience = mongoose.model('Experience', experienceSchema);
