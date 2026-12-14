# Coffer Architecture

## 1. Client-Only Privacy & Vault Encryption
- **Zero-server persistence**: User financial data lives strictly in browser `localStorage` (`src/lib/storage.js`, `src/lib/statementStore.js`, `src/lib/membersStore.js`).
- **PIN Vault (`src/lib/vault.js`)**:
  - Derives an extractable AES-256-GCM `CryptoKey` from the user's PIN using PBKDF2 (`SHA-256`, `100,000` iterations, 16-byte random salt in `coffer.vault.salt`).
  - Uses a synchronous in-memory cache (`_cache`) behind `vaultGetRaw` / `vaultSetRaw` and encrypts to `localStorage` asynchronously (`{ iv, ct }` base64 JSON).
  - Persists the unlocked key as an exported JWK in `sessionStorage` (`coffer.vault.session`) with a 30-minute TTL (`SESSION_TTL`), refreshed on restore.
  - Excludes `coffer.vault.salt`, `coffer.vault.check`, `coffer.crypto.key`, `coffer.pdf.pwd.*`, and `theme` from vault encryption (`_shouldEncrypt`).
- **PDF Password Store (`src/lib/cryptoStore.js`)**:
  - Generates a device-local AES-256-GCM JWK (`coffer.crypto.key` in `localStorage`) to encrypt per-account PDF passwords (`coffer.pdf.pwd.<accountId>`), avoiding casual plaintext exposure without requiring a separate master password.

## 2. Schema-Driven Accounts & Family Mode
- `src/lib/accountTypes.js` defines `ACCOUNT_TYPES` (`bank`, `mutualFund`, `stock`, `nps`, `crypto`, `realestate`, `gold`, `cash`, `creditCard`, `loan`) and `FIELD_SCHEMAS`.
- Accounts are stored grouped by type under `coffer.v2.accounts.<type>` (`src/lib/storage.js`).
- Family mode (`src/lib/membersStore.js`) assigns `ownerId` to accounts; `ownerId == null` maps to the first member (`resolveOwner`) for backward compatibility. `mergeImportedAccounts` (`src/lib/importMerge.js`) scopes CAS deduplication strictly within the same `ownerId`.

## 3. Storage Namespace Migrations
- `src/lib/migrate.js` (`migrateStorage`) runs synchronously at startup to migrate legacy brand prefixes (`midinero.*` → `coffer.*` and `kosha.*` → `coffer.*`) in both `localStorage` and `sessionStorage` without overwriting existing `coffer.*` keys.
- `src/lib/storage.js` and `src/lib/statementStore.js` also retain fallback reads for `ledger.v1.*` / `ledger.v2.*` keys.

## 4. PDF Extraction & Statement Pipeline
1. **PDF Text Extraction (`src/lib/parseCas.js`)**:
   - Uses `pdfjs-dist` with a wrapped worker (`src/lib/pdfjsWorkerWrapper.js`) that polyfills `Promise.withResolvers` (iOS Safari < 17.4 / Chrome < 119) and `structuredClone` (Safari < 15.4) before importing `pdf.worker.min.mjs`.
   - `extractTextFromBytes(bytes, password)` clones the buffer (`bytes.slice()`) so `pdfjs` transferring it to its worker does not detach the caller's `Uint8Array` during password retries.
   - Text items on each page are grouped into horizontal lines using `LINE_THRESH = 3` (`Math.round(y / 3) * 3`), sorted top-to-bottom (`yb - ya`), then left-to-right (`a.x - b.x`).
2. **Summary & Transaction Parsing**:
   - `src/lib/statementParser.js`: `parseBankStatement`, `parseCreditCardStatement`, `parseLoanStatement`, `parseNpsStatement`, `extractStatementLast4`, and `hasData`.
   - `src/lib/transactionParser.js`: `parseTransactions(text, accountType)` extracts line-item credits/debits and running balances.
   - `src/lib/categorize.js` & `src/lib/paymentMethod.js`: Assign expense categories and payment modes (`Self Transfer`, `UPI`, `POS`, `ATM`, `Transfer`, `Auto-debit`, `Other`).
3. **UI Integration (`src/components/StatementAnalysis.jsx`, `src/views/StatementsView.jsx`, `src/views/StatementReportView.jsx`)**:
   - Supports manual PDF upload and Gmail fetch, handles `PasswordException` prompts, validates account ownership via `extractStatementLast4`, saves one statement record per account (`coffer.v2.statements`, capped at 100 entries), and pushes balance/due-date/contribution updates back to the linked account.

## 5. Gmail & Encrypted Cross-Device Sync
- **Gmail (`src/lib/gmail.js`)**: Uses Google Identity Services (`gmail.readonly` scope) in-browser; searches for matching PDF attachments (`buildQuery`), prefers PDF text extraction, and falls back to decoded `text/plain` or stripped `text/html` body on non-password PDF errors.
- **Cross-Device Sync (`src/lib/webrtcSync.js`, `cloudflare-worker/index.js`)**: Encrypts the vault payload client-side using PBKDF2 (`coffer-sync-v1`, 100,000 iterations) + AES-GCM keyed by a random 6-digit code, and temporarily stores the ciphertext in Cloudflare KV (`/sync/<6-digit-code>`) with a 300s TTL and 5 MB limit. The worker restricts requests to `req.cf.country === 'IN'`.

## 6. Build & Static Route SEO
- `src/lib/seo.js`: Single source of truth for `PUBLIC_SEO` (`/`, `/net-worth-tracker`, `/cas-import`, `/statement-analyzer`, `/expense-subscription-tracker`, `/about`, `/privacy`, `/terms`), `PUBLIC_PATHS`, `FAQS`, `HOME_FAQS`, `GUIDE_FAQS`, `GUIDE_HOWTOS`, `buildRouteJsonLd`, and client-side `applyRouteSeo`.
- `src/components/PublicRouter.jsx` & `src/ssr.jsx`: Shared public route mapper used on the client (`src/main.jsx`) and during build-time SSR (`renderPublicRoute`).
- `vite.config.js`:
  - Aliases `exceljs` to `exceljs/dist/exceljs.min.js` to avoid Node built-ins in the browser bundle.
  - `seoStaticPagesPlugin` runs a Vite SSR build of `src/ssr.jsx` during `closeBundle`, prerendering React HTML into `<div id="root">` for every `PUBLIC_SEO` route (updating `build/index.html` and writing `build/<slug>.html`), syncing per-route meta/OG/Twitter/JSON-LD tags, and generating `build/sitemap.xml` and `public/sitemap.xml`.
- `scripts/verify-seo.mjs` (`npm run verify:seo`): Verifies prerendered HTML, canonicals, JSON-LD, `sitemap.xml`, `robots.txt`, `llms.txt`, and `404.html` after build.
