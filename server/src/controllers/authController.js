import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { Admin } from '../models/Admin.js';
import { Session } from '../models/Session.js';
import { hashToken } from '../utils/crypto.js';
import { recordAudit } from '../services/auditService.js';

const LOCK_THRESHOLD = 5;
const LOCK_MINUTES = 15;

function cookieOptions(maxAgeMs) {
  return {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: env.NODE_ENV === 'production' ? 'none' : 'lax',
    maxAge: maxAgeMs,
    path: '/'
  };
}

function issueAccessToken(admin) {
  return jwt.sign({ sub: admin._id.toString(), role: admin.role }, env.JWT_ACCESS_SECRET, {
    expiresIn: env.JWT_ACCESS_EXPIRES_IN
  });
}

async function createSessionAndCookies(res, admin, req) {
  const accessToken = issueAccessToken(admin);
  const rawRefresh = crypto.randomBytes(48).toString('hex');
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  await Session.create({
    adminId: admin._id,
    refreshTokenHash: hashToken(rawRefresh),
    userAgent: req.get('user-agent') || '',
    ipAddress: req.ip || '',
    expiresAt
  });

  res.cookie('accessToken', accessToken, cookieOptions(15 * 60 * 1000));
  res.cookie('refreshToken', rawRefresh, cookieOptions(7 * 24 * 60 * 60 * 1000));
  return { accessToken, refreshToken: rawRefresh };
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const admin = await Admin.findOne({ email: email.toLowerCase() });
    if (!admin) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    if (admin.lockUntil && admin.lockUntil > new Date()) {
      return res.status(423).json({
        success: false,
        message: 'Account temporarily locked due to failed login attempts. Try again later.'
      });
    }

    const match = await bcrypt.compare(password, admin.passwordHash);
    if (!match) {
      admin.failedLoginAttempts = (admin.failedLoginAttempts || 0) + 1;
      if (admin.failedLoginAttempts >= LOCK_THRESHOLD) {
        admin.lockUntil = new Date(Date.now() + LOCK_MINUTES * 60 * 1000);
      }
      await admin.save();
      await recordAudit({ admin, action: 'login_failed', resource: 'auth', ipAddress: req.ip });
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    admin.failedLoginAttempts = 0;
    admin.lockUntil = undefined;
    admin.lastLoginAt = new Date();
    await admin.save();

    const { accessToken, refreshToken } = await createSessionAndCookies(res, admin, req);
    await recordAudit({ admin, action: 'login_success', resource: 'auth', ipAddress: req.ip });

    res.json({
      success: true,
      data: {
        accessToken,
        refreshToken,
        admin: {
          id: admin._id,
          name: admin.name,
          email: admin.email,
          role: admin.role,
          lastLoginAt: admin.lastLoginAt
        }
      }
    });
  } catch (err) {
    next(err);
  }
}

export async function refresh(req, res, next) {
  try {
    const rawRefresh = req.cookies?.refreshToken || req.body?.refreshToken;
    if (!rawRefresh) {
      return res.status(401).json({ success: false, message: 'Refresh token missing' });
    }

    const tokenHash = hashToken(rawRefresh);
    const session = await Session.findOne({
      refreshTokenHash: tokenHash,
      revokedAt: { $exists: false },
      expiresAt: { $gt: new Date() }
    });

    if (!session) {
      return res.status(401).json({ success: false, message: 'Session invalid or expired' });
    }

    const admin = await Admin.findById(session.adminId);
    if (!admin) {
      return res.status(401).json({ success: false, message: 'Admin not found' });
    }

    // Rotate refresh token
    session.revokedAt = new Date();
    await session.save();

    const { accessToken, refreshToken } = await createSessionAndCookies(res, admin, req);
    res.json({ success: true, data: { accessToken, refreshToken } });
  } catch (err) {
    next(err);
  }
}

export async function logout(req, res, next) {
  try {
    const rawRefresh = req.cookies?.refreshToken || req.body?.refreshToken;
    if (rawRefresh) {
      await Session.updateOne({ refreshTokenHash: hashToken(rawRefresh) }, { $set: { revokedAt: new Date() } });
    }
    res.clearCookie('accessToken', { path: '/' });
    res.clearCookie('refreshToken', { path: '/' });
    if (req.admin) {
      await recordAudit({ admin: req.admin, action: 'logout', resource: 'auth', ipAddress: req.ip });
    }
    res.json({ success: true, message: 'Logged out' });
  } catch (err) {
    next(err);
  }
}

export async function me(req, res) {
  res.json({ success: true, data: req.admin });
}

export async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body;
    const admin = await Admin.findById(req.admin._id);
    const match = await bcrypt.compare(currentPassword, admin.passwordHash);
    if (!match) {
      return res.status(400).json({ success: false, message: 'Current password is incorrect' });
    }

    admin.passwordHash = await bcrypt.hash(newPassword, 12);
    admin.passwordChangedAt = new Date();
    await admin.save();

    await Session.updateMany(
      { adminId: admin._id, revokedAt: { $exists: false } },
      { $set: { revokedAt: new Date() } }
    );
    const { accessToken, refreshToken } = await createSessionAndCookies(res, admin, req);
    await recordAudit({ admin, action: 'password_changed', resource: 'auth', ipAddress: req.ip });

    res.json({ success: true, message: 'Password updated', data: { accessToken, refreshToken } });
  } catch (err) {
    next(err);
  }
}

export async function listSessions(req, res, next) {
  try {
    const sessions = await Session.find({
      adminId: req.admin._id,
      revokedAt: { $exists: false },
      expiresAt: { $gt: new Date() }
    })
      .select('-refreshTokenHash')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: sessions });
  } catch (err) {
    next(err);
  }
}

export async function revokeSession(req, res, next) {
  try {
    await Session.updateOne(
      { _id: req.params.id, adminId: req.admin._id },
      { $set: { revokedAt: new Date() } }
    );
    res.json({ success: true, message: 'Session revoked' });
  } catch (err) {
    next(err);
  }
}
