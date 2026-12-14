import mongoose from 'mongoose';

const analyticsSchema = new mongoose.Schema(
  {
    eventType: {
      type: String,
      enum: ['page_view', 'project_view', 'resume_download', 'github_click', 'demo_click', 'contact_submit'],
      required: true,
      index: true
    },
    path: { type: String, default: '/', index: true },
    targetSlug: { type: String, default: '' },
    referrer: { type: String, default: '' },
    deviceCategory: { type: String, enum: ['desktop', 'mobile', 'tablet', 'unknown'], default: 'unknown' },
    visitorId: { type: String, default: '', index: true },
    sessionHash: { type: String, default: '', index: true },
    day: { type: String, required: true, index: true }
  },
  { timestamps: true }
);

const auditLogSchema = new mongoose.Schema(
  {
    adminId: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', index: true },
    adminEmail: { type: String, default: '' },
    action: { type: String, required: true, index: true },
    resource: { type: String, required: true },
    resourceId: { type: String, default: '' },
    details: { type: mongoose.Schema.Types.Mixed, default: {} },
    ipAddress: { type: String, default: '' }
  },
  { timestamps: true }
);

const revisionSchema = new mongoose.Schema(
  {
    resource: { type: String, required: true, index: true },
    resourceId: { type: String, required: true, index: true },
    snapshot: { type: mongoose.Schema.Types.Mixed, required: true },
    changedBy: { type: String, default: '' },
    note: { type: String, default: '' }
  },
  { timestamps: true }
);

const visitorSchema = new mongoose.Schema(
  {
    visitorId: { type: String, required: true, unique: true, index: true },
    name: { type: String, trim: true, maxlength: 80, default: '' },
    visitCount: { type: Number, default: 1 },
    firstSeenAt: { type: Date, default: Date.now },
    lastSeenAt: { type: Date, default: Date.now, index: true },
    lastPath: { type: String, default: '/' },
    deviceCategory: { type: String, enum: ['desktop', 'mobile', 'tablet', 'unknown'], default: 'unknown' },
    userAgent: { type: String, default: '' },
    pathsVisited: { type: [String], default: [] }
  },
  { timestamps: true }
);

export const Analytics = mongoose.model('Analytics', analyticsSchema);
export const Visitor = mongoose.model('Visitor', visitorSchema);
export const AuditLog = mongoose.model('AuditLog', auditLogSchema);
export const Revision = mongoose.model('Revision', revisionSchema);
