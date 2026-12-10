import { vaultGetRaw, vaultSetRaw } from './vault.js';

const LEGACY_KEY = 'ledger.v2.statements';
const KEY        = 'coffer.v2.statements';

function accountKey(r) {
  return r.accountId || `${r.accountType}:${r.accountNickname}`;
}

export function saveStatement(record) {
  const all = loadStatements();

  // Replace any existing statement for the same account — one per account.
  const ak = accountKey(record);
  const idx = all.findIndex(r => accountKey(r) === ak);

  if (idx >= 0) {
    // Preserve the original id so navigation links stay valid
    record = { ...record, id: all[idx].id || record.id || crypto.randomUUID() };
    all[idx] = record;
  } else {
    if (!record.id) record = { ...record, id: crypto.randomUUID() };
    all.unshift(record);
  }

  try { vaultSetRaw(KEY, JSON.stringify(all.slice(0, 100))); } catch { /* quota */ }
  return record;
}

export function loadStatements() {
  try {
    const data = vaultGetRaw(KEY);
    if (data) {
      const parsed = JSON.parse(data);
      if (Array.isArray(parsed)) {
        return parsed.map((r, i) => (r && !r.id ? { ...r, id: `${accountKey(r)}:${i}` } : r));
      }
    }
    const legacy = vaultGetRaw(LEGACY_KEY);
    if (legacy) {
      const parsed = JSON.parse(legacy);
      if (Array.isArray(parsed)) {
        return parsed.map((r, i) => (r && !r.id ? { ...r, id: `${accountKey(r)}:${i}` } : r));
      }
    }
    return [];
  } catch { return []; }
}

export function loadStatement(id) {
  return loadStatements().find(r => r.id === id) || null;
}

export function deleteStatement(id) {
  const all = loadStatements().filter(r => r.id !== id);
  try { vaultSetRaw(KEY, JSON.stringify(all)); } catch { /* quota */ }
}
