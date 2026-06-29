import { vaultGetRaw, vaultSetRaw } from './vault.js';

const KEY = 'coffer.expenses';

export function loadExpenses() {
  try { return JSON.parse(vaultGetRaw(KEY)) || []; }
  catch { return []; }
}

export function saveExpenses(list) {
  vaultSetRaw(KEY, JSON.stringify(list));
}

export function upsertExpense(expense) {
  const all = loadExpenses();
  if (expense.id) {
    saveExpenses(all.map(e => e.id === expense.id ? { ...e, ...expense } : e));
  } else {
    saveExpenses([{ ...expense, id: crypto.randomUUID(), createdAt: Date.now() }, ...all]);
  }
}

export function deleteExpense(id) {
  saveExpenses(loadExpenses().filter(e => e.id !== id));
}
