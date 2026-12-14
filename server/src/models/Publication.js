import mongoose from 'mongoose';
import { syncMetaFields, addSyncIndex } from './syncMeta.js';

const publicationSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    abstract: { type: String, default: '' },
    authors: { type: [String], default: [] },
    conference: { type: String, default: '' },
    venue: { type: String, default: '' },
    publicationDate: { type: String, default: '' },
    doi: { type: String, default: '' },
    publisherUrl: { type: String, default: '' },
    presentationDetails: { type: String, default: '' },
    posterUrl: { type: String, default: '' },
    documentUrl: { type: String, default: '' },
    technologies: { type: [String], default: [] },
    status: {
      type: String,
      enum: ['Presented', 'Published', 'Accepted', 'Under Review'],
      default: 'Presented'
    },
    order: { type: Number, default: 0 },
    ...syncMetaFields
  },
  { timestamps: true }
);

addSyncIndex(publicationSchema);
export const Publication = mongoose.model('Publication', publicationSchema);
