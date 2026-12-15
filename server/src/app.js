import compression from 'compression';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import path from 'node:path';
import { env } from './config/env.js';
import { apiLimiter } from './middleware/rateLimiter.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { UPLOAD_DIR } from './middleware/upload.js';
import { Media } from './models/MessageMedia.js';
import authRoutes from './routes/authRoutes.js';
import publicRoutes from './routes/publicRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import webhookRoutes from './routes/webhookRoutes.js';

export function createApp() {
  const app = express();

  const allowedOrigins = Array.from(
    new Set([
      ...env.CLIENT_URL.split(',').map(s => s.trim().replace(/\/$/, '')).filter(Boolean),
      'https://mrgovindmukhiya.netlify.app',
      'https://mrgovindmuk.netlify.app'
    ])
  );

  app.set('trust proxy', 1);
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      frameguard: false,
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          imgSrc: ["'self'", 'data:', 'https:'],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
          fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
          connectSrc: ["'self'", ...allowedOrigins],
          frameAncestors: ["'self'", ...allowedOrigins]
        }
      }
    })
  );
  app.use(
    cors({
      origin: (origin, cb) => {
        if (!origin || allowedOrigins.includes(origin) || env.NODE_ENV === 'test') {
          return cb(null, true);
        }
        return cb(null, false);
      },
      credentials: true
    })
  );

  app.use(compression());
  app.use(cookieParser());
  app.use(
    express.json({
      limit: '2mb',
      verify: (req, _res, buf) => {
        if (req.originalUrl.startsWith('/api/v1/webhooks/')) {
          req.rawBody = buf;
        }
      }
    })
  );
  app.use(express.urlencoded({ extended: true, limit: '2mb' }));

  app.use(
    '/uploads',
    express.static(path.resolve(UPLOAD_DIR), {
      setHeaders: (res, filePath) => {
        res.setHeader('X-Content-Type-Options', 'nosniff');
        if (path.extname(filePath).toLowerCase() === '.svg') {
          res.setHeader('Content-Disposition', 'attachment');
        }
      }
    })
  );

  // Fallback to MongoDB Media buffer when Render's ephemeral disk is wiped on restart
  app.get('/uploads/:fileName', async (req, res, next) => {
    try {
      const media = await Media.findOne({ fileName: req.params.fileName }).select('+data').lean();
      if (!media?.data) return next();
      const buf = Buffer.isBuffer(media.data) ? media.data : Buffer.from(media.data.buffer || media.data);
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      if (media.mimeType === 'image/svg+xml') {
        res.setHeader('Content-Disposition', 'attachment');
      }
      res.type(media.mimeType || 'application/octet-stream').send(buf);
    } catch (err) {
      next(err);
    }
  });

  app.get('/', (_req, res) => {
    res.json({ success: true, service: 'govind-portfolio-api', health: '/api/v1/health' });
  });

  app.get('/api/v1/health', (_req, res) => {
    res.json({ success: true, status: 'ok', timestamp: new Date().toISOString() });
  });

  app.use('/api/v1', apiLimiter);
  app.use('/api/v1/auth', authRoutes);
  app.use('/api/v1/admin', adminRoutes);
  app.use('/api/v1/webhooks', webhookRoutes);
  app.use('/api/v1', publicRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
