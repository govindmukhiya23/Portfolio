import mongoose from 'mongoose';
import { syncMetaFields, addSyncIndex } from './syncMeta.js';

const skillSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: {
      type: String,
      required: true,
      enum: [
        'Programming Languages',
        'Frontend Development',
        'Backend Development',
        'Databases',
        'AI & Machine Learning',
        'Mobile Development',
        'Software Testing',
        'Developer Tools',
        'Soft Skills'
      ],
      index: true
    },
    evidenceLevel: {
      type: String,
      enum: ['Project Experience', 'Familiar', 'Currently Learning'],
      default: 'Project Experience'
    },
    iconKey: { type: String, default: '' },
    relatedProjects: { type: [String], default: [] },
    description: { type: String, default: '' },
    order: { type: Number, default: 0 },
    featured: { type: Boolean, default: false },
    ...syncMetaFields
  },
  { timestamps: true }
);

addSyncIndex(skillSchema);
export const Skill = mongoose.model('Skill', skillSchema);
