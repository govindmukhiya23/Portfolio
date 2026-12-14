import { Router } from 'express';
import {
  downloadResume,
  getAchievements,
  getActivity,
  getCertifications,
  getCodingStats,
  getDefaultResume,
  getEducation,
  getExperience,
  getGithubAnalytics,
  getLeetcodeAnalytics,
  getPageBySlug,
  getProfile,
  getProjectBySlug,
  getProjects,
  getPublicSettings,
  getPublications,
  getResumes,
  getSkills,
  identifyVisitor,
  saveVisitorName,
  submitContact,
  trackAnalyticsEvent
} from '../controllers/publicController.js';
import { contactLimiter } from '../middleware/rateLimiter.js';
import { validate } from '../middleware/validate.js';
import { analyticsEventSchema, contactSchema, visitorIdentifySchema, visitorNameSchema } from '../validators/schemas.js';

const router = Router();

router.get('/profile', getProfile);
router.get('/pages/:slug', getPageBySlug);
router.get('/skills', getSkills);
router.get('/projects', getProjects);
router.get('/projects/:slug', getProjectBySlug);
router.get('/experience', getExperience);
router.get('/education', getEducation);
router.get('/certifications', getCertifications);
router.get('/achievements', getAchievements);
router.get('/publications', getPublications);
router.get('/coding/stats', getCodingStats);
router.get('/coding/github', getGithubAnalytics);
router.get('/coding/leetcode', getLeetcodeAnalytics);
router.get('/activity', getActivity);
router.get('/resumes', getResumes);
router.get('/resumes/default', getDefaultResume);
router.get('/resumes/:id/download', downloadResume);
router.get('/settings/public', getPublicSettings);
router.post('/contact', contactLimiter, validate(contactSchema), submitContact);
router.post('/analytics/event', validate(analyticsEventSchema), trackAnalyticsEvent);
router.post('/visitors/identify', validate(visitorIdentifySchema), identifyVisitor);
router.post('/visitors/name', validate(visitorNameSchema), saveVisitorName);

export default router;
