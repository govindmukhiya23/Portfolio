# Architectural Decisions (`decision.md`)

1. **JavaScript & JSX Only**: Both `client/` and `server/` are implemented strictly in ES6+ JavaScript and JSX (no TypeScript, no Next.js).
2. **React Bits Pro Fallback**: `REACTBITS_LICENSE_KEY` was unset in the environment, so the 7 React Bits Pro components (`BlurHighlight`, `CipherReveal`, `VaporType`, `TextReveal3D`, `RibbonType`, `SpeedingText`, `ShatterType`) were implemented locally in `client/src/animations/` using `framer-motion` and React, matching their visual specifications and preserving reduced-motion accessibility.
3. **Unified Admin CRUD Engine**: Instead of duplicating 10+ identical controller/UI files, backend `adminController.js` and frontend `AdminResourceManager.jsx` use a declarative resource registry while keeping per-collection MongoDB models, revision snapshots, audit logs, and `manualOverrides` sync protection.
4. **Honest Integration Capabilities**: GitHub uses official REST/GraphQL APIs; LeetCode uses public GraphQL explicitly flagged as unofficial with a manual import fallback; LinkedIn exposes its real OAuth scope limitations and provides a JSON export import queue without ever requesting session cookies.
