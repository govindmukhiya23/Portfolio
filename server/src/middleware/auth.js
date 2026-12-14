import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { Admin } from '../models/Admin.js';

export async function requireAdmin(req, res, next) {
  try {
    const bearer = req.headers.authorization?.startsWith('Bearer ')
      ? req.headers.authorization.slice(7).trim()
      : null;
    const token = bearer || req.cookies?.accessToken;
    if (!token) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET);
    const admin = await Admin.findById(decoded.sub).select('-passwordHash -twoFactorSecret');
    if (!admin) {
      return res.status(401).json({ success: false, message: 'Invalid session' });
    }

    if (admin.passwordChangedAt && decoded.iat * 1000 < admin.passwordChangedAt.getTime() - 1000) {
      return res.status(401).json({ success: false, message: 'Session expired after password change' });
    }

    req.admin = admin;
    next();
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
}
