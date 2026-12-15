import crypto from 'node:crypto';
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
import { CodingStat } from '../models/CodingStat.js';
import { GithubRepository } from '../models/GithubRepository.js';
import { PlatformAccount } from '../models/PlatformAccount.js';
import { Activity } from '../models/Activity.js';
import { Message, Media } from '../models/MessageMedia.js';
import { AnimationSetting, Page, Section, SiteSetting, ThemeSetting } from '../models/Settings.js';
import { Analytics, Visitor } from '../models/Logs.js';
import { sendContactNotification } from '../services/emailService.js';
import { UPLOAD_DIR } from '../middleware/upload.js';

const PUBLIC_FILTER = { isDeleted: { $ne: true }, publicationStatus: 'published' };

export function escapeRegex(value = '') {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function getProfile(_req, res, next) {
  try {
    const profile = await Profile.findOne().lean();
    res.json({ success: true, data: profile });
  } catch (err) {
    next(err);
  }
}

export async function getPageBySlug(req, res, next) {
  try {
    const page = await Page.findOne({ slug: req.params.slug.toLowerCase(), isVisible: true }).lean();
    if (!page) return res.status(404).json({ success: false, message: 'Page not found' });
    const sections = await Section.find({ pageSlug: page.slug, isVisible: true }).sort({ order: 1 }).lean();
    res.json({ success: true, data: { ...page, sections } });
  } catch (err) {
    next(err);
  }
}

export async function getSkills(req, res, next) {
  try {
    const filter = { ...PUBLIC_FILTER };
    if (req.query.category) filter.category = req.query.category;
    if (req.query.search) filter.name = { $regex: escapeRegex(req.query.search), $options: 'i' };
    const skills = await Skill.find(filter).sort({ order: 1, name: 1 }).lean();
    res.json({ success: true, data: skills });
  } catch (err) {
    next(err);
  }
}

export async function getProjects(req, res, next) {
  try {
    const filter = { ...PUBLIC_FILTER };
    if (req.query.category) filter.category = req.query.category;
    if (req.query.featured === 'true') filter.featured = true;
    if (req.query.tech) filter.techStack = req.query.tech;
    if (req.query.search) {
      const safeSearch = escapeRegex(req.query.search);
      filter.$or = [
        { title: { $regex: safeSearch, $options: 'i' } },
        { tagline: { $regex: safeSearch, $options: 'i' } },
        { techStack: { $regex: safeSearch, $options: 'i' } }
      ];
    }
    const projects = await Project.find(filter).sort({ featured: -1, order: 1, createdAt: -1 }).lean();
    res.json({ success: true, data: projects });
  } catch (err) {
    next(err);
  }
}

export async function getProjectBySlug(req, res, next) {
  try {
    const project = await Project.findOne({ slug: req.params.slug.toLowerCase(), ...PUBLIC_FILTER }).lean();
    if (!project) return res.status(404).json({ success: false, message: 'Project not found' });
    const related = await Project.find({
      _id: { $ne: project._id },
      ...PUBLIC_FILTER,
      $or: [{ category: project.category }, { slug: { $in: project.relatedProjectSlugs || [] } }]
    })
      .limit(3)
      .lean();
    res.json({ success: true, data: { ...project, related } });
  } catch (err) {
    next(err);
  }
}

export async function getExperience(_req, res, next) {
  try {
    const items = await Experience.find(PUBLIC_FILTER).sort({ order: 1, createdAt: -1 }).lean();
    res.json({ success: true, data: items });
  } catch (err) {
    next(err);
  }
}

export async function getEducation(_req, res, next) {
  try {
    const items = await Education.find(PUBLIC_FILTER).sort({ order: 1, createdAt: -1 }).lean();
    res.json({ success: true, data: items });
  } catch (err) {
    next(err);
  }
}

export async function getCertifications(req, res, next) {
  try {
    const filter = { ...PUBLIC_FILTER };
    if (req.query.issuer) filter.issuer = req.query.issuer;
    if (req.query.category) filter.category = req.query.category;
    const items = await Certification.find(filter).sort({ featured: -1, order: 1, createdAt: -1 }).lean();
    res.json({ success: true, data: items });
  } catch (err) {
    next(err);
  }
}

export async function getAchievements(_req, res, next) {
  try {
    const items = await Achievement.find(PUBLIC_FILTER).sort({ featured: -1, order: 1, createdAt: -1 }).lean();
    res.json({ success: true, data: items });
  } catch (err) {
    next(err);
  }
}

export async function getPublications(_req, res, next) {
  try {
    const items = await Publication.find(PUBLIC_FILTER).sort({ order: 1, createdAt: -1 }).lean();
    res.json({ success: true, data: items });
  } catch (err) {
    next(err);
  }
}

export async function getCodingStats(_req, res, next) {
  try {
    const [stats, accounts] = await Promise.all([
      CodingStat.find().select('-rawSnapshot').lean(),
      PlatformAccount.find({ enabled: true }).select('-encryptedCredentials').lean()
    ]);
    res.json({ success: true, data: { stats, accounts } });
  } catch (err) {
    next(err);
  }
}

export async function getGithubAnalytics(_req, res, next) {
  try {
    const [stat, repos, account] = await Promise.all([
      CodingStat.findOne({ provider: 'github' }).lean(),
      GithubRepository.find({ isPrivate: false }).sort({ stars: -1, repoUpdatedAt: -1 }).lean(),
      PlatformAccount.findOne({ provider: 'github' }).select('-encryptedCredentials').lean()
    ]);
    res.json({ success: true, data: { stat, repos, account } });
  } catch (err) {
    next(err);
  }
}

export async function getLeetcodeAnalytics(_req, res, next) {
  try {
    const [stat, account] = await Promise.all([
      CodingStat.findOne({ provider: 'leetcode' }).lean(),
      PlatformAccount.findOne({ provider: 'leetcode' }).select('-encryptedCredentials').lean()
    ]);
    res.json({ success: true, data: { stat, account } });
  } catch (err) {
    next(err);
  }
}

export async function getActivity(req, res, next) {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 15));
    const filter = { isPublic: true };
    if (req.query.source) filter.sourceProvider = req.query.source;
    if (req.query.type) filter.activityType = req.query.type;
    const [items, total] = await Promise.all([
      Activity.find(filter)
        .sort({ occurredAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Activity.countDocuments(filter)
    ]);
    res.json({ success: true, data: { items, total, page, totalPages: Math.ceil(total / limit) } });
  } catch (err) {
    next(err);
  }
}

export async function getResumes(_req, res, next) {
  try {
    const resumes = await Resume.find({ isPublic: true }).sort({ isDefault: -1, createdAt: -1 }).lean();
    res.json({ success: true, data: resumes });
  } catch (err) {
    next(err);
  }
}

export async function getDefaultResume(_req, res, next) {
  try {
    const resume =
      (await Resume.findOne({ isPublic: true, isDefault: true }).lean()) ||
      (await Resume.findOne({ isPublic: true }).sort({ createdAt: -1 }).lean());
    res.json({ success: true, data: resume });
  } catch (err) {
    next(err);
  }
}

export async function downloadResume(req, res, next) {
  try {
    const resume = await Resume.findOne({ _id: req.params.id, isPublic: true });
    if (!resume) return res.status(404).json({ success: false, message: 'Resume not found' });

    resume.downloadCount = (resume.downloadCount || 0) + 1;
    await resume.save();

    if (resume.fileUrl.startsWith('/uploads/')) {
      const safeFile = path.basename(resume.fileUrl);
      const filePath = path.join(UPLOAD_DIR, safeFile);
      if (fs.existsSync(filePath)) {
        return res.download(filePath, resume.fileName);
      }
      const media = await Media.findOne({ fileName: safeFile }).select('+data').lean();
      if (media?.data) {
        const buf = Buffer.isBuffer(media.data) ? media.data : Buffer.from(media.data.buffer || media.data);
        return res.attachment(resume.fileName).type('application/pdf').send(buf);
      }
      return res.status(404).json({ success: false, message: 'Resume file missing on server' });
    }
    if (/^https?:\/\//i.test(resume.fileUrl)) {
      return res.redirect(resume.fileUrl);
    }
    return res.status(400).json({ success: false, message: 'Invalid resume URL' });
  } catch (err) {
    next(err);
  }
}

export async function getPublicSettings(_req, res, next) {
  try {
    const [site, theme, animations, counts] = await Promise.all([
      SiteSetting.findOne().lean(),
      ThemeSetting.findOne().lean(),
      AnimationSetting.findOne().lean(),
      Promise.all([
        Project.countDocuments(PUBLIC_FILTER),
        Certification.countDocuments(PUBLIC_FILTER),
        Achievement.countDocuments(PUBLIC_FILTER)
      ])
    ]);
    res.json({
      success: true,
      data: {
        site,
        theme,
        animations,
        stats: {
          publishedProjects: counts[0],
          certifications: counts[1],
          achievements: counts[2]
        }
      }
    });
  } catch (err) {
    next(err);
  }
}

export async function submitContact(req, res, next) {
  try {
    const { name, email, company, subject, opportunityType, message } = req.body;
    const msgDoc = await Message.create({
      name,
      email,
      company,
      subject,
      opportunityType,
      message,
      ipAddress: req.ip || ''
    });

    const emailResult = await sendContactNotification(msgDoc);
    msgDoc.emailDelivered = emailResult.delivered;
    msgDoc.emailError = emailResult.error;
    await msgDoc.save();

    const day = new Date().toISOString().slice(0, 10);
    await Analytics.create({ eventType: 'contact_submit', path: '/contact', day });

    res.status(201).json({
      success: true,
      message: 'Message received. Thank you for reaching out!',
      data: { id: msgDoc._id, emailDelivered: msgDoc.emailDelivered }
    });
  } catch (err) {
    next(err);
  }
}

function detectDeviceCategory(ua = '') {
  if (/mobile|android|iphone/i.test(ua)) return 'mobile';
  if (/ipad|tablet/i.test(ua)) return 'tablet';
  return ua ? 'desktop' : 'unknown';
}

export async function identifyVisitor(req, res, next) {
  try {
    const { visitorId, path } = req.body;
    const ua = req.get('user-agent') || '';
    const deviceCategory = detectDeviceCategory(ua);
    const now = new Date();

    const doc = await Visitor.findOneAndUpdate(
      { visitorId },
      {
        $inc: { visitCount: 1 },
        $set: {
          lastSeenAt: now,
          lastPath: path || '/',
          deviceCategory,
          userAgent: ua.slice(0, 300)
        },
        $addToSet: { pathsVisited: path || '/' },
        $setOnInsert: { visitorId, firstSeenAt: now, name: '' }
      },
      { upsert: true, new: true }
    ).lean();

    res.json({
      success: true,
      data: {
        visitorId: doc.visitorId,
        name: doc.name || '',
        visitCount: doc.visitCount,
        isReturning: doc.visitCount > 1
      }
    });
  } catch (err) {
    next(err);
  }
}

export async function saveVisitorName(req, res, next) {
  try {
    const { visitorId, name } = req.body;
    const ua = req.get('user-agent') || '';
    const deviceCategory = detectDeviceCategory(ua);
    const now = new Date();

    const doc = await Visitor.findOneAndUpdate(
      { visitorId },
      {
        $set: { name, lastSeenAt: now },
        $setOnInsert: {
          visitorId,
          visitCount: 1,
          firstSeenAt: now,
          lastPath: '/',
          deviceCategory,
          userAgent: ua.slice(0, 300)
        }
      },
      { upsert: true, new: true }
    ).lean();

    res.json({
      success: true,
      data: {
        visitorId: doc.visitorId,
        name: doc.name,
        visitCount: doc.visitCount
      }
    });
  } catch (err) {
    next(err);
  }
}

export async function trackAnalyticsEvent(req, res, next) {
  try {
    const settings = await SiteSetting.findOne().lean();
    if (settings && settings.analyticsEnabled === false) {
      return res.status(204).end();
    }
    const ua = req.get('user-agent') || '';
    const deviceCategory = detectDeviceCategory(ua);
    const day = new Date().toISOString().slice(0, 10);
    const sessionHash = crypto
      .createHash('sha256')
      .update(`${req.ip || ''}:${ua}:${day}`)
      .digest('hex')
      .slice(0, 16);

    await Analytics.create({
      ...req.body,
      deviceCategory,
      sessionHash,
      day
    });
    if (req.body.visitorId && req.body.path) {
      await Visitor.updateOne(
        { visitorId: req.body.visitorId },
        {
          $set: { lastSeenAt: new Date(), lastPath: req.body.path },
          $addToSet: { pathsVisited: req.body.path }
        }
      );
    }
    res.status(201).json({ success: true });
  } catch (err) {
    next(err);
  }
}
