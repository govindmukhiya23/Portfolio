import mongoose from 'mongoose';
import { syncMetaFields, addSyncIndex } from './syncMeta.js';

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    tagline: { type: String, default: '' },
    category: {
      type: String,
      default: 'Full-Stack',
      enum: ['Full-Stack', 'AI & ML', 'Mobile', 'Automation', 'Frontend', 'Backend', 'Other'],
      index: true
    },
    status: {
      type: String,
      enum: ['Deployed', 'Completed', 'In Progress', 'Archived'],
      default: 'Completed'
    },
    featured: { type: Boolean, default: false, index: true },
    order: { type: Number, default: 0 },
    coverImage: { type: String, default: '' },
    gallery: { type: [String], default: [] },
    demoVideoUrl: { type: String, default: '' },
    githubUrl: { type: String, default: '' },
    liveUrl: { type: String, default: '' },
    techStack: { type: [String], default: [], index: true },
    overview: { type: String, default: '' },
    problemStatement: { type: String, default: '' },
    proposedSolution: { type: String, default: '' },
    myContribution: { type: String, default: '' },
    keyFeatures: { type: [String], default: [] },
    architecture: { type: String, default: '' },
    databaseDesign: { type: String, default: '' },
    challenges: { type: String, default: '' },
    solutions: { type: String, default: '' },
    testingApproach: { type: String, default: '' },
    securityFeatures: { type: [String], default: [] },
    futureImprovements: { type: [String], default: [] },
    relatedProjectSlugs: { type: [String], default: [] },
    metrics: {
      stars: { type: Number, default: 0 },
      forks: { type: Number, default: 0 },
      views: { type: Number, default: 0 }
    },
    ...syncMetaFields
  },
  { timestamps: true }
);

addSyncIndex(projectSchema);
export const Project = mongoose.model('Project', projectSchema);
