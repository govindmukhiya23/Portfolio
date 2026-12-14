# Intelligent Developer Portfolio V2.0 — M Govind Mukhiya

A full-stack, database-driven personal developer portfolio built with **React 19 (Vite, JavaScript/JSX)**, **Tailwind CSS**, **Node.js**, **Express.js**, and **MongoDB (Mongoose)**.

## Quick Start

1. **Install dependencies**
   ```bash
   npm --prefix server install
   npm --prefix client install
   ```
2. **Configure environment variables**
   - Copy `server/.env.example` to `server/.env` and set `MONGODB_URI`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `ENCRYPTION_KEY`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`.
   - Copy `client/.env.example` to `client/.env`.
3. **Seed initial verified data**
   ```bash
   npm run seed
   ```
4. **Run local development**
   ```bash
   npm run dev:server
   npm run dev:client
   ```
5. **Run tests & production build**
   ```bash
   npm test
   npm run build
   ```

## Key Features

- **19 Integrated Animations**: 12 React Bits WebGL/GSAP/OGL components (`SwarmCursor`, `HalftoneReveal`, `LogoLoop`, `ImageTrail`, `FlexCarousel`, `CurvedInput`, `PillNav`, `GridMotion`, `MagicBento`, `CircularGallery`, `Galaxy`, `OrbitImages`) + 7 React Bits Pro compatible JSX implementations (`BlurHighlight`, `CipherReveal`, `VaporType`, `TextReveal3D`, `RibbonType`, `SpeedingText`, `ShatterType`).
- **Complete Light & Dark Themes** with system detection, `localStorage` persistence, and zero-flash startup script.
- **Automated Sync Engine**: GitHub (60m), LeetCode (6h, marked unofficial with manual fallback), Codeforces, and permission-aware LinkedIn (with JSON export fallback), with job locking and `manualOverrides` protection.
- **Comprehensive Admin Panel** (`/admin`): MagicBento dashboard, Profile, CRUD managers for all collections, Integrations & Sync Center, Media & Resume PDF uploads, Theme & Animation Manager, Security/Sessions/Audit Logs, and JSON Backup export.
