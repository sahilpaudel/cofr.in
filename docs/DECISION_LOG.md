# Decision Log

Architectural and implementation decisions observed in the codebase and resolved during maintenance.

---

## ADR-001: Synchronous In-Memory Vault Cache Over Async Store Refactoring
- **Location**: `src/lib/vault.js`
- **Decision**: Keep `vaultGetRaw` and `vaultSetRaw` synchronous by serving reads from an in-memory `_cache` map populated on `unlockVault` / `tryRestoreSession`, while firing AES-256-GCM encryption writes to `localStorage` asynchronously.
- **Why**: Avoids converting every domain store (`storage.js`, `statementStore.js`, `membersStore.js`, etc.) and React initializers (`useState(loadAccounts)`) into async flows.

## ADR-002: Separate Device Key for PDF Passwords
- **Location**: `src/lib/cryptoStore.js`, `src/lib/vault.js`
- **Decision**: Encrypt saved statement PDF passwords under a separate device-local JWK (`coffer.crypto.key`) stored in `localStorage`, and exclude `coffer.crypto.key` / `coffer.pdf.pwd.*` from PIN-vault encryption.
- **Why**: Protects stored PDF passwords against casual `localStorage` inspection without forcing users to manage an extra password.

## ADR-003: Y-Bucket Line Reconstruction (`LINE_THRESH = 3`) in PDF Extraction
- **Location**: `src/lib/parseCas.js`
- **Decision**: Bucket `pdfjs-dist` text items by `Math.round(y / 3) * 3` and sort items left-to-right per bucket before joining with spaces.
- **Why**: PDF table cells rarely share exact floating-point baseline coordinates. Bucketing within 3 points merges column cells on the same visual row onto one text line so regex parsers can work across columns.
- **Tradeoff**: Multi-row header/value tables (HDFC CC, DCB Bank) still land on separate lines when column labels sit above values vertically; parsers must use lookahead helpers (`findAfterLabel`, `parseDcbPortfolioSummary`) for those layouts.

## ADR-004: Buffer Cloning Before `pdfjsLib.getDocument`
- **Location**: `src/lib/parseCas.js` (`extractTextFromBytes`, `parseCasFromBytes`)
- **Decision**: Pass `bytes.slice()` to `pdfjsLib.getDocument({ data })`.
- **Why**: `pdfjs` transfers the `ArrayBuffer` to its Web Worker, detaching the caller's buffer. Cloning ensures `pendingBytes` in `StatementAnalysis.jsx` remains intact if decryption throws `PasswordException` and the user retries with a password.

## ADR-005: Bank & Card Parser Heuristics (`statementParser.js`, `transactionParser.js`)
- **Credit Cards (HDFC)**:
  - Summary values land on a single y-bucketed line (`prev + spends + charges = total`); `hdfcTotalDue` specifically matches the amount after `=`.
  - Reward points (`± NNN`) and `l` (PI indicator) are stripped from descriptions in `parseCCBlock`; a `+` prefix before the amount or keywords (`BPPY`, `CC PAYMENT`, etc.) marks a credit.
- **Bank Transactions**:
  - **Axis Bank**: 3 numeric columns `[withdrawal, deposits, balance]` with explicit zeros.
  - **Kotak Bank**: 2 numeric columns `[amount, balance]`; debit vs. credit is inferred by comparing `balance` against `prevBalance` (seeded from opening balance), falling back to narration keywords.
  - **ICICI Bank**: Supports both explicit `Cr`/`Dr` suffixes (`parseIciciBlock`) and the `DATE MODE` plain-amount layout (`buildBlocksIcici`), where multi-row table cells cause `PARTICULARS` lines to appear *before* the date row in `pdfjs` output.
- **NPS Statements**:
  - **KFintech (KCRA)**: 6-token row starting with an integer contribution count (`^\d+ ...`), anchored by `"Current Valuation"` above.
  - **Protean CRA (NSDL)**: 5-token row starting with a decimal currency value (`Value of Holdings`), anchored by `"Investment Summary"` or `(A) (B) (C)`. Requiring decimals in the leading field prevents colliding with KFintech rows.
  - `statementDate` checks `"Month DD, YYYY to Month DD, YYYY"` before `"as on <date>"` so statement period beats NAV date.
- **DCB Bank Consolidated Statements (Balance-Only / Zero-Transaction Support)**:
  - **Context**: `samples/DCB.pdf` ("CONSOLIDATED STATEMENT OF ACCOUNT DCB BANK") is a summary-only PDF with **no transaction table** (`parseTransactions` returns `[]`). DCB renders `Opening Balance` and `Closing Balance` as column headers under `PORTFOLIO SUMMARY - PRIMARY CUSTOMER` → `Operative Accounts`, with values on subsequent rows (`NIYOX - INR 082XXXXXX7306 YES NO NIL 60,344.43 60,344.43` and `Total 0.00 60,344.43 60,344.43`), followed immediately by a `Loans and Mortgages` table that reuses the same `Opening Balance Closing Balance` headers (`Total NIL NIL`).
  - **Problem observed**: `parseBankStatement` extracted `period` (`01-11-2026 To 30-11-2026`) so `hasData(summary)` passed, but same-line regexes missed `openingBalance` and `closingBalance` (`null`). In `StatementReportView.jsx`, `SummarySection` returned `null` when all numeric summary items were missing, leaving only `"No individual transactions were extracted from this statement."` visible after Gmail fetch.
  - **Decision**:
    1. Added `parseDcbPortfolioSummary` in `src/lib/statementParser.js` scoped strictly between the `Operative Accounts ... Opening Balance Closing Balance` header and `Loans and Mortgages` / `Account Details`, taking the last two decimal amounts (`openingBalance`, `closingBalance`) from the `Total` row (or the first operative account row if `Total` is absent).
    2. Updated `SummarySection` and the empty-transactions notice in `src/views/StatementReportView.jsx` to render `summary.period` for bank statements and show `"Summary statement — no individual transactions in this PDF."` when `hasData(summary)` is true, so balance-only statements display their period, opening/closing balances, and update the linked account balance cleanly.

## ADR-006: Statement Ownership Validation & One-Per-Account Storage
- **Location**: `src/lib/statementParser.js` (`extractStatementLast4`), `src/components/StatementAnalysis.jsx`, `src/lib/statementStore.js`
- **Decision**:
  - Compare the last 4 digits extracted from the statement against the account's `last4` / `accountNumber` and pause in `mismatch` state before overwriting if they differ.
  - Added multi-line fallback in `extractStatementLast4` for table-header layouts like DCB (`Account Number ...` on line $N$, `082XXXXXX7306 ...` on line $N+1$).
  - `saveStatement` stores at most one statement record per `accountId` (preserving the record `id` on replacement so `/statements/<id>` links remain valid), capped at 100 total statements.

## ADR-007: Gmail Query Construction & Attachment Fallback
- **Location**: `src/lib/gmail.js`
- **Decision**:
  - `buildQuery` searches `newer_than:90d has:attachment filename:pdf` plus type-specific subject keywords, excludes `"credit card"` from bank/loan queries, and strips generic bank/card words (`GENERIC_WORDS`) from credit-card nicknames so multiple cards from the same issuer don't match each other's emails.
  - `fetchLatestStatementEmail` checks `maxResults: 1` (newest match), extracts text from the PDF attachment first (`findPdfAttachment` falls back to any attachment if MIME is `application/octet-stream`), returns `isPasswordProtected` on `PasswordException`, and falls back to email body text on non-password PDF failures.

## ADR-008: Self-Transfer Detection & CAS Mutual Fund Precedence
- **Location**: `src/lib/paymentMethod.js`, `src/lib/importMerge.js`, `src/lib/storage.js`
- **Decision**:
  - Detect self-transfers using the last 4 digits of the user's *other* bank/card accounts (`buildSelfAccountSuffixes`) rather than institution names (since `"HDFC"` appears in third-party payments).
  - When a CAS import contains an aggregate `Mutual Fund Folios (CAS)` entry (`isAggregateMutualFund`), drop imported detailed mutual fund entries for the same `ownerId` so holdings aren't double-counted.

## ADR-009: Build-Time React SSR Prerendering & Feature Guide Pages
- **Location**: `src/lib/seo.js`, `src/components/PublicShell.jsx`, `src/components/PublicRouter.jsx`, `src/components/GuideLayout.jsx`, `src/views/guides/*`, `src/ssr.jsx`, `vite.config.js`, `scripts/verify-seo.mjs`
- **Context**: Public routes previously relied on a small `<noscript>` stub inside `<div id="root">`, leaving `/` and feature topics thin for crawlers that do not execute JavaScript and burying keyword-specific features (CAS import, PDF statement analysis, net worth tracking, expense/subscription tracking) inside `/about`.
- **Decision**:
  1. Added four focused public guide routes (`/net-worth-tracker`, `/cas-import`, `/statement-analyzer`, `/expense-subscription-tracker`) with shared `PublicShell` navigation/footer and matching `WebPage`, `BreadcrumbList`, `FAQPage`, and `HowTo` JSON-LD generated from `src/lib/seo.js`.
  2. Replaced the `<noscript>`-only HTML injection in `vite.config.js` (`seoStaticPagesPlugin`) with an automated Vite SSR pass on `src/ssr.jsx` (`renderPublicRoute`) that prerenders full React markup into `<div id="root">` for every `PUBLIC_SEO` route (including `/`) and regenerates `build/sitemap.xml` and `public/sitemap.xml` from `PUBLIC_SEO`.
  3. Kept `LandingPage.jsx` and `PublicShell.jsx` SSR-safe (`localStorage`, `buildErrorMailto()`, and current year initialized in `useEffect`) so build-time SSR runs without browser globals.
  4. Added `public/llms.txt` and `npm run verify:seo` (`scripts/verify-seo.mjs`) to validate emitted HTML, metadata, JSON-LD, and sitemap coverage after every build.
