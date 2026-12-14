import { AuditLog, Revision } from '../models/Logs.js';

export async function recordAudit({ admin, action, resource, resourceId = '', details = {}, ipAddress = '' }) {
  try {
    await AuditLog.create({
      adminId: admin?._id,
      adminEmail: admin?.email || '',
      action,
      resource,
      resourceId: String(resourceId || ''),
      details,
      ipAddress
    });
  } catch {
    // Non-blocking audit logging
  }
}

export async function recordRevision({ resource, resourceId, snapshot, changedBy = '', note = '' }) {
  try {
    await Revision.create({
      resource,
      resourceId: String(resourceId),
      snapshot,
      changedBy,
      note
    });
  } catch {
    // Non-blocking revision history
  }
}
