# Repository Guidelines for Agents

## Documentation & Decision Memory (`docs/`)
- Before modifying storage/encryption (`src/lib/vault.js`, `src/lib/storage.js`, `src/lib/migrate.js`), PDF/statement parsers (`src/lib/statementParser.js`, `src/lib/transactionParser.js`, `src/lib/parseCas.js`), or Gmail/sync flows (`src/lib/gmail.js`, `src/lib/webrtcSync.js`), check `docs/ARCHITECTURE.md` and `docs/DECISION_LOG.md` for existing constraints and edge cases.
- **Keep `docs/` up to date**: Whenever you introduce an architectural change, add or adjust bank/card/loan/NPS/CAS parser heuristics, change storage keys/migrations, or resolve a subtle bug, update `docs/ARCHITECTURE.md` and append a concise ADR entry to `docs/DECISION_LOG.md` (recording context, decision, and affected files).
- Keep entries grounded strictly in observed code and verified behavior.
