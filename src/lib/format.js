// Currency-aware formatters. Defaults to INR (Lakh/Crore), adapts to user choice.
import { getCurrency } from './currency.jsx';

export function fmtINR(n, opts = {}) {
  const { compact = false, sign = false } = opts;
  if (n == null || isNaN(n)) return '—';
  const cur = getCurrency();
  const abs = Math.abs(n);
  let body;

  if (compact && cur.indianCompact) {
    if (abs >= 1_00_00_000) {
      body = (abs / 1_00_00_000).toFixed(2) + ' Cr';
    } else if (abs >= 1_00_000) {
      body = (abs / 1_00_000).toFixed(2) + ' L';
    } else {
      body = new Intl.NumberFormat(cur.locale, { maximumFractionDigits: 0 }).format(abs);
    }
  } else if (compact) {
    if (abs >= 1e9) {
      body = (abs / 1e9).toFixed(2) + 'B';
    } else if (abs >= 1e6) {
      body = (abs / 1e6).toFixed(2) + 'M';
    } else if (abs >= 1e4) {
      body = (abs / 1e3).toFixed(1) + 'K';
    } else {
      body = new Intl.NumberFormat(cur.locale, { maximumFractionDigits: 0 }).format(abs);
    }
  } else {
    body = new Intl.NumberFormat(cur.locale, { maximumFractionDigits: 0 }).format(abs);
  }

  const prefix = n < 0 ? '−' : sign ? '+' : '';
  return `${prefix}${cur.symbol}${body.replace('-', '')}`;
}

// Compact single-line format for tight spaces
export function fmtCompactINR(n) {
  if (!n) return '–';
  const cur = getCurrency();
  const abs = Math.abs(n);
  const sign = n < 0 ? '-' : '';

  if (cur.indianCompact) {
    if (abs >= 1e7) return `${sign}${cur.symbol}${(abs / 1e7).toFixed(1)}Cr`;
    if (abs >= 1e5) return `${sign}${cur.symbol}${(abs / 1e5).toFixed(1)}L`;
    if (abs >= 1e3) return `${sign}${cur.symbol}${(abs / 1e3).toFixed(abs >= 1e4 ? 0 : 1)}k`;
    return `${sign}${cur.symbol}${Math.round(abs)}`;
  }

  if (abs >= 1e9) return `${sign}${cur.symbol}${(abs / 1e9).toFixed(1)}B`;
  if (abs >= 1e6) return `${sign}${cur.symbol}${(abs / 1e6).toFixed(1)}M`;
  if (abs >= 1e3) return `${sign}${cur.symbol}${(abs / 1e3).toFixed(abs >= 1e4 ? 0 : 1)}k`;
  return `${sign}${cur.symbol}${Math.round(abs)}`;
}

export const fmtMoney = fmtINR;
export const fmtCompactMoney = fmtCompactINR;

export function fmtDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

// Short "12 Jun" style for cards and inline displays
export function fmtDateShort(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}
