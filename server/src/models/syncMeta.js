import mongoose from 'mongoose';

export const syncMetaFields = {
  sourceProvider: { type: String, default: 'manual', index: true },
  externalId: { type: String, default: '' },
  sourceUrl: { type: String, default: '' },
  firstImportedAt: { type: Date },
  lastSyncedAt: { type: Date },
  publicationStatus: {
    type: String,
    enum: ['draft', 'published', 'archived', 'pending_approval'],
    default: 'published',
    index: true
  },
  manualOverrides: { type: [String], default: [] },
  syncStatus: {
    type: String,
    enum: ['idle', 'synced', 'stale', 'failed'],
    default: 'idle'
  },
  isDeleted: { type: Boolean, default: false, index: true },
  deletedAt: { type: Date }
};

export function addSyncIndex(schema) {
  schema.index(
    { sourceProvider: 1, externalId: 1 },
    { unique: true, partialFilterExpression: { externalId: { $gt: '' } } }
  );
}

export function applySyncUpdate(existingDoc, incomingData, fields) {
  const locked = new Set(existingDoc.manualOverrides || []);
  for (const field of fields) {
    if (!locked.has(field) && incomingData[field] !== undefined) {
      existingDoc[field] = incomingData[field];
    }
  }
  existingDoc.lastSyncedAt = new Date();
  existingDoc.syncStatus = 'synced';
  return existingDoc;
}

export const BaseModelOptions = {
  timestamps: true
};
