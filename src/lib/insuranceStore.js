import { vaultGetRaw, vaultSetRaw } from './vault.js';

const KEY = 'coffer.insurance';

export const POLICY_TYPES = {
  term:     { label: 'Term life',  color: '#6ee7a0' },
  health:   { label: 'Health',     color: '#38bdf8' },
  vehicle:  { label: 'Vehicle',    color: '#f59e0b' },
  accident: { label: 'Accident',   color: '#a78bfa' },
  other:    { label: 'Other',      color: '#94a3b8' },
};

export function loadPolicies() {
  try {
    const parsed = JSON.parse(vaultGetRaw(KEY));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function savePolicies(list) {
  vaultSetRaw(KEY, JSON.stringify(list));
}

export function toAnnualPremium(premium, cycle = 'yearly') {
  const amt = Number(premium) || 0;
  if (cycle === 'monthly') return amt * 12;
  if (cycle === 'quarterly') return amt * 4;
  return amt;
}

export function advanceRenewalByCycle(iso, cycle = 'yearly') {
  const base = iso ? new Date(iso + 'T00:00:00') : new Date();
  const step = { yearly: [1, 0, 0], quarterly: [0, 3, 0], monthly: [0, 1, 0] }[cycle] || [1, 0, 0];
  const d = new Date(base.getFullYear() + step[0], base.getMonth() + step[1], base.getDate() + step[2]);
  return d.toISOString().slice(0, 10);
}
