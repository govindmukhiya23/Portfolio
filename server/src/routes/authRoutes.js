import { Router } from 'express';
import {
  changePassword,
  listSessions,
  login,
  logout,
  me,
  refresh,
  revokeSession
} from '../controllers/authController.js';
import { requireAdmin } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimiter.js';
import { validate } from '../middleware/validate.js';
import { changePasswordSchema, loginSchema } from '../validators/schemas.js';

const router = Router();

router.post('/login', authLimiter, validate(loginSchema), login);
router.post('/refresh', refresh);
router.post('/logout', logout);
router.get('/me', requireAdmin, me);
router.post('/change-password', requireAdmin, validate(changePasswordSchema), changePassword);
router.get('/sessions', requireAdmin, listSessions);
router.delete('/sessions/:id', requireAdmin, revokeSession);

export default router;
