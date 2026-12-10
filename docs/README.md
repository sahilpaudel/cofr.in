# Coffer Documentation

Reference memory for maintainers and LLMs working in this repository. Every statement here reflects the actual implementation in `src/` and `cloudflare-worker/`.

## Documents

- [ARCHITECTURE.md](./ARCHITECTURE.md) — System design, data storage, encryption, PDF/Gmail pipelines, and build setup.
- [DECISION_LOG.md](./DECISION_LOG.md) — Recorded architectural and parser decisions, edge-case rules, and lessons learned (including DCB Bank balance-only statements).

## Quick Orientation

- **App**: Private, client-only personal wealth tracker (React 18 + Vite 5, deployed as a static site at `cofr.in`).
- **Storage**: Browser `localStorage` encrypted at rest with AES-256-GCM via `src/lib/vault.js`; no backend database.
- **Key Commands**:
  - `npm run dev` — Vite dev server on port `5173`
  - `npm run build` — Production build to `build/` (runs `seoStaticPagesPlugin` in `vite.config.js`)
- **Primary Entry Points**:
  - `src/main.jsx` & `src/App.jsx` — Startup storage migration (`migrateStorage`), pathname routing, top-level state.
  - `src/lib/accountTypes.js` — Single source of truth for account types and form schemas (`ACCOUNT_TYPES`, `FIELD_SCHEMAS`).
  - `src/lib/statementParser.js` & `src/lib/transactionParser.js` — Summary and transaction extraction from PDF text.
  - `src/lib/parseCas.js` — `pdfjs-dist` text extraction (`extractTextFromBytes`) and CDSL/NSDL CAS parsing.
  - `src/lib/gmail.js` — Google Identity Services OAuth + Gmail REST API statement/CAS/subscription fetching.

## Maintenance Convention
- Keep `ARCHITECTURE.md` and `DECISION_LOG.md` updated whenever parser formats, storage schemas/migrations, encryption, or sync/Gmail architecture changes (enforced via `AGENTS.md` at the repo root).
