import { vaultGetRaw, vaultSetRaw } from './vault.js';

const KEY = 'coffer.splits';

export function loadSplits() {
  try { return JSON.parse(vaultGetRaw(KEY)) || []; }
  catch { return []; }
}

export function saveSplits(list) {
  vaultSetRaw(KEY, JSON.stringify(list));
}

export function upsertSplit(split) {
  const all = loadSplits();
  if (split.id) {
    saveSplits(all.map(s => s.id === split.id ? { ...s, ...split } : s));
  } else {
    saveSplits([{ ...split, id: crypto.randomUUID(), createdAt: Date.now() }, ...all]);
  }
}

export function settleSplit(id) {
  saveSplits(loadSplits().map(s =>
    s.id === id ? { ...s, settledAt: new Date().toISOString().slice(0, 10) } : s
  ));
}

export function deleteSplit(id) {
  saveSplits(loadSplits().filter(s => s.id !== id));
}
