import mongoose from 'mongoose';

const activitySchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    activityType: {
      type: String,
      enum: [
        'github_repo',
        'project_update',
        'certification',
        'coding_milestone',
        'publication',
        'achievement',
        'portfolio_update'
      ],
      default: 'portfolio_update',
      index: true
    },
    sourceProvider: { type: String, default: 'manual', index: true },
    externalId: { type: String, default: '' },
    sourceUrl: { type: String, default: '' },
    occurredAt: { type: Date, default: Date.now, index: true },
    isPublic: { type: Boolean, default: true, index: true }
  },
  { timestamps: true }
);

activitySchema.index(
  { sourceProvider: 1, externalId: 1, activityType: 1 },
  { unique: true, partialFilterExpression: { externalId: { $gt: '' } } }
);

export const Activity = mongoose.model('Activity', activitySchema);
