import mongoose from 'mongoose';
import { syncMetaFields, addSyncIndex } from './syncMeta.js';

const certificationSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    issuer: { type: String, required: true, trim: true },
    issuerLogoUrl: { type: String, default: '' },
    category: { type: String, default: 'Cloud & Development', index: true },
    issueDate: { type: String, default: '' },
    expirationDate: { type: String, default: '' },
    credentialId: { type: String, default: '' },
    verificationUrl: { type: String, default: '' },
    certificateImageUrl: { type: String, default: '' },
    certificatePdfUrl: { type: String, default: '' },
    skills: { type: [String], default: [] },
    verified: { type: Boolean, default: true },
    featured: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
    ...syncMetaFields
  },
  { timestamps: true }
);

addSyncIndex(certificationSchema);
export const Certification = mongoose.model('Certification', certificationSchema);
