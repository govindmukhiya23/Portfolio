# SECURITY.md

## Implemented Security Controls

- **Authentication**: Single-owner admin account (`Admin` model), `bcryptjs` (cost 12) password hashing, short-lived JWT access tokens (`15m`), rotating refresh tokens stored as SHA-256 hashes in `Session` with `HttpOnly`, `SameSite`, and `Secure` (production) cookie flags.
- **Brute-Force & Rate Limiting**: `express-rate-limit` on `/api/v1` (400 req/15m), `/api/v1/auth/login` (15 req/15m), and `/api/v1/contact` (10 req/hr), plus 5-attempt account lockout (`lockUntil`).
- **Headers & CORS**: `helmet` with Content Security Policy, strict `CLIENT_URL` origin check in production.
- **Input Validation & Anti-Spam**: Zod schemas (`server/src/validators/schemas.js`), honeypot field (`website`) on `/contact`.
- **SSRF Protection**: `assertSafeExternalUrl` (`server/src/utils/ssrf.js`) blocks non-HTTP(S) protocols, loopback, link-local, and private IPv4/IPv6 ranges.
- **Secrets Encryption**: Integration credentials are encrypted at rest with AES-256-GCM (`server/src/utils/crypto.js`) and stripped from public/admin list responses.
- **Webhook Verification**: `/api/v1/webhooks/github` verifies `x-hub-signature-256` with `crypto.timingSafeEqual` and deduplicates `x-github-delivery` IDs.
- **File Uploads**: `multer` enforces MIME allowlist (`jpeg`, `png`, `webp`, `avif`, `gif`, `svg`, `pdf`, `mp4`, `webm`), PDF-only check for resumes, and `UPLOAD_MAX_MB` size limits.
- **Audit Trail**: All admin login attempts, mutations, password changes, and media uploads are recorded in `AuditLog` and `Revision`.
