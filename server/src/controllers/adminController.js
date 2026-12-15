import fs from 'node:fs';
import path from 'node:path';
import { Profile } from '../models/Profile.js';
import { Skill } from '../models/Skill.js';
import { Project } from '../models/Project.js';
import { Experience } from '../models/Experience.js';
import { Education } from '../models/Education.js';
import { Certification } from '../models/Certification.js';
import { Achievement } from '../models/Achievement.js';
import { Publication } from '../models/Publication.js';
import { Resume } from '../models/Resume.js';
import { PlatformAccount } from '../models/PlatformAccount.js';
import { CodingStat } from '../models/CodingStat.js';
import { GithubRepository } from '../models/GithubRepository.js';
import { ImportQueue, SyncJob, SyncLog } from '../models/Sync.js';
import { Activity } from '../models/Activity.js';
import { Media, Message } from '../models/MessageMedia.js';
import { AnimationSetting, Page, Section, SiteSetting, ThemeSetting } from '../models/Settings.js';
import { Analytics, AuditLog, Revision, Visitor } from '../models/Logs.js';
import { encryptSecret } from '../utils/crypto.js';
import { assertSafeExternalUrl } from '../utils/ssrf.js';
import { extractOpenGraph } from '../utils/ogExtractor.js';
import { recordAudit, recordRevision } from '../services/auditService.js';
import { runSyncForProvider } from '../services/syncEngine.js';
import { getProvider } from '../integrations/providers/registry.js';

const RESOURCES = {
  skills: { model: Skill, softDelete: true, syncable: true },
  projects: { model: Project, softDelete: true, syncable: true },
  experiences: { model: Experience, softDelete: true, syncable: true },
  educations: { model: Education, softDelete: true, syncable: true },
  certifications: { model: Certification, softDelete: true, syncable: true },
  achievements: { model: Achievement, softDelete: true, syncable: true },
  publications: { model: Publication, softDelete: true, syncable: true },
  activities: { model: Activity, softDelete: false, syncable: false },
  pages: { model: Page, softDelete: false, syncable: false },
  sections: { model: Section, softDelete: false, syncable: false },
  messages: { model: Message, softDelete: false, syncable: false },
  resumes: { model: Resume, softDelete: false, syncable: false }
};

function getResourceConfig(req, res) {
  const cfg = RESOURCES[req.params.resource];
  if (!cfg) {
    res.status(404).json({ success: false, message: `Unknown resource: ${req.params.resource}` });
    return null;
  }
  return cfg;
}

export async function getDashboard(_req, res, next) {
  try {
    const [
      publishedProjects,
      draftProjects,
      certifications,
      achievements,
      unreadMessages,
      pendingApprovals,
      failedJobs,
      accounts,
      codingStats,
      totalVisits,
      recentAudit
    ] = await Promise.all([
      Project.countDocuments({ isDeleted: { $ne: true }, publicationStatus: 'published' }),
      Project.countDocuments({ isDeleted: { $ne: true }, publicationStatus: 'draft' }),
      Certification.countDocuments({ isDeleted: { $ne: true }, publicationStatus: 'published' }),
      Achievement.countDocuments({ isDeleted: { $ne: true }, publicationStatus: 'published' }),
      Message.countDocuments({ status: 'unread' }),
      ImportQueue.countDocuments({ status: 'pending' }),
      SyncJob.countDocuments({ status: 'failed' }),
      PlatformAccount.find().select('-encryptedCredentials').lean(),
      CodingStat.find().select('provider username totalSolved lastSyncedAt stale isOfficial').lean(),
      Analytics.countDocuments({ eventType: 'page_view' }),
      AuditLog.find().sort({ createdAt: -1 }).limit(10).lean()
    ]);

    res.json({
      success: true,
      data: {
        counts: {
          publishedProjects,
          draftProjects,
          certifications,
          achievements,
          unreadMessages,
          pendingApprovals,
          failedJobs,
          totalVisits
        },
        accounts,
        codingStats,
        recentAudit
      }
    });
  } catch (err) {
    next(err);
  }
}

export async function listResource(req, res, next) {
  try {
    const cfg = getResourceConfig(req, res);
    if (!cfg) return;
    const filter = cfg.softDelete ? { isDeleted: { $ne: true } } : {};
    if (req.query.status && req.params.resource !== 'messages') {
      filter.publicationStatus = req.query.status;
    } else if (req.query.status && req.params.resource === 'messages') {
      filter.status = req.query.status;
    }
    const items = await cfg.model.find(filter).sort({ order: 1, createdAt: -1 }).lean();
    res.json({ success: true, data: items });
  } catch (err) {
    next(err);
  }
}

function sanitizeBody(body) {
  const clean = { ...body };
  delete clean._id;
  delete clean.__v;
  delete clean.createdAt;
  delete clean.updatedAt;
  delete clean.isDeleted;
  delete clean.deletedAt;
  return clean;
}

export async function createResource(req, res, next) {
  try {
    const cfg = getResourceConfig(req, res);
    if (!cfg) return;
    const payload = sanitizeBody(req.body);
    if (req.params.resource === 'resumes' && payload.isDefault) {
      await Resume.updateMany({}, { $set: { isDefault: false } });
    }
    const doc = await cfg.model.create(payload);
    await recordAudit({
      admin: req.admin,
      action: 'create',
      resource: req.params.resource,
      resourceId: doc._id,
      ipAddress: req.ip
    });
    res.status(201).json({ success: true, data: doc });
  } catch (err) {
    next(err);
  }
}

export async function updateResource(req, res, next) {
  try {
    const cfg = getResourceConfig(req, res);
    if (!cfg) return;
    const existing = await cfg.model.findById(req.params.id);
    if (!existing) return res.status(404).json({ success: false, message: 'Record not found' });

    await recordRevision({
      resource: req.params.resource,
      resourceId: existing._id,
      snapshot: existing.toObject(),
      changedBy: req.admin.email
    });

    const payload = sanitizeBody(req.body);

    if (req.params.resource === 'resumes' && payload.isDefault) {
      await Resume.updateMany({ _id: { $ne: existing._id } }, { $set: { isDefault: false } });
    }

    if (cfg.syncable && existing.sourceProvider && existing.sourceProvider !== 'manual') {
      const overrides = new Set(existing.manualOverrides || []);
      for (const key of Object.keys(payload)) {
        if (!['publicationStatus', 'order', 'featured'].includes(key)) overrides.add(key);
      }
      existing.manualOverrides = Array.from(overrides);
    }

    Object.assign(existing, payload);
    await existing.save();

    await recordAudit({
      admin: req.admin,
      action: 'update',
      resource: req.params.resource,
      resourceId: existing._id,
      ipAddress: req.ip
    });
    res.json({ success: true, data: existing });
  } catch (err) {
    next(err);
  }
}

export async function deleteResource(req, res, next) {
  try {
    const cfg = getResourceConfig(req, res);
    if (!cfg) return;
    const doc = await cfg.model.findById(req.params.id);
    if (!doc) return res.status(404).json({ success: false, message: 'Record not found' });

    if (cfg.softDelete) {
      doc.isDeleted = true;
      doc.deletedAt = new Date();
      await doc.save();
    } else {
      await doc.deleteOne();
    }

    await recordAudit({
      admin: req.admin,
      action: 'delete',
      resource: req.params.resource,
      resourceId: req.params.id,
      ipAddress: req.ip
    });
    res.json({ success: true, message: 'Deleted' });
  } catch (err) {
    next(err);
  }
}

export async function bulkActionResource(req, res, next) {
  try {
    const cfg = getResourceConfig(req, res);
    if (!cfg) return;
    const { ids, action } = req.body;
    if (!Array.isArray(ids) || !ids.length) {
      return res.status(400).json({ success: false, message: 'ids array required' });
    }
    if (['published', 'draft', 'archived'].includes(action)) {
      await cfg.model.updateMany({ _id: { $in: ids } }, { $set: { publicationStatus: action } });
    } else if (action === 'delete') {
      if (cfg.softDelete) {
        await cfg.model.updateMany({ _id: { $in: ids } }, { $set: { isDeleted: true, deletedAt: new Date() } });
      } else {
        await cfg.model.deleteMany({ _id: { $in: ids } });
      }
    }
    await recordAudit({
      admin: req.admin,
      action: `bulk_${action}`,
      resource: req.params.resource,
      details: { count: ids.length },
      ipAddress: req.ip
    });
    res.json({ success: true, message: `Bulk action ${action} applied` });
  } catch (err) {
    next(err);
  }
}

export async function reorderResource(req, res, next) {
  try {
    const cfg = getResourceConfig(req, res);
    if (!cfg) return;
    const { orderedIds } = req.body;
    if (!Array.isArray(orderedIds)) {
      return res.status(400).json({ success: false, message: 'orderedIds required' });
    }
    await Promise.all(
      orderedIds.map((id, index) => cfg.model.updateOne({ _id: id }, { $set: { order: index } }))
    );
    res.json({ success: true, message: 'Order updated' });
  } catch (err) {
    next(err);
  }
}

export async function getAdminProfile(_req, res, next) {
  try {
    const profile = await Profile.findOne().lean();
    res.json({ success: true, data: profile });
  } catch (err) {
    next(err);
  }
}

export async function updateAdminProfile(req, res, next) {
  try {
    const profile = await Profile.findOneAndUpdate({}, req.body, { upsert: true, new: true });
    await recordAudit({ admin: req.admin, action: 'update', resource: 'profile', ipAddress: req.ip });
    res.json({ success: true, data: profile });
  } catch (err) {
    next(err);
  }
}

export async function getAllSettings(_req, res, next) {
  try {
    const [theme, animations, site] = await Promise.all([
      ThemeSetting.findOne().lean(),
      AnimationSetting.findOne().lean(),
      SiteSetting.findOne().lean()
    ]);
    res.json({ success: true, data: { theme, animations, site } });
  } catch (err) {
    next(err);
  }
}

export async function updateThemeSettings(req, res, next) {
  try {
    const doc = await ThemeSetting.findOneAndUpdate({}, req.body, { upsert: true, new: true });
    await recordAudit({ admin: req.admin, action: 'update', resource: 'themeSettings', ipAddress: req.ip });
    res.json({ success: true, data: doc });
  } catch (err) {
    next(err);
  }
}

export async function updateAnimationSettings(req, res, next) {
  try {
    const doc = await AnimationSetting.findOneAndUpdate({}, req.body, { upsert: true, new: true });
    await recordAudit({ admin: req.admin, action: 'update', resource: 'animationSettings', ipAddress: req.ip });
    res.json({ success: true, data: doc });
  } catch (err) {
    next(err);
  }
}

export async function updateSiteSettings(req, res, next) {
  try {
    const doc = await SiteSetting.findOneAndUpdate({}, req.body, { upsert: true, new: true });
    await recordAudit({ admin: req.admin, action: 'update', resource: 'siteSettings', ipAddress: req.ip });
    res.json({ success: true, data: doc });
  } catch (err) {
    next(err);
  }
}

export async function uploadMedia(req, res, next) {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });
    const mime = req.file.mimetype;
    const category = mime.startsWith('image/')
      ? 'image'
      : mime.startsWith('video/')
        ? 'video'
        : mime === 'application/pdf'
          ? 'pdf'
          : 'other';

    const data = fs.readFileSync(req.file.path);
    const media = await Media.create({
      fileName: req.file.filename,
      originalName: req.file.originalname,
      mimeType: mime,
      size: req.file.size,
      url: `/uploads/${req.file.filename}`,
      data,
      category,
      altText: req.body.altText || '',
      storageDriver: 'mongodb'
    });

    await recordAudit({ admin: req.admin, action: 'upload', resource: 'media', resourceId: media._id, ipAddress: req.ip });
    res.status(201).json({ success: true, data: media });
  } catch (err) {
    next(err);
  }
}

export async function listMedia(_req, res, next) {
  try {
    const items = await Media.find().sort({ createdAt: -1 }).lean();
    res.json({ success: true, data: items });
  } catch (err) {
    next(err);
  }
}

export async function deleteMedia(req, res, next) {
  try {
    const item = await Media.findById(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Media not found' });
    const filePath = path.resolve(process.cwd(), 'uploads', item.fileName);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    await item.deleteOne();
    res.json({ success: true, message: 'Media deleted' });
  } catch (err) {
    next(err);
  }
}

export async function uploadResumePdf(req, res, next) {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'PDF file required' });
    if (req.file.mimetype !== 'application/pdf') {
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ success: false, message: 'Only PDF files are allowed for resumes' });
    }
    const isDefault = req.body.isDefault === 'true' || req.body.isDefault === true;
    if (isDefault) await Resume.updateMany({}, { $set: { isDefault: false } });

    const pdfBuffer = fs.readFileSync(req.file.path);
    await Media.create({
      fileName: req.file.filename,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      size: req.file.size,
      url: `/uploads/${req.file.filename}`,
      data: pdfBuffer,
      category: 'pdf',
      storageDriver: 'mongodb'
    });

    const resume = await Resume.create({
      title: req.body.title || req.file.originalname.replace(/\.pdf$/i, ''),
      category: req.body.category || 'Software Developer',
      version: req.body.version || 'v1.0',
      fileUrl: `/uploads/${req.file.filename}`,
      fileName: req.file.originalname,
      fileSize: req.file.size,
      isDefault,
      isPublic: req.body.isPublic !== 'false',
      notes: req.body.notes || ''
    });

    res.status(201).json({ success: true, data: resume });
  } catch (err) {
    next(err);
  }
}

export async function listIntegrations(_req, res, next) {
  try {
    const accounts = await PlatformAccount.find().select('-encryptedCredentials').sort({ provider: 1 }).lean();
    const enriched = accounts.map(acc => {
      const provider = getProvider(acc.provider);
      return {
        ...acc,
        capabilities: provider ? provider.getCapabilities() : acc.capabilities
      };
    });
    res.json({ success: true, data: enriched });
  } catch (err) {
    next(err);
  }
}

export async function updateIntegration(req, res, next) {
  try {
    const key = req.params.provider.toLowerCase();
    const update = { ...req.body };
    if (update.apiToken) {
      update.encryptedCredentials = encryptSecret(update.apiToken);
      update.connected = true;
      delete update.apiToken;
    }
    const account = await PlatformAccount.findOneAndUpdate({ provider: key }, update, { new: true }).select(
      '-encryptedCredentials'
    );
    if (!account) return res.status(404).json({ success: false, message: 'Integration not found' });
    await recordAudit({ admin: req.admin, action: 'update', resource: 'integration', resourceId: key, ipAddress: req.ip });
    res.json({ success: true, data: account });
  } catch (err) {
    next(err);
  }
}

export async function triggerIntegrationSync(req, res, next) {
  try {
    const result = await runSyncForProvider(req.params.provider, 'manual');
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

export async function getLinkedinCapabilities(_req, res) {
  const linkedin = getProvider('linkedin');
  res.json({ success: true, data: linkedin.getSupportReport() });
}

export async function extractLinkedinPostFromUrl(req, res, next) {
  try {
    const rawUrl = req.body?.url;
    if (!rawUrl) return res.status(400).json({ success: false, message: 'Post URL is required' });
    const safeUrl = await assertSafeExternalUrl(rawUrl);

    const response = await fetch(safeUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; PortfolioBot/2.0)',
        Accept: 'text/html,application/xhtml+xml'
      },
      redirect: 'follow'
    });

    if (!response.ok) {
      return res.json({
        success: true,
        data: {
          extracted: false,
          post: { title: '', description: '', image: '', link: safeUrl, tag: 'LinkedIn' },
          message: `Remote returned HTTP ${response.status} (LinkedIn may gate unauthenticated fetches). You can fill the fields manually.`
        }
      });
    }

    const html = await response.text();
    const { isAuthWall, post } = extractOpenGraph(html, safeUrl);
    res.json({
      success: true,
      data: {
        extracted: !isAuthWall,
        post,
        message: isAuthWall
          ? 'LinkedIn showed a sign-in/authwall gate for this URL. Added the link so you can fill title/description/image manually.'
          : 'Extracted post details from URL. Review and click Save LinkedIn Posts.'
      }
    });
  } catch (err) {
    if (err.message?.includes('URL') || err.message?.includes('Blocked') || err.message?.includes('private IP')) {
      return res.status(400).json({ success: false, message: err.message });
    }
    next(err);
  }
}

export async function importLinkedinExport(req, res, next) {
  try {
    const { items = [], targetCollection = 'certifications' } = req.body;
    if (!Array.isArray(items) || !items.length) {
      return res.status(400).json({ success: false, message: 'items array required' });
    }
    let queued = 0;
    for (const item of items) {
      const extId = item.externalId || `${item.title || item.name}-${item.issueDate || item.startDate || ''}`;
      await ImportQueue.updateOne(
        { provider: 'linkedin', externalId: extId, targetCollection },
        {
          $setOnInsert: {
            title: item.title || item.name || 'Imported item',
            status: 'pending',
            payload: { ...item, sourceProvider: 'linkedin', externalId: extId }
          }
        },
        { upsert: true }
      );
      queued++;
    }
    res.json({ success: true, message: `Queued ${queued} items for review` });
  } catch (err) {
    next(err);
  }
}

export async function manualImportLeetcode(req, res, next) {
  try {
    const { username, totalSolved, easySolved, mediumSolved, hardSolved, contestRating, ranking } = req.body;
    const stat = await CodingStat.findOneAndUpdate(
      { provider: 'leetcode' },
      {
        provider: 'leetcode',
        username: username || 'govind2304',
        profileUrl: `https://leetcode.com/u/${username || 'govind2304'}/`,
        isOfficial: false,
        disclaimer: 'Manually imported LeetCode statistics.',
        totalSolved,
        easySolved,
        mediumSolved,
        hardSolved,
        contestRating,
        ranking,
        lastSyncedAt: new Date(),
        stale: false
      },
      { upsert: true, new: true }
    );
    res.json({ success: true, data: stat });
  } catch (err) {
    next(err);
  }
}

export async function listSyncJobs(_req, res, next) {
  try {
    const [jobs, logs] = await Promise.all([
      SyncJob.find().sort({ createdAt: -1 }).limit(30).lean(),
      SyncLog.find().sort({ createdAt: -1 }).limit(50).lean()
    ]);
    res.json({ success: true, data: { jobs, logs } });
  } catch (err) {
    next(err);
  }
}

export async function listImportQueue(_req, res, next) {
  try {
    const items = await ImportQueue.find().sort({ createdAt: -1 }).lean();
    res.json({ success: true, data: items });
  } catch (err) {
    next(err);
  }
}

export async function approveImportItem(req, res, next) {
  try {
    const item = await ImportQueue.findById(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Queue item not found' });
    const cfg = RESOURCES[item.targetCollection];
    if (!cfg) return res.status(400).json({ success: false, message: 'Invalid target collection' });

    const created = await cfg.model.findOneAndUpdate(
      { sourceProvider: item.provider, externalId: item.externalId },
      { ...item.payload, publicationStatus: 'published', firstImportedAt: new Date(), lastSyncedAt: new Date() },
      { upsert: true, new: true }
    );
    item.status = 'approved';
    item.reviewedAt = new Date();
    await item.save();

    res.json({ success: true, data: created });
  } catch (err) {
    next(err);
  }
}

export async function rejectImportItem(req, res, next) {
  try {
    await ImportQueue.findByIdAndUpdate(req.params.id, { status: 'rejected', reviewedAt: new Date() });
    res.json({ success: true, message: 'Rejected' });
  } catch (err) {
    next(err);
  }
}

export async function validateUrlSsrf(req, res, next) {
  try {
    const safeUrl = await assertSafeExternalUrl(req.body.url);
    res.json({ success: true, data: { safeUrl } });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
}

export async function getAnalyticsSummary(_req, res, next) {
  try {
    const [byEvent, topPaths, devices, totalVisitors, recentVisitors] = await Promise.all([
      Analytics.aggregate([{ $group: { _id: '$eventType', count: { $sum: 1 } } }]),
      Analytics.aggregate([
        { $match: { eventType: 'page_view' } },
        { $group: { _id: '$path', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 }
      ]),
      Analytics.aggregate([{ $group: { _id: '$deviceCategory', count: { $sum: 1 } } }]),
      Visitor.countDocuments(),
      Visitor.find()
        .sort({ lastSeenAt: -1 })
        .limit(100)
        .select('visitorId name visitCount lastPath pathsVisited deviceCategory firstSeenAt lastSeenAt')
        .lean()
    ]);
    res.json({ success: true, data: { byEvent, topPaths, devices, totalVisitors, recentVisitors } });
  } catch (err) {
    next(err);
  }
}

export async function listAuditLogs(_req, res, next) {
  try {
    const logs = await AuditLog.find().sort({ createdAt: -1 }).limit(100).lean();
    res.json({ success: true, data: logs });
  } catch (err) {
    next(err);
  }
}

export async function exportBackup(_req, res, next) {
  try {
    const [profile, skills, projects, experiences, educations, certifications, achievements, publications, theme, animations, site] =
      await Promise.all([
        Profile.findOne().lean(),
        Skill.find({ isDeleted: { $ne: true } }).lean(),
        Project.find({ isDeleted: { $ne: true } }).lean(),
        Experience.find({ isDeleted: { $ne: true } }).lean(),
        Education.find({ isDeleted: { $ne: true } }).lean(),
        Certification.find({ isDeleted: { $ne: true } }).lean(),
        Achievement.find({ isDeleted: { $ne: true } }).lean(),
        Publication.find({ isDeleted: { $ne: true } }).lean(),
        ThemeSetting.findOne().lean(),
        AnimationSetting.findOne().lean(),
        SiteSetting.findOne().lean()
      ]);

    res.json({
      success: true,
      exportedAt: new Date().toISOString(),
      data: { profile, skills, projects, experiences, educations, certifications, achievements, publications, theme, animations, site }
    });
  } catch (err) {
    next(err);
  }
}

export async function listGithubRepos(_req, res, next) {
  try {
    const repos = await GithubRepository.find({ isPrivate: false }).sort({ repoUpdatedAt: -1 }).lean();
    res.json({ success: true, data: repos });
  } catch (err) {
    next(err);
  }
}
