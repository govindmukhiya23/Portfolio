import mongoose from 'mongoose';

const platformAccountSchema = new mongoose.Schema(
  {
    provider: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    displayName: { type: String, required: true },
    username: { type: String, default: '' },
    profileUrl: { type: String, default: '' },
    feedUrl: { type: String, default: '' },
    enabled: { type: Boolean, default: true },
    connected: { type: Boolean, default: false },
    connectionMode: {
      type: String,
      enum: ['official_api', 'oauth', 'unofficial_public', 'manual_import', 'link_only'],
      default: 'link_only'
    },
    publicationMode: {
      type: String,
      enum: ['automatic', 'approval_required', 'manual_only'],
      default: 'approval_required'
    },
    syncIntervalMinutes: { type: Number, default: 1440 },
    encryptedCredentials: { type: String, default: '' },
    capabilities: {
      profile: { type: Boolean, default: false },
      projects: { type: Boolean, default: false },
      certifications: { type: Boolean, default: false },
      statistics: { type: Boolean, default: false },
      webhooks: { type: Boolean, default: false }
    },
    healthStatus: {
      type: String,
      enum: ['healthy', 'degraded', 'disconnected', 'unconfigured', 'unsupported'],
      default: 'unconfigured'
    },
    lastHealthMessage: { type: String, default: '' },
    lastSyncedAt: { type: Date },
    lastSuccessAt: { type: Date }
  },
  { timestamps: true }
);

export const PlatformAccount = mongoose.model('PlatformAccount', platformAccountSchema);
