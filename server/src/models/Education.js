import mongoose from 'mongoose';
import { syncMetaFields, addSyncIndex } from './syncMeta.js';

const educationSchema = new mongoose.Schema(
  {
    level: { type: String, required: true, trim: true },
    institution: { type: String, required: true, trim: true },
    degree: { type: String, required: true, trim: true },
    fieldOfStudy: { type: String, default: '' },
    startYear: { type: String, default: '' },
    endYear: { type: String, default: '' },
    duration: { type: String, default: '' },
    cgpa: { type: String, default: '' },
    location: { type: String, default: '' },
    logoUrl: { type: String, default: '' },
    coursework: { type: [String], default: [] },
    achievements: { type: [String], default: [] },
    certificateUrl: { type: String, default: '' },
    order: { type: Number, default: 0 },
    ...syncMetaFields
  },
  { timestamps: true }
);

addSyncIndex(educationSchema);
export const Education = mongoose.model('Education', educationSchema);
