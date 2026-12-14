import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { encryptSecret, decryptSecret, hashToken } from '../src/utils/crypto.js';
import { assertSafeExternalUrl } from '../src/utils/ssrf.js';
import { extractOpenGraph } from '../src/utils/ogExtractor.js';
import { escapeRegex } from '../src/controllers/publicController.js';
import { applySyncUpdate } from '../src/models/syncMeta.js';
import {
  analyticsEventSchema,
  changePasswordSchema,
  contactSchema,
  visitorIdentifySchema,
  visitorNameSchema
} from '../src/validators/schemas.js';

describe('Security & Sync Core', () => {
  it('encrypts and decrypts integration secrets with AES-256-GCM', () => {
    const secret = 'ghp_test_token_1234567890';
    const encrypted = encryptSecret(secret);
    expect(encrypted).not.toBe(secret);
    expect(encrypted.split(':')).toHaveLength(3);
    expect(decryptSecret(encrypted)).toBe(secret);
  });

  it('hashes tokens deterministically', () => {
    expect(hashToken('abc')).toBe(hashToken('abc'));
    expect(hashToken('abc')).not.toBe(hashToken('abcd'));
  });

  it('blocks internal/private URLs in SSRF guard', async () => {
    await expect(assertSafeExternalUrl('http://localhost:5000/api')).rejects.toThrow();
    await expect(assertSafeExternalUrl('http://127.0.0.1/admin')).rejects.toThrow();
    await expect(assertSafeExternalUrl('http://169.254.169.254/latest')).rejects.toThrow();
    await expect(assertSafeExternalUrl('ftp://example.com/file')).rejects.toThrow();
  });

  it('preserves manualOverrides during sync updates', () => {
    const doc = {
      title: 'Custom Admin Title',
      tagline: 'Old tagline',
      manualOverrides: ['title']
    };
    applySyncUpdate(doc, { title: 'Synced Title', tagline: 'New synced tagline' }, ['title', 'tagline']);
    expect(doc.title).toBe('Custom Admin Title');
    expect(doc.tagline).toBe('New synced tagline');
    expect(doc.syncStatus).toBe('synced');
  });

  it('validates contact form and rejects honeypot spam', () => {
    const valid = contactSchema.safeParse({
      name: 'Recruiter',
      email: 'hr@company.com',
      subject: 'Frontend Role',
      opportunityType: 'Full-time job',
      message: 'We would love to schedule an interview with you.'
    });
    expect(valid.success).toBe(true);

    const spam = contactSchema.safeParse({
      name: 'Bot',
      email: 'bot@spam.com',
      subject: 'Spam',
      message: 'Buy something now please.',
      website: 'http://spam.example'
    });
    expect(spam.success).toBe(false);
  });

  it('enforces strong password rules', () => {
    expect(changePasswordSchema.safeParse({ currentPassword: 'old', newPassword: 'weak' }).success).toBe(false);
    expect(changePasswordSchema.safeParse({ currentPassword: 'oldpass', newPassword: 'StrongPassword123' }).success).toBe(true);
  });

  it('extracts OpenGraph metadata and detects LinkedIn authwalls', () => {
    const html = `
      <html><head>
        <meta property="og:title" content="Shipping AI Workspace | LinkedIn" />
        <meta property="og:description" content="Built a 20-endpoint Express app." />
        <meta property="og:image" content="https://media.licdn.com/test.jpg" />
      </head></html>`;
    const res = extractOpenGraph(html, 'https://www.linkedin.com/posts/govind-mukhiya_ai-123');
    expect(res.isAuthWall).toBe(false);
    expect(res.post.title).toBe('Shipping AI Workspace');
    expect(res.post.description).toBe('Built a 20-endpoint Express app.');
    expect(res.post.image).toBe('https://media.licdn.com/test.jpg');
    expect(res.post.tag).toBe('LinkedIn');

    const wall = extractOpenGraph('<title>Sign In | LinkedIn</title>', 'https://www.linkedin.com/posts/123');
    expect(wall.isAuthWall).toBe(true);
  });

  it('validates visitor fingerprint and name payloads', () => {
    expect(visitorIdentifySchema.safeParse({ visitorId: 'fp_abc12345', path: '/projects' }).success).toBe(true);
    expect(visitorIdentifySchema.safeParse({ visitorId: '123' }).success).toBe(false);
    expect(visitorNameSchema.safeParse({ visitorId: 'fp_abc12345', name: 'Alex' }).success).toBe(true);
    expect(visitorNameSchema.safeParse({ visitorId: 'fp_abc12345', name: '   ' }).success).toBe(false);
    expect(analyticsEventSchema.safeParse({ eventType: 'page_view', path: '/', visitorId: 'fp_abc12345' }).success).toBe(true);
  });

  it('escapes regex metacharacters in search queries', () => {
    expect(escapeRegex('c++ [ai] (v2).*')).toBe('c\\+\\+ \\[ai\\] \\(v2\\)\\.\\*');
  });
});

describe('Express API Security & Health', () => {
  const app = createApp();

  it('GET /api/v1/health returns ok', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.status).toBe('ok');
  });

  it('blocks unauthenticated access to admin routes', async () => {
    const res = await request(app).get('/api/v1/admin/dashboard');
    expect(res.status).toBe(401);
  });

  it('rejects invalid visitor identify payload with 400', async () => {
    const res = await request(app).post('/api/v1/visitors/identify').send({ visitorId: 'x' });
    expect(res.status).toBe(400);
  });

  it('returns 404 for unknown API routes', async () => {
    const res = await request(app).get('/api/v1/does-not-exist');
    expect(res.status).toBe(404);
  });
});
