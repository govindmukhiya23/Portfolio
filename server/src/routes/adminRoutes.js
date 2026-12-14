import { Router } from 'express';
import {
  approveImportItem,
  bulkActionResource,
  createResource,
  deleteMedia,
  deleteResource,
  exportBackup,
  extractLinkedinPostFromUrl,
  getAdminProfile,
  getAllSettings,
  getAnalyticsSummary,
  getDashboard,
  getLinkedinCapabilities,
  importLinkedinExport,
  listAuditLogs,
  listGithubRepos,
  listImportQueue,
  listIntegrations,
  listMedia,
  listResource,
  listSyncJobs,
  manualImportLeetcode,
  rejectImportItem,
  reorderResource,
  triggerIntegrationSync,
  updateAdminProfile,
  updateAnimationSettings,
  updateIntegration,
  updateResource,
  updateSiteSettings,
  updateThemeSettings,
  uploadMedia,
  uploadResumePdf,
  validateUrlSsrf
} from '../controllers/adminController.js';
import { requireAdmin } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = Router();
router.use(requireAdmin);

router.get('/dashboard', getDashboard);
router.get('/profile', getAdminProfile);
router.put('/profile', updateAdminProfile);

router.get('/settings', getAllSettings);
router.put('/settings/theme', updateThemeSettings);
router.put('/settings/animations', updateAnimationSettings);
router.put('/settings/site', updateSiteSettings);

router.get('/media', listMedia);
router.post('/media/upload', upload.single('file'), uploadMedia);
router.delete('/media/:id', deleteMedia);

router.post('/resumes/upload', upload.single('file'), uploadResumePdf);

router.get('/integrations', listIntegrations);
router.get('/integrations/linkedin/capabilities', getLinkedinCapabilities);
router.post('/integrations/linkedin/extract-post', extractLinkedinPostFromUrl);
router.post('/integrations/linkedin/import', importLinkedinExport);
router.post('/integrations/leetcode/manual-import', manualImportLeetcode);
router.put('/integrations/:provider', updateIntegration);
router.post('/integrations/:provider/sync', triggerIntegrationSync);
router.get('/github/repos', listGithubRepos);

router.get('/sync/jobs', listSyncJobs);
router.get('/import-queue', listImportQueue);
router.post('/import-queue/:id/approve', approveImportItem);
router.post('/import-queue/:id/reject', rejectImportItem);

router.post('/security/validate-url', validateUrlSsrf);
router.get('/analytics/summary', getAnalyticsSummary);
router.get('/audit-logs', listAuditLogs);
router.get('/backup/export', exportBackup);

// Generic CRUD for content collections (must be after specific routes)
router.get('/:resource', listResource);
router.post('/:resource', createResource);
router.put('/:resource/:id', updateResource);
router.delete('/:resource/:id', deleteResource);
router.post('/:resource/bulk', bulkActionResource);
router.post('/:resource/reorder', reorderResource);

export default router;
