import mongoose from 'mongoose';

const syncJobSchema = new mongoose.Schema(
  {
    provider: { type: String, required: true, index: true },
    trigger: { type: String, enum: ['scheduled', 'manual', 'webhook', 'initial'], default: 'manual' },
    status: { type: String, enum: ['queued', 'running', 'completed', 'failed'], default: 'queued', index: true },
    lockedBy: { type: String, default: '' },
    lockedAt: { type: Date },
    attempt: { type: Number, default: 0 },
    maxAttempts: { type: Number, default: 3 },
    nextRetryAt: { type: Date },
    startedAt: { type: Date },
    finishedAt: { type: Date },
    itemsProcessed: { type: Number, default: 0 },
    itemsAdded: { type: Number, default: 0 },
    itemsUpdated: { type: Number, default: 0 },
    errorMessage: { type: String, default: '' }
  },
  { timestamps: true }
);

const syncLogSchema = new mongoose.Schema(
  {
    jobId: { type: mongoose.Schema.Types.ObjectId, ref: 'SyncJob', index: true },
    provider: { type: String, required: true, index: true },
    level: { type: String, enum: ['info', 'warn', 'error'], default: 'info' },
    message: { type: String, required: true },
    details: { type: mongoose.Schema.Types.Mixed, default: {} }
  },
  { timestamps: true }
);

const importQueueSchema = new mongoose.Schema(
  {
    provider: { type: String, required: true, index: true },
    externalId: { type: String, required: true },
    targetCollection: {
      type: String,
      enum: ['projects', 'certifications', 'experiences', 'educations', 'achievements', 'skills', 'publications'],
      required: true
    },
    title: { type: String, required: true },
    payload: { type: mongoose.Schema.Types.Mixed, required: true },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending', index: true },
    reviewedAt: { type: Date },
    reviewNotes: { type: String, default: '' }
  },
  { timestamps: true }
);

importQueueSchema.index({ provider: 1, externalId: 1, targetCollection: 1 }, { unique: true });

export const SyncJob = mongoose.model('SyncJob', syncJobSchema);
export const SyncLog = mongoose.model('SyncLog', syncLogSchema);
export const ImportQueue = mongoose.model('ImportQueue', importQueueSchema);
