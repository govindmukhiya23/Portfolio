import mongoose from 'mongoose';
import { syncMetaFields, addSyncIndex } from './syncMeta.js';

const achievementSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    recordType: {
      type: String,
      enum: ['Achievement', 'Badge', 'Hackathon', 'Competition', 'Recognition', 'Participation'],
      default: 'Achievement'
    },
    issuer: { type: String, default: '' },
    date: { type: String, default: '' },
    description: { type: String, default: '' },
    imageUrl: { type: String, default: '' },
    verificationUrl: { type: String, default: '' },
    featured: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
    ...syncMetaFields
  },
  { timestamps: true }
);

addSyncIndex(achievementSchema);
export const Achievement = mongoose.model('Achievement', achievementSchema);
